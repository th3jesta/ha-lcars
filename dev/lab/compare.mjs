#!/usr/bin/env node
/**
 * Compare two screenshot sets pixel by pixel.
 *
 *   node dev/lab/compare.mjs <tagA> <tagB> [--tolerance=0] [--speckle=8]
 *
 * For every picture in out/<tagA>: the number of differing pixels against the
 * same file in out/<tagB> (a channel difference above the tolerance counts). A
 * differing pair gets a picture of the differences in out/diff-<tagA>-<tagB>/.
 * Up to --speckle stray pixels pass as the same (two runs of an unchanged theme
 * differ by 1 to 4 pixels here and there). Pictures that change by themselves are
 * compared and reported but do not fail the run (UNGATED), and known moving
 * regions are left out (IGNORE).
 * Exit code 1 when a gated picture differs or is missing.
 */
import { readdirSync, readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { launchChromium, outDir, opt, args } from './lib.mjs';

const [tagA, tagB] = args.filter((a) => !a.startsWith('--'));
if (!tagA || !tagB) { console.error('usage: compare.mjs <tagA> <tagB>'); process.exit(2); }
const tolerance = Number(opt('tolerance', 0));
const speckle = Number(opt('speckle', 8));
/** Views whose content changes by itself, or races in the released theme (reference.mjs). */
const UNGATED = /(view-(live|uix-theme)|chrome-settings[a-z-]*)\.png$/;
/** Regions left out of a picture: [x, y, width, height]. */
const IGNORE = [
    { file: /chrome-more-info\.png$/, rect: [700, 170, 220, 44] },   // "5 minutes ago"
    // Home Assistant's own sidebar labels (Overview or Home, Settings, Notifications and their
    // counters) depend on when its translations arrive, not on the theme
    { file: /chrome-.*\.png$/, rect: [0, 112, 258, 46] },
    { file: /chrome-.*\.png$/, rect: [0, 862, 258, 92] },
];
const dirA = outDir(tagA), dirB = outDir(tagB), dirD = outDir(`diff-${tagA}-${tagB}`);
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : (p.endsWith('.png') ? [p] : []); });

const browser = await launchChromium();
const page = await (await browser.newContext()).newPage();
let bad = 0;
const rows = [];
for (const fileA of walk(dirA).sort()) {
    const rel = relative(dirA, fileA);
    const fileB = join(dirB, rel);
    if (!existsSync(fileB)) { rows.push([rel, 'MISSING in ' + tagB, true]); bad++; continue; }
    const result = await page.evaluate(async ({ a, b, tolerance, ignore }) => {
        const load = async (b64) => { const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode(); return img; };
        const [ia, ib] = await Promise.all([load(a), load(b)]);
        if (ia.width !== ib.width || ia.height !== ib.height) return { size: `${ia.width}x${ia.height} vs ${ib.width}x${ib.height}` };
        const data = (img) => { const c = new OffscreenCanvas(img.width, img.height); const x = c.getContext('2d'); x.drawImage(img, 0, 0); return x.getImageData(0, 0, img.width, img.height); };
        const da = data(ia), db = data(ib);
        const out = new ImageData(ia.width, ia.height);
        let n = 0, minX = Infinity, minY = Infinity, maxX = -1, maxY = -1;
        for (let i = 0; i < da.data.length; i += 4) {
            const d = Math.max(Math.abs(da.data[i] - db.data[i]), Math.abs(da.data[i + 1] - db.data[i + 1]), Math.abs(da.data[i + 2] - db.data[i + 2]));
            const px = (i / 4) % ia.width, py = Math.floor(i / 4 / ia.width);
            const skipped = ignore.some(([x, y, w, h]) => px >= x && px < x + w && py >= y && py < y + h);
            if (d > tolerance && !skipped) {
                n++;
                minX = Math.min(minX, px); maxX = Math.max(maxX, px); minY = Math.min(minY, py); maxY = Math.max(maxY, py);
                out.data[i] = 255; out.data[i + 1] = 0; out.data[i + 2] = 255; out.data[i + 3] = 255;
            } else {
                const g = (da.data[i] + da.data[i + 1] + da.data[i + 2]) / 9;
                out.data[i] = out.data[i + 1] = out.data[i + 2] = g; out.data[i + 3] = 255;
            }
        }
        if (!n) return { n: 0 };
        const c = new OffscreenCanvas(ia.width, ia.height); c.getContext('2d').putImageData(out, 0, 0);
        const blob = await c.convertToBlob({ type: 'image/png' });
        const buf = new Uint8Array(await blob.arrayBuffer());
        let bin = ''; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
        return { n, box: [minX, minY, maxX - minX + 1, maxY - minY + 1], png: btoa(bin) };
    }, { a: readFileSync(fileA).toString('base64'), b: readFileSync(fileB).toString('base64'), tolerance, ignore: IGNORE.filter((i) => i.file.test(rel)).map((i) => i.rect) });
    const gated = !UNGATED.test(rel);
    if (result.size) { rows.push([rel, `SIZE ${result.size}`, gated]); if (gated) bad++; }
    else if (result.n > speckle) {
        const out = join(dirD, rel.replace(/[\\/]/g, '__'));
        writeFileSync(out, Buffer.from(result.png, 'base64'));
        rows.push([rel, `${result.n} px differ in ${result.box[2]}x${result.box[3]} at ${result.box[0]},${result.box[1]}`, gated]);
        if (gated) bad++;
    } else rows.push([rel, 'same', gated]);
}
await browser.close();
const same = rows.filter((r) => r[1] === 'same').length;
for (const [rel, what, gated] of rows) if (what !== 'same' || opt('all')) console.log(`${what === 'same' ? '  ' : gated ? '✗ ' : '~ '}${rel}: ${what}${gated ? '' : ' (not gated)'}`);
const loose = rows.filter((r) => r[1] !== 'same' && !r[2]).length;
console.log(`${same} of ${rows.length} pictures the same${bad ? `, ${bad} differ` : ''}${loose ? `, ${loose} ungated differ` : ''}${bad || loose ? ` (see ${relative(process.cwd(), dirD)})` : ''}`);
process.exit(bad ? 1 : 0);
