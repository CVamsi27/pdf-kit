import assert from "node:assert/strict";
import test from "node:test";

import {
  DEFAULT_PROFILE,
  escapePdfString,
  PDF_PROFILES,
  toPdfAscii,
} from "../src/index.ts";

test("toPdfAscii folds currency symbols per profile", () => {
  assert.equal(toPdfAscii("INR 100", PDF_PROFILES.clinical), "INR 100");
  assert.equal(toPdfAscii("\u20B9 100", PDF_PROFILES.clinical), "INR  100");
  assert.equal(toPdfAscii("\u20B9 100", PDF_PROFILES.invoice), "INR  100");
  assert.equal(toPdfAscii("\u20AC 5", PDF_PROFILES.invoice), "EUR  5");
  assert.equal(toPdfAscii("\u00A3 5", PDF_PROFILES.receipt), "GBP  5");
  assert.equal(toPdfAscii("90\u00B0", PDF_PROFILES.clinical), "90 deg ");
});

test("toPdfAscii collapses whitespace and strips remaining non-ASCII", () => {
  assert.equal(toPdfAscii("a\r\n\tb", PDF_PROFILES.clinical), "a b");
  assert.equal(toPdfAscii("na\u00EFve", PDF_PROFILES.clinical), "na ve");
  assert.equal(toPdfAscii("tab\there", DEFAULT_PROFILE), "tab here");
});

test("toPdfAscii folds every profile the same way for plain ASCII", () => {
  for (const profile of [
    PDF_PROFILES.clinical,
    PDF_PROFILES.invoice,
    PDF_PROFILES.receipt,
  ]) {
    assert.equal(toPdfAscii("Plain ASCII 123", profile), "Plain ASCII 123");
  }
});

test("escapePdfString escapes backslashes and parentheses", () => {
  assert.equal(escapePdfString("a(b)c", PDF_PROFILES.clinical), "a\\(b\\)c");
  assert.equal(escapePdfString("back\\slash", PDF_PROFILES.clinical), "back\\\\slash");
  assert.equal(escapePdfString("(x)", PDF_PROFILES.clinical), "\\(x\\)");
  assert.equal(escapePdfString("plain", PDF_PROFILES.clinical), "plain");
});

test("countUnsupportedGlyphs counts Unicode code points after profile substitutions", async () => {
  const { countUnsupportedGlyphs } = await import("../src/index.ts");
  assert.equal(countUnsupportedGlyphs("₹20 → €1\nOK"), 0);
  assert.equal(countUnsupportedGlyphs("a🤍λ🤍"), 3);
  assert.equal(countUnsupportedGlyphs("λ", { ...DEFAULT_PROFILE, stripNonAscii: false }), 0);
  assert.equal(countUnsupportedGlyphs("λ", {
    ...DEFAULT_PROFILE, asciiSubstitutions: [{ match: "λ", replacement: "lambda" }],
  }), 0);
  assert.equal(toPdfAscii("a🤍λ🤍"), "a     ");
});
