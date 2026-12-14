#!/usr/bin/env node
/**
 * Push the reference dashboard (reference.mjs) and the context matrix
 * (matrix.mjs) to Home Assistant as /ha-lcars-reference and /ha-lcars-matrix, and set the helpers it shows to fixed values. Creates the lab's
 * entities (fixtures.mjs) when they are missing.
 *
 *   node dev/lab/push.mjs
 */
import { HAClient, HA_URL, token } from './lib.mjs';
import { buildReference, REFERENCE_URL_PATH } from './reference.mjs';
import { buildMatrix, MATRIX_URL_PATH } from './matrix.mjs';
import { ensureLabEntities, fixStates } from './fixtures.mjs';

if (process.argv[1] && process.argv[1].endsWith('push.mjs')) {
    const client = await HAClient.connect(token());
    const created = await ensureLabEntities(client);
    if (created.length) console.log(`Created ${created.length} lab entities`);
    const dashboards = await client.call({ type: 'lovelace/dashboards/list' });
    for (const [urlPath, config, icon] of [[REFERENCE_URL_PATH, buildReference(), 'mdi:palette-swatch'], [MATRIX_URL_PATH, buildMatrix(), 'mdi:table']]) {
        if (!dashboards.some((d) => d.url_path === urlPath)) {
            await client.call({ type: 'lovelace/dashboards/create', url_path: urlPath, title: config.title, icon, mode: 'storage', require_admin: false, show_in_sidebar: true });
        }
        await client.call({ type: 'lovelace/config/save', url_path: urlPath, config });
        console.log(`Pushed ${config.title}: ${config.views.map((v) => v.path).join(', ')}`);
        console.log(`  ${HA_URL}/${urlPath}/${config.views[0].path}`);
    }
    await fixStates(client);
    client.close();
}
