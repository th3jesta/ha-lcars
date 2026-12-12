#!/usr/bin/env node
/**
 * Two metrics runs side by side.
 *
 *   node dev/lab/summary.mjs <tagA> <tagB> [--device=laptop|tablet]
 */
import { readFileSync, existsSync } from 'node:fs';
import { outDir, opt, args } from './lib.mjs';

const [a, b] = args.filter((x) => !x.startsWith('--'));
const devices = opt('device') ? [opt('device')] : ['laptop', 'tablet'];
const pct = (x, y) => (x ? `${y >= x ? '+' : ''}${Math.round(((y - x) / x) * 100)}%` : '');
const line = (label, x, y, unit = '') => console.log(`  ${label.padEnd(44)} ${String(x).padStart(8)} -> ${String(y).padStart(8)} ${unit.padEnd(3)} ${pct(x, y)}`);
for (const device of devices) {
    const fa = `${outDir(a)}/metrics-${device}.json`, fb = `${outDir(b)}/metrics-${device}.json`;
    if (!existsSync(fa) || !existsSync(fb)) continue;
    const A = JSON.parse(readFileSync(fa, 'utf8')).summary, B = JSON.parse(readFileSync(fb, 'utf8')).summary;
    console.log(`== ${device} (throttle ${A.throttle}): ${a} -> ${b}`);
    line('theme data', A.static.themesKB, B.static.themesKB, 'KB');
    line('root inline style', A.static.rootStyleKB, B.static.rootStyleKB, 'KB');
    line('uix-nodes', A.static.uixNodes, B.static.uixNodes);
    line('CSS text in uix-nodes', A.static.cssKB, B.static.cssKB, 'KB');
    line('live template subscriptions', A.static.templates, B.static.templates);
    line('cold: cards styled after', A.coldLoad.styledMs, B.coldLoad.styledMs, 'ms');
    line('cold: page ready after', A.coldLoad.totalMs, B.coldLoad.totalMs, 'ms');
    line('cold: websocket received', A.coldLoad.wsRecvKB, B.coldLoad.wsRecvKB, 'KB');
    line('cold: first websocket message', A.coldLoad.firstMessageKB, B.coldLoad.firstMessageKB, 'KB');
    line('cold: template subscriptions', A.coldLoad.templateSubs, B.coldLoad.templateSubs);
    line('cold: template bytes up', A.coldLoad.templateSentKB, B.coldLoad.templateSentKB, 'KB');
    for (const [view, passes] of Object.entries(A.views)) for (const pass of Object.keys(passes)) {
        const x = passes[pass], y = B.views[view]?.[pass];
        if (!y) continue;
        console.log(`  ${view} ${pass} (${x.cards} cards)`);
        line('    styled after', x.styledMs, y.styledMs, 'ms');
        line('    style recalculation', x.styleMs, y.styleMs, 'ms');
        line('    layout', x.layoutMs, y.layoutMs, 'ms');
        line('    main-thread task', x.taskMs, y.taskMs, 'ms');
        line('    long tasks', x.longTaskMs, y.longTaskMs, 'ms');
        line('    websocket up', Math.round(x.wsSentBytes / 1024), Math.round(y.wsSentBytes / 1024), 'KB');
        line('    template subscriptions', x.templateSubs, y.templateSubs);
    }
    if (A.helperChange && B.helperChange) {
        line('helper change: websocket received', Math.round(A.helperChange.wsRecvBytes / 1024), Math.round(B.helperChange.wsRecvBytes / 1024), 'KB');
        line('helper change: main-thread task', A.helperChange.taskMs, B.helperChange.taskMs, 'ms');
    }
}
