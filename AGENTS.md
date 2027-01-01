# For agents working here

Primitives, a Pi Roam plugin (`jalco.primitives`): the repository's root is the plugin, `site/` its demo on the web, `skills/`
what agents read before they draw with it. This repository is public. `CLAUDE.md` points here.

## Rules

- Read `skills/pi-roam-primitives/SKILL.md`, and Pi Roam's own docs with the `pi__docs__tools` tools (start with `pi:plugins`).
- Import only what plugins may: `@earendil-works/pi-roam/v1…` and the host packages. What the parts use of it needs a stand-in
  in `site/pi.tsx`, or the demo doesn't build.
- **Names are a promise.** Plugins keep a copy of `primitives.web.ts`, and themes select by `data-primitive` and its attributes. Add
  props freely. A part whose meaning changes gets a new name, and the old one stays.
- **Plain look only**, from `--semantic-*` tokens, in `@layer primitives.base`. Themes write in `primitives.theme`.
- **No links in the repository.** Pi refuses to install one with a linked file in it.
- **`package.json`.** No `dependencies`: `base-ui.js` is bundled, so an install brings nothing else.
- Don't format `base-ui.js` and `base-ui.d.ts`. `npm run base-ui` in `site/` makes them. All parts of Base UI come from there, also
  the few that Pi Roam shares with plugins: parts of two copies don't know of each other, so one Escape would close both.
- **Screens.** Look at 1280, 962 by 676 and 390 wide, in light and dark, with a theme and without.
- **Pushing publishes.** A push to `main` reaches everyone who updates, and the demo. Ask first.
- **Nothing private** in code, tests or screenshots.

## Checking

Link the running Pi's packages as `node_modules` (ignored), with Pi Roam's version of `@testing-library/dom` beside them. An
`npm install` here instead makes the browser tests hang.

```sh
node_modules/.bin/tsc -p . && npx @biomejs/biome@2.3.5 check .
node --import @earendil-works/pi-roam/v1/testing/register --test "test/*.test.ts" "test/*.test.tsx"
cd site && npm ci && npm run build    # needs a checkout of pi-roam-stuff beside this one, or at PI_ROAM_STUFF
```

The browser tests also need `PI_ROAM_BROWSER_TESTS=1` and `CHROMIUM_BIN`.

Then serve `site/dist` and look at it in all three themes.

## Commits

Conventional Commits, one change each, with `CHANGELOG.md` updated. No mention of AI tools as authors. Credit code and ideas
from elsewhere in `CREDITS.md`.
