import type { PdfFontRef, PdfProfile } from "./types.ts";
/**
 * Glyph widths of the standard Helvetica font, in 1/1000 of the font size.
 *
 * Only printable ASCII is covered; the PDF base-14 fonts are single byte
 * encoded, so anything outside this range cannot be rendered anyway.
 */
export declare const HELVETICA_WIDTHS: Readonly<Record<string, number>>;
/**
 * Glyph widths of the standard Helvetica-Bold font, in 1/1000 of the font size.
 */
export declare const HELVETICA_BOLD_WIDTHS: Readonly<Record<string, number>>;
/** Options accepted by {@link measureText}. */
export interface MeasureTextOptions {
    readonly font?: PdfFontRef;
    readonly size?: number;
    /** Profile used to fold the text before measuring it. */
    readonly profile?: PdfProfile;
}
/**
 * Measure the width of a text run in points.
 *
 * The text is folded to ASCII with the profile first, so the measurement
 * matches what the content stream will actually draw.
 */
export declare function measureText(text: string, options?: MeasureTextOptions): number;
//# sourceMappingURL=fonts.d.ts.map