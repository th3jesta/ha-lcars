#!/usr/bin/env node
/**
 * Screenshot every reference view (and the chrome: header, sidebar, profile,
 * a more-info dialog) for a set of theme variants, into out/<tag>/<variant>/.
 *
 *   node dev/lab/shots.mjs --tag=baseline [--dashboard=matrix] [--variants="LCARS Default,LCARS Classic"] [--views=frames,buttons] [--no-chrome] [--chrome-only]
 *
 * The variant is shown in the test page only (lib.mjs showTheme), so nobody's
 * saved theme changes. The
 * dashboard clock (sensor.lcars_header) is pinned while a picture with the
 * header is taken. compare.mjs diffs two tags.
 */
import { writeFileSync } from 'node:fs';
import { HAClient, HA_URL, launchChromium, haContext, openPath, showTheme, navigate, stableShot, token, opt, outDir, sleep } from './lib.mjs';
import { buildReference, REFERENCE_URL_PATH } from './reference.mjs';
import { buildMatrix, MATRIX_URL_PATH } from './matrix.mjs';
import { fixStates, LAB } from './fixtures.mjs';

/** A spread of variants; `:light` shows a theme's light mode. */
export const VARIANTS = ['LCARS Default', 'LCARS Classic', 'LCARS 25C', 'LCARS Modern', 'LCARS Modern:light', 'LCARS Picard I', 'LCARS Red Alert'];
const tag = opt('tag', 'baseline');
const variants = opt('variants') ? String(opt('variants')).split(',').map((s) => s.trim()) : VARIANTS;
const matrix = opt('dashboard') === 'matrix';
const DASHBOARD = matrix ? MATRIX_URL_PATH : REFERENCE_URL_PATH;
const views = (matrix ? buildMatrix() : buildReference()).views.map((v) => v.path).filter((p) => !opt('views') || String(opt('views')).split(',').includes(p));
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const PINNED = 'LCARS REFERENCE';
/** Whether the page's header shows the pinned text (the root template's answer). */
const headerPinned = (page) => page.evaluate((text) => {
    // the clock is in one of the root block's style nodes (root or a child of it)
    let found = false;
    const walk = (root) => { for (const el of root.querySelectorAll('*')) { if (el.localName === 'uix-node' && /^root/.test(el.getAttribute('uix-type') ?? '') && (el._rendered_styles ?? '').includes(text)) found = true; if (el.shadowRoot) walk(el.shadowRoot); } };
    walk(document);
    return found;
}, PINNED);

/**
 * A picture with the header in it: the dashboard clock (sensor.lcars_header) is
 * written to a fixed text first, which holds until the sensor's own next update,
 * so the picture is taken again if the clock ticked meanwhile.
 */
async function pinnedShot(page, options) {
    for (let attempt = 0; attempt < 6; attempt++) {
        await fetch(`${HA_URL}/api/states/sensor.lcars_header`, {
            method: 'POST', headers: { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ state: PINNED }),
        });
        for (let i = 0; i < 20 && !(await headerPinned(page)); i++) await sleep(150);
        const tries = await stableShot(page, options);
        if (await headerPinned(page)) return tries;
    }
    return -1;
}

