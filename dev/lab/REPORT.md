# HA-LCARS on UIX: where the time and data go, and what an experimental branch does about it

December 2026. Based on HA-LCARS `master` at `99fcf0b` (4.1.4) and UIX 9.2.1.

This is a report on an investigation into what HA-LCARS costs a browser, done with the aim of making the theme lighter on slow devices (wall tablets) **without changing how it looks**. Everything described is on one experimental branch, `feature-uix-efficiency`, which also carries a test lab, a new feature (adjustable text size, #262) and two small fixes. Nothing here is a request to merge as is: the branch is a proof, and section 9 suggests how it could be split into reviewable pieces.

## 1. Summary

The theme's CSS itself is not the problem. Three things around it are, and all three can be fixed in the generator and the preamble with no selector or rule changed:

1. **Every variant carries its own copy of the style blocks.** 24 variants, 84 KB each, sent to every browser on every connect.
2. **The card and row blocks contain Jinja.** UIX then needs a server round trip per card before it can style it, and sends the whole 36 KB card block up and back for each card.
3. **The blocks ship with comments and indentation**, and a copy sits in every card.

Measured on a reference dashboard, released theme against the branch:

| | Released (4.1.4) | Branch |
|---|---|---|
| Theme data sent on every connect | 2495 KB | 511 KB |
| Template data sent up on a cold page load | 880 KB | 15 KB |
| CSS re-sent when a helper changes (one view) | 1683 KB | 8 KB |
| CSS text held in the page (26-card view) | 1021 KB | 776 KB |
| 42-button view: cards styled after (laptop at 4x CPU / Tab A9+) | 1332 / 1001 ms | 767 / 363 ms |
| List view: cards styled after (laptop / tablet) | 1338 / 837 ms | 888 / 567 ms |
| Coming back to a view after 20 s: cards styled after | 933 / 595 ms | at once |
| Page ready on a cold load, tablet | 5.2 s | 3.9 s |

The look is checked by pictures: 98 screenshots per build (7 variants, 11 dashboard views, 3 pictures of the interface around them), compared pixel by pixel with the released theme. They match, with one deliberate exception described in section 5 (a documented override that did not work before and now does).

Two further ideas, and UIX's own performance settings, were measured and found to gain nothing (section 6). That is a finding too: the remaining cost of the theme is the cost of drawing LCARS frames, not waste.

## 2. How the theme reaches a card

For readers who have not been inside UIX. For each element it styles (a card, an entity row, a sidebar item), UIX 9.2:

1. Creates a `<uix-node>` in the element's shadow root.
2. Reads `--uix-theme` / `--card-mod-theme` from the element's computed style to get a theme name, then looks up the style block for the element's type in `hass.themes`. A theme may point at another theme's blocks: `themes[name]['card-mod-theme']` is followed.
3. Parses the block from YAML. There is no cache: once per node, and again on every theme update.
4. If the block's own CSS contains any Jinja (`{{` or `{%`), subscribes to a `render_template` websocket stream and writes the CSS only when the server answers. Without Jinja it writes the CSS at once.
5. For each child selector path (for example `ha-card ha-gauge$`), searches for the element, retrying 6 times over about 1.5 s when it is absent, and creates another `<uix-node>` there.

Two details matter:

- **The template cache is keyed by the template text and its variables, and for a card the variables include the card's config.** Two cards with different configs never share a subscription, even when the template never mentions `config`. So a templated card block means one subscription per card, each carrying the full block.
- **UIX drops a view's subscriptions 20 seconds after the view is left.** Coming back later pays the full template traffic again.

In HA-LCARS the card block opens with five templated variables (`--lcars-horizontal-border`, `--lcars-vertical-border`, `--lcars-middle-vertical-border`, `--lcars-sound`, `--lcars-texture`), under the comment "Re-resolve these here for cards with theme overrides". The row block has one more (`--lcars-global-readout-width`). Those six lines are what makes both blocks templates.

## 3. How it was measured

A lab lives on the branch in `dev/lab/`, next to this report (its [README](README.md) lists every script). It drives a Home Assistant that has the theme and UIX installed.

**Reference dashboard.** Twelve views that exercise what the theme documents or styles:

- Frames: header, middle and footer cards in left, right, contained, open and blank.
- Buttons: small and large; lozenge, bullet, capped, barrel and bar, left and right.
- Bars and list classes.
- Entity rows: the eight `entity-*` classes, `no-cap`, readout widths.
- Card types with their own fixes: entities, to-do list, gauge, markdown, calendar, weather.
- Vertical and horizontal stacks with titles in borders; grid layouts.
- Overrides: `--lcars-vertical-border` and `--lcars-readout-width` in a card's own style, a card `theme:`, a view `theme:`, `uix: theme:`.
- Live helper values; the single-card text size class.

**Pictures.** `shots.mjs` photographs every view in seven variants (Default, Classic, 25C, Modern dark and light, Picard I, Red Alert), plus the top bar with sidebar, a more-info dialog, the profile page and settings pages. `compare.mjs` diffs two sets. Two sets of the *unchanged* theme match on every picture, after handling the sources of noise found along the way:

| Noise | Handling |
|---|---|
| Styles arriving late | each picture is retaken until two in a row are identical |
| The header clock | pinned to a fixed text while the picture is taken |
| "5 minutes ago" in more-info; Home Assistant's own sidebar labels | those rectangles are left out |
| The weather card | in a view that is reported but does not gate |
| 1 to 4 stray pixels | an allowance of 8 pixels |
| Cards with `uix: theme:` | see the note below |

A note on `uix: theme:`: with the **released** theme, two loads of the same page settle in different colours for the same card (17,520 pixels of a 360 by 260 stack). It is a race that exists today, not something the branch introduces, so that view is reported but does not gate.

**Numbers.** `metrics.mjs` records, for a cold load and for opening each view:

- theme data size and the root element's inline style;
- websocket bytes each way, and how many template subscriptions were made;
- `<uix-node>` count and the CSS text held in them;
- the time from opening a view until its cards have their theme styles;
- the browser's style, layout and main-thread totals, and long tasks.

It ran on two devices: a laptop (Chromium with the CPU throttled 4x) and a Galaxy Tab A9+ (Chrome over adb, no throttle). Figures are medians of 3 runs. Run-to-run spread is about 10%, and about 15% when the laptop was hot, so builds are only compared back to back, and differences under 10% are treated as no difference.

## 4. The baseline (released theme)

Static, first view of the reference dashboard (26 cards):

| | Released |
|---|---|
| Themes in the page | 27 (24 variants and the 3 preamble blocks) |
| Theme data (`hass.themes`) | 2495 KB |
| Root element inline style | 84.9 KB, of which style blocks 66.6 KB |
| `<uix-node>` elements | 160 (26 card, 66 sidebar item, 15 row, others) |
| CSS text held in them | 1021 KB (913 KB in the 26 card nodes) |
| Live template subscriptions | 30 (835 KB of template text) |

Opening a view for the first time:

| View (cards) | Device | Cards styled after | Style recalculation | Main-thread work | Websocket up / down |
|---|---|---|---|---|---|
| buttons (42) | laptop 4x | 1332 ms | 398 ms | 1671 ms | 1477 / 1437 KB |
| | tablet | 1001 ms | 400 ms | 1493 ms | 1477 / 1437 KB |
| rows (8 cards, 15 rows) | laptop 4x | 633 ms | 336 ms | 1260 ms | 356 / 338 KB |
| | tablet | 329 ms | 217 ms | 970 ms | 356 / 338 KB |
| lists (10) | laptop 4x | 1338 ms | 558 ms | 1752 ms | 389 / 385 KB |
| | tablet | 837 ms | 403 ms | 1415 ms | 389 / 385 KB |

What this shows:

- **Cards sit unstyled for 0.3 to 1.3 seconds on a first visit.** The cards exist within a few milliseconds; their theme styles arrive only when the server has answered each card's template.
- **A view of 42 buttons moves 1.5 MB each way** over the websocket to get styled.
- **A helper change** (LCARS Vertical moved by 1) makes the server re-send 1683 KB of CSS for one view: every card's whole block again.
- **Coming back to a view after 20 seconds costs the same as the first visit.**

## 5. What the branch changes

Each step is its own commit (plus a "chore: generate theme files" commit), and each was gated by the pictures before the next began.

### 5.1 One shared copy of the style blocks (generator only)

Commit `87c0fb4`. Today each variant sets `card-mod-theme` to its own name and merges `*card-mod-css`. The generator now merges the nine blocks into one carrier theme only, **LCARS Default**, and every variant's `card-mod-theme` names it. Variants keep their own colours and variables.

- **Why the look cannot change:** the CSS text UIX finds is byte for byte the same; only where it is stored differs. The generator checks this.
- **Check:** all gated pictures match the released theme. The flattened (iOS) file for the carrier is unchanged.

| | Released | With this step |
|---|---|---|
| Theme data | 2495 KB | 540 KB |
| Root inline style | 84.9 KB | 17.5 KB |
| First websocket message (laptop / tablet) | 3231 / 2676 KB | 1276 / 722 KB |
| Page ready, cold load (laptop / tablet) | 2884 / 5225 ms | 2787 / 4488 ms |

Things to know:

- The preamble's blocks still exist as pseudo-themes in the file, so users' own themes that merge the anchors keep working.
- A user who copies a single variant out of `lcars.yaml` into their own file now needs LCARS Default present as well. Worth a README line.
- The carrier could instead be a dedicated entry; LCARS Default was chosen so the theme picker gains nothing new.

### 5.2 No Jinja in the card and row blocks (preamble)

Commit `82caf04`. The six templated lines leave the card and row blocks.

- The root block, which already reads the helpers, also publishes each value under a second name: `--lcars-live-vertical-border`, `--lcars-live-horizontal-border`, and the readout width.
- The static defaults in `&base` become `lcars-vertical-border: var(--lcars-live-vertical-border, 35px)` and the same for horizontal. Where a theme is applied inline (a card or view with its own `theme:`), that re-resolves to the helper's value, which is what the per-card template was for.

The card block is then plain CSS, so UIX writes it at once, with no subscription.

| | Released | With 5.1 and 5.2 |
|---|---|---|
| Live template subscriptions (26-card view) | 30 | 3 |
| Cold load: template bytes sent | 880 KB | 15 KB |
| Cold load: websocket received (laptop) | 4302 KB | 1505 KB |
| A helper change: websocket received | 1683 KB | 8 KB |

| Cards styled after, first visit | Laptop 4x | Tab A9+ |
|---|---|---|
| buttons (42) | 1332 to 878 ms | 1001 to 391 ms |
| rows (8 cards, 15 rows) | 633 to 353 ms | 329 to 135 ms |
| lists (10) | 1338 to 994 ms | 837 to 545 ms |
| a view returned to after 20 s | 933 to 7 ms | 595 to 2 ms |

The subscriptions that remain on a view are Home Assistant's own markdown cards rendering their content, plus the theme's root, header clock and sidebar templates.

**One deliberate change in behaviour.** The README documents setting `--lcars-vertical-border` in a stack's own style. In the released theme that override does nothing: every card's own `!important` copy of the variable wins. With the per-card copies gone, the override works as documented. In the pictures this shows as one card in the "overrides" view (a stack with 60 px and 20 px borders set in its own style) in each of the seven variants. Card `theme:`, view `theme:` and `uix: theme:` are unchanged. We kept it, since it is what the README says; anyone who had written such an override and seen no effect will now see it take effect. Section 11.2 extends it to themed cards inside the stack.

**One thing that did not improve.** Total main-thread work on a first visit is flat to 27% lower, but long tasks rose on some views (tablet, buttons: 274 to 384 ms). The same styling work now lands in one burst as the cards are created, instead of trickling in as template answers arrive. Cards are styled sooner; the browser is not doing less.

### 5.3 Minified blocks (generator only)

Commit `661cce8`. The generator writes the blocks without CSS comments, blank lines and the indentation inside each block: 84 KB to 68.5 KB. `src/preamble.yaml` stays as readable as it is.

- `check_minified()` stops the build unless every block is the same CSS before and after.
- Braces are never moved (the flattener reads `{` as a block start), and the flattener gives the same CSS from the minified file.
- **Check:** pictures match the previous step.

| | Before | After |
|---|---|---|
| CSS text held in the page (26-card view) | 1019 KB | 776 KB |
| Theme data | 542 KB | 511 KB |
| First visit, laptop 4x, buttons / lists: cards styled after | 878 / 994 ms | 767 / 888 ms |

Small and consistent on the laptop (5 to 15%); within the spread on the tablet.

## 6. Measured and dropped

### Fewer child selector paths: no gain

The card block has five child paths, and every card runs all five searches with retries. A throwaway build with all five removed changed nothing measurable (buttons: 1406 against 1404 ms of main-thread work). Not worth the risk of moving selectors.

### Rewriting the card block's CSS: no gain

A throwaway build with the card block **emptied** did 36% less main-thread work on a 42-button view on the laptop, and 41% less on the tablet. That looked like room for a rewrite, so it was taken apart:

- **Selector matching is not the cost.** Chrome's selector statistics for the 42-button view: 690 ms of style recalculation, of which matching selectors is 35 ms. The dearest single selector costs 6 ms.
- **A sheet that is present but matches nothing costs almost nothing.**
- **On cards with LCARS classes, the cost is the styling itself:** borders, radii and backgrounds that the browser then has to lay out. That is the theme doing its job.
- **On cards without classes,** most of the overhead is the base rule's text colour variables, re-declared on every card: about 60 of 76 ms of extra style time on a 9-card view, or about 4% of that view's work. They are there for correctness inside themed regions.

Five more throwaway builds, first visit on the laptop at 4x (style recalculation / main-thread work, ms):

| Card block | buttons (42 cards, all with classes) | types (9 cards, mostly without) |
|---|---|---|
| As it is | 411 / 1406 | 207 / 1056 |
| Empty | 155 / 899 | 131 / 910 |
| Only the common base rule, no variables in it | 158 / 995 | 123 / 835 |
| Only the common base rule | 260 / 1129 | 178 / 927 |
| The class rules without the base rule | 392 / 1459 | 143 / 1053 |
| All rules, no variables in the base rule | 356 / 1388 | 148 / 1011 |

Conclusion: the most a restructure could gain is 1 to 5% of a first visit, against a real risk to text colours. Left alone.

### UIX's own performance settings (measured on the tablet)

UIX has per-installation switches under its integration options (Performance settings). A theme cannot turn them on, but could recommend them, so each was measured on the Tab A9+ with the finished branch: six passes back to back, the first and last with everything off to show the spread.

First visit to a view, main-thread work in ms (cards styled after, ms):

| View | All off | Icon styling patching disabled | Hash template variable disabled | Both | Throttle 200 ms | All off again |
|---|---|---|---|---|---|---|
| buttons (42) | 1109 (370) | 1064 (349) | 1087 (359) | 1075 (331) | 1112 (355) | 1090 (363) |
| rows (8 cards, 15 rows) | 998 (171) | 954 (136) | 980 (164) | 957 (190) | 965 (172) | 974 (244) |
| types (9) | 837 (197) | 785 (150) | 800 (194) | 796 (198) | 922 (207) | 807 (225) |
| lists (10) | 1402 (501) | 1342 (509) | 1316 (642) | 1249 (631) | 1327 (544) | 1338 (567) |

- **Nothing here is worth a recommendation.** Every setting is inside the spread between the two "all off" passes. Disabling the icon styling patching is the lowest in most rows, by 2 to 6%, which is too small to call.
- Style recalculation is identical in every pass (buttons: 253 to 256 ms), as expected: none of these settings changes what the theme's CSS costs.
- **Not covered by this test:** the throttle limits re-rendering when many entities change at once, and the reference dashboard is quiet, so its figure says only that it costs nothing at rest. "Delay dialog styling until shown" was not measured.

These passes are also the tablet's final numbers for the branch: the 42-button view is styled after 350 to 370 ms (released theme: 1001 ms), and a cold page is ready after 3.7 to 3.9 s (released: 5.2 s, measured in an earlier session).

## 7. Adjustable text size (#262)

Built on the mechanism of 5.2, so it adds no template to the card or row blocks.

**For the user:** one optional helper, `input_number.lcars_font_scale`, a factor (1 is today's size, 1.3 is 30% larger; clamped to 0.5 to 2). Without the helper nothing changes.

**How it works:**

- The theme sets Home Assistant's own scale variable, `--ha-font-size-scale`, from the helper, and declares Home Assistant's nine derived sizes (`--ha-font-size-xs` to `-5xl`) with it. There is one scaling variable, Home Assistant's; the helper only feeds it.
- It is declared once on the drawer, so the sidebar, dashboards, settings and the profile page inherit it, and again for dialogs and more-info, which sit outside the drawer. One marker in the generator expands to the lines.
- The theme's own fixed sizes follow at the point of use: to-do items, the readout label, settings and alert titles. Sizes tied to the layout stay: the top bar's clock and title, the 60 px button bar, the readout value.
- **Sidebar:** follows the scale only when the LCARS Menu Font helper is absent; that helper still wins.
- **One card:** a `text-scale` class. A card or stack with the class sets `--ha-font-size-scale` in its own style. A class was chosen over a hook on every card because the hook measured 5 to 11% slower on every card, and a rule that matches nothing is free.
- **Text sized in `rem`:** Home Assistant's data tables hard-code `0.875rem`, which follows the root element's font size, out of a theme's reach. `lcars.js` gains a small `FontScale` class that sets the root font size from the same helper under an LCARS theme and removes it at 1. Without `lcars.js`, everything but that `rem` text still scales.

**Check:** at scale 1 with no helper, the pictures match the previous step. Pictures at 0.8, 1.3 and 1.5 were reviewed by eye. Cost: none measurable.

**Settings pages.** Looking at the settings navigation at larger sizes raised a separate point: its rows are Home Assistant's 14 / 12 px, and Antonio at the same size is 19% narrower than Roboto, so they read small. The branch moves them one step up Home Assistant's own scale (16 / 14 px, via the list item's `headline` and `supporting-text` parts). This is a visible change at scale 1, and is its own commit (`cd37099`) so it can be taken or left. Released theme on the left, branch on the right:

![Settings rows before and after](report/settings-rows.png)

## 8. Fixes found on the way

- **View tab labels sat low in the top bar** (`178e7cd`). Home Assistant pads the tab's inner part by `(height - 20px) / 2` on top and adds its own bottom padding; in the theme's 40 px bar the part came to 46 px. Barely visible at normal size (the label is 1 px low), obvious with larger text (at 1.5 the label touched the bottom edge). The part is now the tab's own height and centres its label. Before and after at normal size, then at 1.5:

  ![Tab labels before and after](report/tab-centering.png)
- **The documented border override on a stack** now works, for themed cards inside the stack too (section 11.2).

## 9. If this goes upstream

The branch mixes everything. As separate, reviewable changes in the repo's conventions (issue first, one branch each):

| Change | Touches | Changes the look? |
|---|---|---|
| The lab (`dev/lab/`) | new folder only | no |
| Shared style blocks (5.1) | `py/generate_themes.py` | no |
| No templates in card and row blocks (5.2), stack borders (11.2) | `src/preamble.yaml`, README | the stack border override works again |
| Minified blocks (5.3) | `py/generate_themes.py` | no |
| Text size (#262) | preamble, generator, `lcars.js`, README | no, unless the helper is set |
| Settings row text 16 / 14 | preamble | yes, slightly |
| Tab label centering | preamble | tab labels move up 1 px |

5.1 and 5.3 are independent of everything else. Text size depends on 5.2.

Open questions for the maintainers:

1. Carrier theme: LCARS Default, or a dedicated entry?
2. ~~The stack border override~~ Answered in the review: stacks override every nested card, themed cards follow the helpers (section 11.2).
3. Names: the `text-scale` class, the `lcars_font_scale` helper, the `--lcars-live-*` variables.
4. ~~Is `dev/lab/` wanted in the repo?~~ Yes (maintainer review): it now runs from this checkout alone, with Playwright from its own `package.json`, the token in the gitignored `secrets/` folder, and agent rules in `AGENTS.md`.
5. `lcars.js` is served from the `js-main` branch: the `FontScale` class would need to land there.

Not attempted, noted for later:

- Proposals to UIX itself, which would help every UIX theme: a template cache key that ignores unused variables, caching the parsed theme YAML, no retries for a child path whose host filter already failed, class-scoped theme keys.
- UIX 9 features the theme does not use yet: `uix-fonts` (could remove the manual font resource step), and more style targets such as `uix-toast`.
- Open issues #256, #249, #225, #209.

## 10. Reproducing it

```bash
git checkout feature-uix-efficiency
node dev/lab/push.mjs                         # create the reference dashboard
node dev/lab/install.mjs --ref=master         # install the released theme
node dev/lab/shots.mjs --tag=released         # 98 pictures
node dev/lab/metrics.mjs --tag=released       # numbers, laptop
node dev/lab/install.mjs                      # install the branch's theme
node dev/lab/shots.mjs --tag=branch
node dev/lab/metrics.mjs --tag=branch
node dev/lab/compare.mjs released branch      # picture differences
node dev/lab/summary.mjs released branch      # numbers side by side
```

Tablet numbers: `adb forward tcp:9222 localabstract:chrome_devtools_remote`, then `metrics.mjs --device=tablet --base=http://<this machine>:8123`.

## 11. After the maintainer review (2026-12-14)

### 11.1 Every tested card in every context

UIX reaches a card differently by its container and by how it gets its theme, so the lab has a second dashboard, the context matrix ([matrix.mjs](matrix.mjs), `/ha-lcars-matrix`). One set of 14 tested cards (frame header, middle and footer, three button classes, a to-do list class, entity row classes, a bar, a gauge, tile, glance, heading and light cards) in each context:

| View | Context |
|---|---|
| `masonry` | standalone in a masonry view |
| `sections` | standalone in a Sections view |
| `stack` | in vertical stacks |
| `layout-card` | in a lovelace-layout-card `grid-layout` card |
| `grid-view` | in a `custom:grid-layout` view |
| `inherit-view` | inheriting the theme of their view |
| `inherit-stack` | inheriting the theme of their stack (`uix: theme`) |
| `override-view` | their own theme inside a themed view |
| `override-stack` | their own theme inside a themed stack |
| `borders` | border-size cases (11.2) |

Result, released theme against the branch, LCARS Default and LCARS Picard I: **18 of 20 pictures the same**; the two that differ are the `borders` view, where the stack overrides now apply (intended). The reference dashboard, same two variants: 20 of 24 the same; the differences are the stack with wide borders in `overrides` (intended) and `text-scale` (a feature the released theme does not have).

### 11.2 Stack border override

History: in 4.0 a stack could set `--lcars-vertical-border` / `--lcars-horizontal-border` for every card in it. 4.1.2 (`7cebe41`, #236) copied the helper templates into every card with `!important`, so individually themed cards follow the helpers, and that silenced the stack override.

The branch keeps both:
- Section 5.2 removed the per-card copies: a themed card resolves to the helper through `--lcars-live-*`, and a plain card inherits a stack's value again.
- New: every container (vertical and horizontal stack, grid, layout card) hands its widths to the cards inside it as `--lcars-stack-*`, set on the container's own children; the theme's base variables read `--lcars-stack-*` first, then `--lcars-live-*`, then the default. A themed card in an overriding stack follows the stack; anywhere else it follows the helper. Setting the hand-over on the children, not the container, keeps a themed container from referring to itself.

Measured with [borders.mjs](borders.mjs), helpers at 40 / 20, stack override 60 / 25 (header top / middle left):

| Case | Released | Branch |
|---|---|---|
| Stack override, plain cards | 20 / 40 | **25 / 60** |
| Stack override, card with its own `uix: theme` | 20 / 40 | **25 / 60** |
| Stack override, card with its own `theme:` | 20 / 40 | **25 / 60** |
| Layout card override, plain cards | 20 / 40 | **25 / 60** |
| Stack with its own theme and an override | 20 / 40 | 20 / 40 |
| Same, override set `!important` | 25 / 60 | 25 / 60 |
| Stack without override, themed card | 20 / 40 | 20 / 40 |
| Standalone plain, `uix: theme` and `theme:` cards | 40 | 40 |

With the vertical helper moved to 48, every themed card outside an overriding stack follows it live. A stack with its own theme needs `!important` on its override (the theme's inline values win on the stack itself); the README's new "Border sizes in a stack" section says so.

### 11.3 Flattened theme

`install.mjs --flat` installs `theme_flat/lcars_flat.yaml`. The matrix on the released flat file against the branch's: 18 of 20 the same, the two `borders` pictures differ as above; `borders.mjs` measures the same table on the flat file.

Found on the way, also in the released flat file: in the flattened theme the `list-capped-left` to-do list loses its item styling (the items draw unstyled). Not caused by the branch; not fixed here.

### 11.4 Dev files and secrets

- The lab runs from this checkout alone: its own websocket client and settings ([ha.mjs](ha.mjs)), its own entities ([fixtures.mjs](fixtures.mjs), `lcars_lab_*`), Playwright from `dev/lab/package.json`.
- Machine settings in the gitignored `dev/lab/local.json` (`local.example.json`).
- Tokens in `secrets/` (gitignored except its README). `AGENTS.md` tells agents never to read or show them, `CLAUDE.md` points there, and `.claude/settings.json` denies reading the folder.
- No token was ever committed: the earlier lab read it from outside the repo.
