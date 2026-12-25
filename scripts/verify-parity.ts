/**
 * Verifies that the kit still reproduces the legacy generators byte for byte.
 *
 * The legacy generators are proprietary and are **not** part of this
 * repository: they are loaded from an external checkout at runtime.
 *
 * Usage:
 *
 * ```bash
 * npm run verify:parity                       # uses the sibling checkouts
 * npm run verify:parity -- path/to/file.ts     # explicit reference
 * PDF_KIT_LEGACY_PRESCRIPTION=... npm run verify:parity
 * PDF_KIT_LEGACY_DIR=../ npm run verify:parity
 * ```
 *
 * The script exits with `0` when the output is identical and with `1` when it
 * is not. When no reference is available it reports the check as skipped.
 */
import { createHash } from "node:crypto";

import {
  assemblePdf,
  buildPageContentStream,
  paginateLines,
  PDF_PROFILES,
  pushWrappedLines,
  type PdfLine,
  type PdfProfile,
} from "../src/index.ts";
import {
  legacyReferenceExists,
  loadLegacyDocument,
  loadLegacyEngine,
  renderLegacyDocument,
  resolveLegacyPath,
  samplePayload,
  type LegacyKind,
} from "../test/legacy-loader.ts";

const digest = (bytes: Uint8Array): string =>
  createHash("sha256").update(bytes).digest("hex");

const toText = (bytes: Uint8Array): string => Buffer.from(bytes).toString("latin1");

async function verifyDocument(kind: LegacyKind, profile: PdfProfile, override?: string): Promise<boolean> {
  const path = resolveLegacyPath(kind, override);
  if (!legacyReferenceExists(kind, override)) {
    console.log(`SKIPPED  ${kind}: no reference found at ${path}`);
    return true;
  }

  const legacy = await loadLegacyDocument(kind, override);
  const captured = await renderLegacyDocument(legacy, samplePayload());

  const legacyPages = legacy.helpers.paginateLines!(captured.lines);
  const kitPages = paginateLines(captured.lines as unknown as PdfLine[], profile);

  let identical = kitPages.length === legacyPages.length;
  for (let index = 0; identical && index < legacyPages.length; index += 1) {
    identical =
      buildPageContentStream(kitPages[index]!, profile) ===
      legacy.helpers.buildPageContentStream!(legacyPages[index]!);
  }

  const kitBytes = assemblePdf(kitPages, { profile });

  console.log(`reference : ${path}`);
  console.log(`legacy    : ${captured.bytes.length} bytes  sha256 ${digest(captured.bytes)}`);
  console.log(`pdf-kit   : ${kitBytes.length} bytes  sha256 ${digest(kitBytes)}`);

  if (!identical || kitBytes.length !== captured.bytes.length || toText(kitBytes) !== toText(captured.bytes)) {
    console.error(`MISMATCH  ${kind}: the kit output differs from the reference`);
    return false;
  }

  console.log(`OK        ${kind}: byte-for-byte identical`);
  return true;
}

async function verifyEngine(kind: LegacyKind, profile: PdfProfile): Promise<boolean> {
  const path = resolveLegacyPath(kind);
  if (!legacyReferenceExists(kind)) {
    console.log(`SKIPPED  ${kind}: no reference found at ${path}`);
    return true;
  }

  const legacy = await loadLegacyEngine(kind);
  const push = legacy.helpers.pushWrappedLines ?? legacy.helpers.pushText;
  if (!push) {
    console.log(`SKIPPED  ${kind}: the reference exposes no text helper`);
    return true;
  }

  const legacyLines: unknown[] = [];
  const kitLines: PdfLine[] = [];
  for (let index = 0; index < 40; index += 1) {
    push(legacyLines, `Sample row ${index + 1}`, { size: 10, leading: 14 });
    pushWrappedLines(kitLines, `Sample row ${index + 1}`, { size: 10, leading: 14 }, profile);
  }

  const legacyPages = legacy.helpers.paginateLines!(legacyLines);
  const kitPages = paginateLines(kitLines, profile);

  let identical = kitPages.length === legacyPages.length;
  for (let index = 0; identical && index < legacyPages.length; index += 1) {
    identical =
      buildPageContentStream(kitPages[index]!, profile) ===
      legacy.helpers.buildPageContentStream!(legacyPages[index]!);
  }

  if (!identical) {
    console.error(`MISMATCH  ${kind}: the layout engine differs from the reference`);
    return false;
  }

  console.log(`OK        ${kind}: layout engine matches the reference`);
  return true;
}

const override = process.argv[2];

const results = [
  await verifyDocument("prescription", PDF_PROFILES.clinical, override),
  await verifyEngine("invoice", PDF_PROFILES.invoice),
  await verifyEngine("receipt", PDF_PROFILES.receipt),
];

if (results.some((result) => !result)) {
  process.exit(1);
}

console.log("\nAll available parity checks passed.");
