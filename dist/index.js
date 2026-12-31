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
export { countUnsupportedGlyphs, escapePdfString, toPdfAscii } from "./ascii.js";
export { assemblePdf, latin1ByteLength, latin1ToBytes, } from "./assemble.js";
export { PdfDocument } from "./document.js";
export { HELVETICA_BOLD_WIDTHS, HELVETICA_WIDTHS, measureText, } from "./fonts.js";
export { pushRule, pushSpacer, pushText, pushWrappedLines } from "./lines.js";
export { paginateLines } from "./layout.js";
export { createProfile, DEFAULT_PROFILE, PDF_PROFILES } from "./profile.js";
export { buildPageContentStream } from "./stream.js";
export { wrapText } from "./wrap.js";
//# sourceMappingURL=index.js.map