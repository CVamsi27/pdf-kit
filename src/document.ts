import { assemblePdf, type PageNumberOptions } from "./assemble.ts";
import { measureText } from "./fonts.ts";
import { pushRule, pushSpacer, pushWrappedLines } from "./lines.ts";
import { paginateLines } from "./layout.ts";
import { DEFAULT_PROFILE } from "./profile.ts";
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
export class PdfDocument {
  readonly #profile: PdfProfile;
  readonly #pageNumbers: PageNumberOptions | undefined;
  readonly #lines: PdfLine[] = [];

  constructor(options: PdfDocumentOptions = {}) {
    this.#profile = options.profile ?? DEFAULT_PROFILE;
    this.#pageNumbers = options.pageNumbers;
  }

  /** The profile used by this document. */
  get profile(): PdfProfile {
    return this.#profile;
  }

  /** The lines collected so far. */
  get lines(): readonly PdfLine[] {
    return this.#lines;
  }

  /** Append one or more wrapped text lines. */
  text(content: string, options: LineOptions = {}): this {
    pushWrappedLines(this.#lines, content, options, this.#profile);
    return this;
  }

  /** Append a single unwrapped text line (kept verbatim on one line). */
  rawText(content: string, options: LineOptions = {}): this {
    pushWrappedLines(this.#lines, content, { ...options, noWrap: true }, this.#profile);
    return this;
  }

  /** Append a horizontal rule line. */
  rule(leading = 10): this {
    pushRule(this.#lines, leading, this.#profile);
    return this;
  }

  /** Append a vertical spacer. */
  spacer(leading = 8): this {
    pushSpacer(this.#lines, leading, this.#profile);
    return this;
  }

  /** Append pre-built lines. */
  add(lines: readonly PdfLine[]): this {
    this.#lines.push(...lines);
    return this;
  }

  /** Split the collected lines into pages. */
  pages(): PdfLine[][] {
    return paginateLines(this.#lines, this.#profile);
  }

  /** Measure a text run in points using the built-in Helvetica metrics. */
  measure(content: string, font: PdfFontRef = "F1", size = this.#profile.defaultSize): number {
    return measureText(content, { font, size, profile: this.#profile });
  }

  /** Render the document into PDF bytes. */
  toBytes(): Uint8Array {
    return assemblePdf(this.pages(), {
      profile: this.#profile,
      pageNumbers: this.#pageNumbers,
    });
  }
}
