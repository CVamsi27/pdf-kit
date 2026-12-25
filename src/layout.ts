import { DEFAULT_PROFILE } from "./profile.ts";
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
export function paginateLines(
  lines: readonly PdfLine[],
  profile: PdfProfile = DEFAULT_PROFILE,
): PdfLine[][] {
  const pages: PdfLine[][] = [];
  let current: PdfLine[] = [];
  let y = profile.topY;

  for (const line of lines) {
    if (y - line.leading < profile.bottomY && current.length > 0) {
      pages.push(current);
      current = [];
      y = profile.topY;
    }
    current.push(line);
    y -= line.leading;
  }

  if (current.length > 0) {
    pages.push(current);
  }

  return pages.length > 0 ? pages : [profile.fallbackLines.map((line) => ({ ...line }))];
}
