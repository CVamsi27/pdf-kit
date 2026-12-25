import assert from "node:assert/strict";
import test from "node:test";

import {
  buildPageContentStream,
  paginateLines,
  PDF_PROFILES,
  pushRule,
  pushSpacer,
  pushWrappedLines,
  toPdfAscii,
  wrapText,
  type PdfLine,
  type PdfProfile,
} from "../src/index.ts";
import {
  legacyReferenceExists,
  loadLegacyEngine,
  resolveLegacyPath,
  type LegacyKind,
} from "./legacy-loader.ts";

const KINDS: ReadonlyArray<{ kind: LegacyKind; profile: PdfProfile }> = [
  { kind: "prescription", profile: PDF_PROFILES.clinical },
  { kind: "invoice", profile: PDF_PROFILES.invoice },
  { kind: "receipt", profile: PDF_PROFILES.receipt },
];

const SAMPLES = [
  "Sample heading",
  "Sample body text with a few more words",
  "",
  "INR 1,234.50 due",
  "Multi\nline\ttext",
];

const LINE_OPTIONS: ReadonlyArray<{ text: string; options: Record<string, unknown> }> = [
  { text: "Sample heading", options: { font: "F2", size: 16, leading: 22 } },
  { text: "Sample body paragraph with a couple of words", options: { size: 9, leading: 13, indent: 8 } },
  { text: "Sample indented paragraph", options: { size: 10, leading: 14, indent: 6 } },
];

for (const { kind, profile } of KINDS) {
  test(`the ${kind} layout engine matches the kit`, async (t) => {
    if (!legacyReferenceExists(kind)) {
      t.skip(`no ${kind} reference available at ${resolveLegacyPath(kind)}`);
      return;
    }

    const legacy = await loadLegacyEngine(kind);
    const push = legacy.helpers.pushWrappedLines ?? legacy.helpers.pushText;
    assert.ok(push, "the legacy generator exposes no text helper");

    // Detect whether the legacy helper understands the divider flag instead of
    // hard-coding knowledge about the application.
    const probe: unknown[] = [];
    push(probe, "Probe", { dividerAfter: true });
    const supportsDivider = (probe.at(-1) as { dividerAfter?: boolean } | undefined)?.dividerAfter === true;

    const legacyLines: unknown[] = [];
    const kitLines: PdfLine[] = [];

    for (const entry of LINE_OPTIONS) {
      push(legacyLines, entry.text, entry.options);
      pushWrappedLines(kitLines, entry.text, entry.options, profile);
    }
    legacy.helpers.pushSpacer?.(legacyLines, 10);
    pushSpacer(kitLines, 10, profile);

    if (legacy.helpers.pushRule) {
      legacy.helpers.pushRule(legacyLines, 10);
      pushRule(kitLines, 10, profile);
    }

    const legacyPages = legacy.helpers.paginateLines!(legacyLines);
    const kitPages = paginateLines(kitLines, profile);

    assert.equal(kitPages.length, legacyPages.length, "page count differs");
    for (let index = 0; index < legacyPages.length; index += 1) {
      assert.equal(
        buildPageContentStream(kitPages[index]!, profile),
        legacy.helpers.buildPageContentStream!(legacyPages[index]!),
        `page ${index + 1} content stream differs`,
      );
    }

    if (supportsDivider) {
      const dividerLegacy: unknown[] = [];
      const dividerKit: PdfLine[] = [];
      push(dividerLegacy, "Sample heading", { size: 10, leading: 14, dividerAfter: true });
      pushWrappedLines(dividerKit, "Sample heading", { size: 10, leading: 14, dividerAfter: true }, profile);

      assert.equal(
        buildPageContentStream(dividerKit, profile),
        legacy.helpers.buildPageContentStream!(dividerLegacy),
        "divider rule differs",
      );
    }
  });

  test(`the ${kind} text helpers match the kit`, async (t) => {
    if (!legacyReferenceExists(kind)) {
      t.skip(`no ${kind} reference available at ${resolveLegacyPath(kind)}`);
      return;
    }

    const legacy = await loadLegacyEngine(kind);

    for (const sample of SAMPLES) {
      assert.equal(
        toPdfAscii(sample, profile),
        legacy.helpers.toPdfAscii!(sample),
        `ascii mismatch for ${JSON.stringify(sample)}`,
      );

      for (const size of [8, 9, 10, 16]) {
        for (const indent of [0, 8]) {
          assert.deepEqual(
            wrapText(sample, size, indent, profile),
            legacy.helpers.wrapText!(sample, size, indent),
            `wrap mismatch for ${JSON.stringify(sample)} @ ${size}pt / ${indent}pt`,
          );
        }
      }
    }
  });

  test(`the ${kind} pagination matches the kit`, async (t) => {
    if (!legacyReferenceExists(kind)) {
      t.skip(`no ${kind} reference available at ${resolveLegacyPath(kind)}`);
      return;
    }

    const legacy = await loadLegacyEngine(kind);
    const push = legacy.helpers.pushWrappedLines ?? legacy.helpers.pushText!;

    const legacyLines: unknown[] = [];
    const kitLines: PdfLine[] = [];
    for (let index = 0; index < 120; index += 1) {
      push(legacyLines, `Sample row ${index + 1}`, { size: 10, leading: 14 });
      pushWrappedLines(kitLines, `Sample row ${index + 1}`, { size: 10, leading: 14 }, profile);

      legacy.helpers.pushSpacer?.(legacyLines, 4);
      pushSpacer(kitLines, 4, profile);
    }

    const legacyPages = legacy.helpers.paginateLines!(legacyLines);
    const kitPages = paginateLines(kitLines, profile);

    assert.ok(legacyPages.length > 1, "expected the reference to paginate over several pages");
    assert.equal(kitPages.length, legacyPages.length, "page count differs");

    for (let index = 0; index < legacyPages.length; index += 1) {
      assert.equal(
        buildPageContentStream(kitPages[index]!, profile),
        legacy.helpers.buildPageContentStream!(legacyPages[index]!),
        `page ${index + 1} content stream differs`,
      );
    }
  });
}
