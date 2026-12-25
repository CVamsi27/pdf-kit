import { assemblePdf } from "./assemble.js";
import { measureText } from "./fonts.js";
import { pushRule, pushSpacer, pushWrappedLines } from "./lines.js";
import { paginateLines } from "./layout.js";
import { DEFAULT_PROFILE } from "./profile.js";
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
export class PdfDocument {
    #profile;
    #pageNumbers;
    #lines = [];
    constructor(options = {}) {
        this.#profile = options.profile ?? DEFAULT_PROFILE;
        this.#pageNumbers = options.pageNumbers;
    }
    /** The profile used by this document. */
    get profile() {
        return this.#profile;
    }
    /** The lines collected so far. */
    get lines() {
        return this.#lines;
    }
    /** Append one or more wrapped text lines. */
    text(content, options = {}) {
        pushWrappedLines(this.#lines, content, options, this.#profile);
        return this;
    }
    /** Append a single unwrapped text line (kept verbatim on one line). */
    rawText(content, options = {}) {
        pushWrappedLines(this.#lines, content, { ...options, noWrap: true }, this.#profile);
        return this;
    }
    /** Append a horizontal rule line. */
    rule(leading = 10) {
        pushRule(this.#lines, leading, this.#profile);
        return this;
    }
    /** Append a vertical spacer. */
    spacer(leading = 8) {
        pushSpacer(this.#lines, leading, this.#profile);
        return this;
    }
    /** Append pre-built lines. */
    add(lines) {
        this.#lines.push(...lines);
        return this;
    }
    /** Split the collected lines into pages. */
    pages() {
        return paginateLines(this.#lines, this.#profile);
    }
    /** Measure a text run in points using the built-in Helvetica metrics. */
    measure(content, font = "F1", size = this.#profile.defaultSize) {
        return measureText(content, { font, size, profile: this.#profile });
    }
    /** Render the document into PDF bytes. */
    toBytes() {
        return assemblePdf(this.pages(), {
            profile: this.#profile,
            pageNumbers: this.#pageNumbers,
        });
    }
}
//# sourceMappingURL=document.js.map