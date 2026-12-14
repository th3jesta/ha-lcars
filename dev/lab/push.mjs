#!/usr/bin/env node
/**
 * Push the reference dashboard (reference.mjs) to Home Assistant as
 * /ha-lcars-reference and set the helpers it shows to fixed values. Creates the lab's
 * entities (fixtures.mjs) when they are missing.
 *
 *   node dev/lab/push.mjs
 */
import { HAClient, HA_URL, token } from './lib.mjs';
import { buildReference, REFERENCE_URL_PATH } from './reference.mjs';
import { ensureLabEntities, fixStates } from './fixtures.mjs';

if (process.argv[1] && process.argv[1].endsWith('push.mjs')) {
    const client = await HAClient.connect(token());
    const created = await ensureLabEntities(client);
    if (created.length) console.log(`Created ${created.length} lab entities`);
    const config = buildReference();
    const dashboards = await client.call({ type: 'lovelace/dashboards/list' });
    if (!dashboards.some((d) => d.url_path === REFERENCE_URL_PATH)) {
        await client.call({ type: 'lovelace/dashboards/create', url_path: REFERENCE_URL_PATH, title: config.title, icon: 'mdi:palette-swatch', mode: 'storage', require_admin: false, show_in_sidebar: true });
    }
    await client.call({ type: 'lovelace/config/save', url_path: REFERENCE_URL_PATH, config });
    await fixStates(client);
    console.log(`Pushed ${config.views.length} views: ${config.views.map((v) => v.path).join(', ')}`);
    console.log(`${HA_URL}/${REFERENCE_URL_PATH}/${config.views[0].path}`);
    client.close();
}
