/**
 * The context matrix: one set of tested cards, placed in every way UIX can reach a
 * card differently (maintainer review, 2026-12):
 *
 *   masonry        standalone in a masonry view
 *   sections       standalone in a Sections view
 *   stack          in a vertical stack
 *   layout-card    in a lovelace-layout-card grid-layout card
 *   grid-view      in a grid-layout view (lovelace-layout-card's view type)
 *   inherit-view   inheriting the theme of their view
 *   inherit-stack  inheriting the theme of their stack (uix theme)
 *   override-view  their own theme inside a themed view
 *   override-stack their own theme inside a themed stack
 *   borders        border sizes: stack overrides, themed cards, the helpers (borders.mjs measures it)
 *
 * Needs lovelace-layout-card. Entities: fixtures.mjs.
 */
import { LAB } from './fixtures.mjs';

export const MATRIX_URL_PATH = 'ha-lcars-matrix';

const TODO = 'todo.shopping_list';
const CONTAINER_THEME = 'LCARS Classic';
const CARD_THEME = 'LCARS Lower Decks I';

const uix = (cls, extra = {}) => ({ uix: { ...(cls ? { class: cls } : {}), ...extra } });
const md = (content, cls, extra = {}) => ({ type: 'markdown', content, ...(cls ? uix(cls) : {}), ...extra });
const button = (cls, entity = LAB.off, extra = {}) => ({
    type: 'button', entity, name: cls, show_name: true, show_icon: true, tap_action: { action: 'none' }, ...uix(cls), ...extra,
});
const stack = (cards, extra = {}) => ({ type: 'vertical-stack', cards, ...extra });
/** A card with its own UIX theme, keeping its class. */
const themed = (card, theme = CARD_THEME) => ({ ...card, uix: { ...(card.uix ?? {}), theme } });

/** The tested cards: frame pieces, buttons, a list, rows, a bar and the card types the theme fixes. */
export function testedCards() {
    return [
        md('# Frame header', 'header-left'),
        { type: 'entities', entities: LAB.numbers.slice(0, 2), ...uix('middle-left') },
        md('# &nbsp;', 'footer-left'),
        button('button-small', LAB.on),
        button('button-lozenge-left'),
        button('button-bar-right', LAB.off, { show_state: true, name: 'Garage' }),
        { type: 'todo-list', entity: TODO, title: 'list-capped-left', ...uix('list-capped-left') },
        {
            type: 'entities',
            entities: [
                { entity: LAB.numbers[0], ...uix('entity-lozenge-left') },
                { entity: LAB.on, ...uix('entity-capped-right') },
            ],
            ...uix('middle-blank'),
        },
        md('bar-large-left', 'bar-large-left'),
        { type: 'gauge', entity: LAB.numbers[2], min: 0, max: 100, ...uix('middle-contained') },
        { type: 'tile', entity: LAB.lamp, features: [{ type: 'light-brightness' }] },
        // the switches' state text is translated after the first draw ("on" or "On" by load): icons only
        { type: 'glance', entities: [{ entity: LAB.on, show_state: false }, { entity: LAB.off, show_state: false }, LAB.numbers[0]], title: 'Glance' },
        { type: 'heading', heading: 'Heading card', heading_style: 'title', icon: 'mdi:star' },
        { type: 'light', entity: LAB.lamp, name: 'Light card' },
    ];
}

const masonry = (path, title, cards, extra = {}) => ({ path, title, type: 'masonry', cards, ...extra });

