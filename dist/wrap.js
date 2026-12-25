import { toPdfAscii } from "./ascii.js";
import { DEFAULT_PROFILE } from "./profile.js";
/**
 * Wrap a string into a list of lines that fit the profile content width.
 *
 * The algorithm is intentionally simple and deterministic: the text is folded
 * to ASCII, split on whitespace and greedily packed. Words longer than the
 * computed limit are hard-split.
 *
 * @param raw - text to wrap
 * @param fontSize - font size used for the width estimate
 * @param indent - horizontal indent, subtracted from the usable width
 * @param profile - profile providing the wrapping knobs
 */
export function wrapText(raw, fontSize, indent = 0, profile = DEFAULT_PROFILE) {
    const clean = toPdfAscii(raw, profile).trim();
    if (!clean) {
        return [""];
    }
    const contentWidth = profile.pageWidth - profile.marginX * 2;
    const usableWidth = Math.max(profile.minUsableWidth, contentWidth - indent);
    const avgCharWidth = fontSize * profile.charWidthFactor;
    const maxChars = Math.max(profile.minChars, Math.floor(usableWidth / avgCharWidth));
    const words = clean.split(/\s+/);
    const result = [];
    let current = "";
    for (const word of words) {
        if (word.length > maxChars) {
            if (current) {
                result.push(current);
                current = "";
            }
            for (let i = 0; i < word.length; i += maxChars) {
                result.push(word.slice(i, i + maxChars));
            }
            continue;
        }
        const candidate = current ? `${current} ${word}` : word;
        if (candidate.length <= maxChars) {
            current = candidate;
        }
        else {
            if (current) {
                result.push(current);
            }
            current = word;
        }
    }
    if (current) {
        result.push(current);
    }
    return result.length > 0 ? result : [""];
}
//# sourceMappingURL=wrap.js.map