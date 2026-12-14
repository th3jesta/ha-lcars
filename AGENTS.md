# Instructions for AI agents

How the theme is built: CONTRIBUTING.md. Dev tools for checking a change in a real Home Assistant: dev/lab/README.md.

## Secrets

- Never read, open, print, copy, summarise or log anything in `secrets/` (the Home Assistant token and any other key), or the `HA_TOKEN` environment variable. Not with a file tool, not with the shell (`cat`, `grep`, `head`, `echo $HA_TOKEN`), not in a script you write that prints it.
- The lab scripts read the token themselves (`dev/lab/ha.mjs`); run them, do not look inside the file.
- If a token is missing, tell the person to put one in `secrets/ha-token` (secrets/README.md). Never ask them to paste it into the conversation.
- Never commit a token or key, and never write one into any file outside `secrets/`.
- If you see a token anywhere else (a log, a picture, a file), stop and tell the person.

## Generated files

`themes/lcars.yaml` and `theme_flat/lcars_flat.yaml` are generated (CONTRIBUTING.md): change `src/` and run `python py/generate_themes.py`.
