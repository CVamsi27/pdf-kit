import { toPdfAscii } from "./ascii.ts";
import { DEFAULT_PROFILE } from "./profile.ts";
import type { PdfFontRef, PdfProfile } from "./types.ts";

/**
 * Glyph widths of the standard Helvetica font, in 1/1000 of the font size.
 *
 * Only printable ASCII is covered; the PDF base-14 fonts are single byte
 * encoded, so anything outside this range cannot be rendered anyway.
 */
export const HELVETICA_WIDTHS: Readonly<Record<string, number>> = {
  " ": 278,
  "!": 278,
  '"': 355,
  "#": 556,
  $: 556,
  "%": 889,
  "&": 667,
  "'": 191,
  "(": 333,
  ")": 333,
  "*": 389,
  "+": 584,
  ",": 278,
  "-": 333,
  ".": 278,
  "/": 278,
  "0": 556,
  "1": 556,
  "2": 556,
  "3": 556,
  "4": 556,
  "5": 556,
  "6": 556,
  "7": 556,
  "8": 556,
  "9": 556,
  ":": 278,
  ";": 278,
  "<": 584,
  "=": 584,
  ">": 584,
  "?": 556,
  "@": 1015,
  A: 667,
  B: 667,
  C: 722,
  D: 722,
  E: 667,
  F: 611,
  G: 778,
  H: 722,
  I: 278,
  J: 500,
  K: 667,
  L: 556,
  M: 833,
  N: 722,
  O: 778,
  P: 667,
  Q: 778,
  R: 722,
  S: 667,
  T: 611,
  U: 722,
  V: 667,
  W: 944,
  X: 667,
  Y: 667,
  Z: 611,
  "[": 278,
  "\\": 278,
  "]": 278,
  "^": 469,
  _: 556,
  "`": 333,
  a: 556,
  b: 556,
  c: 500,
  d: 556,
  e: 556,
  f: 278,
  g: 556,
  h: 556,
  i: 222,
  j: 222,
  k: 500,
  l: 222,
  m: 833,
  n: 556,
  o: 556,
  p: 556,
  q: 556,
  r: 333,
  s: 500,
  t: 278,
  u: 556,
  v: 500,
  w: 722,
  x: 500,
  y: 500,
  z: 500,
  "{": 334,
  "|": 260,
  "}": 334,
  "~": 584,
};

/**
 * Glyph widths of the standard Helvetica-Bold font, in 1/1000 of the font size.
 */
export const HELVETICA_BOLD_WIDTHS: Readonly<Record<string, number>> = {
  " ": 278,
  "!": 333,
  '"': 474,
  "#": 556,
  $: 556,
  "%": 889,
  "&": 722,
  "'": 238,
  "(": 333,
  ")": 333,
  "*": 389,
  "+": 584,
  ",": 278,
  "-": 333,
  ".": 278,
  "/": 278,
  "0": 556,
  "1": 556,
  "2": 556,
  "3": 556,
  "4": 556,
  "5": 556,
  "6": 556,
  "7": 556,
  "8": 556,
  "9": 556,
  ":": 333,
  ";": 333,
  "<": 584,
  "=": 584,
  ">": 584,
  "?": 611,
  "@": 975,
  A: 722,
  B: 722,
  C: 722,
  D: 722,
  E: 667,
  F: 611,
  G: 778,
  H: 722,
  I: 278,
  J: 556,
  K: 722,
  L: 611,
  M: 833,
  N: 722,
  O: 778,
  P: 667,
  Q: 778,
  R: 722,
  S: 667,
  T: 611,
  U: 722,
  V: 667,
  W: 944,
  X: 667,
  Y: 667,
  Z: 611,
  "[": 333,
  "\\": 278,
  "]": 333,
  "^": 584,
  _: 556,
  "`": 333,
  a: 556,
  b: 611,
  c: 556,
  d: 611,
  e: 556,
  f: 333,
  g: 611,
  h: 611,
  i: 278,
  j: 278,
  k: 556,
  l: 278,
  m: 889,
  n: 611,
  o: 611,
  p: 611,
  q: 611,
  r: 389,
  s: 556,
  t: 333,
  u: 611,
  v: 556,
  w: 778,
  x: 556,
  y: 556,
  z: 500,
  "{": 389,
  "|": 280,
  "}": 389,
  "~": 584,
};

/** Width used for characters that are not part of the metric tables. */
const FALLBACK_WIDTH = 556;

/** Options accepted by {@link measureText}. */
export interface MeasureTextOptions {
  readonly font?: PdfFontRef;
  readonly size?: number;
  /** Profile used to fold the text before measuring it. */
  readonly profile?: PdfProfile;
}

/**
 * Measure the width of a text run in points.
 *
 * The text is folded to ASCII with the profile first, so the measurement
 * matches what the content stream will actually draw.
 */
export function measureText(text: string, options: MeasureTextOptions = {}): number {
  const profile = options.profile ?? DEFAULT_PROFILE;
  const font = options.font ?? "F1";
  const size = options.size ?? 10;
  const table = font === "F2" ? HELVETICA_BOLD_WIDTHS : HELVETICA_WIDTHS;

  let units = 0;
  for (const character of toPdfAscii(text, profile)) {
    units += table[character] ?? FALLBACK_WIDTH;
  }

  return (units * size) / 1000;
}
