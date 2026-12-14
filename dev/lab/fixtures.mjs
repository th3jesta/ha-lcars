/**
 * The entities the reference dashboard shows, created in the lab Home Assistant
 * when missing. All are helpers or template entities named lcars_lab_*, so the lab
 * never touches anything else in that Home Assistant.
 *
 * Also needed, from Home Assistant itself: todo.shopping_list (Shopping list
 * integration) and weather.forecast_home (Met.no, set up at onboarding).
 */
import { rest } from './ha.mjs';

export const LAB = {
    on: 'input_boolean.lcars_lab_on',
    off: 'input_boolean.lcars_lab_off',
    numbers: ['input_number.lcars_lab_value', 'input_number.lcars_lab_power', 'input_number.lcars_lab_shields', 'input_number.lcars_lab_temperature'],
    lamp: 'light.lcars_lab_lamp',
    lamp2: 'light.lcars_lab_lamp_2',
};

const HELPERS = {
    [LAB.on]: { type: 'input_boolean/create', name: 'LCARS Lab On' },
    [LAB.off]: { type: 'input_boolean/create', name: 'LCARS Lab Off' },
    'input_number.lcars_lab_value': { type: 'input_number/create', name: 'LCARS Lab Value', min: 0, max: 100, step: 1, mode: 'slider' },
    'input_number.lcars_lab_power': { type: 'input_number/create', name: 'LCARS Lab Power', min: 0, max: 100, step: 1, mode: 'slider', unit_of_measurement: '%' },
    'input_number.lcars_lab_shields': { type: 'input_number/create', name: 'LCARS Lab Shields', min: 0, max: 100, step: 1, mode: 'slider', unit_of_measurement: '%' },
    'input_number.lcars_lab_temperature': { type: 'input_number/create', name: 'LCARS Lab Temperature', min: 10, max: 35, step: 0.5, mode: 'slider', unit_of_measurement: '°C' },
};

/** Template lights over three helpers each: power, brightness level 0-255, hue. */
const LAMPS = {
    [LAB.lamp]: { name: 'LCARS Lab Lamp', key: 'lcars_lab_lamp' },
    [LAB.lamp2]: { name: 'LCARS Lab Lamp 2', key: 'lcars_lab_lamp_2' },
};

/** Fixed values, so a picture is the same on every run. */
export const FIXED_STATES = {
    numbers: { 'input_number.lcars_lab_value': 42, 'input_number.lcars_lab_power': 65, 'input_number.lcars_lab_shields': 80, 'input_number.lcars_lab_temperature': 21.5 },
    on: [LAB.on, 'input_boolean.lcars_lab_lamp_power'],
    off: [LAB.off],
};

/** Create every missing lab entity. Returns the ids it created. */
export async function ensureLabEntities(client) {
    const have = new Set((await client.states()).map((s) => s.entity_id));
    const created = [];
    const lampHelpers = Object.fromEntries(Object.values(LAMPS).flatMap(({ name, key }) => [
        [`input_boolean.${key}_power`, { type: 'input_boolean/create', name: `${name} Power` }],
        [`input_number.${key}_level`, { type: 'input_number/create', name: `${name} Level`, min: 0, max: 255, step: 1, initial: 180, mode: 'slider' }],
        [`input_number.${key}_hue`, { type: 'input_number/create', name: `${name} Hue`, min: 0, max: 360, step: 1, initial: 30, mode: 'slider' }],
    ]));
    for (const [id, command] of Object.entries({ ...HELPERS, ...lampHelpers })) {
        if (have.has(id)) continue;
        await client.call(command);
        created.push(id);
    }
    for (const [id, { name, key }] of Object.entries(LAMPS)) {
        if (have.has(id)) continue;
        const power = `input_boolean.${key}_power`, level = `input_number.${key}_level`, hue = `input_number.${key}_hue`;
        const on = { action: 'input_boolean.turn_on', target: { entity_id: power } };
        const flow = await rest('/api/config/config_entries/flow', { method: 'POST', body: { handler: 'template', show_advanced_options: false } });
        const step = await rest(`/api/config/config_entries/flow/${flow.flow_id}`, { method: 'POST', body: { next_step_id: 'light' } });
        await rest(`/api/config/config_entries/flow/${step.flow_id}`, {
            method: 'POST',
            body: {
                name,
                state: `{{ is_state('${power}', 'on') }}`,
                turn_on: [on],
                turn_off: [{ action: 'input_boolean.turn_off', target: { entity_id: power } }],
                level: `{{ states('${level}') | int(0) }}`,
                set_level: [{ action: 'input_number.set_value', target: { entity_id: level }, data: { value: '{{ brightness }}' } }, on],
                hs: `{{ (states('${hue}') | float(0), 80) }}`,
                set_hs: [{ action: 'input_number.set_value', target: { entity_id: hue }, data: { value: '{{ h }}' } }, on],
            },
        });
        created.push(id);
    }
    return created;
}

/** Put the shown entities at their fixed values. */
export async function fixStates(client) {
    for (const [entity_id, value] of Object.entries(FIXED_STATES.numbers)) await client.callService('input_number', 'set_value', { entity_id, value });
    for (const entity_id of FIXED_STATES.on) await client.callService('input_boolean', 'turn_on', { entity_id });
    for (const entity_id of FIXED_STATES.off) await client.callService('input_boolean', 'turn_off', { entity_id });
}
