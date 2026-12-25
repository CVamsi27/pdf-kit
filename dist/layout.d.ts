import type { PdfLine, PdfProfile } from "./types.ts";
/**
 * Split a flat list of lines into pages.
 *
 * A page is closed as soon as the next line would place its baseline below
 * the profile bottom margin.
 *
 * @param lines - flat list of lines
 * @param profile - profile providing the page geometry
 */
export declare function paginateLines(lines: readonly PdfLine[], profile?: PdfProfile): PdfLine[][];
//# sourceMappingURL=layout.d.ts.map