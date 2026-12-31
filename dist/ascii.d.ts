import type { PdfProfile } from "./types.ts";
/** Count code points the final ASCII filter would replace, without returning the source text. */
export declare function countUnsupportedGlyphs(raw: string, profile?: PdfProfile): number;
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
export declare function toPdfAscii(raw: string, profile?: PdfProfile): string;
/**
 * Escape a string for use inside a PDF literal string `( ... )`.
 *
 * Backslashes, parentheses and line breaks are escaped; the text is folded to
 * ASCII first.
 */
export declare function escapePdfString(value: string, profile?: PdfProfile): string;
//# sourceMappingURL=ascii.d.ts.map