#!/usr/bin/env node
/**
 * Put a build of the theme into the lab Home Assistant and reload its themes.
 *
 *   node dev/lab/install.mjs               # this checkout's themes/lcars.yaml
 *   node dev/lab/install.mjs --ref=master  # the file as committed on a branch or tag (the baseline)
 *   node dev/lab/install.mjs --flat        # the flattened theme (theme_flat/lcars_flat.yaml), with or without --ref
 *   node dev/lab/install.mjs --file=<path> # any theme file (a throwaway experiment)
 *
 * The file goes to themes/lcars/lcars.yaml in the Home Assistant config folder
 * (HA_CONFIG_DIR or haConfigDir in local.json; HA_THEME_FILE names another file).
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { HAClient, REPO_DIR, token, opt, sleep } from './lib.mjs';
import { haConfigDir } from './ha.mjs';

const target = process.env.HA_THEME_FILE ?? resolve(haConfigDir(), 'themes/lcars/lcars.yaml');
const ref = opt('ref');
const source = opt('flat') ? 'theme_flat/lcars_flat.yaml' : 'themes/lcars.yaml';
const file = opt('file');   // any theme file, for a throwaway experiment
const text = file ? readFileSync(String(file), 'utf8') : ref
    ? execFileSync('git', ['-C', REPO_DIR, 'show', `${ref}:${source}`], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
    : readFileSync(resolve(REPO_DIR, source), 'utf8');
writeFileSync(target, text);
const client = await HAClient.connect(token());
await client.callService('frontend', 'reload_themes');
await sleep(1500);
client.close();
console.log(`Installed ${file ? file : ref ? `${ref}:${source}` : source} (${Math.round(text.length / 1024)} KB) -> ${target}; themes reloaded`);
