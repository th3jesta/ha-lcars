# Home Assistant LCARS
Star Trek LCARS theme for Home Assistant

[![hacs_badge](https://img.shields.io/badge/HACS-Default-41BDF5.svg?style=for-the-badge)](https://github.com/hacs/integration) 

<a href="https://discord.gg/gGxud6Y6WJ"><img src="https://discordapp.com/api/guilds/1059179538371858493/widget.png?style=banner2" width="140px" alt="Discord Banner 2"/></a>

Color codes and font choice from https://www.thelcars.com
    --thanks Jim Robertus!

# 💥BREAKING CHANGES IN 4.1💥
1. Stack titles have moved to into the borders. While this opens up many possibilities for alternate layouts, it could wreck the look and spacing of existing dashboards. If the in-border placement is not what you want, the workaround is to add a markdown card as the fist card of the stack with `conten: "# This stacks's title`. 
<table><tr><td>
    
```yaml
type: vertical-stack
title: Old Title
uix:
  class: header-left
cards:
  - type: markdown
    content: "# My New Title"
    uix:
      class: middle-blank
  - type: button
    entity: light.living_room_lamp
    uix:
      class: button-small
```
</td><td>
<img width="400" alt="Stack title exampls" src="https://github.com/user-attachments/assets/82bee145-44a1-489d-8526-27fc12f5cd64" />
</td></tr></table>


# 🎉NEW FEATURES IN 4.1🎉
### Themed Entities Lists 
Entities Cards and Auto-Entities Cards can now theme the entities into readouts with `lozenge`, `bullet`, `capped`, and `barrel` shapes! Additionally, the icon cap can be hidden by applying the `no-cap` class.
<p align="center"><img width="250" alt="Themed Entities List" src="https://github.com/user-attachments/assets/37854632-62df-40bb-89e5-1fc39916b8b8" /></p>

### Themed To-Do Lists
To-do lists can now be themed into `lozenge`, `bullet`, `capped`, and `barrel` shapes, including completed tasks and adding new tasks!
<p align="center"><img width="250" alt="Themed ToDo List" src="https://github.com/user-attachments/assets/c62180b1-679c-49ed-8af9-7cb4e8578349" />
</p>

### Stack Titles in Borders
Stack titles have moved into the borders.
<p align="center"><img width="1205" alt="Themed stacks" src="https://github.com/user-attachments/assets/31709d54-16e6-46ba-b028-614fbac4beb1" /></p>

### Light and Dark Theme Options
Every theme now includes light and dark modes! For most the themes the change is subtle. The LCARS panels found in _Star Trek_ do not always comply with modern web accesssiblity standards for contrast. In situations where a theme has dark text on a darkish background, a light theme has been added to switch the text to light and improve contrast. In a few cases, the theme's background colors have been lightened instead. The light/dark mode also affects how the backlight effect is applied if you have the LCARS Texture helper turned on. Give them a try, and be sure to hop on Discord or GitHub to let us know if you find situations where it doesn't work! 

<p align="center"><img width="800" alt="Picard I Light Mode" src="https://github.com/user-attachments/assets/a5908c3c-744e-4dde-a076-cc37c8dded07" />
<img width="800" alt="Picard I Dark Mode" src="https://github.com/user-attachments/assets/3c6c30bd-68c3-48b8-85e6-c049d93f16b2" />
</p>



## Examples
### Dashboard
![default](https://github.com/user-attachments/assets/4c90a16c-fac8-4184-8720-a537609c0826)

### Edit modes
<img width="2695" height="1566" alt="image" src="https://github.com/user-attachments/assets/f11f9f0b-108b-486c-8ef1-6954696873fe" />


### Mobile view
<img width="300" alt="mobile dashboard" src="https://github.com/user-attachments/assets/958b9880-5ac7-4d7e-a519-f02b33d415d1" />
<img width="300" alt="mobile menu" src="https://github.com/user-attachments/assets/2e311e33-dad9-412c-9426-711999917b57" />

### Included themes
<div style="display: flex; gap: 30px;">
    <img width="300" alt="classic" src="https://github.com/user-attachments/assets/f5636e72-4b21-446b-82e7-03d61e6fd6c8" />
    <img width="300" alt="25C" src="https://github.com/user-attachments/assets/4ba26e42-f965-400c-a21a-96b0d9b8160d" />
    <img width="300" alt="breen" src="https://github.com/user-attachments/assets/5487ad5c-2b1a-42b2-956e-9194b87ba226" />
    <img width="300" alt="cardassia" src="https://github.com/user-attachments/assets/b4a7b0d7-25bd-4094-bb71-1c924f4e295c" />
    <img width="300" alt="kronos" src="https://github.com/user-attachments/assets/3ffcbb74-7c46-4a7a-9bd5-f9589fa56ee3" />
    <img width="300" alt="lower decks" src="https://github.com/user-attachments/assets/470e457f-45ae-4e64-98f0-c8488ca6302c" />
    <img width="300" alt="next gen" src="https://github.com/user-attachments/assets/afbd0924-4ee8-49a1-922b-40392fba3c2d" />
    <img width="300" alt="transporter" src="https://github.com/user-attachments/assets/d2ceb6ee-f23c-4db8-b1ba-da8fd91d47ff" />
    <img width="300" alt="navigation" src="https://github.com/user-attachments/assets/ee1eb005-a09d-4c7d-a65f-ab8bca25600e" />
    <img width="300" alt="romulan" src="https://github.com/user-attachments/assets/461eaa25-ae0b-43d4-8ff9-63139e1c6b7a" />
    <img width="300" alt="red alert" src="https://github.com/user-attachments/assets/d1989f26-36f2-46a2-9df9-b3037b773a3f" />
    <img width="300" alt="blue alert" src="https://github.com/user-attachments/assets/aca17e2c-e037-4b1d-9b77-a1d3ca5411ff" />
    <img width="300" alt="yellow alert" src="https://github.com/user-attachments/assets/bc57cec2-f31b-43a3-a4cf-3cc6299763ef" />
</div>
Classic, 25th Century, Next Generation, Lower Decks, Romulus, Cardassia, Kronos, Nemesis (and more!).
    
## Preamble
I am most definitely not a real web developer, and fumbled my way into the initial release with the help of Stack Exchange and various blogs on CSS techniques. My main goal was and still is to keep this theme 100% CSS/JS with no extra assets required besides the font. I'm positive there are better ways to implement anything and everything I've done thus far, so PRs are welcome. I will continue to improve things as I learn and add more comments to my CSS so that you can know what things do and maybe tell me how it can be better if you know. I have tested this theme with most of the out-of-the-box cards that ship with Home Assistant, and some available in HACS like the Mail and Packages card. However, I'm sure there are some that could still be terribly broken. Simply create an issue and I will address it. 

## Installation instructions
### Prerequisites
#### I. Enable themes and install UI eXtension (UIX)

HA-LCARS injects its CSS into Home Assistant using [UI eXtension (UIX)](https://github.com/Lint-Free-Technology/uix "UI eXtension"), the in-kind successor to card-mod. (A recent Home Assistant Core update broke card-mod and no fix is planned; if you are upgrading an existing HA-LCARS install that still uses card-mod, see [Converting from card-mod to UIX](#converting-from-card-mod-to-uix) below.)

1. Install `UI eXtension` per the instructions in its [Quick Start guide](https://uix.lf.technology/quick-start "UIX Quick Start") — either through HACS (don't miss the **Download** step) or manually by copying the repository's `custom_components/uix` folder into your `custom_components` directory. **Restart** Home Assistant after installing.

2. Add the UIX service: go to ``Settings`` → ``Devices & Services`` → ``+ Add Integration`` and add **UI eXtension**, then refresh your browser. Unlike card-mod, UIX is an integration — it needs **no** `extra_module_url` entry.

3. Make sure in your ``configuration.yaml`` file you have the following:
```yaml
frontend:
  themes: !include_dir_merge_named themes
```
4. Under the Home Assistant ``config`` folder, create a new folder named ``themes``   
5. **Restart** Home assistant to apply the changes.

<a id="converting-from-card-mod-to-uix"></a>
<details>
<summary><b>Converting an existing install from card-mod to UIX</b> (click to expand)</summary>

UIX is a drop-in replacement for card-mod (compatible with card-mod configuration up to 4.2.1), from the heritage of the original card-mod project. To convert an existing HA-LCARS setup:

1. **Uninstall card-mod** — in HACS, find `card-mod` and remove it (or delete `www/community/lovelace-card-mod` if you installed it manually).
2. **Remove the card-mod entry from `configuration.yaml`** — delete the `card-mod.js` line under `frontend:` → `extra_module_url:` (and the `extra_module_url:` key itself if nothing else is listed there), then **restart** Home Assistant.
3. **Install UI eXtension** and add its service per steps 1–2 above, then refresh your browser (a hard reload, e.g. Ctrl+Shift+R, is safest).
4. **Your dashboards keep working as-is** — UIX understands the existing `card_mod:` keys in your card YAML for backward compatibility. For new cards (and when touching old ones), prefer the new key, which is what the examples in this README use:

```yaml
# before (card-mod)          # after (UIX)
card_mod:                    uix:
  class: header-left           class: header-left
```

5. **Theme files need no changes** — UIX also reads card-mod's theme keys (`card-mod-theme:`, `card-mod-<thing>-yaml:`), so the HA-LCARS theme files work unchanged. If you maintain your own theme customizations you may optionally rename those keys to `uix-theme:` / `uix-<thing>-yaml:`.

> [!NOTE]
> If you use UI Lovelace Minimalist, disable its `Include custom card resources` option so it doesn't re-load the removed card-mod resource.

</details>

#### II. Add the fonts

This theme requires you to add either the `Tungsten` font or the `Antonio` font. If both are available, the theme will use Tungsten. Tungsten is the actual font used in the later seasons of *Picard*. Antonio is a very similar and is slightly less horizontally compressed. 

A. Tungsten[^1] is available free for personal use from [Font Downloader](https://fontdownloader.net/tungsten-font/).  
   1. Download and unzip the font files  
   2. Place `Tungsten-Medium.woff2` and `Tungsten-Bold.woff2` in `<home-assistant-directory>/www/community/fonts/`  
   3. Download Tungsten.css from the HA-LCARS GitHub and place it also in `<home-assistant-directory>/www/community/fonts/`  
   4. Navigate to `Settings` → `Dashboards` → `3-dot menu` → `Resources` and add the following new Resources:  
      `/hacsfiles/fonts/tungsten.css` and select 'stylesheet'  

##### -OR-

B. Antonio[^2] is available from Google Fonts and can be added as a Dashboard Resource
   1. Navigate to `Settings` → `Dashboards` → `3-dot menu` → `Resources` and add the following new Resources:  
       `https://fonts.googleapis.com/css2?family=Antonio:wght@400;700&display=swap` and select 'stylesheet'

#### III. Add the Javascript file

This theme requires you to add a javascript file to your Dashboard Resources

A. Navigate to `Settings` → `Dashboards` → `3-dot menu` → `Resources` and add the following new Resources:  
   `https://cdn.jsdelivr.net/gh/th3jesta/ha-lcars@js-main/lcars.js` and select javascript

##### -OR-

B. If you don't trust someone's random JavaScript hosted on a CDN (I get it), you can download the `lcars.js` file directly from GitHub, audit it yourself, and place it in your `<home-assistant-directory>/www/community/`. 
   - **This will need to be done with every HA-LCARS update.**
   - **Do not add `/local/community/lcars.js` to `extra_module_url`; it will not work there.**

> [!WARNING]
> **IF YOU USE CLOUDFLARE IN FRONT OF YOUR SITE:**  
> Purge your site cache in CloudFlare (Purge Cache under Quick Actions) anytime you update the local file or if you are using the JSDelivr link and a new version of HA-LCARS is released. This needs to happen whether you are using the JSDelivr link or putting it in your www folder. Unless you tell it not to, CloudFlare caches anything in your site that it can.
#### IV. Set up the clock
In order for the clock to work, you need to set up the [Time & Date integration](https://www.home-assistant.io/integrations/time_date/).

A. From the Integations menu
   - Go to ``Settings`` → ``Devices & Services`` → ``+ Add Integration`` → ``Time & Date``
   - Select the sensor type `Time`
   - Click `Submit`

##### -OR-

B. Add the following to your configuration.yaml:
```yaml
sensor:
  - platform: time_date
    display_options:
      - 'time'
```

> [!IMPORTANT]  
> You may wish to remove the new Time & Date entities from Home Assistant's Recorder integration so they don't fill you database with updates every second. Examples on how to do that: https://www.home-assistant.io/integrations/recorder/#common-filtering-examples

#### V. Create the helper entities
This theme has toggle controls for sound and textures, number controls for border sizes, menu font size and text size, and a template sensor for adding custom text to the header. **All seven are optional** — the theme falls back to the defaults noted below for any helper you skip. Create the ones whose settings you want to be able to change from the UI.

Create them by going to ``Settings`` → ``Devices & Services`` → ``Helpers`` → ``+ Create helper``. The entity IDs must match exactly as shown below, or the theme will not find them. When creating a helper, the entity ID is created from the name. A toggle helper named `LCARS Sound` automatically becomes entity `input_boolean.lcars_sound`.

- **LCARS Sound** — helper type **Toggle** (entity id should be `input_boolean.lcars_sound`)
  - Toggles button and tap sounds
  - If not created: sounds stay off
- **LCARS Texture** — helper type **Toggle** (entity id should be `input_boolean.lcars_texture`)
  - Toggles a grain pattern and backlight effect
  - If not created: the texture stays off
- **LCARS Vertical** — helper type **Number** (entity id should be `input_number.lcars_vertical`)
  - Sets the width of vertical borders
  - Min value: 26, Max value: 60
  - If not created: 35px
- **LCARS Horizontal** — helper type **Number** (entity id should be `input_number.lcars_horizontal`)
  - Sets the width of horizontal borders
  - Min value: 6, Max value: 60
  - If not created: 10px
- **LCARS Menu Font** — helper type **Number** (entity id should be `input_number.lcars_menu_font`)
  - Sets the font size (in px) of the sidebar menu.
  - The theme sets no limits here, but the helper form requires a range; min 10 and max 40 covers the useful sizes
  - Do not leave this at 0 or your menu font will be illegible. Start with 20-24.
  - If not created: 24px
- **LCARS Font Scale** — helper type **Number** (entity id should be `input_number.lcars_font_scale`)
  - Scales the text of cards, lists, entity rows, the dashboard tabs, settings pages and dialogs. `1` is the normal size, `1.3` is 30% larger
  - With the JavaScript file from step III installed, the scale reaches all text, including the rows, filters and buttons of the settings pages (Home Assistant sizes those from the page's root font size, which only the script can set). Without it, those stay at their normal size
  - Min value: 0.75, Max value: 1.5, Step size: 0.05 (the theme accepts 0.5 to 2; Home Assistant's own tiles start to clip their text above about 1.3)
  - The sidebar keeps its own **LCARS Menu Font** size. If you did not create that helper, the sidebar follows this one
  - Not scaled: the clock in the header, the `button-bar-*` text and the large value in `entity-*` rows, which are sized to their bars
  - If not created: 1 (no change)
- **LCARS Header** — helper type **Template**, then choose to template a **Sensor** (entity id should be `sensor.lcars_header`)
  - Adds text to the clock area of the header
  - Fill in the name and the template state; leave the remaining fields (unit of measurement, device class, state class) blank
  - Example template state: `{{ "LCARS " + states('sensor.time') }}`
  - If not created: the header shows `sensor.time`, or the text `LCARS` if that is unavailable

<p align="center"><img height="300" alt="helper entities" src="https://github.com/user-attachments/assets/d6bcf6ec-610b-48db-8fde-4d7b5fa925ed" /></p>

These entities can be controlled directly from viewing the entity, or you can even add buttons to your dashboard to control them, just like any other entity. 

### Install the theme
Install via HACS by searching "LCARS" or download the [latest release](https://github.com/th3jesta/ha-lcars/releases/latest) and extract and drop the lcars folder into your themes folder.

### Enable theme
#### Option 1: Via profile
1. Open your Home Assistant **Profile**
2. Under **User Settings** → **Themes**, select one of the new LCARS themes

#### Option 2: Setting the default `backend-selected` theme
In order to have this theme set automatically as the backend selected default, add the following automation to your Home Assistant:
```yaml
- alias: Set Default Theme
  description: ''
  trigger:
  - event: start
    platform: homeassistant
  condition: []
  action:
  - data:
      name: LCARS Default # or whichever other theme is available, like LCARS Lower Decks
    service: frontend.set_theme
```

## Usage instructions
### Classes
The theme includes some classes that can be added to cards like this to give them special styling:
```yaml
uix:
  class: header-left
```
> [!NOTE]  
> The class names are only indications of what types of cards they were intended for, but the classes can be applied to any card you like. I cannot guarantee how well they will work outside of their intended uses, however.

The classes are as follows:
1. `header-left` `header-right` `header-contained` `header-open` - top blue bar (in Default theme) meant for Markdown and Heading cards and with one `H1` line that will start a section
<table>
<tr>
<td> YAML </td> <td> Result </td>
</tr>
<tr>
<td>
    
```yaml
type: markdown
uix:
  class: header-left
content: '# header-left'

type: markdown
uix:
  class: header-right
content: '# header-right'

type: markdown
uix:
  class: header-contained
content: '# header-contained'

type: markdown
uix:
  class: header-open
content: '# header-open'
```

</td>
<td>
<img width="350" alt="ha-lcars-headers" src="https://github.com/user-attachments/assets/02d599cf-5a0b-4ad3-a20f-ff0335e34bd5" />
</td>
</tr>
</table>

2. `middle-left` `middle-right` `middle-contained` `middle-blank` -  side red bar (in Default theme) meant for non-button sections below `header` and above `footer`
<table>
<tr>
<td> YAML </td> <td> Result </td>
</tr>
<tr>
<td>
    
```yaml
type: markdown
uix:
  class: middle-left
content: '# middle-left'

type: markdown
uix:
  class: middle-right
content: '# middle-right'

type: markdown
uix:
  class: middle-contained
content: '# middle-contained'
    
type: markdown
uix:
  class: middle-blank
content: '# middle-blank'
```

</td>
<td>
<img width="350" alt="ha-lcars-middle" src="https://github.com/user-attachments/assets/691bc899-9373-4c35-90e1-de131a83f68a" />
</td>
</tr>
</table>

3. `footer-left` `footer-right` `footer-contained` `footer-open` - bottom gray bar (in Default theme) meant for the last card in a section
<table>
<tr>
<td> YAML </td> <td> Result </td>
</tr>
<tr>
<td>
    
```yaml
type: markdown
uix:
  class: footer-left
content: '# footer-left'

type: markdown
uix:
  class: footer-right
content: '# footer-right'

type: markdown
uix:
  class: footer-contained
content: '# footer-contained'

type: markdown
uix:
  class: footer-open
content: '# footer-open'
```

</td>
<td>
<img width="350" alt="ha-lcars-footers" src="https://github.com/user-attachments/assets/5eb6dc12-c990-4388-bdb9-7ed08884e73c" />
</td>
</tr>
</table>

4. `button-small` - squared off buttons intended to go in middle sections and horizontal-stacks and grids
<table>
<tr>
<td> YAML </td> <td> Result </td>
</tr>
<tr>
<td>
    
```yaml
type: light
entity: light.jesse_s_desk
name: Desk Lamp
uix:
  class: button-small
```

</td>
<td>
<img width="107" alt="small button" src="https://user-images.githubusercontent.com/38670315/210178400-5d39e821-328f-4bd5-907d-1863dc2f7ff6.png">
</td>
</tr>
</table>

5. `button-large` - rounded button meant to be standalone outside of `header`/`middle`/`footer` sections
<table>
<tr>
<td> YAML </td> <td> Result </td>
</tr>
<tr>
<td>
    
```yaml
show_name: true
show_icon: true
type: button
tap_action:
  action: call-service
  service: frontend.reload_themes
  data: {}
  target: {}
show_state: true
uix:
  class: button-large
```

</td>
<td>
<img width="318" alt="large button" src="https://user-images.githubusercontent.com/38670315/210178438-59da5bce-4f86-4de6-94e3-830aa845293e.png">
</td>
</tr>
</table>

6. `button-lozenge-left` `button-lozenge-right` - pill-shaped button; only works on standard button cards; also works on button cards in a horizontal-stacks and grids up to two columns wide; more columns get glitchy and is not advised
<table>
<tr>
<td> YAML </td> <td> Result </td>
</tr>
<tr>
<td>
    
```yaml
show_name: true
show_icon: true
type: button
tap_action:
  action: toggle
entity: switch.speakers
icon: mdi:speaker-multiple
uix:
  class: button-lozenge-left
  
show_name: true
show_icon: true
type: button
tap_action:
  action: toggle
entity: switch.lightsaber
uix:
  class: button-lozenge-right
```

</td>
<td>
<img width="159" alt="lozenge button" src="https://user-images.githubusercontent.com/38670315/212760869-5a09e9c0-9d61-4b48-af3c-5040a82c1722.png">
</td>
</tr>
</table>

7. `button-bullet-left` `button-bullet-right` - similar to the lozenge, but with a squared-off side; same column restrictions apply
<table>
<tr>
<td> YAML </td> <td> Result </td>
</tr>
<tr>
<td>
    
```yaml
show_name: true
show_icon: true
type: button
tap_action:
  action: toggle
entity: light.bedroom_tree
uix:
  class: button-bullet-left
  
show_name: true
show_icon: true
type: button
tap_action:
  action: toggle
entity: switch.counter_lights
uix:
  class: button-bullet-right
```

</td>
<td>
<img width="158" alt="bullet button" src="https://user-images.githubusercontent.com/38670315/212761051-a9cb1cc8-b445-46d5-9270-171249f6d63f.png">
</td>
</tr>
</table>

8. `button-capped-left` `button-capped-right` - similar to the bullet, but capped on the round side; same column restrictions apply
<table>
<tr>
<td> YAML </td> <td> Result </td>
</tr>
<tr>
<td>
    
```yaml
show_name: true
show_icon: true
type: button
tap_action:
  action: toggle
entity: light.bathroom
uix:
  class: button-capped-left
  
show_name: true
show_icon: true
type: button
tap_action:
  action: toggle
entity: switch.built_in
uix:
  class: button-capped-right
```

</td>
<td>
<img width="164" alt="capped button" src="https://user-images.githubusercontent.com/38670315/213804819-a9949ad2-4b9c-4539-ae5a-075dec098b11.png">
</td>
</tr>
</table>

9. `button-barrel-left` `button-barrel-right` - similar to the bullet, but no rounding at all; same column restrictions apply
<table>
<tr>
<td> YAML </td> <td> Result </td>
</tr>
<tr>
<td>
    
```yaml
show_name: true
show_icon: true
type: button
tap_action:
  action: toggle
entity: light.bathroom
uix:
  class: button-barrel-left
  
show_name: true
show_icon: true
type: button
tap_action:
  action: toggle
entity: switch.built_in
uix:
  class: button-barrel-right
```

</td>
<td>
<img width="198" alt="barrel button" src="https://github.com/user-attachments/assets/89ab1a43-276f-43b8-84f2-d6853c2940df">
</td>
</tr>
</table>

9. `button-bar-left` `button-bar-right` - button in the style of a header bar. Uses large text and includes the icon and state of shown; same column restrictions apply
<table>
<tr>
<td> YAML </td> <td> Result </td>
</tr>
<tr>
<td>
    
```yaml
show_name: true
show_icon: true
show_state: true
type: button
entity: light.porch_light
name: Porch
uix:
  class: button-bar-left

show_name: true
show_icon: true
show_state: true
type: button
entity: light.garage_light
name: Garage
uix:
  class: button-bar-right
```

</td>
<td>
<img width="635" height="138" alt="bar button" src="https://github.com/user-attachments/assets/17f72d65-9f86-419f-b8f8-f685e64481c7" />
</td>
</tr>
</table>

10. `bar-left` `bar-right` `bar-large-left` `bar-large-right` - standalone header-type bar; only intended for and tested with Markdown and Heading cards. Comes with a standard and large versions, see [Tips & Tricks](#custom-bar-sizes) for custom sizing
<table>
<tr>
<td> YAML </td> <td> Result </td>
</tr>
<tr>
<td>
    
```yaml
type: markdown
content: 'bar-left'
uix:
  class: bar-left
  
type: markdown
content: 'bar-large-left'
uix:
  class: bar-large-left
  
type: markdown
content: 'bar-right'
uix:
  class: bar-right
  
type: markdown
content: 'bar-large-right'
uix:
  class: bar-large-right
```

</td>
<td>
<img width="689" height="181" alt="bars" src="https://github.com/user-attachments/assets/58a9f540-56f3-4b4d-acfc-02e19967fda8" />
</td>
</tr>
</table>

11. `list-<lozenge|bullet|capped|barrel>-<left|right>` - styled to-do lists using the `lozenge`, `bullet`, `capped`, and `barrel` styles in `left` and `right` variants similar to the `button-*` classes discussed above. 
<table>
<tr>
<td> YAML </td> <td> Result </td>
</tr>
<tr>
<td>
    
```yaml
type: todo-list
entity: todo.testing
title: To-do List
theme: LCARS Default
uix:
  class: list-capped-right

type: todo-list
entity: todo.testing
title: To-do List
theme: LCARS Lower Decks I
uix:
  class: list-lozenge-left

type: todo-list
entity: todo.testing
title: To-do List
theme: LCARS Picard II
uix:
  class: list-barrel-left
```

</td>
<td>
<img width="700" alt="to-do lists" src="https://github.com/user-attachments/assets/d9280c2d-16a8-4c82-9e6a-88955262cc67" />
</td>
</tr>
</table>

12. `entity-<lozenge|bullet|capped|barrel>-<left|right>` - styled entities lists (from Entities Card and [Auto-Entities Cards](https://github.com/thomasloven/lovelace-auto-entities)) using the `lozenge`, `bullet`, `capped`, and `barrel` styles in `left` and `right` variants similar to the `button-*` classes discussed above. Additionally, the icon cap can be hidden by applying the `no-cap` class. The class is applied using the `uix:` key _on each entity in the Entities Card_, or using `options:` in each filter of an auto-entities card.

Unique to this set of classes is the width of the readout area where the entity states are shown. This is can be set using a css variable `--lcars-readout-width` to one of the cards containing the entities list, as seen in the examples below. In the first example, the variable is set in the `vertical-stack` containing the entities card -- this would apply to all entities cards in that stack. In the second example, the varaible is set in the `card:` section of the auto-entities card which specifies options for the created `entities card`.  

<table>
<tr>
<td> YAML </td> <td> Result </td>
</tr>
<tr>
<td>
    
```yaml
type: vertical-stack
cards:
  - type: markdown
    content: "# Entities Card"
    uix:
      class: header-left
  - type: entities
    entities:
      - entity: sensor.mudroom_motion_temperature
        icon: none
        uix:
          class: entity-lozenge-left
      - entity: sensor.kitchen_current_temperature
        uix:
          class: entity-capped-left
      - entity: sensor.family_room_motion_temperature
        uix:
          class: entity-bullet-left
      - entity: sensor.office_motion_temperature
        uix:
          class: entity-barrel-left no-cap
      - entity: sensor.living_room_current_temperature
        uix:
          class: entity-lozenge-right
      - entity: sensor.nursery_temperature
        uix:
          class: entity-capped-right no-cap
      - entity: sensor.master_bedroom_temperature
        uix:
          class: entity-bullet-right
      - entity: sensor.foyer_motion_temperature
        uix:
          class: entity-barrel-right
    uix:
      class: middle-blank
  - type: markdown
    content: |
      # &nbsp;
    uix:
      class: footer-right
grid_options:
  rows: auto
  columns: 12
uix:
  style: |
    :host{
      --lcars-readout-width: 150px;
      --lcars-vertical-border: 40px;
    }
```

</td>
<td>
<img width="600" alt="Themed Entities List" src="https://github.com/user-attachments/assets/37854632-62df-40bb-89e5-1fc39916b8b8" />
</td>
</tr>
<tr>
<td>
    
```yaml
type: vertical-stack
cards:
  - type: markdown
    content: "# Auto-Entities Card"
    uix:
      class: header-right
  - type: custom:auto-entities
    card:
      type: entities
      uix:
        class: footer-right
        style: |
          :host {
            --lcars-readout-width: 125px;
          }
    filter:
      include:
        - options:
            uix:
              class: entity-lozenge-left
          area: mudroom
          label: security_sensor
        - options:
            uix:
              class: entity-lozenge-right
          area: "Family Room"
          label: security_sensor
      exclude: []
</table>
```

</td>
<td>
<img width="600" alt="Themed auto-entities card" src="https://github.com/user-attachments/assets/1c271ba7-7857-4f0e-b62a-166f9281f540" />
</td>
</tr>
</table>

### Make your own color themes
Custom themes can be created down at the bottom of `lcars.yaml`. Or, search for "===THEMES", which will take you right there. To create your own theme, copy the LCARS Default section to the bottom of the file and change the `lcars-ui-*` and `lcars-card-*` variables to your liking, using the color references at the top of the file, [The LCARS website](https://www.thelcars.com/colors.php), or define your own.

## Tips and tricks

> [!NOTE]  
> If you have anything to add here, create a PR with your tip and I will review it to add to this list.

#### Text size of a single card
The **LCARS Font Scale** helper sets the text size for everything. To give one card its own size, add the `text-scale` class and set the scale in the card's style. On a stack, every card inside follows.
```yaml
type: entities
entities:
  - sensor.living_room_temperature
uix:
  class: text-scale
  style: |
    :host { --ha-font-size-scale: 1.3; }
```
The class can be combined with the others: `class: header-left text-scale`.

#### Stacks and stacks and stacks
Make use of Vertical Stack cards. Whether in this theme or any other theme, they are invaluable for keeping dashboards organized. In LCARS, a Vertical Stack card should contain a Markdown card first with the title of the group and the `header` class applied, then any number of `middle` class cards and `button` class single buttons or in horizontal stacks or grids, and then finally a `footer` class applied to the last card in the vertical stack. You can see this formation in all of the screenshots at the top of this page. Here's an example Vertical Stack card and all of its contents:
<table>
<tr>
<td> YAML </td> <td> Result </td>
</tr>
<tr>
<td>
    
```yaml
type: vertical-stack
cards:
  - type: markdown
    uix:
      class: header-left
    content: '# Climate'
  - type: weather-forecast
    entity: weather.home
    uix:
      class: middle-left
  - type: thermostat
    entity: climate.dining_room
    uix:
      class: footer-left
```

</td>
<td>
<img width="308" alt="stack with themed cards" src="https://user-images.githubusercontent.com/38670315/210189965-b73662a8-5390-46ea-9450-b0043e6d2547.png">
</td>
</tr>
</table>

Additionally, since version 4.0, vertical and horizontal stacks can be themed. Stack titles are placed in the side border. This allows multiple cards to be stacked evenly within LCARS framing:
<table>
<tr>
<td> YAML </td> <td> Result </td>
</tr>
<tr>
<td>
    
```yaml
type: vertical-stack
title: Big Stack
cards:
  - type: heading
    heading_style: title
    heading: Stack Example
    icon: fa6-solid:cubes-stacked
    badges:
      - type: entity
        entity: input_number.lcars_horizontal
      - type: entity
        entity: input_number.lcars_vertical
      - type: entity
        entity: input_boolean.lcars_texture
    uix:
      style: ":host .title {font-size:2em;}"
  - type: horizontal-stack
    title: top
    uix:
      class: header-right
    cards:
      - show_name: true
        show_icon: true
        type: button
        entity: light.east_flood_lights
        uix:
          class: button-lozenge-left
      - show_name: true
        show_icon: true
        type: button
        entity: light.south_flood_lights
        uix:
          class: button-lozenge-right
  - type: horizontal-stack
    title: middle
    uix:
      class: middle-right
    cards:
      - show_name: true
        show_icon: true
        type: button
        entity: light.porch_light
        uix:
          class: button-lozenge-left
      - show_name: true
        show_icon: true
        type: button
        entity: light.garage_light
        uix:
          class: button-lozenge-right
  - type: horizontal-stack
    title: bottom
    uix:
      class: footer-right
    cards:
      - show_name: true
        show_icon: true
        type: button
        entity: light.front_lights
        uix:
          class: button-lozenge-left
      - show_name: true
        show_icon: true
        type: button
        entity: light.stoop_light
        uix:
          class: button-lozenge-right
grid_options:
  columns: 48
  rows: auto
uix:
  class: header-left
```

</td>
<td>
<img width="1205" alt="Themed stacks" src="https://github.com/user-attachments/assets/31709d54-16e6-46ba-b028-614fbac4beb1" />
</td>
</tr>
</table>

#### Border sizes in a stack
The **LCARS Vertical** and **LCARS Horizontal** helpers size the borders of every card, including cards with their own theme. A stack (or a layout card) can set its own sizes for every card inside it, themed cards included:

```yaml
type: vertical-stack
uix:
  style: |
    :host {
      --lcars-vertical-border: 60px;
      --lcars-horizontal-border: 25px;
    }
cards:
  - type: markdown
    content: "# Wide frame"
    uix:
      class: header-left
  - type: entities
    entities:
      - input_number.lcars_vertical
    theme: LCARS Lower Decks I
    uix:
      class: middle-left
  - type: markdown
    content: "# &nbsp;"
    uix:
      class: footer-left
```

On a stack that also has its own theme, add `!important` to both sizes: the theme's own values otherwise win on the stack.


#### Button Cards in Section Layout
When using Home Assistant's Sections layout (currently the default for new dashboards), button cards are forced to be two rows tall. While LCARS button themes will work, they will look bigger than in the examples. The size can be corrected by setting the ``grid_options: rows: auto`` as such:  

<table>
<tr>
<td> YAML </td> <td> Result </td>
</tr>
<tr>
<td>
    
```yaml
type: button
show_name: true
show_icon: true
show_state: true
entity: light.front_lights
uix:
  class: button-lozenge-left
grid_options:
  columns: full

type: button
show_name: true
show_icon: true
show_state: true
entity: light.front_lights
uix:
  class: button-lozenge-left
grid_options:
  columns: full
  rows: auto
```

</td>
<td>
<img width="518" height="200" alt="multirow buttons" src="https://github.com/user-attachments/assets/3c6827e9-daa8-46ed-9a09-3bf326a3c818" />
</td>
</tr>
</table>

#### Section Layout Headings
By default, Home Assistant creates a Heading Card at the top of each Section. This card can take the header and bar classes!

<table>
<tr>
<td> YAML </td> <td> Result </td>
</tr>
<tr>
<td>
    
```yaml
type: heading
heading_style: title
grid_options:
  columns: 18
  rows: auto
heading: LCARS Settings
icon: local:Star Trek/starfleet-star-badge
badges:
  - type: entity
    entity: input_number.lcars_horizontal
  - type: entity
    entity: input_number.lcars_vertical
  - type: entity
    entity: input_boolean.lcars_texture
uix:
  class: header-contained
  style: |
    :host .title { font-size: 2em;}

type: heading
icon: local:Star Trek/starfleet-star-badge
heading: LCARS Settings
heading_style: title
badges:
  - type: entity
    entity: input_number.lcars_vertical
  - type: entity
    entity: input_number.lcars_horizontal
  - type: entity
    entity: input_boolean.lcars_texture
uix:
  class: bar-left
grid_options:
  columns: 18
  rows: auto
```

</td>
<td>
<img width="793" height="116" alt="section headings" src="https://github.com/user-attachments/assets/b88d95a4-9f2a-4147-81e9-dafb2e09bc75" />

</td>
</tr>
</table>

#### Blank Headers
You can create a blank header or footer by creating a Markdown card and putting `## &nbsp;` in the Content field, and change the size by modifying the number of `#`. It looks like this:
![image](https://user-images.githubusercontent.com/38670315/210792537-f25c740d-1ad3-4ac7-8a31-59ad04cf38fb.png)

#### Font on a single dashboard
If you are only applying the theme to a dashboard or a card, the font won't render on the cards. You can brute-force loading the font on a per-card basis by adding the following style to every card:
<table>
<tr>
<td> YAML </td> <td> Result </td>
</tr>
<tr>
<td>
    
```yaml
type: markdown
content: '# Card-level theming'
theme: LCARS Default
uix:
  class: header-left
  style: |
    ha-card > * {
      font-family: Antonio
    }
```

</td>
<td>
<img width="308" alt="themed card" src="https://user-images.githubusercontent.com/38670315/236198970-0c06be57-d331-41d8-b692-95741b68bf5e.png">
</td>
</tr>
</table>

#### Font on air-gapped installs
If you want to host the font yourself, such as running a Home Assistant instance in a car or on an air-gapped network, you can learn how to download the font and install it from issue https://github.com/th3jesta/ha-lcars/issues/69.

#### Right-aligned text
You can switch the alignment of text in a card, such as the markdown card for `header-right`, by adding custom CSS per card like so:
<table>
<tr>
<td> YAML </td> <td> Result </td>
</tr>
<tr>
<td>
    
```yaml
uix:
  class: header-right
  style: |
    ha-card {
      text-align: right;
    }
```

</td>
<td>
<img width="308" alt="header with right aligned text" src="https://github.com/th3jesta/ha-lcars/assets/38670315/41c38e14-5041-4355-8581-07c82c96ceca">
</td>
</tr>
</table>

#### Button Background Colors
You can set a button's background color to the color of the light by adding custom CSS per card like so:
<table>
<tr>
<td> YAML </td> <td> Result </td>
</tr>
<tr>
<td>
    
```yaml
uix:
  class: button-capped-right
  style: |
    ha-card {
      {% if is_state('light.terasa', 'on') %}
        {% set rgb_color = state_attr('light.terasa', 'rgb_color') %}
        background-color: rgba({{ rgb_color[0] }}, {{ rgb_color[1] }}, {{ rgb_color[2] }}, 1) !important;
        color: black;  /* or any other logic for text color */
      {% else %}
        background-color: #dd4444 !important;
        color: black;
      {% endif %}
    }
```

</td>
<td>
<img width="308" alt="buttons with state-dependent background colors" src="https://github.com/th3jesta/ha-lcars/assets/38670315/8417b463-0d0b-447d-8a7b-374d47f1e251">

</td>
</tr>
</table>

#### Custom Bar Sizes
You can the size of a bar card by scaling the font size of the card like so:
<table>
<tr>
<td> YAML </td> <td> Result </td>
</tr>
<tr>
<td>
    
```yaml
type: vertical-stack
cards:
  - type: markdown
    content: Defiant Class Bar
    uix:
      class: bar-left
      style: |
        :host {
          font-size: 16px !important;
        }
  - type: markdown
    content: Constitution Class Bar
    uix:
      class: bar-left
  - type: markdown
    content: Galaxy Class Bar
    uix:
      class: bar-left
```

</td>
<td>
<img width="793" height="135" alt="bars with various sizes" src="https://github.com/user-attachments/assets/d1d992b0-608e-43f0-b17a-614b7a366435" />
</td>
</tr>
</table>

## Known issues
* Font and sidebar and header CSS styles only load when a dashboard has been loaded first. If you navigate directly to a non-dashboard page without loading a dashboard first, things will look pretty awful, though still functional. Simply load a dashboard and hit the back button. This is a quirk of the CSS-injection approach of [UI eXtension](https://github.com/Lint-Free-Technology/uix) (as with card-mod before it) on which this theme relies, so it's outside my ability to fix.
* Sometimes when a dashboard loads, not all CSS styles will load and all or most cards will end up looking like the `button-large` cards. This is more prevalent on large dashboards. Try reloading the page, and if that doesn't work, load a smaller dashboard and then go back to the offending dashboard.

## Acknowledgements
- Thanks to @JHuckins for color theming support and testing!
- Thanks to @csanner for the new classes and additional fixes and tweaks!
- Thanks to @Anthrazz for the bar classes!
- Thanks to @mtezzo for the entity toggle for textures/gradients, and the Modern theme (my new favorite)!
- Thanks to @CmdreIsaacHull for various fixes, improvements, themes, and new classes!
- Thanks to @askpatrickw for figuring out how to self-host the font!
- Thanks to @z3r0l1nk for light color-matching button trick!
- Thanks to @smugleafdev for the right-justified text tip!
- Thanks to @Routhinator (via Discord) for the right-footer fix!
- Thanks to @bobzer for the button-bar idea!
- Thanks to @3of9 for the sidebar and themes!
- Thanks to @adejong5 for the v.4 rewrite!
- Thanks to @snootched for many code reviews!
- Thanks to @blazingdynamo for the to-do list ideas!
- Thanks to @Stanojoski and @KoenDierckx for entities list design ideas!

## Links
**Discord:** https://discord.gg/gGxud6Y6WJ

**LCARS Resources:** https://www.thelcars.com

## Attribution & Disclaimer

LCARS design elements inspired by *Star Trek™* and adapted from resources at [thelcars.com](https://www.thelcars.com) by Jim Robertus.

This project is a non-commercial fan production. *Star Trek* and all related marks, logos, and characters are solely owned by CBS Studios Inc. This fan production is not endorsed by, sponsored by, nor affiliated with CBS, Paramount Pictures, or any other *Star Trek* franchise. 

No commercial exhibition or distribution is permitted. No alleged independent rights will be asserted against CBS or Paramount Pictures. This work is intended for personal and recreational use only.

[^1]: Tungsten is designed by Tobias Frere-Jones and Jonathan Hoefler with contributions from Sara Soskolne, Erin McLaughlin, and Aoife Mooney. Tungsten is a registered trademark of Hoefler & Co. 
[^2]: Antonio is designed by Vernon Adams and is free to use in accordance with the SIL Open Font License, Version 1.1.
