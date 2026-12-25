import assert from "node:assert/strict";
import test from "node:test";

import { assemblePdf, PDF_PROFILES, PdfDocument } from "../src/index.ts";

function toText(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString("latin1");
}

test("the document builder emits a valid PDF skeleton", () => {
  const doc = new PdfDocument({ profile: PDF_PROFILES.clinical });
  doc.text("SAMPLE CARE CLINIC", { font: "F2", size: 16, leading: 22 });
  doc.spacer(10);
  doc.text("Patient: Sample Patient", { dividerAfter: true });

  const text = toText(doc.toBytes());

  assert.ok(text.startsWith("%PDF-1.4\n"));
  assert.ok(text.includes("<< /Type /Catalog /Pages 2 0 R >>"));
  assert.ok(text.includes("<< /Type /Pages /Kids [5 0 R] /Count 1 >>"));
  assert.ok(text.includes("/BaseFont /Helvetica >>"));
  assert.ok(text.includes("/BaseFont /Helvetica-Bold >>"));
  assert.ok(text.includes("/MediaBox [0 0 612 792]"));
  assert.ok(text.includes("xref"));
  assert.ok(text.trimEnd().endsWith("%%EOF"));
});

test("the document builder keeps the collected lines available", () => {
  const doc = new PdfDocument();
  doc.text("one");
  doc.rawText("two");
  doc.rule();
  doc.spacer();

  assert.equal(doc.lines.length, 4);
  assert.equal(doc.lines[0]?.text, "one");
  assert.equal(doc.lines[1]?.noWrap, true);
  assert.equal(doc.lines[2]?.kind, "rule");
});

test("the document builder paginates long documents", () => {
  const doc = new PdfDocument({ profile: PDF_PROFILES.clinical });
  for (let index = 0; index < 200; index += 1) {
    doc.text(`Line ${index + 1}`);
  }

  assert.ok(doc.pages().length > 1);
  assert.ok(toText(doc.toBytes()).includes("/Count 3") || doc.pages().length >= 3);
});

test("the document builder can add a page-number footer", () => {
  const doc = new PdfDocument({
    profile: PDF_PROFILES.clinical,
    pageNumbers: { format: "Page {page} of {total}" },
  });
  for (let index = 0; index < 200; index += 1) {
    doc.text(`Line ${index + 1}`);
  }

  const text = toText(doc.toBytes());
  const pages = doc.pages().length;

  assert.ok(text.includes("(Page 1 of "));
  assert.ok(text.includes(`) Tj`));
  assert.ok(text.includes(`Page ${pages} of ${pages}`));
});

test("an empty document falls back to the profile fallback lines", () => {
  const doc = new PdfDocument({ profile: PDF_PROFILES.clinical });
  assert.equal(doc.pages().length, 1);
  assert.equal(doc.pages()[0]?.[0]?.text, "Digital Prescription");
  assert.ok(toText(doc.toBytes()).includes("(Digital Prescription) Tj"));
});

test("assemblePdf numbers the page and content objects like the legacy generators", () => {
  const doc = new PdfDocument({ profile: PDF_PROFILES.clinical });
  doc.text("one");
  doc.text("two");

  const text = toText(assemblePdf(doc.pages(), { profile: PDF_PROFILES.clinical }));

  assert.ok(text.includes("5 0 obj\n<< /Type /Page"));
  assert.ok(text.includes("6 0 obj\n<< /Length"));
  assert.ok(text.includes("trailer\n<< /Size 7 /Root 1 0 R >>"));
});

test("the document builder measures text with the built-in Helvetica metrics", () => {
  const doc = new PdfDocument();
  assert.equal(doc.measure("Hello"), 22.78);
  assert.equal(doc.measure("Hello", "F2"), 24.45);
});
