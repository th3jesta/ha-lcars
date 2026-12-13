#!/usr/bin/env node
/**
 * Show or set UIX's performance settings (the integration's options) through
 * Home Assistant's options flow.
 *
 *   node dev/lab/uix-options.mjs                       # show
 *   node dev/lab/uix-options.mjs --icons=off --hash=off --throttle=200 --dialog=late
 *   node dev/lab/uix-options.mjs --reset               # every performance setting off
 *
 *   --icons=off|on      "Disable icon styling patching" (off = patching disabled)
 *   --hash=off|on       "Disable hash template variable and updates"
 *   --throttle=<ms>|off "Throttle entity state updates"
 *   --dialog=late|early "Delay dialog styling until shown"
 */
import { HA_URL, token, opt } from './lib.mjs';

const api = async (path, body) => {
    const r = await fetch(`${HA_URL}${path}`, { method: body ? 'POST' : 'GET', headers: { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    if (!r.ok) throw new Error(`${path}: ${r.status} ${await r.text()}`);
    return r.json();
};
const entry = (await api('/api/config/config_entries/entry')).find((e) => e.domain === 'uix');
if (!entry) throw new Error('UIX is not installed');

let flow = await api('/api/config/config_entries/options/flow', { handler: entry.entry_id });
flow = await api(`/api/config/config_entries/options/flow/${flow.flow_id}`, { next_step_id: 'performance_settings' });
const now = Object.fromEntries(flow.data_schema.map((f) => [f.name, f.default]));

const want = { ...now };
if (opt('reset')) Object.assign(want, { hass_throttle_enable: false, dialog_apply_after_show: false, disable_hash_template_variable: false, disable_icon_styling: false, disable_entity_picture_image_override: false });
if (opt('icons')) want.disable_icon_styling = opt('icons') === 'off';
if (opt('hash')) want.disable_hash_template_variable = opt('hash') === 'off';
if (opt('dialog')) want.dialog_apply_after_show = opt('dialog') === 'late';
if (opt('throttle')) { want.hass_throttle_enable = opt('throttle') !== 'off'; if (want.hass_throttle_enable) want.hass_throttle_ms = Number(opt('throttle')); }

if (JSON.stringify(want) === JSON.stringify(now)) {
    await fetch(`${HA_URL}/api/config/config_entries/options/flow/${flow.flow_id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token()}` } });
} else {
    await api(`/api/config/config_entries/options/flow/${flow.flow_id}`, want);
}
console.log(JSON.stringify(want));
