#!/usr/bin/env node
/**
 * Set the LCARS Font Scale helper in the lab Home Assistant, creating it first
 * when it is missing (input_number.lcars_font_scale, 0.75 to 1.5, step 0.05).
 *
 *   node dev/lab/font-scale.mjs 1.3      # set
 *   node dev/lab/font-scale.mjs          # print
 *   node dev/lab/font-scale.mjs --remove # delete the helper (the theme then uses 1)
 */
import { HAClient, token, args, opt, sleep } from './lib.mjs';

const ENTITY = 'input_number.lcars_font_scale';
const client = await HAClient.connect(token());
const state = async () => (await client.call({ type: 'get_states' })).find((s) => s.entity_id === ENTITY)?.state ?? null;
const value = args.find((a) => !a.startsWith('--'));
if (opt('remove')) {
    const list = await client.call({ type: 'input_number/list' });
    const item = list.find((i) => i.name === 'LCARS Font Scale');
    if (item) await client.call({ type: 'input_number/delete', input_number_id: item.id });
    console.log(item ? 'removed' : 'not there');
} else if (value !== undefined) {
    if ((await state()) === null) {
        await client.call({ type: 'input_number/create', name: 'LCARS Font Scale', min: 0.75, max: 1.5, step: 0.05, initial: 1, mode: 'slider', icon: 'mdi:format-size' });
        await sleep(800);
    }
    await client.callService('input_number', 'set_value', { entity_id: ENTITY, value: Number(value) });
    await sleep(800);
    console.log(`${ENTITY} = ${await state()}`);
} else {
    console.log(`${ENTITY} = ${await state()}`);
}
client.close();
