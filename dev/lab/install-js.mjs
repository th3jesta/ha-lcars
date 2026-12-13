#!/usr/bin/env node
/**
 * Put this checkout's lcars.js into the lab Home Assistant as a dashboard
 * resource (served from its www folder), or take it out again.
 *
 *   node dev/lab/install-js.mjs            # copy and register (a new ?v= each time, so browsers reload it)
 *   node dev/lab/install-js.mjs --remove   # unregister and delete the copy
 *
 * HA_WWW_DIR names the Home Assistant www folder (default: the LCARdS lab's,
 * ~/code/homeassistant-core/config/www).
 */
import { copyFileSync, mkdirSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { homedir } from 'node:os';
import { HAClient, REPO_DIR, token, opt } from './lib.mjs';

const www = process.env.HA_WWW_DIR ?? resolve(homedir(), 'code/homeassistant-core/config/www');
const dir = resolve(www, 'ha-lcars-lab');
const URL_BASE = '/local/ha-lcars-lab/lcars.js';
const client = await HAClient.connect(token());
const resources = await client.call({ type: 'lovelace/resources' });
const mine = resources.filter((r) => r.url.startsWith(URL_BASE));
if (opt('remove')) {
    for (const r of mine) await client.call({ type: 'lovelace/resources/delete', resource_id: r.id });
    rmSync(dir, { recursive: true, force: true });
    console.log(mine.length ? 'lcars.js resource removed' : 'no lcars.js resource was registered');
} else {
    mkdirSync(dir, { recursive: true });
    copyFileSync(resolve(REPO_DIR, 'lcars.js'), resolve(dir, 'lcars.js'));
    const url = `${URL_BASE}?v=${Date.now()}`;
    if (mine.length) await client.call({ type: 'lovelace/resources/update', resource_id: mine[0].id, res_type: 'js', url });
    else await client.call({ type: 'lovelace/resources/create', res_type: 'js', url });
    console.log(`lcars.js registered as ${url} (reload the browser)`);
}
client.close();
