# 🤖 JS Robot Puzzle

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen?style=flat-square)
![Levels](https://img.shields.io/badge/levels-12-purple?style=flat-square)
![Languages](https://img.shields.io/badge/UI-UZ%20%7C%20RU%20%7C%20EN-blue?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)

**JS Robot Puzzle** is a block-programming puzzle for young coders. Build a program from **Forward**, **Left**, **Right** and, from level 6, **Repeat ×k** blocks, press **Run** and watch the robot walk the grid to the 🚩 flag without hitting a wall. Twelve levels lead from the very first command to a real loop, and a built-in solver tells you how short the best program is. It is plain **HTML, CSS and JavaScript**: no framework, no build step, no server code, and it even runs straight from disk.

▶️ **Play it live:** [itfast.uz/games/robot](https://itfast.uz/games/robot)

![Level 8: the robot running a program with Repeat blocks](./screenshots/running.png)

## 📑 Table of Contents

- [Features](#-features)
- [Screenshots](#-screenshots)
- [How to Play](#-how-to-play)
- [Blocks and Stars](#-blocks-and-stars)
- [Getting Started](#-getting-started)
- [Addresses](#-addresses)
- [Project Structure](#-project-structure)
- [Tech Stack](#-tech-stack)
- [Contributing](#-contributing)
- [License](#-license)
- [Connect with Me](#-connect-with-me)

## ✨ Features

- 🧩 **12 levels in two stages**: *Basic commands* (levels 1–5), then *Repeat (loops)* (levels 6–12).
- 🔁 **A first real loop**: the **Repeat ×k** block runs the next block *k* times (2–9). Some levels cap the number of blocks, so the loop is the only way through.
- 🧠 **Built-in solver**: a shortest-path search finds the fewest blocks for every level, so each level is solvable and fairly rated.
- ⭐ **1–3 stars per level**, and the result window tells you when a shorter program exists.
- 💬 **Clear feedback**: "the robot hit a wall", "the commands ran out before the flag", "put a command after Repeat", "too many blocks".
- 🎬 **Animated run**: the robot turns and moves step by step, and the block being run is highlighted in the program.
- 🗣 **Three interface languages**: Uzbek (default, new Latin alphabet), Russian and English.
- 📱 **Works on phones**: the board and the block palette stack on narrow screens, and every block is a big tap target.
- 🔒 **Private**: progress stays in the browser (`localStorage`); nothing is sent anywhere.
- 🔊 **Extras**: Web Audio sound effects with a mute button, fullscreen mode, Back/Forward navigation between levels.
- ⚡ **Zero dependencies**: open `index.html` and start playing.

## 📸 Screenshots

All screenshots come from real levels played in the browser.

| 🗂 Level board (Uzbek UI) | 🧱 Level 1: building a program |
| :---: | :---: |
| ![Level board](./screenshots/levels.png) | ![Building a program](./screenshots/level-1-building.png) |
| 🔁 **Level 6: the Repeat block and its tip** | 📝 **Level 8: a 14-block program** |
| ![Repeat tip](./screenshots/repeat-tip.png) | ![Program ready](./screenshots/program.png) |
| 🏃 **The robot running the program** | 🏆 **Level complete: 3 stars** |
| ![Robot running](./screenshots/running.png) | ![Result window](./screenshots/result.png) |
| 💥 **The robot hit a wall** | 🇷🇺 **Russian UI: level board** |
| ![Crash message](./screenshots/crash.png) | ![Russian level board](./screenshots/levels-ru.png) |
| 🇷🇺 **Russian UI: level 10 with a block limit** | 🇬🇧 **English UI: level 2** |
| ![Russian level](./screenshots/level-ru.png) | ![English level](./screenshots/level-en.png) |
| 🥈 **English UI: 2 stars, a shorter program exists** | |
| ![English result](./screenshots/result-en.png) | |

### 📱 Mobile (390 px)

| Level board | Level 9 running |
| :---: | :---: |
| <img src="./screenshots/mobile-levels.png" alt="Mobile: level board" width="260"> | <img src="./screenshots/mobile-level.png" alt="Mobile: level 9" width="260"> |

## 🕹 How to Play

1. 📋 Open the game and press **Continue**, or pick any unlocked level on the board.
2. 👀 Look at the grid: the yellow robot (the small arrow shows where it faces), the walls (raised blue cells) and the 🚩 flag.
3. 🧱 Tap the blocks under the program area to add commands. Tap a block in the program to remove it, or press **Clear**.
4. ▶️ Press **Run**: the robot runs the commands one by one and the current block lights up.
5. 🏁 Reach the flag to finish the level and unlock the next one. Fewer blocks give more stars.
6. 🌐 Switch the interface language with **UZ / RU / EN** in the top bar at any time.

## 🎯 Blocks and Stars

| Block | What the robot does |
| --- | --- |
| ⬆️ **Forward** | moves one cell in the direction it faces |
| ↩️ **Left** | turns 90° left on the spot |
| ↪️ **Right** | turns 90° right on the spot |
| 🔁 **Repeat ×k** | runs the **next** block *k* times; set *k* with − / + (from level 6) |

Example: `Repeat ×7` followed by `Forward` walks seven cells with just two blocks.

| Blocks used | Stars |
| --- | :---: |
| equal to the shortest program | ⭐⭐⭐ |
| at most 2 more | ⭐⭐ |
| more than that | ⭐ |

| Stage | Levels | Blocks |
| --- | --- | --- |
| 1. Basic commands | 1–5 | Forward, Left, Right |
| 2. Repeat (loops) | 6–12 | + Repeat ×k; levels 6, 7 and 10 cap the block count |

## 🚀 Getting Started

Open `index.html` in a browser. It works straight from disk (`file://`).

Or serve the folder with any static server:

```sh
git clone https://github.com/Iqbolshoh/javascript-robot-puzzle.git
cd javascript-robot-puzzle
python3 -m http.server 8000
# open http://127.0.0.1:8000/
```

It runs as is on GitHub Pages or any static host. The only external request is the optional font stylesheet from fonts.bunny.net (Inter, JetBrains Mono); offline it falls back to system fonts.

`i18n/*.json` are the source of the interface strings. The bundle `js/i18n.js` is generated from them, so the page also works from `file://`, where `fetch()` is blocked:

```sh
python3 tools/build_i18n.py          # rebuild js/i18n.js after editing i18n/*.json
python3 tools/build_i18n.py --check  # fail if the bundle is out of date
```

## 🔗 Addresses

| Address | Opens |
| --- | --- |
| `index.html` | the level board |
| `?level=6` | level 6 directly (`?lesson=6` and `#6` work too) |
| `?lang=ru` | the interface in Russian (`uz`, `ru`, `en`; remembered) |

The browser's Back and Forward buttons move between the level board and levels.

## 🗂 Project Structure

```
javascript-robot-puzzle/
├── index.html          # top bar (exit, title, UZ/RU/EN, sound, fullscreen) + game stage
├── css/
│   └── style.css       # colour tokens, buttons, top bar, level board, robot board, result window
├── js/
│   ├── core.js         # shared helpers: t(), el(), storage, icons, stars, sounds, routing, modal, level board
│   ├── robot.js        # levels, solver, board, program editor, runner, start-up
│   └── i18n.js         # generated from i18n/*.json
├── i18n/               # uz.json, ru.json, en.json interface strings
├── tools/
│   └── build_i18n.py   # bundles i18n/*.json into js/i18n.js
└── screenshots/        # pictures used in this README
```

Saved data (`localStorage`): `itf_games_robot` (unlocked level and stars), `itf_games_last_level_robot`, `itf_games_sound_enabled`, `itf_games_lang`.

### ➕ Adding a level

Levels are plain text maps in `ROBOT_LEVELS` (`js/robot.js`): `S` start, `G` goal, `#` wall, `.` free cell; `d` is the starting direction (0 up, 1 right, 2 down, 3 left), `repeat: true` enables the Repeat block and `max` caps the number of blocks. The solver rates new levels automatically.

```js
{ map: ['S#...', '.#.#.', '.#.#.', '...#G'], d: 2, repeat: true }
```

## 🛠 Tech Stack

- 🧱 **HTML5**: one page with a top bar and a live game stage.
- 🎨 **CSS3**: custom properties, grid and flexbox, CSS transitions for the robot's moves and turns, responsive layout.
- ⚙️ **Vanilla JavaScript**: no framework; Web Audio for sounds, the History API for routing, `localStorage` for progress.
- 🖼 **SVG**: icons from [Lucide](https://lucide.dev) (ISC), inlined.
- 🐍 **Python 3**: one small script that bundles the JSON strings.

Part of the IT House games at [itfast.uz/games](https://itfast.uz/games).

## 🤝 Contributing

Ideas and fixes are welcome: new levels, a **While** or **If wall** block as the next step after loops, a level editor that shares a level by link.

1. 🍴 Fork the repository.
2. 🌿 Create a branch: `git checkout -b feature/my-idea`.
3. 🔧 After editing `i18n/*.json`, rebuild the bundle with `python3 tools/build_i18n.py`.
4. 📬 Commit, push and open a pull request.

## 📄 License

MIT, see [LICENSE](LICENSE).

## 📬 Connect with Me

💬 I love meeting new people and discussing tech, business, and creative ideas. Let's connect! You can reach me on these platforms:

<div align="center">

[![Website](https://img.shields.io/badge/Website-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)](https://iqbolshoh.uz)
[![Gmail](https://img.shields.io/badge/Gmail-EA4335?style=for-the-badge&logo=gmail&logoColor=white)](mailto:iilhomjonov777@gmail.com)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/iqbolshoh)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://linkedin.com/in/iqbolshoh)
[![Telegram](https://img.shields.io/badge/Telegram-26A5E4?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/+998997799333)
[![WhatsApp](https://img.shields.io/badge/WhatsApp-25D366?style=for-the-badge&logo=whatsapp&logoColor=white)](https://wa.me/998997799333)
[![Instagram](https://img.shields.io/badge/Instagram-E4405F?style=for-the-badge&logo=instagram&logoColor=white)](https://instagram.com/iqbolshoh.dev)
[![X](https://img.shields.io/badge/X-000000?style=for-the-badge&logo=x&logoColor=white)](https://x.com/iqbolshoh_dev)
[![YouTube](https://img.shields.io/badge/YouTube-FF0000?style=for-the-badge&logo=youtube&logoColor=white)](https://www.youtube.com/@iqbolshoh_dev)

</div>
