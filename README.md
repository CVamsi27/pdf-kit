# @veillelabs/pdf-kit

Deterministic, zero-dependency PDF generation in pure TypeScript.

The kit replaces three hand-rolled PDF generators (a prescription, an invoice
and a receipt) that were duplicated across a portfolio of Hono applications.
It has **no runtime dependencies**, produces **byte-stable output** and covers
exactly the features those generators needed: page geometry, wrapped text,
rules, spacers, Helvetica font metrics, page numbering and PDF assembly.

---

## Install

The install command below pins a GitHub snapshot with compiled files. It does
not include changes made after that commit. To test the current checkout, run
`npm ci && npm run build && npm pack` here, then install the resulting tarball
in your project.

```bash
npm install https://codeload.github.com/CVamsi27/pdf-kit/tar.gz/320928691036e593bebab842d47fd71ec72825cd
```

Requires Node.js >= 22. The package ships ESM only (`"type": "module"`) and
exports type declarations.

## Quick start

```ts
import { PdfDocument, PDF_PROFILES } from "@veillelabs/pdf-kit";

const doc = new PdfDocument({
  profile: PDF_PROFILES.clinical,
  pageNumbers: { format: "Page {page} of {total}" },
});

doc.text("SAMPLE CARE CLINIC", { font: "F2", size: 16, leading: 22 });
doc.text("Dr. A. Practitioner | Reg. No: REG-00000", { font: "F2", size: 10, leading: 14 });
doc.text("Address: 2nd Floor, Sai Arcade, Baner Road, Pune", {
  size: 9,
  leading: 13,
  dividerAfter: true, // draws a horizontal rule under the line
});
doc.spacer(10);
doc.rawText("Total: INR 1,234.50", { font: "F2", size: 11, leading: 16 });

const bytes: Uint8Array = doc.toBytes();
```

Lower-level usage — the same primitives the builder is built on:

```ts
import {
  assemblePdf,
  buildPageContentStream,
  paginateLines,
  pushSpacer,
  pushWrappedLines,
  PDF_PROFILES,
  type PdfLine,
} from "@veillelabs/pdf-kit";

const lines: PdfLine[] = [];
pushWrappedLines(lines, "Invoice No: INV-2026-0001", { font: "F2", size: 10 }, PDF_PROFILES.invoice);
pushSpacer(lines, 8, PDF_PROFILES.invoice);

const pages = paginateLines(lines, PDF_PROFILES.invoice);
const bytes = assemblePdf(pages, { profile: PDF_PROFILES.invoice });
```

---

## API reference

### Profiles

A profile is a complete set of layout and typography knobs. It fully
determines the produced bytes, which is what makes the kit able to reproduce
the legacy generators exactly.

```ts
import { createProfile, DEFAULT_PROFILE, PDF_PROFILES } from "@veillelabs/pdf-kit";
```

| Export | Description |
| --- | --- |
| `DEFAULT_PROFILE` | US Letter, 48pt margins, 0.54 average glyph width, union of all ASCII substitutions. |
| `PDF_PROFILES.clinical` | Prescription layout (single `BT`/`ET` block, divider rules, rupee + degree folding). |
| `PDF_PROFILES.invoice` | Invoice layout (`BT`/`ET` per line, inline rules, currency folding). |
| `PDF_PROFILES.receipt` | Receipt layout (single `BT`/`ET` block, currency + check/warning folding). |
| `createProfile(overrides)` | Creates a profile from `DEFAULT_PROFILE` plus the given overrides. |

Profile fields: `pageWidth`, `pageHeight`, `marginX`, `topY`, `bottomY`,
`asciiSubstitutions`, `collapseWhitespace`, `stripNonAscii`, `charWidthFactor`,
`minChars`, `minUsableWidth`, `defaultFont`, `defaultSize`, `leadingFactor`,
`textGrouping`, `strokeWidth`, `strokeColor`, `combineStrokeOps`,
`resetStrokeColor`, `inlineRuleOffset`, `dividerOffsetRatio`, `fallbackLines`.

### Primitives

