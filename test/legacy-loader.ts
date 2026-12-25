/**
 * Runtime loader for the legacy PDF generators this package generalises.
 *
 * The generators live inside proprietary applications and must never be
 * vendored into this repository. Instead, the parity tests and the
 * `verify:parity` script load them from an external checkout at runtime,
 * transform them **in memory** and compare the result against the kit:
 *
 * - `loadLegacyEngine()` extracts the pure layout engine (the helpers plus
 *   their constants). Application imports are stripped, so loading has no
 *   side effects and never touches application state.
 * - `loadLegacyDocument()` keeps the whole module and additionally captures
 *   the lines a document produces, which allows the produced PDF to be
 *   compared byte for byte against the kit.
 *
 * Reference locations are resolved in this order:
 *
 * 1. an explicit path (CLI argument),
 * 2. `PDF_KIT_LEGACY_PRESCRIPTION` / `PDF_KIT_LEGACY_INVOICE` /
 *    `PDF_KIT_LEGACY_RECEIPT`,
 * 3. `PDF_KIT_LEGACY_DIR` (a directory holding the sibling checkouts),
 * 4. the default sibling checkout next to this repository.
 *
 * When no reference is available the callers skip instead of failing: an
 * external clone of this repository has no access to the proprietary apps.
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, isAbsolute, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import ts from "typescript";

/** The legacy generators that can be used as a reference. */
export type LegacyKind = "prescription" | "invoice" | "receipt";

/** Layout helpers that the legacy generators expose under these names. */
const LEGACY_HELPERS = [
  "toPdfAscii",
  "escapePdfString",
  "wrapText",
  "pushWrappedLines",
  "pushText",
  "pushSpacer",
  "pushRule",
  "paginateLines",
  "buildPageContentStream",
] as const;

/** Name of a legacy layout helper. */
export type LegacyHelperName = (typeof LEGACY_HELPERS)[number];

/** A callable legacy helper. */
export type LegacyHelper = (...args: any[]) => any;

/** The default sibling checkout, relative to this file. */
const DEFAULT_PATHS: Record<LegacyKind, string> = {
  prescription: "../../clinicflow/src/server/pdf/prescription.ts",
  invoice: "../../payparity/src/server/pdf/invoice.ts",
  receipt: "../../scopelock/src/server/pdf/receipt.ts",
};

/** The path inside `PDF_KIT_LEGACY_DIR`. */
const DIRECTORY_PATHS: Record<LegacyKind, string> = {
  prescription: "clinicflow/src/server/pdf/prescription.ts",
  invoice: "payparity/src/server/pdf/invoice.ts",
  receipt: "scopelock/src/server/pdf/receipt.ts",
};

/** The per-kind environment variable. */
const ENVIRONMENT_VARIABLES: Record<LegacyKind, string> = {
  prescription: "PDF_KIT_LEGACY_PRESCRIPTION",
  invoice: "PDF_KIT_LEGACY_INVOICE",
  receipt: "PDF_KIT_LEGACY_RECEIPT",
};

/** A loaded legacy module. */
export interface LegacyModule {
  readonly kind: LegacyKind;
  readonly path: string;
  /** Every exported binding of the loaded module. */
  readonly module: Record<string, unknown>;
  /** The layout helpers, when they are available. */
  readonly helpers: Partial<Record<LegacyHelperName, LegacyHelper>>;
  /** The public document renderer, when it is available. */
  readonly render?: (...args: any[]) => unknown;
}

/**
 * Resolve the path of a legacy reference.
 *
 * @param kind - which generator to look for
 * @param override - explicit path (CLI argument), relative to the working directory
 */
export function resolveLegacyPath(kind: LegacyKind, override?: string): string {
  if (override) {
    return isAbsolute(override) ? override : resolve(process.cwd(), override);
  }

  const fromEnvironment = process.env[ENVIRONMENT_VARIABLES[kind]];
  if (fromEnvironment) {
    return isAbsolute(fromEnvironment)
      ? fromEnvironment
      : resolve(process.cwd(), fromEnvironment);
  }

  const directory = process.env.PDF_KIT_LEGACY_DIR;
  if (directory) {
    return resolve(directory, DIRECTORY_PATHS[kind]);
  }

  return fileURLToPath(new URL(DEFAULT_PATHS[kind], import.meta.url));
}

