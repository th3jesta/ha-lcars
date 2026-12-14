/**
 * Shared pieces of the lab scripts. Connection, token and settings: ha.mjs.
 * Playwright comes from this folder's package.json (`npm install` here once;
 * a system Chromium is used when CHROMIUM_PATH or local.json names one).
 */
import { resolve } from 'node:path';
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
import { LAB_DIR, REPO_DIR, HA_URL, CHROMIUM_PATH, HAClient, token, rest } from './ha.mjs';

export { LAB_DIR, REPO_DIR, HA_URL, HAClient, token, rest, chromium };

/** Headless Chromium on the machine's GPU where it has one. */
export function launchChromium({ headless = true } = {}) {
    return chromium.launch({
        headless,
        args: ['--ignore-gpu-blocklist', '--enable-gpu'],
        executablePath: CHROMIUM_PATH,
    });
}

export const args = process.argv.slice(2);
export const opt = (name, dflt = null) => {
    const a = args.find((x) => x === `--${name}` || x.startsWith(`--${name}=`));
    return a === undefined ? dflt : (a.includes('=') ? a.slice(a.indexOf('=') + 1) : true);
};
export const outDir = (...parts) => { const d = resolve(LAB_DIR, 'out', ...parts); mkdirSync(d, { recursive: true }); return d; };
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));


/**
 * A browser context logged in to Home Assistant.
 * @param {import('playwright').Browser} browser
 * @param {{ dark?: boolean, sidebar?: 'docked'|'always_hidden', width?: number, height?: number }} [o]
 */
export async function haContext(browser, { dark = true, sidebar = 'always_hidden', width = 1600, height = 1200 } = {}) {
    const context = await browser.newContext({ baseURL: HA_URL, viewport: { width, height }, deviceScaleFactor: 1, serviceWorkers: 'block', colorScheme: dark ? 'dark' : 'light' });
    await context.addInitScript(({ token, hassUrl, sidebar }) => {
        localStorage.setItem('hassTokens', JSON.stringify({
            access_token: token, token_type: 'Bearer', expires_in: 1e9, hassUrl,
            clientId: `${hassUrl}/`, expires: Date.now() + 1e12, refresh_token: '',
        }));
        localStorage.setItem('dockedSidebar', JSON.stringify(sidebar));
    }, { token: token(), hassUrl: HA_URL, sidebar });
    return context;
}

/**
 * Show a theme variant in this page only. Home Assistant keeps a user's theme
 * choice on the server (every device of that user follows it), so the lab never
 * selects a theme: it sets the page's own state and asks UIX to re-read it.
 * @param {import('playwright').Page} page
 * @param {string} theme
 * @param {boolean} [dark]
 */
export async function showTheme(page, theme, dark = true) {
    const applied = await page.evaluate(({ theme, dark }) => {
        const ha = /** @type {any} */ (document.querySelector('home-assistant'));
        if (!ha.hass.themes.themes[theme]) return false;
        ha._updateHass({ selectedTheme: { theme, dark } });
        ha._applyTheme(dark);
        document.dispatchEvent(new CustomEvent('uix-update', { detail: { reason: 'theme' } }));
        return ha.hass.themes.theme;
    }, { theme, dark });
    if (!applied) throw new Error(`No theme "${theme}" in Home Assistant`);
    await page.waitForTimeout(2500);
    return applied;
}

/** Go to a path inside the loaded page (as a tab or sidebar click does), keeping its state. */
export async function navigate(page, path, settle = 2500) {
    await page.evaluate((p) => { history.pushState(null, '', p); window.dispatchEvent(new CustomEvent('location-changed', { detail: { replace: false } })); }, path);
    await page.waitForLoadState('networkidle').catch(() => {});
    await page.waitForTimeout(settle);
}

/** Every element in the page, shadow roots included (runs in the page). */
export const DEEP = `(sel) => { const out = []; const walk = (root) => { for (const el of root.querySelectorAll('*')) { if (el.matches(sel)) out.push(el); if (el.shadowRoot) walk(el.shadowRoot); } }; walk(document); return out; }`;

/** Open a path and wait for the dashboard to settle. */
export async function openPath(page, path, settle = 2500) {
    await page.goto(path);
    await page.waitForFunction(() => !!document.querySelector('home-assistant')?.hass?.themes?.theme, null, { timeout: 60_000 });
    await page.waitForLoadState('networkidle').catch(() => {});
    // Home Assistant's state and panel translations arrive after the first paint; until
    // then a card shows "on" for "On" and the sidebar "Overview" for "Home"
    await page.waitForFunction(() => {
        const hass = document.querySelector('home-assistant')?.hass;
        return !!hass?.localize?.('component.input_boolean.entity_component._.state.on');
    }, null, { timeout: 30_000 }).catch(() => {});
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(settle);
}

/**
 * A screenshot taken once the picture has stopped changing: styles that arrive
 * late (a template answer, a child element found on a retry) would otherwise make
 * two runs of the same theme differ. Returns how many pictures it took.
 * @param {import('playwright').Page} page
 * @param {object} options - page.screenshot options (path included)
 */
export async function stableShot(page, options, { gap = 900, max = 10 } = {}) {
    const { path, ...rest } = options;
    let last = await page.screenshot(rest);
    for (let n = 2; n <= max; n++) {
        await page.waitForTimeout(gap);
        const next = await page.screenshot(rest);
        if (next.equals(last)) { await page.screenshot({ path, ...rest }); return n; }
        last = next;
    }
    await page.screenshot({ path, ...rest });
    return -1;   // never settled
}
