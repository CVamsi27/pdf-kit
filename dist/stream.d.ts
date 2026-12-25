import type { PdfLine, PdfProfile } from "./types.ts";
/**
 * Build the content stream of a single page.
 *
 * Two text groupings are supported:
 *
 * - `"block"` emits one `BT`/`ET` pair around the whole page (the prescription
 *   and receipt layout),
 * - `"per-line"` emits one `BT`/`ET` pair per text line, which allows rules to
 *   be stroked between text runs (the invoice layout).
 *
 * Divider rules (lines flagged with `dividerAfter`) are always drawn in a
 * trailing pass so that they never interrupt a text object.
 *
 * @param pageLines - lines of the page
 * @param profile - profile providing geometry and stream knobs
 */
export declare function buildPageContentStream(pageLines: readonly PdfLine[], profile?: PdfProfile): string;
//# sourceMappingURL=stream.d.ts.map