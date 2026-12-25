import { toPdfAscii } from "./ascii.js";
import { DEFAULT_PROFILE } from "./profile.js";
import { wrapText } from "./wrap.js";
/**
 * Push one or more wrapped text lines onto `target`.
 *
 * When `options.noWrap` is set a single sanitised line is pushed instead of a
 * wrapped block.
 *
 * @param target - line buffer to append to
 * @param text - text to lay out
 * @param options - per-call typography overrides
 * @param profile - profile providing the defaults
 */
export function pushWrappedLines(target, text, options = {}, profile = DEFAULT_PROFILE) {
    const font = options.font ?? profile.defaultFont;
    const size = options.size ?? profile.defaultSize;
    const leading = options.leading ?? Math.round(size * profile.leadingFactor);
    const indent = options.indent ?? 0;
    if (options.noWrap) {
        target.push({
            text: toPdfAscii(text, profile).trim(),
            font,
            size,
            leading,
            indent,
            noWrap: true,
        });
        return;
    }
    const lines = wrapText(text, size, indent, profile);
    lines.forEach((line, index) => {
        target.push({
            text: line,
            font,
            size,
            leading,
            indent,
            dividerAfter: index === lines.length - 1 ? options.dividerAfter : false,
        });
    });
}
/**
 * Push text onto `target` using the invoice-style helper name.
 *
 * Behaviour is identical to {@link pushWrappedLines}; the profile decides the
 * default size and leading factor, so the `invoice` profile yields the
 * invoice-style defaults (9.5pt, leading `round(size * 1.45)`).
 */
export function pushText(target, text, options = {}, profile = DEFAULT_PROFILE) {
    pushWrappedLines(target, text, options, profile);
}
/**
 * Push a vertical spacer onto `target`.
 *
 * The spacer occupies no text but still advances the cursor by `leading`.
 */
export function pushSpacer(target, leading = 8, profile = DEFAULT_PROFILE) {
    target.push({ text: "", font: profile.defaultFont, size: 8, leading, indent: 0 });
}
/**
 * Push a horizontal rule line onto `target`.
 *
 * Rule lines are stroked by the content stream builder; they never carry text.
 */
export function pushRule(target, leading = 10, profile = DEFAULT_PROFILE) {
    target.push({ kind: "rule", text: "", font: profile.defaultFont, size: 8, leading, indent: 0 });
}
//# sourceMappingURL=lines.js.map