/*
 * JS Robot Puzzle ("Robot yöli" in the UI) — standalone version of the
 * itfast.uz/games/robot game. The game code below is the original RobotGame, ROBOT_LEVELS,
 * parseLevel and the optimalBlocks solver; the boot at the end
 * replaces the site's Laravel page with static-host routing (?level=N / #N)
 * and a UZ / RU / EN switch.
 */
(function () {
    'use strict';

    var ITF = window.ITF;
    var t = ITF.t, el = ITF.el, escapeHtml = ITF.escapeHtml, store = ITF.store;
    var icon = ITF.icon, stars = ITF.stars, Sound = ITF.Sound;
    var setRoute = ITF.setRoute, modal = ITF.modal, howTo = ITF.howTo, lessonBoard = ITF.lessonBoard;

    /* ───────────────────────────── Robot game ────────────────────────────── */


    // A robot on a grid, a flag to reach, a program of blocks to get it there:
    // F (forward), L / R (turn), and from level 6 "×k" — repeat the next block
    // k times. The fewest blocks wins the stars; some levels cap the blocks so
    // the repeat block is the only way through. Every level is solvable
    // (checked with the same solver that rates the answer below).
    // d: 0 up, 1 right, 2 down, 3 left.
    var ROBOT_LEVELS = [
        { map: ['S...G'], d: 1 },
        { map: ['S..', '..#', '..G'], d: 1 },
        { map: ['G...', '###.', 'S...'], d: 1 },
        { map: ['S.#..', '..#.G', '.....'], d: 2 },
        { map: ['#S###', '#...#', '###.#', 'G...#'], d: 2 },
        { map: ['S......G'], d: 1, repeat: true, max: 3, tip: 'rb_tip_repeat' },
        { map: ['S....', '....#', '....G'], d: 1, repeat: true, max: 6 },
        { map: ['S#...', '.#.#.', '.#.#.', '...#G'], d: 2, repeat: true },
        { map: ['....G', '.###.', '.#S#.', '.#.#.', '.....'], d: 2, repeat: true },
        { map: ['S.....', '#####.', '......', '.#####', '.....G'], d: 1, repeat: true, max: 14 },
        { map: ['G#....', '.#.##.', '.#..#.', '.##.#.', '....#S'], d: 0, repeat: true },
        { map: ['S..#....', '.#.#.##.', '.#...#..', '.####.#.', '......#G'], d: 1, repeat: true }
    ];
    var DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];

    function parseLevel(lv) {
        var p = { w: lv.map[0].length, h: lv.map.length, walls: {}, d: lv.d, repeat: !!lv.repeat, max: lv.max || null };
        lv.map.forEach(function (row, y) {
            Array.from(row).forEach(function (c, x) {
                if (c === '#') p.walls[x + ',' + y] = true;
                if (c === 'S') { p.sx = x; p.sy = y; }
                if (c === 'G') { p.gx = x; p.gy = y; }
            });
        });
        p.free = function (x, y) { return x >= 0 && y >= 0 && x < p.w && y < p.h && !p.walls[x + ',' + y]; };
        return p;
    }

    // Fewest blocks that reach the flag (a ×k block costs one more).
    function optimalBlocks(p) {
        var moves = [];
        ['F', 'L', 'R'].forEach(function (c) {
            moves.push({ c: c, k: 1, cost: 1 });
            if (p.repeat) for (var k = 2; k <= 9; k++) moves.push({ c: c, k: k, cost: 2 });
        });
        var queue = [[0, p.sx, p.sy, p.d]], seen = {};
        while (queue.length) {
            queue.sort(function (a, b) { return a[0] - b[0]; });
            var cur = queue.shift(), key = cur[1] + ',' + cur[2] + ',' + cur[3];
            if (seen[key]) continue;
            seen[key] = true;
            if (cur[1] === p.gx && cur[2] === p.gy) return cur[0];
            moves.forEach(function (m) {
                var x = cur[1], y = cur[2], d = cur[3], ok = true;
                for (var s = 0; s < m.k; s++) {
                    if (m.c === 'L') d = (d + 3) % 4;
                    else if (m.c === 'R') d = (d + 1) % 4;
                    else {
                        if (!p.free(x + DX[d], y + DY[d])) { ok = false; break; }
                        x += DX[d]; y += DY[d];
                        if (x === p.gx && y === p.gy) break;
                    }
                }
                if (ok) queue.push([cur[0] + m.cost, x, y, d]);
            });
        }
        return null;
    }

    var ROBOT_ICON = {
        F: '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
        L: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11"/>',
        R: '<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13"/>',
        bot: '<path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>',
        flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/>',
        x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    };

    function rIcon(name, cls) {
        return '<svg class="' + (cls || 'gm-ic') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ROBOT_ICON[name] + '</svg>';
    }

    function RobotGame(root) {
        this.root = root;
        this.timer = null;
        this.render();
    }

    RobotGame.prototype.progress = function () { return store.get('robot', { unlocked: 0, stars: {} }); };

    RobotGame.prototype.stop = function () { clearTimeout(this.timer); this.timer = null; };

    RobotGame.prototype.render = function () {
        this.stop();
        setRoute('robot', null);
        var self = this;
        var prog = this.progress();
        var items = ROBOT_LEVELS.map(function (lv, i) {
            return { title: t('rb_level', { n: i + 1 }) + (lv.max ? ' · ' + t('rb_blocks', { n: lv.max }) : ''), short: t('rb_level', { n: i + 1 }), open: i <= prog.unlocked, stars: prog.stars[i] || 0 };
        });
        var nodes = lessonBoard({
            items: items, unitLabel: t('unit_levels'),
            stages: [{ from: 0, to: 5, name: t('rb_stage_1') }, { from: 5, to: ROBOT_LEVELS.length, name: t('rb_stage_2') }],
            onOpen: function (i) { self.start(i); },
            onReset: function () { store.del('robot'); self.render(); }
        });
        this.root.replaceChildren.apply(this.root, [howTo('robot')].concat(nodes));
    };

    RobotGame.prototype.start = function (index) {
        var self = this;
        this.stop();
        this.index = index;
        setRoute('robot', index + 1);
        store.set('last_level_robot', index + 1);
        this.level = parseLevel(ROBOT_LEVELS[index]);
        this.best = optimalBlocks(this.level);
        this.program = [];
        this.repeatN = 2;
        this.running = false;
        var p = this.level;

        var top = el('div', { class: 'gm-play-head' }, [
            el('button', { type: 'button', class: 'gm-icon-btn', 'aria-label': t('back'), html: icon('list'), onclick: function () { Sound.play('click'); self.render(); } }),
            el('div', { class: 'gm-play-title' }, [
                el('p', { class: 'gm-kicker', text: t('rb_level', { n: index + 1 }) }),
                el('p', { class: 'gm-play-name', text: p.max ? t('rb_task_limit', { n: p.max }) : t('rb_task') })
            ]),
            el('button', { type: 'button', class: 'gm-icon-btn', 'aria-label': t('retry'), html: icon('rotate'), onclick: function () { Sound.play('click'); self.start(index); } })
        ]);

        // The board
        this.board = el('div', { class: 'gm-rb-board', style: '--w:' + p.w + ';--h:' + p.h });
        for (var y = 0; y < p.h; y++) {
            for (var x = 0; x < p.w; x++) {
                var cell = el('span', { class: 'gm-rb-cell' + (p.walls[x + ',' + y] ? ' is-wall' : '') });
                if (x === p.gx && y === p.gy) cell.innerHTML = rIcon('flag', 'gm-ic gm-rb-flag');
                this.board.appendChild(cell);
            }
        }
        this.robot = el('span', { class: 'gm-rb-bot', html: '<span class="gm-rb-dir"><i class="gm-rb-nose"></i></span><span class="gm-rb-bot-in">' + rIcon('bot', 'gm-ic') + '</span>' });
        this.board.appendChild(this.robot);

        // The program
        this.progEl = el('div', { class: 'gm-rb-prog', 'aria-live': 'polite' });
        this.countEl = el('span', { class: 'gm-rb-count' });
        this.msg = el('p', { class: 'gm-rb-msg' });

        var palette = el('div', { class: 'gm-rb-palette' }, [
            this.paletteBtn('F', t('rb_forward')),
            this.paletteBtn('L', t('rb_left')),
            this.paletteBtn('R', t('rb_right'))
        ]);
        if (p.repeat) {
            this.repeatLabel = el('strong', { text: '×' + this.repeatN });
            palette.appendChild(el('div', { class: 'gm-rb-rep' }, [
                el('button', { type: 'button', class: 'gm-rb-step', text: '−', 'aria-label': '−', onclick: function () { self.setRepeat(-1); } }),
                el('button', { type: 'button', class: 'gm-rb-block gm-rb-block-rep', onclick: function () { self.add('X' + self.repeatN); } }, [this.repeatLabel, el('span', { text: t('rb_repeat') })]),
                el('button', { type: 'button', class: 'gm-rb-step', text: '+', 'aria-label': '+', onclick: function () { self.setRepeat(1); } })
            ]));
        }

        this.runBtn = el('button', { type: 'button', class: 'lp-btn lp-btn-yellow h-11 px-5', html: icon('play') + '<span>' + escapeHtml(t('rb_run')) + '</span>', onclick: function () { Sound.play('click'); self.run(); } });
        var actions = el('div', { class: 'gm-rb-actions' }, [
            this.runBtn,
            el('button', { type: 'button', class: 'lp-btn lp-btn-ghost h-11 px-4', text: t('rb_clear'), onclick: function () { if (!self.running) { Sound.play('click'); self.program = []; self.paintProgram(); self.place(p.sx, p.sy, p.d, false); self.say(''); } } })
        ]);

        var side = el('div', { class: 'gm-rb-side' }, [
            el('div', { class: 'gm-rb-prog-head' }, [el('p', { class: 'gm-kicker', text: t('rb_program') }), this.countEl]),
            this.progEl, palette, actions, this.msg
        ]);

        var tip = ROBOT_LEVELS[index].tip ? el('p', { class: 'gm-rb-tip', html: icon('check', 'gm-ic gm-ic-sm') + '<span>' + escapeHtml(t(ROBOT_LEVELS[index].tip)) + '</span>' }) : null;
        this.root.replaceChildren(top, tip || document.createComment(''), el('div', { class: 'gm-rb-layout' }, [el('div', { class: 'gm-rb-board-wrap' }, [this.board]), side]));
        this.place(p.sx, p.sy, p.d, false);
        this.paintProgram();
    };

    RobotGame.prototype.paletteBtn = function (cmd, label) {
        var self = this;
        return el('button', { type: 'button', class: 'gm-rb-block', html: rIcon(cmd) + '<span>' + escapeHtml(label) + '</span>', onclick: function () { Sound.play('click'); self.add(cmd); } });
    };

    RobotGame.prototype.setRepeat = function (delta) {
        Sound.play('click');
        this.repeatN = Math.min(9, Math.max(2, this.repeatN + delta));
        this.repeatLabel.textContent = '×' + this.repeatN;
    };

    RobotGame.prototype.add = function (cmd) {
        if (this.running) return;
        if (this.level.max && this.program.length >= this.level.max) { Sound.play('error'); this.say(t('rb_too_many', { n: this.level.max }), 'bad'); return; }
        this.program.push(cmd);
        this.paintProgram();
        this.say('');
    };

    RobotGame.prototype.paintProgram = function (active) {
        var self = this;
        this.progEl.replaceChildren();
        if (!this.program.length) this.progEl.appendChild(el('p', { class: 'gm-rb-empty', text: t('rb_empty') }));
        this.program.forEach(function (cmd, i) {
            var rep = cmd.charAt(0) === 'X';
            var b = el('button', {
                type: 'button', class: 'gm-rb-chip' + (rep ? ' is-rep' : '') + (i === active ? ' is-active' : ''),
                'aria-label': (rep ? cmd.replace('X', '×') : t({ F: 'rb_forward', L: 'rb_left', R: 'rb_right' }[cmd])) + ' — ' + t('rb_remove'),
                onclick: function () { if (!self.running) { Sound.play('click'); self.program.splice(i, 1); self.paintProgram(); } }
            });
            b.innerHTML = (rep ? '<strong>' + cmd.replace('X', '×') + '</strong>' : rIcon(cmd)) + '<span class="gm-rb-chip-x">' + rIcon('x', 'gm-ic') + '</span>';
            self.progEl.appendChild(b);
        });
        this.countEl.textContent = t('rb_blocks', { n: this.program.length }) + (this.level.max ? ' / ' + this.level.max : '');
    };

    RobotGame.prototype.place = function (x, y, d, animate) {
        this.pos = { x: x, y: y, d: d };
        this.robot.classList.toggle('is-still', !animate);
        // A jump back to the start (reset, Clear, a new run) also ends the crash look.
        if (!animate) this.robot.classList.remove('is-crash');
        this.robot.style.setProperty('--x', x);
        this.robot.style.setProperty('--y', y);
        // Keep the turn continuous (270 -> 360, not back to 0) so it never spins the long way.
        var prev = this.angle == null ? d * 90 : this.angle;
        var target = d * 90;
        while (target - prev > 180) target -= 360;
        while (prev - target > 180) target += 360;
        this.angle = animate ? target : d * 90;
        this.robot.style.setProperty('--r', this.angle + 'deg');
    };

    RobotGame.prototype.say = function (text, tone) {
        this.msg.textContent = text;
        this.msg.className = 'gm-rb-msg' + (tone ? ' is-' + tone : '');
    };

    RobotGame.prototype.run = function () {
        var self = this;
        if (this.running || !this.program.length) { if (!this.program.length) this.say(t('rb_empty'), 'bad'); return; }
        var p = this.level;
        // Drop a pending reset from the previous failed run, or it would pull the
        // robot back to the start in the middle of this one.
        this.stop();

        // Expand ×k into steps, each remembering which chip it came from.
        var steps = [];
        for (var i = 0; i < this.program.length; i++) {
            var cmd = this.program[i];
            if (cmd.charAt(0) === 'X') {
                var next = this.program[i + 1];
                if (!next || next.charAt(0) === 'X') { this.say(t('rb_bad_repeat'), 'bad'); return; }
                var k = parseInt(cmd.slice(1), 10);
                for (var r = 0; r < k; r++) steps.push({ c: next, chip: i + 1 });
                i++;
            } else steps.push({ c: cmd, chip: i });
        }

        this.running = true;
        this.runBtn.disabled = true;
        this.say('');
        this.angle = null;
        this.place(p.sx, p.sy, p.d, false);
        var n = 0;

        function finish(ok, text) {
            self.running = false;
            self.runBtn.disabled = false;
            self.paintProgram();
            if (ok) {
                self.win();
            } else {
                Sound.play('error');
                self.say(text, 'bad');
                // Tracked in self.timer, so Run, Retry or leaving the level cancels it.
                self.timer = setTimeout(function () {
                    self.place(p.sx, p.sy, p.d, false);
                }, 550);
            }
        }

        function step() {
            if (n >= steps.length) { finish(false, t('rb_short')); return; }
            var s = steps[n++];
            self.paintProgram(s.chip);
            var x = self.pos.x, y = self.pos.y, d = self.pos.d;
            if (s.c === 'L') d = (d + 3) % 4;
            else if (s.c === 'R') d = (d + 1) % 4;
            else {
                if (!p.free(x + DX[d], y + DY[d])) {
                    Sound.play('crash');
                    self.robot.classList.add('is-crash');
                    finish(false, t('rb_crash'));
                    return;
                }
                x += DX[d]; y += DY[d];
            }
            Sound.play('step');
            self.place(x, y, d, true);
            if (x === p.gx && y === p.gy) { self.timer = setTimeout(function () { finish(true); }, 380); return; }
            self.timer = setTimeout(step, 380);
        }

        this.timer = setTimeout(step, 150);
    };

    RobotGame.prototype.win = function () {
        var self = this;
        var used = this.program.length;
        var s = used <= this.best ? 3 : (used <= this.best + 2 ? 2 : 1);
        var prog = this.progress();
        prog.stars[this.index] = Math.max(prog.stars[this.index] || 0, s);
        prog.unlocked = Math.max(prog.unlocked, Math.min(this.index + 1, ROBOT_LEVELS.length - 1));
        store.set('robot', prog);
        this.say(t('rb_win'), 'good');

        var hasNext = this.index + 1 < ROBOT_LEVELS.length;
        modal({
            top: '<div class="gm-result-stars">' + stars(s, 'gm-ic gm-ic-xl') + '</div>',
            kicker: t('rb_level', { n: this.index + 1 }),
            title: t('rb_win'),
            text: escapeHtml(s === 3 ? t('rb_perfect') : t('rb_shorter', { n: this.best }))
                + (hasNext ? '<br><strong class="gm-unlock">' + icon('check', 'gm-ic gm-ic-sm') + ' ' + escapeHtml(t('unlocked', { name: t('rb_level', { n: this.index + 2 }) })) + '</strong>' : ''),
            tone: 'win',
            stats: [[used, t('rb_used_label')], [this.best, t('rb_best_label')]],
            actions: [
                hasNext ? { label: t('next_level'), icon: 'arrowRight', after: true, primary: true, run: function () { self.start(self.index + 1); } } : null,
                { label: s === 3 ? t('retry') : t('rb_improve'), icon: 'rotate', primary: !hasNext, run: function () { self.start(self.index); } },
                { label: t('rb_back'), icon: 'list', run: function () { self.render(); } }
            ]
        });
    };

    /* ──────────────────────────────── Boot ──────────────────────────────── */

    var game = null;

    // Open the level from the URL (1-based), or the level list.
    function openFromUrl() {
        var n = ITF.levelFromUrl();
        ITF.closeModal();
        if (n && n <= ROBOT_LEVELS.length) game.start(n - 1);
        else game.render();
    }

    // Re-draw the current screen in the new language.
    function redraw() {
        var n = ITF.currentLevel();
        ITF.closeModal();
        ITF.routeReplacing(function () {
            if (n && n <= ROBOT_LEVELS.length) game.start(n - 1);
            else game.render();
        });
    }

    function boot() {
        var stage = document.getElementById('gm-stage');
        if (!stage) return;
        ITF.initHeaderControls();

        ITF.loadStrings(ITF.resolveLang()).then(function () {
            ITF.initLangSwitch(redraw);
            var box = el('div', { class: 'gm-game gm-game-' + ITF.GAME_ID });
            stage.replaceChildren(box);
            ITF.routeReplacing(function () {
                // The constructor draws the level list; a level in the URL opens on top.
                var n = ITF.levelFromUrl();
                game = new RobotGame(box);
                if (n && n <= ROBOT_LEVELS.length) game.start(n - 1);
            });
            window._itfActiveGame = game;
            // Back / forward, and a typed #N (fragment navigation fires popstate too).
            window.addEventListener('popstate', openFromUrl);
        }).catch(function (e) {
            console.error(e);
            stage.replaceChildren(el('p', { class: 'gm-rb-msg is-bad', text: 'Could not load the interface strings (js/i18n.js). Run: python3 tools/build_i18n.py' }));
        });
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
})();
