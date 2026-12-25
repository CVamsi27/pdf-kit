import assert from "node:assert/strict";
import test from "node:test";

import { HELVETICA_BOLD_WIDTHS, HELVETICA_WIDTHS, measureText } from "../src/index.ts";

test("the Helvetica metric tables cover printable ASCII", () => {
  for (let code = 32; code <= 126; code += 1) {
    const character = String.fromCharCode(code);
    assert.equal(typeof HELVETICA_WIDTHS[character], "number", `missing width for ${character}`);
    assert.equal(typeof HELVETICA_BOLD_WIDTHS[character], "number", `missing width for ${character}`);
  }
  assert.equal(Object.keys(HELVETICA_WIDTHS).length, 95);
  assert.equal(Object.keys(HELVETICA_BOLD_WIDTHS).length, 95);
});

test("measureText returns the expected width for a known string", () => {
  // H 722 + e 556 + l 222 + l 222 + o 556 = 2278 / 1000 * 10
  assert.equal(measureText("Hello", { font: "F1", size: 10 }), 22.78);
  // H 722 + e 556 + l 278 + l 278 + o 611 = 2445 / 1000 * 10
  assert.equal(measureText("Hello", { font: "F2", size: 10 }), 24.45);
  assert.equal(measureText(" ", { font: "F1", size: 10 }), 2.78);
});

test("measureText scales linearly with the font size", () => {
  assert.equal(measureText("Invoice", { size: 10 }), measureText("Invoice", { size: 20 }) / 2);
});

test("measureText measures the folded text, not the raw text", () => {
  // "\u20B9 100" folds to "INR  100" before measuring.
  assert.equal(measureText("\u20B9 100", { size: 10 }), 39.46);
});

test("measureText falls back to a default width for unknown glyphs", () => {
  assert.ok(measureText("\u0000", { size: 10 }) > 0);
});
