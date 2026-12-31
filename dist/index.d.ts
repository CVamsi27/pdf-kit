/**
 * `@veillelabs/pdf-kit`
 *
 * A zero-dependency, deterministic PDF generator. The kit ships the layout
 * primitives that were previously duplicated across several applications
 * (prescription, invoice and receipt generators) plus a small document
 * builder that assembles them into PDF bytes.
 *
 * The output is byte-stable: the same profile and the same input always
 * produce the same bytes.
 */
export { countUnsupportedGlyphs, escapePdfString, toPdfAscii } from "./ascii.ts";
export { assemblePdf, latin1ByteLength, latin1ToBytes, type AssemblePdfOptions, type PageNumberOptions, } from "./assemble.ts";
export { PdfDocument, type PdfDocumentOptions } from "./document.ts";
export { HELVETICA_BOLD_WIDTHS, HELVETICA_WIDTHS, measureText, type MeasureTextOptions, } from "./fonts.ts";
export { pushRule, pushSpacer, pushText, pushWrappedLines } from "./lines.ts";
export { paginateLines } from "./layout.ts";
export { createProfile, DEFAULT_PROFILE, PDF_PROFILES } from "./profile.ts";
export { buildPageContentStream } from "./stream.ts";
export type { AsciiSubstitution, LineOptions, PdfFontRef, PdfLine, PdfProfile, TextGrouping, } from "./types.ts";
export { wrapText } from "./wrap.ts";
//# sourceMappingURL=index.d.ts.map