import assert from "node:assert/strict";
import test from "node:test";

import {
  paginateLines,
  PDF_PROFILES,
  pushSpacer,
  pushWrappedLines,
  type PdfLine,
} from "../src/index.ts";

function buildLines(count: number): PdfLine[] {
  const lines: PdfLine[] = [];
  for (let index = 0; index < count; index += 1) {
    pushWrappedLines(lines, `Row number ${index + 1}`, { leading: 14 }, PDF_PROFILES.clinical);
    pushSpacer(lines, 4, PDF_PROFILES.clinical);
  }
  return lines;
}

test("paginateLines keeps short documents on a single page", () => {
  const pages = paginateLines(buildLines(3), PDF_PROFILES.clinical);
  assert.equal(pages.length, 1);
});

test("paginateLines splits long documents into multiple pages", () => {
  const pages = paginateLines(buildLines(120), PDF_PROFILES.clinical);

  assert.ok(pages.length > 1, "expected more than one page");

  const totalLines = pages.reduce((sum, page) => sum + page.length, 0);
  assert.equal(totalLines, 240);
});

test("paginateLines never lets a baseline fall below the bottom margin", () => {
  const profile = PDF_PROFILES.clinical;
  const pages = paginateLines(buildLines(80), profile);

  for (const page of pages) {
    let baseline = profile.topY;
    page.forEach((line, index) => {
      // Every line but the last one on a page must leave room for its
      // successor; the last line is the one that triggers the page break.
      if (index < page.length - 1) {
        assert.ok(
          baseline - line.leading >= profile.bottomY,
          `baseline ${baseline - line.leading} is below the bottom margin ${profile.bottomY}`,
        );
      }
      baseline -= line.leading;
    });
  }
});

test("paginateLines falls back to the profile fallback lines for empty documents", () => {
  assert.deepEqual(paginateLines([], PDF_PROFILES.clinical), [
    [{ text: "Digital Prescription", font: "F2", size: 14, leading: 18 }],
  ]);
  assert.deepEqual(paginateLines([], PDF_PROFILES.invoice), [[]]);
  assert.deepEqual(paginateLines([], PDF_PROFILES.receipt), [
    [{ text: "ScopeLock Certificate", font: "F2", size: 14, leading: 18 }],
  ]);
});
