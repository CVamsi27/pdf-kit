import { DEFAULT_PROFILE } from "./profile.ts";
import type { PdfProfile } from "./types.ts";

function applyProfile(raw: string, profile: PdfProfile): string {
  let out = raw;

  for (const substitution of profile.asciiSubstitutions) {
    if (substitution.match.length === 0) continue;
    out = out.replaceAll(substitution.match, () => substitution.replacement);
  }

  if (profile.collapseWhitespace) {
    out = out.replace(/[\r\n\t]+/g, " ");
  }

  return out;
}

/** Count code points the final ASCII filter would replace, without returning the source text. */
export function countUnsupportedGlyphs(raw: string, profile: PdfProfile = DEFAULT_PROFILE): number {
  if (!profile.stripNonAscii) return 0;
  let count = 0;
  for (const character of applyProfile(raw, profile)) {
    if (character < " " || character > "~") count++;
  }
  return count;
}

/**
 * Fold a string into printable ASCII so it can be embedded in a PDF content
 * stream.
 *
 * The folding happens in three steps:
 *
 * 1. literal substitutions declared by the profile (currency symbols, dashes,
 *    bullets, arrows, ...),
 * 2. whitespace collapsing (`\r`, `\n`, `\t` runs become a single space),
 * 3. every remaining character outside `\x20-\x7E` becomes a space.
 *
 * @param raw - text to fold
 * @param profile - profile describing the substitutions to apply
 */
export function toPdfAscii(raw: string, profile: PdfProfile = DEFAULT_PROFILE): string {
  let out = applyProfile(raw, profile);

  if (profile.stripNonAscii) {
    out = out.replace(/[^\x20-\x7E]/g, " ");
  }

  return out;
}

/**
 * Escape a string for use inside a PDF literal string `( ... )`.
 *
 * Backslashes, parentheses and line breaks are escaped; the text is folded to
 * ASCII first.
 */
export function escapePdfString(value: string, profile: PdfProfile = DEFAULT_PROFILE): string {
  return toPdfAscii(value, profile)
    .replaceAll("\\", "\\\\")
    .replaceAll("(", "\\(")
    .replaceAll(")", "\\)");
}
