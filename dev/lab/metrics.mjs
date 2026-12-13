#!/usr/bin/env node
/**
 * What the theme costs on the reference dashboard, as numbers.
 *
 *   node dev/lab/metrics.mjs --tag=baseline [--device=laptop|tablet] [--throttle=4] [--runs=3]
 *                            [--views=frames,buttons,rows,types] [--cdp=9222] [--base=http://<this machine>:8123]
 *
 * laptop  Chromium here, CPU throttled (4x is about a slow tablet).
 * tablet  Chrome on the tablet over adb: `adb forward tcp:9222 localabstract:chrome_devtools_remote`
 *         and --base with an address the tablet can reach.
 *
 * Per run, for a cold page load of the first view:
 *   theme data in the page, the root's inline style, websocket bytes each way, the
 *   template subscriptions and their bytes, uix-node count and CSS text held.
 * Then for each view, opened as a tab tap does (created) and again (switched back):
 *   time until the cards have their theme styles, the browser's script / style /
 *   layout totals and long tasks.
 * Then a helper change (LCARS Vertical +1 and back): websocket bytes and time to settle.
 *
 * Writes out/<tag>/metrics-<device>.json and prints the medians.
 */
import { writeFileSync } from 'node:fs';
import { HAClient, HA_URL, launchChromium, haContext, token, opt, outDir, sleep, LCARDS_DIR } from './lib.mjs';
import { REFERENCE_URL_PATH } from './reference.mjs';
import { fixStates } from './push.mjs';

const tag = opt('tag', 'baseline');
const device = opt('device', 'laptop');
const RATE = Number(opt('throttle', device === 'laptop' ? 4 : 1));
const RUNS = Number(opt('runs', 3));
const VIEWS = String(opt('views', 'frames,buttons,rows,types,lists')).split(',');
const BASE = String(opt('base', HA_URL)).replace(/\/$/, '');
const median = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : null; };

/** In the page: everything UIX holds, and how the theme sits in the document. */
const SNAPSHOT = () => {
    const nodes = [];
    const walk = (root) => { for (const el of root.querySelectorAll('*')) { if (el.localName === 'uix-node') nodes.push(el); if (el.shadowRoot) walk(el.shadowRoot); } };
    walk(document);
    const byType = {};
    let css = 0;
    for (const n of nodes) {
        const t = n.getAttribute('uix-type') || '?';
        const len = (n._rendered_styles || '').length;
        css += len;
        byType[t] = byType[t] || { nodes: 0, css: 0 };
        byType[t].nodes++; byType[t].css += len;
    }
    const cache = window.uix_template_cache || {};
    const keys = Object.keys(cache);
    const hass = document.querySelector('home-assistant').hass;
    const st = document.documentElement.style;
    let rootBytes = 0, rootUix = 0;
    for (let i = 0; i < st.length; i++) { const v = st.getPropertyValue(st[i]); rootBytes += v.length; if (/card-mod|uix/.test(st[i])) rootUix += v.length; }
    return {
        theme: hass.themes.theme,
        themes: Object.keys(hass.themes.themes).length,
        themesBytes: JSON.stringify(hass.themes).length,
        rootStyleBytes: rootBytes, rootStyleUixBytes: rootUix,
        uixNodes: nodes.length, cssBytes: css, byType,
        templates: keys.length,
        templateBytes: keys.reduce((a, k) => a + cache[k].template.length, 0),
        templateResultBytes: keys.reduce((a, k) => a + (cache[k].value || '').length, 0),
    };
};

/** In the page: poll until every card's uix-node holds styles; resolves with the timings. */
const WAIT_STYLED = (limit) => new Promise((resolve) => {
    const t0 = performance.now();
    let firstCard = null, styled = null, lastCount = -1, stableSince = t0;
    const tick = () => {
        const cards = [];
        const walk = (root) => { for (const el of root.querySelectorAll('*')) { if (el.localName === 'uix-node' && el.getAttribute('uix-type') === 'card') cards.push(el); if (el.shadowRoot) walk(el.shadowRoot); } };
        const view = (() => { const f = (root) => { for (const el of root.querySelectorAll('*')) { if (el.localName === 'hui-view') return el; if (el.shadowRoot) { const r = f(el.shadowRoot); if (r) return r; } } return null; }; return f(document); })();
        if (view) walk(view.shadowRoot ?? view);
        const now = performance.now();
        if (cards.length && firstCard === null) firstCard = now - t0;
        const done = cards.length > 0 && cards.every((n) => (n._rendered_styles || '').length > 0);
        if (cards.length !== lastCount) { lastCount = cards.length; stableSince = now; styled = null; }
        if (done && styled === null) styled = now - t0;
        if (!done) styled = null;
        if ((done && now - stableSince > 1500) || now - t0 > limit) return resolve({ cards: cards.length, firstCardMs: firstCard, styledMs: styled, timedOut: !done });
        setTimeout(tick, 25);
    };
    tick();
});

