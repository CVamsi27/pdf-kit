import type { AsciiSubstitution, PdfLine, PdfProfile } from "./types.ts";
/**
 * The kit defaults: US Letter, 48pt side margins, 0.54 average glyph width and
 * the union of every ASCII substitution the kit knows about.
 */
export declare const DEFAULT_PROFILE: PdfProfile;
/**
 * Layout presets that reproduce the generators this package was extracted
 * from. Each preset is a complete profile, so switching preset is enough to
 * keep the produced bytes identical to the legacy implementation.
 */
export declare const PDF_PROFILES: {
    /**
     * Prescription layout (single `BT`/`ET` block, divider rules drawn after
     * the text block, rupee + degree folding).
     */
    clinical: {
        asciiSubstitutions: AsciiSubstitution[];
        fallbackLines: {
            text: string;
            font: "F2";
            size: number;
            leading: number;
        }[];
        pageWidth: number;
        pageHeight: number;
        marginX: number;
        topY: number;
        bottomY: number;
        collapseWhitespace: boolean;
        stripNonAscii: boolean;
        charWidthFactor: number;
        minChars: number;
        minUsableWidth: number;
        defaultFont: import("./types.ts").PdfFontRef;
        defaultSize: number;
        leadingFactor: number;
        textGrouping: import("./types.ts").TextGrouping;
        strokeWidth: number;
        strokeColor: readonly [number, number, number];
        combineStrokeOps: boolean;
        resetStrokeColor: boolean;
        inlineRuleOffset: number;
        dividerOffsetRatio: number;
    };
    /**
     * Invoice layout (`BT`/`ET` per line, inline rules, currency folding).
     */
    invoice: {
        marginX: number;
        topY: number;
        bottomY: number;
        asciiSubstitutions: AsciiSubstitution[];
        charWidthFactor: number;
        minChars: number;
        defaultSize: number;
        leadingFactor: number;
        textGrouping: "per-line";
        strokeColor: [number, number, number];
        combineStrokeOps: true;
        resetStrokeColor: true;
        inlineRuleOffset: number;
        pageWidth: number;
        pageHeight: number;
        collapseWhitespace: boolean;
        stripNonAscii: boolean;
        minUsableWidth: number;
        defaultFont: import("./types.ts").PdfFontRef;
        strokeWidth: number;
        dividerOffsetRatio: number;
        fallbackLines: readonly PdfLine[];
    };
    /**
     * Receipt layout (single `BT`/`ET` block, currency + check/warning folding).
     */
    receipt: {
        bottomY: number;
        asciiSubstitutions: AsciiSubstitution[];
        fallbackLines: {
            text: string;
            font: "F2";
            size: number;
            leading: number;
        }[];
        pageWidth: number;
        pageHeight: number;
        marginX: number;
        topY: number;
        collapseWhitespace: boolean;
        stripNonAscii: boolean;
        charWidthFactor: number;
        minChars: number;
        minUsableWidth: number;
        defaultFont: import("./types.ts").PdfFontRef;
        defaultSize: number;
        leadingFactor: number;
        textGrouping: import("./types.ts").TextGrouping;
        strokeWidth: number;
        strokeColor: readonly [number, number, number];
        combineStrokeOps: boolean;
        resetStrokeColor: boolean;
        inlineRuleOffset: number;
        dividerOffsetRatio: number;
    };
};
/**
 * Create a profile by overriding individual fields of {@link DEFAULT_PROFILE}.
 *
 * @example
 * ```ts
 * const profile = createProfile({ marginX: 40, topY: 750 });
 * ```
 */
export declare function createProfile(overrides?: Partial<PdfProfile>): PdfProfile;
//# sourceMappingURL=profile.d.ts.map