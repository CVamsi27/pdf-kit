import assert from "node:assert/strict";
import test from "node:test";

import {
  assemblePdf,
  buildPageContentStream,
  paginateLines,
  PDF_PROFILES,
  type PdfLine,
} from "../src/index.ts";
import {
  legacyReferenceExists,
  loadLegacyDocument,
  renderLegacyDocument,
  resolveLegacyPath,
  samplePayload,
} from "./legacy-loader.ts";

function toText(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString("latin1");
}

test("the kit reproduces the legacy prescription generator byte-for-byte", async (t) => {
  if (!legacyReferenceExists("prescription")) {
    t.skip(`no prescription reference available at ${resolveLegacyPath("prescription")}`);
    return;
  }

  const legacy = await loadLegacyDocument("prescription");
  const captured = await renderLegacyDocument(legacy, samplePayload());

  const legacyPages = legacy.helpers.paginateLines!(captured.lines);
  const kitPages = paginateLines(captured.lines as unknown as PdfLine[], PDF_PROFILES.clinical);

  assert.equal(kitPages.length, legacyPages.length, "page count differs");

  for (let index = 0; index < legacyPages.length; index += 1) {
    assert.equal(
      buildPageContentStream(kitPages[index]!, PDF_PROFILES.clinical),
      legacy.helpers.buildPageContentStream!(legacyPages[index]!),
      `page ${index + 1} content stream differs`,
    );
  }

  const kitBytes = assemblePdf(kitPages, { profile: PDF_PROFILES.clinical });

  assert.equal(kitBytes.length, captured.bytes.length, "byte length differs");
  assert.equal(toText(kitBytes), toText(captured.bytes));
});

test("the byte-identical output still contains the expected document content", async (t) => {
  if (!legacyReferenceExists("prescription")) {
    t.skip(`no prescription reference available at ${resolveLegacyPath("prescription")}`);
    return;
  }

  const legacy = await loadLegacyDocument("prescription");
  const captured = await renderLegacyDocument(legacy, samplePayload());
  const text = toText(captured.bytes);

  assert.ok(text.startsWith("%PDF-1.4\n"));
  assert.ok(text.includes("xref"));
  assert.ok(text.trimEnd().endsWith("%%EOF"));
});