const client = await HAClient.connect(token());
await fixStates(client);

let browser, context;
if (device === 'tablet') {
    const { chromium } = await import(`${LCARDS_DIR}/node_modules/@playwright/test/index.mjs`);
    browser = await chromium.connectOverCDP(`http://localhost:${opt('cdp', 9222)}`);
    context = browser.contexts()[0];
} else {
    browser = await launchChromium();
}

const runs = [];
for (let r = 0; r < RUNS; r++) {
    const ctx = device === 'tablet' ? context : await haContext(browser, { width: 1280, height: 800 });
    const page = await ctx.newPage();
    if (device === 'tablet') {
        await page.addInitScript(({ token, hassUrl }) => { try { localStorage.setItem('hassTokens', JSON.stringify({ access_token: token, token_type: 'Bearer', expires_in: 1e9, hassUrl, clientId: `${hassUrl}/`, expires: Date.now() + 1e12, refresh_token: '' })); localStorage.setItem('dockedSidebar', JSON.stringify('always_hidden')); } catch { /* another origin */ } }, { token: token(), hassUrl: BASE });
    }
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: false });
    await cdp.send('Performance.enable');
    const ws = { sentBytes: 0, recvBytes: 0, firstRecvBytes: 0, templateSubs: 0, templateSentBytes: 0, templateRecvBytes: 0 };
    cdp.on('Network.webSocketFrameSent', (e) => { const d = e.response.payloadData; ws.sentBytes += d.length; const n = (d.match(/"type":"render_template"/g) || []).length; if (n) { ws.templateSubs += n; ws.templateSentBytes += d.length; } });
    cdp.on('Network.webSocketFrameReceived', (e) => { const d = e.response.payloadData; ws.recvBytes += d.length; if (d.length > ws.firstRecvBytes && ws.recvBytes < 8e6) ws.firstRecvBytes = Math.max(ws.firstRecvBytes, d.length); if (/"event":\{"result":/.test(d)) ws.templateRecvBytes += d.length; });
    const perf = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
    const go = (path) => page.evaluate((p) => { history.pushState(null, '', p); window.dispatchEvent(new CustomEvent('location-changed', { detail: { replace: false } })); }, path);

    // cold load of the first view
    const t0 = Date.now();
    await page.goto(`${BASE}/${REFERENCE_URL_PATH}/${VIEWS[0]}`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => !!document.querySelector('home-assistant')?.hass?.themes?.theme, null, { timeout: 90_000 });
    const cold = await page.evaluate(WAIT_STYLED, 60_000);
    cold.totalMs = Date.now() - t0;
    await sleep(3000);
    const snapshot = await page.evaluate(SNAPSHOT);
    const load = { ...cold, ws: { ...ws }, snapshot };

    // long tasks from here on
    await page.evaluate(() => { window.__long = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__long.push(e.duration); }).observe({ entryTypes: ['longtask'] }); });
    if (RATE > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: RATE });

    const views = {};
    for (const path of VIEWS.slice(1).concat(VIEWS[0])) {
        for (const pass of ['created', 'switched']) {
            // a view not seen yet is created; seen once, Home Assistant keeps and reconnects it
            if (pass === 'created' && path === VIEWS[0]) continue;
            await go(`/${REFERENCE_URL_PATH}/bars`);
            await sleep(2500);
            await page.evaluate(() => { window.__long = []; });
            const m0 = await perf();
            const w0 = { ...ws };
            await go(`/${REFERENCE_URL_PATH}/${path}`);
            const styled = await page.evaluate(WAIT_STYLED, 60_000);
            await sleep(500);
            const m1 = await perf();
            const long = await page.evaluate(() => window.__long);
            (views[path] ??= {})[pass] = {
                ...styled,
                scriptMs: Math.round((m1.ScriptDuration - m0.ScriptDuration) * 1000),
                styleMs: Math.round((m1.RecalcStyleDuration - m0.RecalcStyleDuration) * 1000),
                layoutMs: Math.round((m1.LayoutDuration - m0.LayoutDuration) * 1000),
                taskMs: Math.round((m1.TaskDuration - m0.TaskDuration) * 1000),
                longTasks: long.length, longTaskMs: Math.round(long.reduce((a, b) => a + b, 0)), longestMs: Math.round(Math.max(0, ...long)),
                wsSentBytes: ws.sentBytes - w0.sentBytes, wsRecvBytes: ws.recvBytes - w0.recvBytes, templateSubs: ws.templateSubs - w0.templateSubs,
            };
        }
    }

    // a helper change: what every card re-renders for
    await go(`/${REFERENCE_URL_PATH}/${VIEWS[0]}`);
    await sleep(3000);
    const before = Number((await client.call({ type: 'get_states' })).find((s) => s.entity_id === 'input_number.lcars_vertical')?.state);
    let helper = null;
    if (Number.isFinite(before)) {
        await page.evaluate(() => { window.__long = []; });
        const w0 = { ...ws }; const m0 = await perf();
        await client.callService('input_number', 'set_value', { entity_id: 'input_number.lcars_vertical', value: before + 1 });
        await sleep(4000);
        const m1 = await perf();
        const long = await page.evaluate(() => window.__long);
        helper = {
            wsRecvBytes: ws.recvBytes - w0.recvBytes, templateRecvBytes: ws.templateRecvBytes - w0.templateRecvBytes,
            styleMs: Math.round((m1.RecalcStyleDuration - m0.RecalcStyleDuration) * 1000), taskMs: Math.round((m1.TaskDuration - m0.TaskDuration) * 1000),
            longTaskMs: Math.round(long.reduce((a, b) => a + b, 0)),
        };
        await client.callService('input_number', 'set_value', { entity_id: 'input_number.lcars_vertical', value: before });
        await sleep(1500);
    }
    runs.push({ load, views, helper });
    console.log(`run ${r + 1}/${RUNS}: cold styled ${Math.round(load.styledMs ?? -1)} ms, ${load.snapshot.uixNodes} nodes, ${load.ws.templateSubs} template subscriptions`);
    await page.close();
    if (device !== 'tablet') await ctx.close();
}
if (device === 'tablet') {
    // the runs hid the sidebar in the tablet's browser: give the setting back
    const page = await context.newPage();
    await page.goto(`${BASE}/manifest.json`, { waitUntil: 'domcontentloaded' }).catch(() => {});
    await page.evaluate(() => { try { localStorage.removeItem('dockedSidebar'); } catch { /* another origin */ } }).catch(() => {});
    await page.close();
}
if (device !== 'tablet') await browser.close(); else await browser.close().catch(() => {});
client.close();

