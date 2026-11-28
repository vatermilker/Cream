# Creamer

Single-page web app served by GitHub Pages from `index.html`.

`index.html` is a build output. Do not edit it by hand.

- Source: `src/` (markup in `head.html`/`body.html`, styles in `src/styles/`, scripts in `src/scripts/`, 3D awards in `src/3d/`). Order is set in `src/manifest.json`.
- Build: `python3 tools/build.py` writes `index.html`.
- Tests: `python3 tests/smoke.py` (needs `pip install playwright && playwright install chromium`).
- Database: SQL files in `sql/`, run in the Supabase SQL editor in the order listed in `sql/README.md`.
