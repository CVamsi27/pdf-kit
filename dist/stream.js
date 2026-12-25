import { escapePdfString } from "./ascii.js";
import { DEFAULT_PROFILE } from "./profile.js";
/**
 * Build the content stream of a single page.
 *
 * Two text groupings are supported:
 *
 * - `"block"` emits one `BT`/`ET` pair around the whole page (the prescription
 *   and receipt layout),
 * - `"per-line"` emits one `BT`/`ET` pair per text line, which allows rules to
 *   be stroked between text runs (the invoice layout).
 *
 * Divider rules (lines flagged with `dividerAfter`) are always drawn in a
 * trailing pass so that they never interrupt a text object.
 *
 * @param pageLines - lines of the page
 * @param profile - profile providing geometry and stream knobs
 */
export function buildPageContentStream(pageLines, profile = DEFAULT_PROFILE) {
    const ops = [];
    let y = profile.topY;
    if (profile.textGrouping === "block") {
        ops.push("BT");
        for (const line of pageLines) {
            if (line.kind !== "rule" && line.text.length > 0) {
                const x = profile.marginX + (line.indent ?? 0);
                ops.push(`/${line.font} ${line.size} Tf`);
                ops.push(`1 0 0 1 ${x} ${y} Tm`);
                ops.push(`(${escapePdfString(line.text, profile)}) Tj`);
            }
            y -= line.leading;
        }
        ops.push("ET");
    }
    else {
        for (const line of pageLines) {
            if (line.kind === "rule") {
                emitRule(ops, y + profile.inlineRuleOffset, profile);
            }
            else if (line.text.length > 0) {
                const x = profile.marginX + (line.indent ?? 0);
                ops.push("BT");
                ops.push(`/${line.font} ${line.size} Tf`);
                ops.push(`1 0 0 1 ${x} ${y} Tm`);
                ops.push(`(${escapePdfString(line.text, profile)}) Tj`);
                ops.push("ET");
            }
            y -= line.leading;
        }
    }
    // Trailing pass: divider rules, plus rule lines when the page groups text
    // in a single block (there is no text object to escape from in that case).
    let ruleY = profile.topY;
    for (const line of pageLines) {
        if (line.dividerAfter) {
            const drawY = ruleY - Math.round(line.leading * profile.dividerOffsetRatio);
            emitRule(ops, drawY, profile);
        }
        if (profile.textGrouping === "block" && line.kind === "rule") {
            const drawY = ruleY + profile.inlineRuleOffset;
            emitRule(ops, drawY, profile);
        }
        ruleY -= line.leading;
    }
    return ops.join("\n");
}
function emitRule(ops, drawY, profile) {
    const [red, green, blue] = profile.strokeColor;
    if (profile.combineStrokeOps) {
        ops.push(`${profile.strokeWidth.toFixed(2)} w ${red.toFixed(2)} ${green.toFixed(2)} ${blue.toFixed(2)} RG`);
    }
    else {
        ops.push(`${profile.strokeWidth.toFixed(2)} w`);
        ops.push(`${red.toFixed(2)} ${green.toFixed(2)} ${blue.toFixed(2)} RG`);
    }
    ops.push(`${profile.marginX} ${drawY} m ${profile.pageWidth - profile.marginX} ${drawY} l S`);
    if (profile.resetStrokeColor) {
        ops.push("0 0 0 RG");
    }
}
//# sourceMappingURL=stream.js.map