const client = await HAClient.connect(token());
await fixStates(client);
const browser = await launchChromium();
const index = [];
/** Pictures that kept changing (something on the page moves by itself). */
const unsettled = [];
for (const spec of variants) {
    const [variant, mode] = spec.split(':');
    const dark = mode !== 'light';
    const dir = outDir(tag, slug(spec));
    const context = await haContext(browser, { width: 1600, height: 1400, dark });
    const page = await context.newPage();
    await openPath(page, `/${DASHBOARD}/${views[0]}`);
    await showTheme(page, variant, dark);
    // Home Assistant loads a domain's state translations the first time a card needs
    // them and does not redraw that card: visit every matrix view once first.
    if (matrix) {
        for (const path of views) await navigate(page, `/${DASHBOARD}/${path}`, 800);
        // a card drawn before the translations arrived redraws on a state change
        await client.callService('input_boolean', 'toggle', { entity_id: [LAB.on, LAB.off] });
        await client.callService('input_boolean', 'toggle', { entity_id: [LAB.on, LAB.off] });
        await sleep(800);
    }
    for (const path of opt('chrome-only') ? [] : views) {
        await navigate(page, `/${DASHBOARD}/${path}`);
        // Home Assistant loads a domain's state translations the first time a card needs
        // them and does not redraw the card that asked: the glance card then shows "on"
        // for "On". A second visit draws it with the translations there.
        if (path === 'types') { await navigate(page, `/${REFERENCE_URL_PATH}/bars`, 1200); await navigate(page, `/${DASHBOARD}/${path}`); }
        // the view's own box (below the header), as tall as its content
        const box = await page.evaluate(() => {
            const find = (root, tag) => { for (const el of root.querySelectorAll('*')) { if (el.localName === tag) return el; if (el.shadowRoot) { const f = find(el.shadowRoot, tag); if (f) return f; } } return null; };
            const view = find(document, 'hui-view');
            const r = view.getBoundingClientRect();
            let bottom = r.top + 200;
            const walk = (root) => { for (const el of root.querySelectorAll('*')) { if (el.localName === 'ha-card' || el.localName === 'hui-card') bottom = Math.max(bottom, el.getBoundingClientRect().bottom); if (el.shadowRoot) walk(el.shadowRoot); } };
            walk(view.shadowRoot ?? view);
            return { top: Math.max(0, Math.round(r.top)), bottom: Math.ceil(bottom) + 24 };
        });
        // a view taller than the window: grow the window to it, so nothing is cut
        const need = Math.max(1400, box.bottom);
        if (page.viewportSize().height !== need) { await page.setViewportSize({ width: 1600, height: need }); await sleep(800); }
        const height = need - box.top;
        const file = `${dir}/view-${path}.png`;
        const tries = await stableShot(page, { path: file, clip: { x: 0, y: box.top, width: 1600, height }, animations: 'disabled' });
        if (tries < 0) unsettled.push(file);
        index.push(file);
    }
    await context.close();

    if (!opt('no-chrome')) {
        // the header, tabs and sidebar; a more-info dialog; the profile page
        const chrome = await haContext(browser, { sidebar: 'docked', width: 1600, height: 1000, dark });
        const cp = await chrome.newPage();
        await openPath(cp, `/${REFERENCE_URL_PATH}/frames`);
        await showTheme(cp, variant, dark);
        if (await pinnedShot(cp, { path: `${dir}/chrome-header-sidebar.png`, animations: 'disabled' }) < 0) unsettled.push(`${dir}/chrome-header-sidebar.png`);
        await cp.evaluate((entityId) => {
            const ha = document.querySelector('home-assistant');
            ha.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId }, bubbles: true, composed: true }));
        }, LAB.lamp);
        await sleep(2000);
        if (await pinnedShot(cp, { path: `${dir}/chrome-more-info.png`, animations: 'disabled' }) < 0) unsettled.push(`${dir}/chrome-more-info.png`);
        await cp.keyboard.press('Escape');
        await sleep(600);
        await navigate(cp, '/profile/general');
        if (await stableShot(cp, { path: `${dir}/chrome-profile.png`, animations: 'disabled' }) < 0) unsettled.push(`${dir}/chrome-profile.png`);
        // the settings pages the theme styles (their content changes by itself: ungated in compare.mjs)
        for (const [name, path] of [['settings', '/config/dashboard'], ['settings-system', '/config/system'], ['settings-helpers', '/config/helpers']]) {
            await navigate(cp, path, 3000);
            if (await stableShot(cp, { path: `${dir}/chrome-${name}.png`, animations: 'disabled' }) < 0) unsettled.push(`${dir}/chrome-${name}.png`);
            index.push(`${dir}/chrome-${name}.png`);
        }
        index.push(`${dir}/chrome-header-sidebar.png`, `${dir}/chrome-more-info.png`, `${dir}/chrome-profile.png`);
        await chrome.close();
    }
    console.log(`${spec}: ${views.length} views${opt('no-chrome') ? '' : ' + chrome'} -> ${dir}`);
}
writeFileSync(`${outDir(tag)}/index.json`, JSON.stringify({ tag, at: new Date().toISOString(), variants, views, files: index.length, unsettled }, null, 1));
if (unsettled.length) console.log(`never settled: ${unsettled.map((f) => f.split('/out/')[1]).join(', ')}`);
await browser.close();
client.close();