// medians
const pick = (f) => median(runs.map(f).filter((v) => v != null));
const first = runs[0].load.snapshot;
const summary = {
    tag, device, throttle: RATE, runs: RUNS, at: new Date().toISOString(), theme: first.theme,
    static: {
        themes: first.themes, themesKB: Math.round(first.themesBytes / 1024), rootStyleKB: +(first.rootStyleBytes / 1024).toFixed(1), rootStyleUixKB: +(first.rootStyleUixBytes / 1024).toFixed(1),
        uixNodes: first.uixNodes, cssKB: Math.round(first.cssBytes / 1024), templates: first.templates,
        templateKB: Math.round(first.templateBytes / 1024), templateResultKB: Math.round(first.templateResultBytes / 1024), byType: first.byType,
    },
    coldLoad: {
        styledMs: Math.round(pick((r) => r.load.styledMs)), totalMs: pick((r) => r.load.totalMs),
        wsSentKB: Math.round(pick((r) => r.load.ws.sentBytes) / 1024), wsRecvKB: Math.round(pick((r) => r.load.ws.recvBytes) / 1024),
        firstMessageKB: Math.round(pick((r) => r.load.ws.firstRecvBytes) / 1024),
        templateSubs: pick((r) => r.load.ws.templateSubs), templateSentKB: Math.round(pick((r) => r.load.ws.templateSentBytes) / 1024), templateRecvKB: Math.round(pick((r) => r.load.ws.templateRecvBytes) / 1024),
    },
    views: Object.fromEntries(Object.keys(runs[0].views).map((path) => [path, Object.fromEntries(Object.keys(runs[0].views[path]).map((pass) => [pass,
        Object.fromEntries(['cards', 'firstCardMs', 'styledMs', 'scriptMs', 'styleMs', 'layoutMs', 'taskMs', 'longTaskMs', 'longestMs', 'wsSentBytes', 'wsRecvBytes', 'templateSubs']
            .map((k) => [k, Math.round(pick((r) => r.views[path]?.[pass]?.[k]) ?? -1)]))]))])),
    helperChange: runs[0].helper ? Object.fromEntries(Object.keys(runs[0].helper).map((k) => [k, pick((r) => r.helper?.[k])])) : null,
};
const file = `${outDir(tag)}/metrics-${device}.json`;
writeFileSync(file, JSON.stringify({ summary, runs }, null, 1));
console.log(JSON.stringify(summary, null, 1));
console.log(file);
