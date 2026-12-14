# secrets/

Tokens and keys for the dev tools. Everything in this folder except this README
is gitignored, and AI agents are told never to read it (AGENTS.md) and are denied
read access (.claude/settings.json).

| File | What | Used by |
|---|---|---|
| `ha-token` | A long-lived access token of the test Home Assistant (profile page, Security, Long-lived access tokens), on one line | `dev/lab/` (`$HA_TOKEN` overrides it) |

Use a test Home Assistant, not your house: the lab creates helpers, a dashboard
and theme files in it.