/** Whether a source file is a pre-migration copy of a generator. */
function isLegacySource(source: string): boolean {
  return !/\bfrom\s*["']@veillelabs\/pdf-kit["']/.test(source);
}

/**
 * Whether a legacy reference is available on this machine.
 *
 * A sibling checkout that has already migrated to this package no longer
 * contains a legacy generator, so it is treated as unavailable instead of
 * being compared against itself.
 */
export function legacyReferenceExists(kind: LegacyKind, override?: string): boolean {
  const path = resolveLegacyPath(kind, override);
  return existsSync(path) && isLegacySource(readFileSync(path, "utf8"));
}

function requireLegacySource(path: string, source: string): void {
  if (!isLegacySource(source)) {
    throw new Error(
      `${path} already imports @veillelabs/pdf-kit and is not a legacy reference`,
    );
  }
}

/**
 * Load the pure layout engine of a legacy generator.
 *
 * Application imports are stripped, so the module has no dependencies and no
 * side effects.
 */
export async function loadLegacyEngine(
  kind: LegacyKind,
  override?: string,
): Promise<LegacyModule> {
  const path = resolveLegacyPath(kind, override);
  const source = readFileSync(path, "utf8");
  requireLegacySource(path, source);
  const module = await importTransformed(source, path, "engine");
  return describe(kind, path, module);
}

/**
 * Load a complete legacy generator, including its public renderer.
 *
 * The renderer captures the lines it produces so that the produced document
 * can be compared against the kit byte for byte.
 */
export async function loadLegacyDocument(
  kind: LegacyKind,
  override?: string,
): Promise<LegacyModule> {
  const path = resolveLegacyPath(kind, override);
  const source = readFileSync(path, "utf8");
  requireLegacySource(path, source);
  const module = await importTransformed(source, path, "document");
  return describe(kind, path, module);
}

/** The lines a legacy document captured while it was rendered. */
export interface CapturedDocument {
  readonly bytes: Uint8Array;
  readonly lines: readonly Record<string, unknown>[];
}

/**
 * Render a legacy document and capture the lines it produced.
 *
 * @param legacy - the loaded legacy module
 * @param payload - the payload handed to the legacy renderer
 */
export async function renderLegacyDocument(
  legacy: LegacyModule,
  payload: unknown,
): Promise<CapturedDocument> {
  if (!legacy.render) {
    throw new Error(`No document renderer found in ${legacy.path}`);
  }

  const scope = globalThis as { __pdfKitCaptureLines?: (lines: unknown[]) => void };
  let captured: unknown[] = [];

  scope.__pdfKitCaptureLines = (lines) => {
    captured = lines;
  };

  try {
    const result = legacy.render(payload);
    const bytes =
      result instanceof Uint8Array
        ? result
        : new Uint8Array(Buffer.from(String(result), "latin1"));
    return { bytes, lines: captured as Record<string, unknown>[] };
  } finally {
    delete scope.__pdfKitCaptureLines;
  }
}

/**
 * A generic payload that satisfies any legacy renderer without encoding the
 * application's own data shape.
 *
 * Every property resolves to a readable placeholder, so the repository does
 * not have to know which fields a generator reads.
 */
export function samplePayload(text = "Sample"): unknown {
  const make = (): unknown => {
    const target = (): string => text;
    return new Proxy(target, {
      get: (_target, property) => {
        if (property === Symbol.toPrimitive) return () => text;
        if (property === "toString" || property === "valueOf") return () => text;
        if (property === "length") return 0;
        if (typeof property === "symbol") return undefined;
        return make();
      },
      apply: () => text,
    });
  };

  return make();
}

function describe(
  kind: LegacyKind,
  path: string,
  module: Record<string, unknown>,
): LegacyModule {
  const helpers: Partial<Record<LegacyHelperName, LegacyHelper>> = {};
  for (const name of LEGACY_HELPERS) {
    const candidate = module[name];
    if (typeof candidate === "function") {
      helpers[name] = candidate as LegacyHelper;
    }
  }

  const renderName = Object.keys(module).find(
    (name) => /^render[A-Z]/.test(name) && typeof module[name] === "function",
  );

  return {
    kind,
    path,
    module,
    helpers,
    render: renderName ? (module[renderName] as (...args: any[]) => unknown) : undefined,
  };
}

async function importTransformed(
  source: string,
  path: string,
  mode: "engine" | "document",
): Promise<Record<string, unknown>> {
  const transformed =
    mode === "engine" ? toEngineSource(source) : toDocumentSource(source);

  const transpiled = ts.transpileModule(transformed, {
    fileName: path,
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
      isolatedModules: true,
    },
  }).outputText;

  const javascript =
    mode === "engine"
      ? transpiled.replace(/^import\s+[^;]*?;$/gm, "")
      : rewriteRelativeSpecifiers(transpiled, dirname(path));

  const url = `data:text/javascript;base64,${Buffer.from(javascript, "utf8").toString("base64")}`;

  return (await import(url)) as Record<string, unknown>;
}

/** Keep the layout engine only: no imports, no document renderer. */
function toEngineSource(source: string): string {
  const cut = source.search(/^export function render/m);
  const head = cut === -1 ? source : source.slice(0, cut);
  return exportHelpers(head);
}

/** Keep the whole module and capture the lines the renderer produces. */
function toDocumentSource(source: string): string {
  return exportHelpers(source).replace(
    "const pages = paginateLines(lines);",
    "globalThis.__pdfKitCaptureLines?.(lines);\n  const pages = paginateLines(lines);",
  );
}

function exportHelpers(source: string): string {
  let output = source;
  for (const name of LEGACY_HELPERS) {
    output = output.replace(
      new RegExp(`^function ${name}\\(`, "m"),
      `export function ${name}(`,
    );
  }
  return output;
}

/** Turn relative import specifiers into absolute file URLs. */
function rewriteRelativeSpecifiers(javascript: string, baseDirectory: string): string {
  return javascript.replace(
    /(\bfrom\s*|\bimport\s*)(["'])(\.\.?\/[^"']+)\2/g,
    (_match, keyword: string, quote: string, specifier: string) =>
      `${keyword}${quote}${pathToFileURL(resolve(baseDirectory, specifier)).href}${quote}`,
  );
}
