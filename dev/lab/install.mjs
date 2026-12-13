#!/usr/bin/env node
/**
 * Put a build of the theme into the lab Home Assistant and reload its themes.
 *
 *   node dev/lab/install.mjs               # this checkout's themes/lcars.yaml
 *   node dev/lab/install.mjs --ref=master  # the file as committed on a branch or tag (the baseline)
 *   node dev/lab/install.mjs --file=<path> # any theme file (a throwaway experiment)
 *
 * HA_THEME_FILE names the installed file (default: the LCARdS lab's Home
 * Assistant, ~/code/homeassistant-core/config/themes/lcars/lcars.yaml).
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { homedir } from 'node:os';
import { HAClient, REPO_DIR, token, opt, sleep } from './lib.mjs';

const target = process.env.HA_THEME_FILE ?? resolve(homedir(), 'code/homeassistant-core/config/themes/lcars/lcars.yaml');
const ref = opt('ref');
const file = opt('file');   // any theme file, for a throwaway experiment
const text = file ? readFileSync(String(file), 'utf8') : ref
    ? execFileSync('git', ['-C', REPO_DIR, 'show', `${ref}:themes/lcars.yaml`], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
    : readFileSync(resolve(REPO_DIR, 'themes/lcars.yaml'), 'utf8');
writeFileSync(target, text);
const client = await HAClient.connect(token());
await client.callService('frontend', 'reload_themes');
await sleep(1500);
client.close();
console.log(`Installed ${file ? file : ref ? `${ref}:themes/lcars.yaml` : 'themes/lcars.yaml'} (${Math.round(text.length / 1024)} KB) -> ${target}; themes reloaded`);