/** Stack-override cases for borders.mjs: every measured card is a markdown card whose text is its case id. */
const WIDE = { style: ':host {\n  --lcars-vertical-border: 60px;\n  --lcars-horizontal-border: 25px;\n}\n' };
export const BORDER_CASES = {
    'stack-plain': 'stack with wide borders: plain cards',
    'stack-uix-theme': 'stack with wide borders: a card with its own UIX theme',
    'stack-ha-theme': 'stack with wide borders: a card with its own theme: key',
    'layout-plain': 'grid-layout card with wide borders: plain cards',
    'themed-stack': 'stack with a UIX theme and wide borders: plain cards',
    'themed-stack-imp': 'stack with a UIX theme and wide borders set !important: plain cards',
    'stack-helper': 'stack with no override: a card with its own UIX theme follows the helpers',
    'alone-plain': 'standalone card: the helpers',
    'alone-uix-theme': 'standalone card with its own UIX theme: the helpers',
    'alone-ha-theme': 'standalone card with its own theme: key: the helpers',
};
const WIDE_IMPORTANT = { style: ':host {\n  --lcars-vertical-border: 60px !important;\n  --lcars-horizontal-border: 25px !important;\n}\n' };
const frameCase = (id, middle = md(`${id} middle`, 'middle-left')) => [md(`# ${id}`, 'header-left'), middle, md('# &nbsp;', 'footer-left')];

export function buildMatrix() {
    const cards = testedCards();
    const quarter = Math.ceil(cards.length / 4);
    return {
        title: 'HA-LCARS Matrix',
        views: [
            masonry('masonry', 'Masonry', cards),
            {
                path: 'sections', title: 'Sections', type: 'sections', max_columns: 4,
                sections: [0, 1, 2, 3].map((n) => ({ type: 'grid', cards: cards.slice(n * quarter, (n + 1) * quarter).map((c) => ({ ...c, grid_options: { columns: 12, rows: 'auto' } })) })),
            },
            masonry('stack', 'Stack', [stack(cards.slice(0, 7)), stack(cards.slice(7))]),
            masonry('layout-card', 'Layout card', [{
                type: 'custom:layout-card', layout_type: 'custom:grid-layout',
                layout: { 'grid-template-columns': 'repeat(3, 1fr)', 'grid-gap': '8px' }, cards,
            }], { type: 'panel' }),
            { path: 'grid-view', title: 'Grid view', type: 'custom:grid-layout', layout: { 'grid-template-columns': 'repeat(3, 1fr)', 'grid-gap': '8px' }, cards },
            masonry('inherit-view', 'Inherit view', cards, { theme: CONTAINER_THEME }),
            masonry('inherit-stack', 'Inherit stack', [stack(cards.slice(0, 7), uix(undefined, { theme: CONTAINER_THEME })), stack(cards.slice(7), uix(undefined, { theme: CONTAINER_THEME }))]),
            masonry('override-view', 'Override view', cards.map((c) => themed(c)), { theme: CONTAINER_THEME }),
            masonry('override-stack', 'Override stack', [
                stack(cards.slice(0, 7).map((c) => themed(c)), uix(undefined, { theme: CONTAINER_THEME })),
                stack(cards.slice(7).map((c) => themed(c)), uix(undefined, { theme: CONTAINER_THEME })),
            ]),
            masonry('borders', 'Borders', [
                stack(frameCase('stack-plain'), uix(undefined, WIDE)),
                stack(frameCase('stack-uix-theme', themed(md('stack-uix-theme middle', 'middle-left'))), uix(undefined, WIDE)),
                stack(frameCase('stack-ha-theme', { type: 'entities', title: 'stack-ha-theme', entities: [LAB.numbers[0]], theme: CARD_THEME, ...uix('middle-left') }), uix(undefined, WIDE)),
                {
                    type: 'custom:layout-card', layout_type: 'custom:grid-layout', layout: { 'grid-template-columns': '1fr' },
                    cards: frameCase('layout-plain'), ...uix(undefined, WIDE),
                },
                stack(frameCase('themed-stack'), uix(undefined, { ...WIDE, theme: CONTAINER_THEME })),
                stack(frameCase('themed-stack-imp'), uix(undefined, { ...WIDE_IMPORTANT, theme: CONTAINER_THEME })),
                stack(frameCase('stack-helper', themed(md('stack-helper middle', 'middle-left')))),
                stack(frameCase('alone-plain')),
                themed(md('alone-uix-theme', 'middle-left')),
                { type: 'entities', title: 'alone-ha-theme', entities: [LAB.numbers[0]], theme: CARD_THEME, ...uix('middle-left') },
            ]),
        ],
    };
}
