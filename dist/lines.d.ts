import type { LineOptions, PdfLine, PdfProfile } from "./types.ts";
/**
 * Push one or more wrapped text lines onto `target`.
 *
 * When `options.noWrap` is set a single sanitised line is pushed instead of a
 * wrapped block.
 *
 * @param target - line buffer to append to
 * @param text - text to lay out
 * @param options - per-call typography overrides
 * @param profile - profile providing the defaults
 */
export declare function pushWrappedLines(target: PdfLine[], text: string, options?: LineOptions, profile?: PdfProfile): void;
/**
 * Push text onto `target` using the invoice-style helper name.
 *
 * Behaviour is identical to {@link pushWrappedLines}; the profile decides the
 * default size and leading factor, so the `invoice` profile yields the
 * invoice-style defaults (9.5pt, leading `round(size * 1.45)`).
 */
export declare function pushText(target: PdfLine[], text: string, options?: LineOptions, profile?: PdfProfile): void;
/**
 * Push a vertical spacer onto `target`.
 *
 * The spacer occupies no text but still advances the cursor by `leading`.
 */
export declare function pushSpacer(target: PdfLine[], leading?: number, profile?: PdfProfile): void;
/**
 * Push a horizontal rule line onto `target`.
 *
 * Rule lines are stroked by the content stream builder; they never carry text.
 */
export declare function pushRule(target: PdfLine[], leading?: number, profile?: PdfProfile): void;
//# sourceMappingURL=lines.d.ts.map