import assert from "node:assert/strict";
import test from "node:test";

import {
  PDF_PROFILES,
  pushRule,
  pushSpacer,
  pushText,
  pushWrappedLines,
  type PdfLine,
} from "../src/index.ts";

test("pushWrappedLines pushes one line per wrapped row", () => {
  const lines: PdfLine[] = [];
  pushWrappedLines(lines, "A short line", {}, PDF_PROFILES.clinical);

  assert.equal(lines.length, 1);
  assert.equal(lines[0]?.text, "A short line");
  assert.equal(lines[0]?.font, "F1");
  assert.equal(lines[0]?.size, 10);
  assert.equal(lines[0]?.leading, 14);
  assert.equal(lines[0]?.indent, 0);
});

test("pushWrappedLines only flags the last row with dividerAfter", () => {
  const lines: PdfLine[] = [];
  pushWrappedLines(
    lines,
    "A sentence that is long enough to be wrapped over more than a single row of the printable page content area.",
    { dividerAfter: true },
    PDF_PROFILES.clinical,
  );

  assert.ok(lines.length > 1);
  assert.equal(lines.at(-1)?.dividerAfter, true);
  for (const line of lines.slice(0, -1)) {
    assert.equal(line.dividerAfter, false);
  }
});

test("pushWrappedLines honours the profile defaults of the invoice layout", () => {
  const lines: PdfLine[] = [];
  pushWrappedLines(lines, "Amount", {}, PDF_PROFILES.invoice);

  assert.equal(lines[0]?.size, 9.5);
  assert.equal(lines[0]?.leading, 14);
});

test("pushWrappedLines keeps a noWrap payload on a single sanitised line", () => {
  const lines: PdfLine[] = [];
  pushWrappedLines(lines, "  statutory\u20B9declaration  ", { noWrap: true }, PDF_PROFILES.invoice);

  assert.equal(lines.length, 1);
  assert.equal(lines[0]?.text, "statutoryINR declaration");
  assert.equal(lines[0]?.noWrap, true);
});

test("pushText wraps by default and only stays raw when asked", () => {
  const wrapped: PdfLine[] = [];
  pushText(wrapped, "one two three", {}, PDF_PROFILES.invoice);
  assert.ok(wrapped.length >= 1);
  assert.equal(wrapped[0]?.leading, 14);

  const raw: PdfLine[] = [];
  pushText(raw, "one two three", { noWrap: true }, PDF_PROFILES.invoice);
  assert.equal(raw.length, 1);
  assert.equal(raw[0]?.text, "one two three");
});

test("pushSpacer advances the cursor without emitting text", () => {
  const lines: PdfLine[] = [];
  pushSpacer(lines, 10, PDF_PROFILES.clinical);

  assert.equal(lines.length, 1);
  assert.equal(lines[0]?.text, "");
  assert.equal(lines[0]?.size, 8);
  assert.equal(lines[0]?.leading, 10);
});

test("pushRule marks the line as a rule", () => {
  const lines: PdfLine[] = [];
  pushRule(lines, 10, PDF_PROFILES.invoice);

  assert.equal(lines.length, 1);
  assert.equal(lines[0]?.kind, "rule");
  assert.equal(lines[0]?.text, "");
  assert.equal(lines[0]?.leading, 10);
});
