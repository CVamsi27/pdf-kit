import type { AsciiSubstitution, PdfLine, PdfProfile } from "./types.ts";

/**
 * Substitutions shared by every layout: dashes, bullets and arrows are folded
 * so that the content stream stays inside printable ASCII.
 */
const COMMON_SUBSTITUTIONS: readonly AsciiSubstitution[] = [
  { match: "\u2014", replacement: "--" },
  { match: "\u2013", replacement: "-" },
  { match: "\u2022", replacement: "-" },
  { match: "\u2192", replacement: "->" },
];

const RUPEE: AsciiSubstitution = { match: "\u20B9", replacement: "INR " };
const EURO: AsciiSubstitution = { match: "\u20AC", replacement: "EUR " };
const POUND: AsciiSubstitution = { match: "\u00A3", replacement: "GBP " };
const DEGREE: AsciiSubstitution = { match: "\u00B0", replacement: " deg " };
const CHECK: AsciiSubstitution = { match: "\u2713", replacement: "[x]" };
const WARNING: AsciiSubstitution = { match: "\u26A0", replacement: "[!]" };

/**
 * The kit defaults: US Letter, 48pt side margins, 0.54 average glyph width and
 * the union of every ASCII substitution the kit knows about.
 */
export const DEFAULT_PROFILE: PdfProfile = {
  pageWidth: 612,
  pageHeight: 792,
  marginX: 48,
  topY: 746,
  bottomY: 56,

  asciiSubstitutions: [
    RUPEE,
    EURO,
    POUND,
    DEGREE,
    ...COMMON_SUBSTITUTIONS,
    CHECK,
    WARNING,
  ],
  collapseWhitespace: true,
  stripNonAscii: true,

  charWidthFactor: 0.54,
  minChars: 24,
  minUsableWidth: 120,

  defaultFont: "F1",
  defaultSize: 10,
  leadingFactor: 1.4,

  textGrouping: "block",
  strokeWidth: 0.75,
  strokeColor: [0.78, 0.82, 0.86],
  combineStrokeOps: false,
  resetStrokeColor: false,
  inlineRuleOffset: 0,
  dividerOffsetRatio: 0.45,

  fallbackLines: [],
};

/**
 * Layout presets that reproduce the generators this package was extracted
 * from. Each preset is a complete profile, so switching preset is enough to
 * keep the produced bytes identical to the legacy implementation.
 */
export const PDF_PROFILES = {
  /**
   * Prescription layout (single `BT`/`ET` block, divider rules drawn after
   * the text block, rupee + degree folding).
   */
  clinical: {
    ...DEFAULT_PROFILE,
    asciiSubstitutions: [RUPEE, DEGREE, ...COMMON_SUBSTITUTIONS],
    fallbackLines: [{ text: "Digital Prescription", font: "F2", size: 14, leading: 18 }],
  },
  /**
   * Invoice layout (`BT`/`ET` per line, inline rules, currency folding).
   */
  invoice: {
    ...DEFAULT_PROFILE,
    marginX: 44,
    topY: 748,
    bottomY: 50,
    asciiSubstitutions: [RUPEE, EURO, POUND, ...COMMON_SUBSTITUTIONS],
    charWidthFactor: 0.52,
    minChars: 28,
    defaultSize: 9.5,
    leadingFactor: 1.45,
    textGrouping: "per-line",
    strokeColor: [0.8, 0.82, 0.86],
    combineStrokeOps: true,
    resetStrokeColor: true,
    inlineRuleOffset: 2,
  },
  /**
   * Receipt layout (single `BT`/`ET` block, currency + check/warning folding).
   */
  receipt: {
    ...DEFAULT_PROFILE,
    bottomY: 54,
    asciiSubstitutions: [RUPEE, EURO, POUND, ...COMMON_SUBSTITUTIONS, CHECK, WARNING],
    fallbackLines: [{ text: "ScopeLock Certificate", font: "F2", size: 14, leading: 18 }],
  },
} satisfies Record<string, PdfProfile>;

/**
 * Create a profile by overriding individual fields of {@link DEFAULT_PROFILE}.
 *
 * @example
 * ```ts
 * const profile = createProfile({ marginX: 40, topY: 750 });
 * ```
 */
export function createProfile(overrides: Partial<PdfProfile> = {}): PdfProfile {
  return { ...DEFAULT_PROFILE, ...overrides };
}
