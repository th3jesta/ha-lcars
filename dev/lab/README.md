# Theme lab: is a change invisible, and what does it save?

Tools for changing how the theme is built or delivered without changing how it
looks. They drive a Home Assistant that has the theme installed and write
pictures and numbers under `out/` (not committed).

## Setup

What the machine needs (not in the repo): Node 22 or later, a test Home Assistant
(not your house: the lab creates helpers, a dashboard and theme files in it) with
UIX and lovelace-layout-card installed, the Shopping list and Met.no integrations
(`todo.shopping_list`, `weather.forecast_home`), and a Chromium (Playwright's own
or a system one).

1. `cd dev/lab && npm install` (Playwright).
2. A long-lived access token of that Home Assistant in `secrets/ha-token` at the
   repo root ([secrets/README.md](../../secrets/README.md); gitignored), or in `$HA_TOKEN`.
3. Copy `local.example.json` to `local.json` (gitignored) and set `haUrl`, the
   Home Assistant config folder `haConfigDir` (where `install.mjs` writes the theme),
   and `chromiumPath` for a system Chromium (leave it out for Playwright's own:
   `npx playwright install chromium`). The environment variables `HA_URL`,
   `HA_CONFIG_DIR` and `CHROMIUM_PATH` override it.

`push.mjs` creates the entities the dashboard shows (`lcars_lab_*` helpers and two
template lights, [fixtures.mjs](fixtures.mjs)) when they are missing.

| Script | What it does |
|---|---|
| `reference.mjs` | The reference dashboard: every documented class, the card types the theme has fixes for, per-card overrides, a themed view. Home Assistant's own cards only |
| `matrix.mjs` | The context matrix: one set of tested cards standalone in a masonry and a Sections view, in a stack, in a lovelace-layout-card grid-layout (card and view), inheriting a view's or a stack's theme, and with their own theme inside a themed view or stack; plus a `borders` view of border-size cases |
| `push.mjs` | Saves both as `/ha-lcars-reference` and `/ha-lcars-matrix` and sets the helpers they show to fixed values |
| `shots.mjs --tag=<name> [--dashboard=matrix]` | Pictures of every view and of the chrome (header, sidebar, a more-info dialog, the profile page) for a spread of variants, each taken once it has stopped changing |
| `borders.mjs [--tag=<name>]` | Measures the matrix's border cases (header top, middle left) against the helpers |
| `compare.mjs <a> <b>` | Pixel comparison of two picture sets; differences are drawn in `out/diff-<a>-<b>/` |
| `metrics.mjs --tag=<name>` | Theme data size, websocket traffic, template subscriptions, style nodes, time until cards are styled, style and layout time per view; on this machine (CPU throttled) or on a tablet over adb |
| `summary.mjs <a> <b>` | Two metrics runs side by side |
| `install.mjs [--ref=master] [--flat] [--file=<path>]` | Installs `themes/lcars.yaml` (`--flat`: the flattened theme; a git ref's, or any file) into the Home Assistant's themes folder and reloads themes |
| `install-js.mjs [--remove]` | Registers `lcars.js` from this checkout as a dashboard resource, or removes it |
| `font-scale.mjs <factor>` | Sets `input_number.lcars_font_scale` |
| `uix-options.mjs [--icons=off] [--hash=off] [--throttle=<ms>] [--dialog=late] [--reset]` | Shows or sets UIX's performance settings |
| `selectors.mjs` | Chrome's selector statistics and a trace breakdown for one view opening |

## The routine

```bash
node dev/lab/push.mjs
node dev/lab/install.mjs --ref=master                  # the baseline
node dev/lab/shots.mjs --tag=before
node dev/lab/shots.mjs --dashboard=matrix --tag=m-before
node dev/lab/metrics.mjs --tag=before
# change src/, run py/generate_themes.py
node dev/lab/install.mjs
node dev/lab/shots.mjs --tag=after
node dev/lab/shots.mjs --dashboard=matrix --tag=m-after
node dev/lab/compare.mjs before after                  # must report every picture the same
node dev/lab/compare.mjs m-before m-after
node dev/lab/metrics.mjs --tag=after
```

For the flattened theme, run `python py/flatten_ha_theme_css.py -o theme_flat/lcars_flat.yaml themes/lcars.yaml`
and the same steps with `install.mjs --flat` (and `--ref=master --flat` for its baseline).

Take the `before` pictures twice and compare them first: that shows which
pictures vary by themselves (live counters, a race that is already there), so a
later difference can be told from noise.

A variant is shown in the test page only. Home Assistant keeps a user's theme
choice on the server, so the scripts never select a theme.

The investigation these tools were built for, with its results, is in [REPORT.md](REPORT.md).
