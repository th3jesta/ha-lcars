/**
 * The HA-LCARS reference dashboard: every documented class and the card types the
 * theme has fixes for, built from Home Assistant's own cards only. It is the
 * fixed picture the efficiency work is checked against (see README.md here).
 *
 * Entities: the LCARdS test helpers of the lab Home Assistant (static values, set
 * by shots.mjs), `todo.shopping_list` and `weather.forecast_home`.
 */
const TOGGLE_ON = 'input_boolean.lcards_test_lights';
const TOGGLE_OFF = 'input_boolean.lcards_test_toggle';
const NUMBERS = ['input_number.lcards_test_value', 'input_number.lcards_test_power', 'input_number.lcards_test_shields', 'input_number.lcards_test_temperature'];
const TODO = 'todo.shopping_list';

const uix = (cls, extra = {}) => ({ uix: { class: cls, ...extra } });
const md = (content, cls, extra = {}) => ({ type: 'markdown', content, ...(cls ? uix(cls) : {}), ...extra });
const entities = (cls, rows = NUMBERS.slice(0, 3), extra = {}) => ({ type: 'entities', entities: rows, ...(cls ? uix(cls) : {}), ...extra });
const button = (cls, entity = TOGGLE_OFF, extra = {}) => ({
    type: 'button', entity, name: cls, show_name: true, show_icon: true, tap_action: { action: 'none' }, ...uix(cls), ...extra,
});
const stack = (cards, extra = {}) => ({ type: 'vertical-stack', cards, ...extra });
const row = (cards, extra = {}) => ({ type: 'horizontal-stack', cards, ...extra });
const section = (cards, extra = {}) => ({ type: 'grid', cards, ...extra });
const wide = (card, columns = 12) => ({ ...card, grid_options: { columns, rows: 'auto' } });
const view = (path, title, sections, extra = {}) => ({ type: 'sections', path, title, max_columns: 4, sections, ...extra });

const SIDES = ['left', 'right', 'contained', 'open'];
const SHAPES = ['lozenge', 'bullet', 'capped', 'barrel'];

/** A header / middle / footer frame of one side. */
const frame = (side, middle = entities(side === 'open' ? 'middle-blank' : `middle-${side}`)) => wide(stack([
    md(`# Header ${side}`, `header-${side}`),
    middle,
    md('# &nbsp;', `footer-${side}`),
]));

