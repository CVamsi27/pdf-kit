import type { PdfFontRef, PdfLine, PdfProfile } from "./types.ts";
/** Options for the optional page-number footer. */
export interface PageNumberOptions {
    /**
     * Footer label. `{page}` and `{total}` are replaced with the page index and
     * the total page count. Defaults to `"Page {page} of {total}"`.
     */
    readonly format?: string;
    readonly font?: PdfFontRef;
    readonly size?: number;
    /** Anchor x coordinate, interpreted according to `align`. */
    readonly x?: number;
    /** Baseline of the footer, in points. */
    readonly y?: number;
    readonly align?: "left" | "center" | "right";
}
/** Options accepted by {@link assemblePdf}. */
export interface AssemblePdfOptions {
    readonly profile?: PdfProfile;
    readonly pageNumbers?: PageNumberOptions;
}
/**
 * Number of bytes a string occupies when encoded as latin1.
 *
 * latin1 maps every UTF-16 code unit to exactly one byte, so the string
 * length is the byte length.
 */
export declare function latin1ByteLength(value: string): number;
/**
 * Encode a string as latin1 bytes.
 *
 * Equivalent to `Buffer.from(value, "latin1")` but without depending on the
 * Node.js Buffer global.
 */
export declare function latin1ToBytes(value: string): Uint8Array;
/**
 * Assemble paginated lines into a complete PDF file.
 *
 * The object layout matches the classic hand-rolled generators:
 *
 * - `1` catalog, `2` page tree, `3` Helvetica, `4` Helvetica-Bold,
 * - `5, 6, 7, ...` alternating page and content-stream objects.
 *
 * @param pages - pages produced by `paginateLines`
 * @param options - assembly options
 */
export declare function assemblePdf(pages: readonly (readonly PdfLine[])[], options?: AssemblePdfOptions): Uint8Array;
//# sourceMappingURL=assemble.d.ts.map