| Export | Signature |
| --- | --- |
| `countUnsupportedGlyphs` (source checkout) | `(raw: string, profile?: PdfProfile) => number` |
| `toPdfAscii` | `(raw: string, profile?: PdfProfile) => string` — folds text into printable ASCII. |
| `escapePdfString` | `(value: string, profile?: PdfProfile) => string` — escapes `\`, `(` and `)` for PDF literal strings. |
| `wrapText` | `(raw: string, fontSize: number, indent?: number, profile?: PdfProfile) => string[]` |
| `pushWrappedLines` | `(target: PdfLine[], text: string, options?: LineOptions, profile?: PdfProfile) => void` |
| `pushText` | `(target: PdfLine[], text: string, options?: LineOptions, profile?: PdfProfile) => void` — invoice-style alias. |
| `pushSpacer` | `(target: PdfLine[], leading?: number, profile?: PdfProfile) => void` |
| `pushRule` | `(target: PdfLine[], leading?: number, profile?: PdfProfile) => void` — strokes a horizontal rule. |
| `paginateLines` | `(lines: readonly PdfLine[], profile?: PdfProfile) => PdfLine[][]` |
| `buildPageContentStream` | `(pageLines: readonly PdfLine[], profile?: PdfProfile) => string` |

`LineOptions`: `font` (`"F1"` Helvetica / `"F2"` Helvetica-Bold), `size`,
`leading`, `indent`, `dividerAfter`, `noWrap`.

Before rendering, `countUnsupportedGlyphs("₹20 → 東京")` returns 2 with the
default profile. It counts Unicode code points that the final ASCII filter
would replace after substitutions and whitespace folding. Pass the same
profile used for rendering. A nonzero count lets the caller warn the user
or select a Unicode renderer without logging the source text.

### Document builder

```ts
new PdfDocument({ profile?, pageNumbers? })
```

| Member | Description |
| --- | --- |
| `text(content, options?)` | Appends wrapped text lines. |
| `rawText(content, options?)` | Appends a single unwrapped line. |
| `rule(leading?)` | Appends a rule line. |
| `spacer(leading?)` | Appends a vertical spacer. |
| `add(lines)` | Appends pre-built lines. |
| `pages()` | Splits the collected lines into pages. |
| `measure(content, font?, size?)` | Measures a text run in points. |
| `toBytes()` | Renders the document into PDF bytes. |

### Font metrics

```ts
import { HELVETICA_WIDTHS, HELVETICA_BOLD_WIDTHS, measureText } from "@veillelabs/pdf-kit";
```

`HELVETICA_WIDTHS` and `HELVETICA_BOLD_WIDTHS` map a printable ASCII character
to its glyph width in 1/1000 of the font size. `measureText(text, { font, size })`
returns the width of a text run in points (the text is folded to ASCII first,
so the measurement matches what will be drawn).

### Assembly

```ts
assemblePdf(pages, { profile?, pageNumbers? })
```

Builds the complete PDF file: catalog, page tree, the two base-14 fonts,
alternating page / content-stream objects, the xref table and the trailer.
`pageNumbers` adds a footer label (`"Page {page} of {total}"` by default) that
is right-aligned with the Helvetica metrics.

Two low-level helpers are exported as well: `latin1ByteLength(value)` and
`latin1ToBytes(value)` (the PDF body is latin1 encoded).

---

## Verifying byte-identical output

The generators this package generalises live in **proprietary applications**.
They are deliberately *not* part of this repository — no copy of them is
vendored here. The parity tests and the `verify:parity` script load them from
an external checkout **at runtime**, transform them in memory and compare the
result against the kit.

```bash
npm run verify:parity                        # uses the sibling checkouts
npm run verify:parity -- path/to/generator.ts # explicit reference
PDF_KIT_LEGACY_PRESCRIPTION=/path/to/generator.ts npm run verify:parity
PDF_KIT_LEGACY_DIR=../repos npm run verify:parity
```

| Variable | Reference |
| --- | --- |
| `PDF_KIT_LEGACY_PRESCRIPTION` | The prescription generator. |
| `PDF_KIT_LEGACY_INVOICE` | The invoice generator. |
| `PDF_KIT_LEGACY_RECEIPT` | The receipt generator. |
| `PDF_KIT_LEGACY_DIR` | A directory holding the sibling checkouts. |

When no reference is available (the normal situation for an external clone of
this repository) the parity tests **skip** instead of failing, so `npm test`
stays green. A sibling checkout that has already migrated to this package
(its generator imports `@veillelabs/pdf-kit`) is likewise treated as no
reference, rather than compared against itself:

```text
﹣ the kit reproduces the legacy prescription generator byte-for-byte
  # no prescription reference available at .../clinicflow/src/server/pdf/prescription.ts
```

If you want to keep a scratch copy of a generator next to this repository,
put it in `legacy-reference/` — that directory is git-ignored and must never
be committed.

---

## Migrating from the inline generators

The three applications each shipped a private copy of the same primitives.
The kit replaces them with a profile-driven implementation:

| Legacy generator | Replacement |
| --- | --- |
| `clinicflow/src/server/pdf/prescription.ts` | `PDF_PROFILES.clinical` |
| `payparity/src/server/pdf/invoice.ts` | `PDF_PROFILES.invoice` |
| `scopelock/src/server/pdf/receipt.ts` | `PDF_PROFILES.receipt` |

Steps:

1. Delete the local `toPdfAscii`, `escapePdfString`, `wrapText`,
   `pushWrappedLines`, `pushSpacer`, `paginateLines` and
   `buildPageContentStream` helpers.
2. Import them from `@veillelabs/pdf-kit` instead.
3. Pass the matching profile as the last argument of every helper call.
4. Replace the hand-rolled object/xref block with `assemblePdf(pages, { profile })`.

The profiles were extracted from the original implementations, so the generated
bytes do not change — the package test-suite proves this by rendering a
document with both the legacy generator and the kit and comparing the files
byte for byte (see below).

```ts
// before
const lines = [];
pushWrappedLines(lines, `Patient: ${patientName}`, { size: 10, leading: 15 });
const pages = paginateLines(lines);
const stream = buildPageContentStream(pages[0]);
// ... 40 lines of object/xref assembly ...

// after
const lines = [];
pushWrappedLines(lines, `Patient: ${patientName}`, { size: 10, leading: 15 }, PDF_PROFILES.clinical);
const pages = paginateLines(lines, PDF_PROFILES.clinical);
const bytes = assemblePdf(pages, { profile: PDF_PROFILES.clinical });
```

---

## License

MIT © Veille Labs