export function buildReference() {
    return {
        title: 'HA-LCARS Reference',
        views: [
            // 1. header, middle and footer classes
            view('frames', 'Frames', [
                ...SIDES.map((side) => section([frame(side)])),
                section([wide(stack([md('# Blank middle', 'header-contained'), entities('middle-blank'), md('middle-blank markdown', 'middle-blank'), md('# &nbsp;', 'footer-contained')]))]),
                section([wide(stack([md('# Markdown middles', 'header-left'), md('Text in a **middle-left** card.', 'middle-left'), md('Text in a **middle-contained** card.', 'middle-contained'), md('# &nbsp;', 'footer-left')]))]),
            ]),

            // 2. button classes
            view('buttons', 'Buttons', [
                section([wide(row([button('button-small'), button('button-small', TOGGLE_ON)])), wide(row([button('button-large'), button('button-large', TOGGLE_ON)]))]),
                ...SHAPES.map((shape) => section([
                    wide(row([button(`button-${shape}-left`), button(`button-${shape}-left`, TOGGLE_ON)])),
                    wide(row([button(`button-${shape}-right`), button(`button-${shape}-right`, TOGGLE_ON)])),
                ])),
                section([
                    wide(button('button-bar-left', TOGGLE_ON, { show_state: true, name: 'Porch' })),
                    wide(button('button-bar-right', TOGGLE_OFF, { show_state: true, name: 'Garage' })),
                ]),
                // the README's small button: a light card
                section([wide(row([
                    { type: 'light', entity: 'light.lcards_test_lamp', name: 'Desk Lamp', ...uix('button-small') },
                    { type: 'light', entity: 'light.lcards_test_lamp_2', name: 'Lamp 2', ...uix('button-small') },
                ]))]),
                // small buttons inside a frame, as the README intends them
                section([wide(stack([
                    md('# Buttons in a frame', 'header-left'),
                    { ...row([button('button-small'), button('button-small', TOGGLE_ON), button('button-small')]), ...uix('middle-left') },
                    md('# &nbsp;', 'footer-left'),
                ]))]),
            ]),

            // 3. bars
            view('bars', 'Bars', [
                section([wide(md('bar-left', 'bar-left')), wide(md('bar-large-left', 'bar-large-left'))]),
                section([wide(md('bar-right', 'bar-right')), wide(md('bar-large-right', 'bar-large-right'))]),
            ]),

            // 4. to-do lists (list-* classes), some with a card theme as the README shows
            view('lists', 'Lists', [
                ...SHAPES.map((shape) => section([
                    wide({ type: 'todo-list', entity: TODO, title: `list-${shape}-left`, ...uix(`list-${shape}-left`) }),
                    wide({ type: 'todo-list', entity: TODO, title: `list-${shape}-right`, ...uix(`list-${shape}-right`) }),
                ])),
                section([
                    wide({ type: 'todo-list', entity: TODO, title: 'Lower Decks theme', theme: 'LCARS Lower Decks I', ...uix('list-lozenge-left') }),
                    wide({ type: 'todo-list', entity: TODO, title: 'Plain to-do list' }),
                ]),
            ]),

            // 5. entity rows (entity-* classes, no-cap, readout widths)
            view('rows', 'Rows', [
                section([wide(stack([
                    md('# Entities card', 'header-left'),
                    {
                        type: 'entities',
                        entities: [
                            { entity: NUMBERS[0], icon: 'none', ...uix('entity-lozenge-left') },
                            { entity: NUMBERS[1], ...uix('entity-capped-left') },
                            { entity: NUMBERS[2], ...uix('entity-bullet-left') },
                            { entity: NUMBERS[3], ...uix('entity-barrel-left no-cap') },
                            { entity: TOGGLE_ON, ...uix('entity-lozenge-right') },
                            { entity: TOGGLE_OFF, ...uix('entity-capped-right no-cap') },
                            { entity: NUMBERS[0], ...uix('entity-bullet-right') },
                            { entity: NUMBERS[1], ...uix('entity-barrel-right') },
                        ],
                        ...uix('middle-blank'),
                    },
                    md('# &nbsp;', 'footer-right'),
                ], uix(undefined, { style: ':host{\n  --lcars-readout-width: 150px;\n  --lcars-vertical-border: 40px;\n}\n' })))]),
                section([wide(stack([
                    md('# Readout width on the card', 'header-right'),
                    {
                        type: 'entities',
                        entities: [
                            { entity: NUMBERS[0], ...uix('entity-lozenge-left') },
                            { entity: NUMBERS[1], ...uix('entity-capped-right') },
                            { entity: TOGGLE_ON },
                        ],
                        ...uix('footer-right', { style: ':host {\n  --lcars-readout-width: 125px;\n}\n' }),
                    },
                ]))]),
                section([wide(entities(undefined, [...NUMBERS, TOGGLE_ON, TOGGLE_OFF], { title: 'Plain entities card' }))]),
            ]),

            // 6. card types the theme has fixes for
            view('types', 'Card types', [
                section([
                    wide({ type: 'gauge', entity: NUMBERS[0], min: 0, max: 100, name: 'Gauge' }, 6),
                    wide({ type: 'gauge', entity: NUMBERS[2], min: 0, max: 100, needle: true, severity: { green: 0, yellow: 50, red: 80 }, ...uix('middle-contained') }, 6),
                ]),
                section([
                    wide(md('# Heading one\n## Heading two\nPlain text with a [link](https://example.com) and `code`.\n\n- a list item\n- another')),
                    wide({ type: 'heading', heading: 'Heading card', heading_style: 'title', icon: 'mdi:star' }),
                ]),
                section([
                    wide({ type: 'glance', entities: [TOGGLE_ON, TOGGLE_OFF, NUMBERS[0]], title: 'Glance' }),
                    wide({ type: 'entity', entity: NUMBERS[1], name: 'Entity card' }, 6),
                    wide({ type: 'tile', entity: 'light.lcards_test_lamp', features: [{ type: 'light-brightness' }] }, 6),
                ]),
                section([
                    wide({ type: 'light', entity: 'light.lcards_test_lamp', name: 'Light card' }, 6),
                    wide({ type: 'sensor', entity: NUMBERS[3], name: 'Sensor card' }, 6),
                ]),
            ]),

            // 7. stacks, titles in borders, nesting
            view('stacks', 'Stacks', [
                section([wide(stack([entities('header-left', NUMBERS.slice(0, 2)), entities('footer-left', NUMBERS.slice(2, 4))], { title: 'Vertical stack title' }))]),
                section([wide(row([md('one', 'middle-left'), md('two', 'middle-right')], { title: 'Horizontal stack title' }))]),
                section([wide(stack([
                    md('# Nested stacks', 'header-contained'),
                    { ...row([stack([button('button-small'), button('button-small', TOGGLE_ON)]), entities(undefined, NUMBERS.slice(0, 2))]), ...uix('middle-contained') },
                    md('# &nbsp;', 'footer-contained'),
                ]))]),
                section([wide({ ...stack([md('# Classes on the stack', undefined), entities(undefined, NUMBERS.slice(0, 2))]), ...uix('header-left') })]),
            ]),

            // 8. per-card overrides: themes and the variables the README documents
            view('overrides', 'Overrides', [
                section([wide(stack([md('# Card theme: Red Alert', 'header-left', { theme: 'LCARS Red Alert' }), entities('middle-left', NUMBERS.slice(0, 2), { theme: 'LCARS Red Alert' }), md('# &nbsp;', 'footer-left', { theme: 'LCARS Red Alert' })]))]),
                section([wide(stack([md('# Wide borders', 'header-contained'), entities('middle-contained', NUMBERS.slice(0, 2)), md('# &nbsp;', 'footer-contained')], uix(undefined, { style: ':host{\n  --lcars-vertical-border: 60px;\n  --lcars-horizontal-border: 20px;\n}\n' })))]),
                section([wide(row([button('button-lozenge-left', TOGGLE_ON, { theme: 'LCARS Lower Decks I' }), button('button-capped-right', TOGGLE_OFF, { theme: 'LCARS 25C' })]))]),
            ]),

            // 9. a view with its own theme
            view('view-theme', 'View theme', [
                section([frame('left')]),
                section([wide(row([button('button-lozenge-left'), button('button-bullet-right', TOGGLE_ON)])), wide(md('bar-large-left', 'bar-large-left'))]),
                section([wide({ type: 'todo-list', entity: TODO, title: 'To-do', ...uix('list-capped-right') })]),
            ], { theme: 'LCARS Classic' }),

            // Not part of the pixel gate (compare.mjs UNGATED): looked at, not required to match.
            // 10. content that changes by itself
            view('live', 'Live', [
                section([
                    wide({ type: 'weather-forecast', entity: 'weather.forecast_home', show_forecast: false }),
                    wide({ type: 'calendar', entities: [] }),
                ]),
            ]),
            // 12 (ungated until it has a reference picture of its own): the text-scale class
            view('text-scale', 'Text scale', [
                section([frame('left')]),
                section([wide(stack([md('# Stack at 1.3', 'header-left'), entities('middle-left'), md('# &nbsp;', 'footer-left')],
                    uix('text-scale', { style: ':host { --ha-font-size-scale: 1.3; }\n' })))]),
                section([
                    wide(entities(undefined, NUMBERS.slice(0, 3), { title: 'Card at 0.8', ...uix('text-scale', { style: ':host { --ha-font-size-scale: 0.8; }\n' }) })),
                    wide(entities(undefined, NUMBERS.slice(0, 3), { title: 'Card with no class' })),
                ]),
                section([wide(row([
                    button('button-lozenge-left', TOGGLE_ON, uix('button-lozenge-left text-scale', { style: ':host { --ha-font-size-scale: 1.5; }\n' })),
                    button('button-lozenge-left', TOGGLE_ON),
                ]))]),
            ]),
            // 11. uix.theme on a card: settles in different final states from one load to
            // the next with the theme as released (found 2026-12-12), so it cannot gate
            view('uix-theme', 'UIX theme', [
                section([wide(stack([md('# uix theme: Classic', 'header-right', uix('header-right', { theme: 'LCARS Classic' })), { ...entities(undefined, NUMBERS.slice(0, 2)), ...uix('middle-right', { theme: 'LCARS Classic' }) }, md('# &nbsp;', undefined, uix('footer-right', { theme: 'LCARS Classic' }))]))]),
                section([wide(button('button-lozenge-left', TOGGLE_ON, uix('button-lozenge-left', { theme: 'LCARS Lower Decks I' })))]),
            ]),
        ],
    };
}

export const REFERENCE_URL_PATH = 'ha-lcars-reference';
/** Fixed helper values, so a screenshot is the same on every run. */
export const FIXED_STATES = {
    numbers: { 'input_number.lcards_test_value': 42, 'input_number.lcards_test_power': 65, 'input_number.lcards_test_shields': 80, 'input_number.lcards_test_temperature': 21.5 },
    on: [TOGGLE_ON, 'input_boolean.lcards_test_lamp_power'],
    off: [TOGGLE_OFF],
};
