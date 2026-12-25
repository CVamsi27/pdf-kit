import assert from "node:assert/strict";
import test from "node:test";

import { PDF_PROFILES, wrapText } from "../src/index.ts";

test("wrapText returns a single empty line for blank input", () => {
  assert.deepEqual(wrapText("", 10, 0, PDF_PROFILES.clinical), [""]);
  assert.deepEqual(wrapText("    ", 10, 0, PDF_PROFILES.clinical), [""]);
});

test("wrapText packs words greedily and hard-splits overlong words", () => {
  const lines = wrapText("alpha beta gamma", 10, 0, PDF_PROFILES.clinical);
  assert.deepEqual(lines, ["alpha beta gamma"]);

  const longWord = "x".repeat(120);
  const hardSplit = wrapText(longWord, 10, 0, PDF_PROFILES.clinical);
  assert.ok(hardSplit.length > 1);
  assert.equal(hardSplit.join(""), longWord);
});

test("wrapText keeps every row inside the computed character limit", () => {
  const lines = wrapText(
    "Sample body paragraph with a couple of words that have to be wrapped because it is longer than a single row",
    10,
    0,
    PDF_PROFILES.clinical,
  );

  assert.ok(lines.length > 1);
  for (const line of lines) {
    assert.ok(line.length <= 95, `row longer than the limit: ${line}`);
  }
});

test("wrapText folds the text before measuring it", () => {
  assert.deepEqual(wrapText("\u20B9 1,234.50", 10, 0, PDF_PROFILES.clinical), [
    "INR 1,234.50",
  ]);
});
