# 🤖 Robot Path — JS Robot Puzzle

A small **programming puzzle** for the browser. Build a program out of blocks — **Forward**, **Left**, **Right** and, later, **Repeat** — then press **Run** and watch the robot walk across the grid to the 🚩 flag without hitting a wall. It is a gentle first step into algorithms and loops.

Plain **HTML, CSS and JavaScript** — no framework, no build step, no dependencies.

<p align="left">
  <img src="https://img.shields.io/badge/HTML5-%23E34F26.svg?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5">
  <img src="https://img.shields.io/badge/CSS3-%231572B6.svg?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3">
  <img src="https://img.shields.io/badge/JavaScript-%23F7DF1C.svg?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript">
  <img src="https://img.shields.io/badge/Levels-12-purple.svg?style=for-the-badge" alt="12 levels">
  <img src="https://img.shields.io/badge/Languages-UZ%20%7C%20RU%20%7C%20EN-blue.svg?style=for-the-badge" alt="UZ, RU, EN">
  <img src="https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge" alt="MIT License">
</p>

## 📚 Table of Contents

- [Features](#-features)
- [Screenshots](#-screenshots)
- [How to Play](#-how-to-play)
- [Commands](#-commands)
- [Stars](#-stars)
- [Getting Started](#️-getting-started)
- [Links](#-links)
- [Languages](#-languages)
- [Project Structure](#-project-structure)
- [Contributing](#-contributing)
- [License](#-license)
- [Connect with Me](#-connect-with-me)

## 🚀 Features

- 🧩 **12 levels in two stages** — *Basic commands* (levels 1–5), then *Repeat (loops)* (levels 6–12).
- 🔁 **A first taste of loops** — from level 6 the **Repeat ×k** block runs the next command *k* times; some levels cap the number of blocks so the loop is the only way through.
- 🧠 **Built-in solver** — every level is rated against the shortest possible program, found automatically.
- ⭐ **1–3 stars per level** and a clear hint when a shorter solution exists.
- 💬 **Helpful messages** — "the robot hit a wall", "the commands ran out before the flag", "put a command after Repeat".
- 🔊 **Sound effects** (Web Audio, no files) with a mute switch, plus fullscreen mode.
- 🗣 **Uzbek, Russian and English interface.**
- 🔒 **Private** — progress is saved in the browser (`localStorage`), nothing is sent anywhere.

## 👀 Screenshots

| Level board | Level 8 — the robot running a program |
| :---: | :---: |
| ![Level board](./screenshots/levels.png) | ![Robot running](./screenshots/running.png) |

| Result: 17 blocks used, 14 is the shortest | Mobile |
| :---: | :---: |
| ![Result window](./screenshots/result.png) | <img src="./screenshots/mobile.png" alt="Mobile view" width="260"> |

## 🕹 How to Play

1. Open the game and press **Continue** (or pick an unlocked level).
2. Look at the grid: the yellow robot, the walls (raised blue cells) and the 🚩 flag. The small arrow on the robot shows where it is facing.
3. Tap the blocks under the program area to add commands. Tap a block in the program to remove it, or press **Clear**.
4. Press **Run** — the robot runs the commands one by one, the current block is highlighted.
5. Reach the flag to finish the level and unlock the next one. Use fewer blocks for more stars.

## 🧭 Commands

| Block | What the robot does |
| --- | --- |
| ⬆️ **Forward** | moves one cell in the direction it faces |
| ↩️ **Left** | turns 90° left on the spot |
| ↪️ **Right** | turns 90° right on the spot |
| 🔁 **Repeat ×k** | runs the **next** block *k* times (set *k* with − / +, from level 6) |

Example: `Repeat ×7` followed by `Forward` walks seven cells with just two blocks.

## ⭐ Stars

| Blocks used | Stars |
| --- | :---: |
| equal to the shortest solution | ⭐⭐⭐ |
| at most 2 more | ⭐⭐ |
| more than that | ⭐ |

The shortest solution is computed by a solver (a shortest-path search over position, direction and the available blocks), so every level is fair.

## 🛠️ Getting Started

### 1️⃣ Clone the repository

```bash
git clone https://github.com/Iqbolshoh/js-robot-puzzle.git
cd js-robot-puzzle
```

### 2️⃣ Run it

Open `index.html` in a browser — double-click works, no server needed.

Or serve the folder with any static web server:

```bash
python3 -m http.server 8000
# then open http://localhost:8000/
```

It also runs as-is on GitHub Pages or any other static host. Fonts come from fonts.bunny.net and fall back to system fonts offline.

## 🔗 Links

| Address | Opens |
| --- | --- |
| `index.html` | the level board |
| `?level=6` (or `#6`) | level 6 directly |
| `?lang=uz` / `ru` / `en` | the interface in that language (default `uz`, remembered) |

## 🗣 Languages

Uzbek (default), Russian and English — the **UZ / RU / EN** switch is in the top bar.

The strings live in `i18n/*.json` (the source of truth). `js/i18n.js` is generated from them so the game also works from `file://`:

```bash
python3 tools/build_i18n.py          # regenerate js/i18n.js after editing i18n/*.json
python3 tools/build_i18n.py --check  # exits non-zero if the bundle is stale
```

## 📂 Project Structure

```
js-robot-puzzle/
├── index.html           # Page: top bar (exit, title, language, sound, fullscreen) + game stage
├── css/
│   └── style.css        # Design tokens, buttons, utilities, game styles
├── js/
│   ├── core.js          # Shared helpers: strings, DOM, storage, icons, sound, routing, dialogs, level board
│   ├── robot.js         # The game: levels, solver, board, program editor, runner, boot
│   └── i18n.js          # Generated bundle of i18n/*.json
├── i18n/
│   ├── uz.json          # Uzbek strings (default)
│   ├── ru.json          # Russian strings
│   └── en.json          # English strings
├── tools/
│   └── build_i18n.py    # Rebuilds js/i18n.js (--check verifies it)
├── screenshots/         # Pictures used in this README
├── LICENSE
└── README.md
```

Progress is stored in `localStorage` under `itf_games_robot`, `itf_games_last_level_robot`, `itf_games_sound_enabled` and `itf_games_lang`.

### Adding a level

Levels are plain text maps in `ROBOT_LEVELS` (`js/robot.js`): `S` start, `G` goal, `#` wall, `.` free cell, `d` the starting direction (0 up, 1 right, 2 down, 3 left), `repeat: true` to allow the Repeat block and `max` to cap the number of blocks.

```js
{ map: ['S#...', '.#.#.', '.#.#.', '...#G'], d: 2, repeat: true }
```

## 🤝 Contributing

Contributions are welcome! A few ideas:

- new levels (the solver rates them automatically);
- a **While** or **If wall** block for the next step after loops;
- a level editor that shares a level by link.

1. Fork the repository.
2. Create a branch: `git checkout -b feature/my-idea`.
3. After editing `i18n/*.json`, run `python3 tools/build_i18n.py`.
4. Commit, push and open a pull request.

## 📜 License

This project is open-source and available under the [MIT License](./LICENSE). Part of the IT House games at [itfast.uz/games](https://itfast.uz/games). Icons: [Lucide](https://lucide.dev) (ISC), inlined as SVG.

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
