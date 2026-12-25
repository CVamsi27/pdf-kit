import assert from "node:assert/strict";
import test from "node:test";

import {
  buildPageContentStream,
  PDF_PROFILES,
  pushRule,
  pushSpacer,
  pushWrappedLines,
  type PdfLine,
} from "../src/index.ts";

test("the clinical layout wraps the page in a single text object and draws dividers after it", () => {
  const lines: PdfLine[] = [];
  pushWrappedLines(lines, "Header", { font: "F2", size: 10, leading: 14, dividerAfter: true }, PDF_PROFILES.clinical);

  const stream = buildPageContentStream(lines, PDF_PROFILES.clinical);

  assert.ok(stream.startsWith("BT\n"));
  assert.ok(stream.includes("\nET\n"));
  assert.ok(stream.indexOf("ET") < stream.indexOf("0.75 w"), "rules must be drawn after the text object");
  assert.ok(stream.includes("0.75 w\n0.78 0.82 0.86 RG\n48 740 m 564 740 l S"));
});

test("the invoice layout strokes rules inline and resets the stroke colour", () => {
  const lines: PdfLine[] = [];
  pushRule(lines, 10, PDF_PROFILES.invoice);

  const stream = buildPageContentStream(lines, PDF_PROFILES.invoice);

  assert.ok(stream.includes("0.75 w 0.80 0.82 0.86 RG"));
  assert.ok(stream.includes("44 750 m 568 750 l S"));
  assert.ok(stream.includes("0 0 0 RG"));
});

test("the invoice layout wraps every text line in its own text object", () => {
  const lines: PdfLine[] = [];
  pushWrappedLines(lines, "First", { size: 9.5, leading: 13 }, PDF_PROFILES.invoice);
  pushWrappedLines(lines, "Second", { size: 9.5, leading: 13 }, PDF_PROFILES.invoice);

  const stream = buildPageContentStream(lines, PDF_PROFILES.invoice);

  assert.equal(stream.match(/^BT$/gm)?.length, 2);
  assert.equal(stream.match(/^ET$/gm)?.length, 2);
});

test("PDF special characters are escaped inside literal strings", () => {
  const lines: PdfLine[] = [];
  pushWrappedLines(lines, "Total (net) = 100% \\ due", { size: 10, leading: 14 }, PDF_PROFILES.clinical);

  const stream = buildPageContentStream(lines, PDF_PROFILES.clinical);

  assert.ok(stream.includes("(Total \\(net\\) = 100% \\\\ due) Tj"));
  assert.ok(!stream.includes("(Total (net)"));
});

test("spacers advance the cursor without emitting text", () => {
  const lines: PdfLine[] = [];
  pushSpacer(lines, 20, PDF_PROFILES.clinical);
  pushWrappedLines(lines, "After the spacer", { size: 10, leading: 14 }, PDF_PROFILES.clinical);

  const stream = buildPageContentStream(lines, PDF_PROFILES.clinical);

  // The spacer consumes the first slot (746) without drawing anything, so the
  // text below it starts 20 points lower.
  assert.ok(stream.includes("1 0 0 1 48 726 Tm"));
  assert.equal(stream.match(/\) Tj/g)?.length, 1);
});
