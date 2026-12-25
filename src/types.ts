/**
 * Shared types for the PDF kit.
 *
 * Everything here is data-only so that consumers can describe a document
 * without depending on the implementation modules.
 */

/**
 * Font resource reference emitted into the PDF `/Resources /Font` dictionary.
 *
 * - `F1` -> Helvetica (regular)
 * - `F2` -> Helvetica-Bold
 */
export type PdfFontRef = "F1" | "F2";

/**
 * A single laid-out line inside a page content stream.
 *
 * `kind` is optional: lines without it are treated as text lines. The field
 * exists so that rule lines can travel inside the same flat list that text
 * lines use (the "invoice" style layout).
 */
export interface PdfLine {
  /** `"rule"` draws a stroked horizontal line instead of text. */
  readonly kind?: "text" | "rule";
  /** Text payload. Empty for spacers and rules. */
  readonly text: string;
  /** Font resource used to draw `text`. */
  readonly font: PdfFontRef;
  /** Font size in points. */
  readonly size: number;
  /** Vertical advance in points. */
  readonly leading: number;
  /** Horizontal offset from the left page margin, in points. */
  readonly indent?: number;
  /** When true a horizontal rule is drawn just below this line. */
  readonly dividerAfter?: boolean;
  /** Marks a line that must never be wrapped. */
  readonly noWrap?: boolean;
}

/** Options accepted by the line-pushing helpers. */
export interface LineOptions {
  readonly font?: PdfFontRef;
  readonly size?: number;
  readonly leading?: number;
  readonly indent?: number;
  readonly dividerAfter?: boolean;
  readonly noWrap?: boolean;
}

/**
 * A literal -> ASCII substitution applied by {@link toPdfAscii} before text
 * reaches the PDF.
 */
export interface AsciiSubstitution {
  /** The literal (non-ASCII) sequence to replace. */
  readonly match: string;
  /** The ASCII replacement. */
  readonly replacement: string;
}

/**
 * How text objects are grouped inside a page content stream.
 *
 * - `"block"` wraps every text run of the page in a single `BT`/`ET` pair
 *   (the "prescription" / "receipt" layout).
 * - `"per-line"` wraps each text line in its own `BT`/`ET` pair, which lets
 *   rules be stroked between text runs (the "invoice" layout).
 */
export type TextGrouping = "block" | "per-line";

/**
 * A complete set of layout and typography knobs.
 *
 * A profile fully determines the bytes of a generated document, which is what
 * makes the kit able to reproduce legacy generators byte-for-byte.
 */
export interface PdfProfile {
  // ---- page geometry (points) ----
  readonly pageWidth: number;
  readonly pageHeight: number;
  readonly marginX: number;
  /** Baseline of the first line on a page. */
  readonly topY: number;
  /** Lowest baseline a line may occupy before the page is closed. */
  readonly bottomY: number;

  // ---- ascii folding ----
  readonly asciiSubstitutions: readonly AsciiSubstitution[];
  /** Collapse `\r`, `\n` and `\t` runs into a single space. */
  readonly collapseWhitespace: boolean;
  /** Replace every remaining non-printable-ASCII character with a space. */
  readonly stripNonAscii: boolean;

  // ---- line wrapping ----
  /** Average glyph width as a fraction of the font size. */
  readonly charWidthFactor: number;
  /** Lower bound for the maximum number of characters per line. */
  readonly minChars: number;
  /** Lower bound for the usable content width, in points. */
  readonly minUsableWidth: number;

  // ---- typography defaults ----
  readonly defaultFont: PdfFontRef;
  readonly defaultSize: number;
  /** Leading = `round(size * leadingFactor)` unless given explicitly. */
  readonly leadingFactor: number;

  // ---- content stream ----
  readonly textGrouping: TextGrouping;
  readonly strokeWidth: number;
  readonly strokeColor: readonly [number, number, number];
  /** Emit `w` and `RG` as one operator instead of two. */
  readonly combineStrokeOps: boolean;
  /** Reset the stroke colour to black after a rule. */
  readonly resetStrokeColor: boolean;
  /** Vertical offset applied to inline rule lines. */
  readonly inlineRuleOffset: number;
  /** Divider offset = `round(leading * dividerOffsetRatio)` below the baseline. */
  readonly dividerOffsetRatio: number;

  // ---- pagination ----
  /** Lines used when the document has no content at all. */
  readonly fallbackLines: readonly PdfLine[];
}
