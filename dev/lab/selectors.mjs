#!/usr/bin/env node
/**
 * Which selectors cost the browser the most when a view opens.
 *
 *   node dev/lab/selectors.mjs --view=buttons [--throttle=4] [--top=40] [--tag=name]
 *
 * Opens the reference view as a tab tap does while Chrome records its selector
 * statistics (the "Selector stats" of DevTools' performance panel), and adds them
 * up per selector: time spent matching, how often it was tried, how often it
 * matched. A selector tried thousands of times that hardly ever matches is the
 * kind worth rewriting. Writes out/<tag>/selectors-<view>.json.
 */
import { writeFileSync } from 'node:fs';
import { launchChromium, haContext, openPath, opt, outDir, sleep } from './lib.mjs';
import { REFERENCE_URL_PATH } from './reference.mjs';

const view = String(opt('view', 'buttons'));
const RATE = Number(opt('throttle', 4));
const TOP = Number(opt('top', 40));
const tag = String(opt('tag', 'selectors'));

const browser = await launchChromium();
const context = await haContext(browser, { width: 1280, height: 800 });
const page = await context.newPage();
await openPath(page, `/${REFERENCE_URL_PATH}/bars`, 4000);
const cdp = await context.newCDPSession(page);
if (RATE > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: RATE });

const events = [];
cdp.on('Tracing.dataCollected', (e) => events.push(...e.value));
const done = new Promise((resolve) => cdp.once('Tracing.tracingComplete', resolve));
await cdp.send('Tracing.start', {
    transferMode: 'ReportEvents',
    traceConfig: { includedCategories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'disabled-by-default-blink.debug'] },
});
await page.evaluate((p) => { history.pushState(null, '', p); window.dispatchEvent(new CustomEvent('location-changed', { detail: { replace: false } })); }, `/${REFERENCE_URL_PATH}/${view}`);
await sleep(Number(opt('wait', 9000)));
await cdp.send('Tracing.end');
await done;
await browser.close();

/** @type {Map<string, { ms: number, attempts: number, matches: number, fastReject: number }>} */
const bySelector = new Map();
let recalcs = 0, recalcMs = 0;
for (const e of events) {
    if (e.name === 'UpdateLayoutTree' || e.name === 'RecalculateStyles') { if (e.ph === 'X') { recalcs++; recalcMs += (e.dur ?? 0) / 1000; } }
    if (e.name !== 'SelectorStats') continue;
    for (const t of e.args?.selector_stats?.selector_timings ?? []) {
        const s = bySelector.get(t.selector) ?? { ms: 0, attempts: 0, matches: 0, fastReject: 0 };
        s.ms += (t['elapsed (us)'] ?? 0) / 1000;
        s.attempts += t.match_attempts ?? 0;
        s.matches += t.match_count ?? 0;
        s.fastReject += t.fast_reject_count ?? 0;
        bySelector.set(t.selector, s);
    }
}
// every complete event by name: where the time around style work goes
const byName = new Map();
for (const e of events) { if (e.ph !== 'X' || !e.dur) continue; const n = byName.get(e.name) ?? { ms: 0, n: 0 }; n.ms += e.dur / 1000; n.n++; byName.set(e.name, n); }
const names = [...byName].map(([name, v]) => ({ name, ...v })).sort((x, y) => y.ms - x.ms);
if (opt('events')) { console.log('     ms   count  event'); for (const r of names.slice(0, 30)) console.log(`${r.ms.toFixed(0).padStart(7)} ${String(r.n).padStart(7)}  ${r.name}`); }
// the element counts of the style recalculations
const recalcEvents = events.filter((e) => e.ph === 'X' && e.name === 'UpdateLayoutTree').map((e) => ({ ms: e.dur / 1000, elements: e.args?.elementCount ?? null })).sort((x, y) => y.ms - x.ms);
if (opt('events')) console.log('largest recalculations (ms / elements):', recalcEvents.slice(0, 10).map((r) => `${r.ms.toFixed(0)}/${r.elements}`).join('  '));
const rows = [...bySelector].map(([selector, s]) => ({ selector, ...s })).sort((a, b) => b.ms - a.ms);
const total = rows.reduce((a, r) => a + r.ms, 0);
writeFileSync(`${outDir(tag)}/selectors-${view}.json`, JSON.stringify({ view, throttle: RATE, recalcs, recalcMs, selectorMs: total, rows }, null, 1));
console.log(`${view}: ${recalcs} style recalculations, ${Math.round(recalcMs)} ms; ${rows.length} selectors, ${Math.round(total)} ms matching`);
console.log('     ms  attempts  matches  selector');
for (const r of rows.slice(0, TOP)) console.log(`${r.ms.toFixed(1).padStart(7)} ${String(r.attempts).padStart(9)} ${String(r.matches).padStart(8)}  ${r.selector.replace(/\s+/g, ' ').slice(0, 150)}`);
