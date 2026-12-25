import { type PageNumberOptions } from "./assemble.ts";
import type { LineOptions, PdfFontRef, PdfLine, PdfProfile } from "./types.ts";
/** Options accepted by the {@link PdfDocument} constructor. */
export interface PdfDocumentOptions {
    /** Layout profile. Defaults to {@link DEFAULT_PROFILE}. */
    readonly profile?: PdfProfile;
    /** Optional page-number footer. */
    readonly pageNumbers?: PageNumberOptions;
}
/**
 * A small builder that collects lines and renders them into a PDF.
 *
 * @example
 * ```ts
 * const doc = new PdfDocument({ profile: PDF_PROFILES.clinical });
 * doc.text("SAMPLE CARE CLINIC", { font: "F2", size: 16, leading: 22 });
 * doc.spacer(10);
 * doc.text("Patient: Sample Patient", { dividerAfter: true });
 * const bytes = doc.toBytes();
 * ```
 */
export declare class PdfDocument {
    #private;
    constructor(options?: PdfDocumentOptions);
    /** The profile used by this document. */
    get profile(): PdfProfile;
    /** The lines collected so far. */
    get lines(): readonly PdfLine[];
    /** Append one or more wrapped text lines. */
    text(content: string, options?: LineOptions): this;
    /** Append a single unwrapped text line (kept verbatim on one line). */
    rawText(content: string, options?: LineOptions): this;
    /** Append a horizontal rule line. */
    rule(leading?: number): this;
    /** Append a vertical spacer. */
    spacer(leading?: number): this;
    /** Append pre-built lines. */
    add(lines: readonly PdfLine[]): this;
    /** Split the collected lines into pages. */
    pages(): PdfLine[][];
    /** Measure a text run in points using the built-in Helvetica metrics. */
    measure(content: string, font?: PdfFontRef, size?: number): number;
    /** Render the document into PDF bytes. */
    toBytes(): Uint8Array;
}
//# sourceMappingURL=document.d.ts.map