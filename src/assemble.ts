import { escapePdfString } from "./ascii.ts";
import { measureText } from "./fonts.ts";
import { DEFAULT_PROFILE } from "./profile.ts";
import { buildPageContentStream } from "./stream.ts";
import type { PdfFontRef, PdfLine, PdfProfile } from "./types.ts";

/** Options for the optional page-number footer. */
export interface PageNumberOptions {
  /**
   * Footer label. `{page}` and `{total}` are replaced with the page index and
   * the total page count. Defaults to `"Page {page} of {total}"`.
   */
  readonly format?: string;
  readonly font?: PdfFontRef;
  readonly size?: number;
  /** Anchor x coordinate, interpreted according to `align`. */
  readonly x?: number;
  /** Baseline of the footer, in points. */
  readonly y?: number;
  readonly align?: "left" | "center" | "right";
}

/** Options accepted by {@link assemblePdf}. */
export interface AssemblePdfOptions {
  readonly profile?: PdfProfile;
  readonly pageNumbers?: PageNumberOptions;
}

/**
 * Number of bytes a string occupies when encoded as latin1.
 *
 * latin1 maps every UTF-16 code unit to exactly one byte, so the string
 * length is the byte length.
 */
export function latin1ByteLength(value: string): number {
  return value.length;
}

/**
 * Encode a string as latin1 bytes.
 *
 * Equivalent to `Buffer.from(value, "latin1")` but without depending on the
 * Node.js Buffer global.
 */
export function latin1ToBytes(value: string): Uint8Array {
  const bytes = new Uint8Array(value.length);
  for (let index = 0; index < value.length; index += 1) {
    bytes[index] = value.charCodeAt(index) & 0xff;
  }
  return bytes;
}

/**
 * Assemble paginated lines into a complete PDF file.
 *
 * The object layout matches the classic hand-rolled generators:
 *
 * - `1` catalog, `2` page tree, `3` Helvetica, `4` Helvetica-Bold,
 * - `5, 6, 7, ...` alternating page and content-stream objects.
 *
 * @param pages - pages produced by `paginateLines`
 * @param options - assembly options
 */
export function assemblePdf(
  pages: readonly (readonly PdfLine[])[],
  options: AssemblePdfOptions = {},
): Uint8Array {
  const profile = options.profile ?? DEFAULT_PROFILE;
  const objects: Array<{ id: number; body: string }> = [];
  const pageIds: number[] = [];

  for (let index = 0; index < pages.length; index += 1) {
    const pageObjId = 5 + index * 2;
    const contentObjId = 6 + index * 2;
    pageIds.push(pageObjId);

    let stream = buildPageContentStream(pages[index]!, profile);
    const footer = buildPageFooter(index + 1, pages.length, options.pageNumbers, profile);
    if (footer) {
      stream = `${stream}\n${footer}`;
    }
    const streamBytes = latin1ByteLength(stream);

    objects.push({
      id: pageObjId,
      body: `${pageObjId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${profile.pageWidth} ${profile.pageHeight}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentObjId} 0 R >>\nendobj\n`,
    });
    objects.push({
      id: contentObjId,
      body: `${contentObjId} 0 obj\n<< /Length ${streamBytes} >>\nstream\n${stream}\nendstream\nendobj\n`,
    });
  }

  const allObjects = [
    {
      id: 1,
      body: "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    },
    {
      id: 2,
      body: `2 0 obj\n<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>\nendobj\n`,
    },
    {
      id: 3,
      body: "3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
    },
    {
      id: 4,
      body: "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n",
    },
    ...objects,
  ].sort((a, b) => a.id - b.id);

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];

  for (const object of allObjects) {
    offsets[object.id] = latin1ByteLength(pdf);
    pdf += object.body;
  }

  const xrefStart = latin1ByteLength(pdf);
  pdf += `xref\n0 ${allObjects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (const object of allObjects) {
    const offsetStr = String(offsets[object.id] ?? 0).padStart(10, "0");
    pdf += `${offsetStr} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${allObjects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;

  return latin1ToBytes(pdf);
}

function buildPageFooter(
  page: number,
  total: number,
  options: PageNumberOptions | undefined,
  profile: PdfProfile,
): string | null {
  if (!options) {
    return null;
  }

  const format = options.format ?? "Page {page} of {total}";
  const font = options.font ?? "F1";
  const size = options.size ?? 8;
  const y = options.y ?? 40;
  const align = options.align ?? "right";

  const label = format.replaceAll("{page}", String(page)).replaceAll("{total}", String(total));
  const width = measureText(label, { font, size, profile });

  let x: number;
  if (align === "right") {
    x = (options.x ?? profile.pageWidth - profile.marginX) - width;
  } else if (align === "center") {
    x = (options.x ?? profile.pageWidth / 2) - width / 2;
  } else {
    x = options.x ?? profile.marginX;
  }

  return [
    "BT",
    `/${font} ${size} Tf`,
    `1 0 0 1 ${x} ${y} Tm`,
    `(${escapePdfString(label, profile)}) Tj`,
    "ET",
  ].join("\n");
}
