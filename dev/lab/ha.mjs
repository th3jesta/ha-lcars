/**
 * The lab's connection to Home Assistant: where it is, the token, and a small
 * websocket client. Nothing here needs another checkout.
 *
 * Settings, first found wins:
 *   - the environment: HA_URL, HA_TOKEN, HA_CONFIG_DIR, CHROMIUM_PATH
 *   - dev/lab/local.json (gitignored; copy local.example.json): haUrl, haConfigDir, chromiumPath
 *   - defaults: http://localhost:8123, no config folder, Playwright's own Chromium
 *
 * The token is a secret: it lives in secrets/ha-token at the repo root (gitignored,
 * see secrets/README.md) or in $HA_TOKEN, and is never written to the console or a file.
 */
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const LAB_DIR = dirname(fileURLToPath(import.meta.url));
export const REPO_DIR = resolve(LAB_DIR, '../..');

const localFile = resolve(LAB_DIR, 'local.json');
/** @type {{ haUrl?: string, haConfigDir?: string, chromiumPath?: string }} */
const local = existsSync(localFile) ? JSON.parse(readFileSync(localFile, 'utf8')) : {};

export const HA_URL = (process.env.HA_URL ?? local.haUrl ?? 'http://localhost:8123').replace(/\/$/, '');
export const CHROMIUM_PATH = process.env.CHROMIUM_PATH ?? local.chromiumPath ?? undefined;

/**
 * The Home Assistant config folder (the one holding configuration.yaml), for the
 * scripts that copy files into it (install.mjs, install-js.mjs).
 */
export function haConfigDir() {
    const dir = process.env.HA_CONFIG_DIR ?? local.haConfigDir;
    if (!dir) throw new Error('No Home Assistant config folder: set HA_CONFIG_DIR or haConfigDir in dev/lab/local.json');
    if (!existsSync(resolve(dir, 'configuration.yaml'))) throw new Error(`${dir} has no configuration.yaml`);
    return dir;
}

export const TOKEN_FILE = resolve(REPO_DIR, 'secrets/ha-token');

/** The long-lived access token, or an error that says where to put one. */
export function token() {
    const t = process.env.HA_TOKEN?.trim() || (existsSync(TOKEN_FILE) ? readFileSync(TOKEN_FILE, 'utf8').split('\n')[0].trim() : '');
    if (!t) throw new Error('No Home Assistant token: put a long-lived access token in secrets/ha-token (see secrets/README.md) or set $HA_TOKEN');
    return t;
}

/** A REST call to Home Assistant with the token. */
export async function rest(path, { method = 'GET', body } = {}) {
    const res = await fetch(`${HA_URL}${path}`, {
        method,
        headers: { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`${method} ${path}: HTTP ${res.status} ${await res.text()}`);
    const text = await res.text();
    return text ? JSON.parse(text) : null;
}

/** A minimal Home Assistant websocket client (Node 22+: global WebSocket). */
export class HAClient {
    static async connect(accessToken = token()) {
        const client = new HAClient();
        await client._open(accessToken);
        return client;
    }

    constructor() {
        this._id = 0;
        /** @type {Map<number, { resolve: Function, reject: Function }>} */
        this._pending = new Map();
    }

    async _open(accessToken) {
        const ws = new WebSocket(`${HA_URL.replace(/^http/, 'ws')}/api/websocket`);
        this._ws = ws;
        await new Promise((ok, fail) => {
            ws.addEventListener('error', () => fail(new Error(`cannot reach ${HA_URL}`)), { once: true });
            ws.addEventListener('message', (ev) => {
                const msg = JSON.parse(ev.data);
                if (msg.type === 'auth_required') ws.send(JSON.stringify({ type: 'auth', access_token: accessToken }));
                else if (msg.type === 'auth_ok') ok();
                else if (msg.type === 'auth_invalid') fail(new Error('Home Assistant rejected the token'));
                else this._dispatch(msg);
            });
        });
        ws.addEventListener('close', () => {
            for (const { reject } of this._pending.values()) reject(new Error('Home Assistant websocket closed'));
            this._pending.clear();
        });
    }

    _dispatch(msg) {
        const pending = this._pending.get(msg.id);
        if (!pending || msg.type === 'event') return;
        this._pending.delete(msg.id);
        if (msg.success === false) pending.reject(new Error(`${msg.error?.code}: ${msg.error?.message}`));
        else pending.resolve(msg.result);
    }

    /** Send a command and resolve with its result. */
    call(message) {
        const id = ++this._id;
        return new Promise((ok, fail) => {
            if (this._ws.readyState !== WebSocket.OPEN) return fail(new Error('Home Assistant websocket closed'));
            this._pending.set(id, { resolve: ok, reject: fail });
            this._ws.send(JSON.stringify({ id, ...message }));
        });
    }

    callService(domain, service, serviceData = {}) {
        return this.call({ type: 'call_service', domain, service, service_data: serviceData });
    }

    async states() {
        return this.call({ type: 'get_states' });
    }

    close() {
        this._ws?.close();
    }
}
