import type { PdfProfile } from "./types.ts";
/**
 * Wrap a string into a list of lines that fit the profile content width.
 *
 * The algorithm is intentionally simple and deterministic: the text is folded
 * to ASCII, split on whitespace and greedily packed. Words longer than the
 * computed limit are hard-split.
 *
 * @param raw - text to wrap
 * @param fontSize - font size used for the width estimate
 * @param indent - horizontal indent, subtracted from the usable width
 * @param profile - profile providing the wrapping knobs
 */
export declare function wrapText(raw: string, fontSize: number, indent?: number, profile?: PdfProfile): string[];
//# sourceMappingURL=wrap.d.ts.map