#!/usr/bin/env node
/**
 * Measure the border widths of the matrix's border cases (matrix.mjs BORDER_CASES):
 * for each case, the header card's top border (horizontal) and the middle card's
 * left border (vertical), next to the LCARS Vertical / Horizontal helpers.
 *
 *   node dev/lab/borders.mjs [--tag=<name>] [--variant="LCARS Default"]
 *
 * Writes out/<tag>/borders.json and prints a table.
 */
import { writeFileSync } from 'node:fs';
import { HAClient, launchChromium, haContext, openPath, showTheme, opt, outDir } from './lib.mjs';
import { MATRIX_URL_PATH, BORDER_CASES } from './matrix.mjs';

const tag = String(opt('tag', 'borders'));
const variant = String(opt('variant', 'LCARS Default'));

const client = await HAClient.connect();
const states = await client.states();
const helper = (id) => states.find((s) => s.entity_id === id)?.state ?? null;
const helpers = { vertical: helper('input_number.lcars_vertical'), horizontal: helper('input_number.lcars_horizontal') };
client.close();

const browser = await launchChromium();
const context = await haContext(browser, { width: 1600, height: 2400 });
const page = await context.newPage();
await openPath(page, `/${MATRIX_URL_PATH}/borders`);
await showTheme(page, variant);

const ids = Object.keys(BORDER_CASES);
const measured = await page.evaluate((ids) => {
    const text = (root) => { let t = ''; const walk = (r) => { for (const n of r.childNodes) { if (n.nodeType === 3) t += n.textContent; else if (n.nodeType === 1 && !/^(style|script)$/i.test(n.localName)) { walk(n); if (n.shadowRoot) walk(n.shadowRoot); } } }; walk(root); return t.replace(/\s+/g, ' ').trim(); };
    /** Every card element (hui-*-card) with its own text and its ha-card's borders. */
    const cards = [];
    const walk = (root) => {
        for (const el of root.querySelectorAll('*')) {
            if (/^hui-(markdown|entities)-card$/.test(el.localName) && el.shadowRoot) {
                // the frame is drawn on the card element or on its ha-card: the wider one
                const ha = el.shadowRoot.querySelector('ha-card');
                const px = (e, side) => (e ? parseFloat(getComputedStyle(e)[`border${side}Width`]) || 0 : 0);
                cards.push({
                    text: text(el.shadowRoot),
                    top: `${Math.max(px(el, 'Top'), px(ha, 'Top'))}px`,
                    left: `${Math.max(px(el, 'Left'), px(ha, 'Left'))}px`,
                });
            }
            if (el.shadowRoot) walk(el.shadowRoot);
        }
    };
    walk(document);
    const out = {};
    for (const id of ids) {
        const header = cards.find((c) => c.text === id);
        const middle = cards.find((c) => c.text !== id && c.text.startsWith(id)) ?? cards.find((c) => c.text === id && !header);
        out[id] = { headerTop: header?.top ?? null, middleLeft: (middle ?? header)?.left ?? null };
    }
    return out;
}, ids);
await browser.close();

console.log(`helpers: vertical ${helpers.vertical}, horizontal ${helpers.horizontal}; stack override 60 / 25`);
console.log('case'.padEnd(18), 'header top'.padEnd(12), 'middle left'.padEnd(12), 'what');
for (const id of ids) {
    const m = measured[id];
    console.log(id.padEnd(18), String(m.headerTop).padEnd(12), String(m.middleLeft).padEnd(12), BORDER_CASES[id]);
}
writeFileSync(`${outDir(tag)}/borders.json`, JSON.stringify({ tag, variant, helpers, measured }, null, 1));
