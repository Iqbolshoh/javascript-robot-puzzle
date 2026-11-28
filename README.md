# Robot Path (JS Robot Puzzle)

A small programming puzzle for the browser: build a program out of blocks and
walk a robot across the grid to the flag without hitting a wall.

The robot understands three commands: **Forward** (one cell), **Left** and
**Right** (turn on the spot). From level 6 a **Repeat ×k** block runs the next
command *k* times, which is a first taste of loops. The fewer blocks you use,
the more stars you get: every level is rated against the shortest possible
solution, found by a built-in solver. Some levels cap the number of blocks so
the loop is the only way through.

- 12 levels in two stages: basic commands, then repeat (loops)
- 1-3 stars per level, measured against the optimal solution
- progress saved in the browser (`localStorage`), nothing is sent anywhere
- sound effects (Web Audio, no files) with a mute switch, fullscreen mode
- Uzbek, Russian and English interface

Plain HTML, CSS and JavaScript: no framework, no build step, no dependencies
(fonts are loaded from fonts.bunny.net and fall back to system fonts offline).

## How to run

Open `index.html` in a browser (double-click works, no server needed), or
serve the folder with any static web server:

```sh
python3 -m http.server 8000
# then open http://localhost:8000/
```

It also runs as-is on GitHub Pages or any other static host.

A level can be opened directly with `?level=N` or `#N`, e.g.
`http://localhost:8000/?level=6`. The language can be forced with
`?lang=uz|ru|en`.

## Structure

```
index.html        page: top bar (exit, title, language, sound, fullscreen) + game stage
css/style.css     design tokens, buttons, the few utilities used, game styles
js/core.js        shared helpers: strings, DOM, storage, icons, sound, routing, dialogs, level board
js/robot.js       the game: levels, solver, board, program editor, runner, boot
js/i18n.js        generated bundle of i18n/*.json (loaded as a script, works from file://)
tools/build_i18n.py  rebuilds js/i18n.js; --check fails if it is stale
i18n/uz.json      Uzbek strings (default)
i18n/ru.json      Russian strings
i18n/en.json      English strings
```

## Languages

The strings live in `i18n/*.json` (the source of truth). After editing them,
run `python3 tools/build_i18n.py` to regenerate `js/i18n.js`;
`python3 tools/build_i18n.py --check` exits non-zero if the bundle is stale.

The UZ / RU / EN switch is in the top bar. Uzbek is the default; the choice is
remembered in `localStorage` (`itf_games_lang`) and can be set with `?lang=`.

Progress is stored under the same keys as on itfast.uz (`itf_games_robot`,
`itf_games_last_level_robot`, `itf_games_sound_enabled`).

## Credits

Part of IT House (itfast.uz) games: https://itfast.uz/games

Icons: [Lucide](https://lucide.dev) (ISC license), inlined as SVG.

## License

MIT, see [LICENSE](LICENSE).
