/*
 * Shared core for the standalone JS Robot Puzzle game (taken from itfast.uz
 * public/js/games.js): strings, DOM helper, localStorage store, lucide
 * icons, Web Audio sound effects, the top bar controls, the result window,
 * the "how to play" row and the level board.
 *
 * Everything is exposed on window.ITF for js/robot.js.
 */
(function () {
    'use strict';

    var GAME_ID = 'robot';
    var LANGS = ['uz', 'ru', 'en'];
    var DEFAULT_LANG = 'uz';

    // UI strings of the current language, loaded from i18n/<lang>.json.
    var T = {};

    function t(key, repl) {
        var s = T[key] || key;
        if (repl) {
            Object.keys(repl).forEach(function (k) { s = s.split(':' + k).join(repl[k]); });
        }
        return s;
    }

    function el(tag, attrs, children) {
        var node = document.createElement(tag);
        if (attrs) {
            Object.keys(attrs).forEach(function (k) {
                if (k === 'class') node.className = attrs[k];
                else if (k === 'text') node.textContent = attrs[k];
                else if (k === 'html') node.innerHTML = attrs[k];
                else if (k.slice(0, 2) === 'on') node.addEventListener(k.slice(2), attrs[k]);
                else node.setAttribute(k, attrs[k]);
            });
        }
        (children || []).forEach(function (c) {
            if (c == null) return;
            node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
        });
        return node;
    }

    function escapeHtml(s) {
        return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' }[c]; });
    }

    // Same keys as on itfast.uz, so progress carries over between the two.
    var store = {
        get: function (key, fallback) {
            try { var v = localStorage.getItem('itf_games_' + key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; }
        },
        set: function (key, value) {
            try { localStorage.setItem('itf_games_' + key, JSON.stringify(value)); } catch (e) { /* private mode */ }
        },
        del: function (key) {
            try { localStorage.removeItem('itf_games_' + key); } catch (e) { /* private mode */ }
        }
    };

    // Lucide icons as inline SVG (icons, never emoji).
    var ICON = {
        star: '<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/>',
        lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
        play: '<polygon points="6 3 20 12 6 21 6 3"/>',
        rotate: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
        arrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
        list: '<path d="M3 12h.01"/><path d="M3 18h.01"/><path d="M3 6h.01"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M8 6h13"/>',
        check: '<path d="M20 6 9 17l-5-5"/>',
        x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'
    };

    function icon(name, cls) {
        return '<svg class="' + (cls || 'gm-ic') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[name] + '</svg>';
    }

    function stars(n, cls) {
        var html = '';
        for (var i = 1; i <= 3; i++) {
            html += '<span class="' + (i <= n ? 'gm-star is-on' : 'gm-star') + '">' + icon('star', cls || 'gm-ic') + '</span>';
        }
        return html;
    }

    /* ────────────────────────── Web Audio Sound FX ────────────────────────── */

    var Sound = (function () {
        var ctx = null;
        var enabled = store.get('sound_enabled', true);

        function getCtx() {
            if (!ctx && (window.AudioContext || window.webkitAudioContext)) {
                try {
                    var AC = window.AudioContext || window.webkitAudioContext;
                    ctx = new AC();
                } catch (e) {}
            }
            if (ctx && ctx.state === 'suspended') {
                ctx.resume().catch(function () {});
            }
            return ctx;
        }

        function unlock() {
            var c = getCtx();
            if (c && c.state === 'suspended') c.resume().catch(function () {});
        }
        ['keydown', 'mousedown', 'touchstart', 'pointerdown'].forEach(function (ev) {
            document.addEventListener(ev, unlock, { once: true, passive: true });
        });

        // One short oscillator note: type, start/end frequency, ramp kind, gain, length.
        function tone(c, t, o) {
            var osc = c.createOscillator();
            var gain = c.createGain();
            osc.type = o.wave;
            osc.frequency.setValueAtTime(o.from, t);
            if (o.to) {
                if (o.linear) osc.frequency.linearRampToValueAtTime(o.to, t + o.ramp);
                else osc.frequency.exponentialRampToValueAtTime(o.to, t + o.ramp);
            }
            gain.gain.setValueAtTime(o.gain, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + o.fade);
            osc.connect(gain);
            gain.connect(c.destination);
            osc.start(t);
            osc.stop(t + o.stop);
        }

        return {
            isEnabled: function () { return !!enabled; },
            toggle: function () {
                enabled = !enabled;
                store.set('sound_enabled', enabled);
                return enabled;
            },
            play: function (type) {
                if (!enabled) return;
                var c = getCtx();
                if (!c) return;
                var t = c.currentTime;

                try {
                    if (type === 'click') {
                        // Crisp UI button click
                        tone(c, t, { wave: 'sine', from: 650, to: 280, ramp: 0.032, gain: 0.15, fade: 0.032, stop: 0.04 });
                    } else if (type === 'error') {
                        // Soft low dissonant bonk / error sound
                        tone(c, t, { wave: 'sawtooth', from: 140, to: 80, linear: true, ramp: 0.12, gain: 0.25, fade: 0.13, stop: 0.14 });
                    } else if (type === 'step') {
                        // Subtle tick for movement
                        tone(c, t, { wave: 'sine', from: 320, to: 160, ramp: 0.04, gain: 0.12, fade: 0.04, stop: 0.05 });
                    } else if (type === 'crash') {
                        // Arcade crash thud + crunch
                        tone(c, t, { wave: 'sawtooth', from: 110, to: 35, linear: true, ramp: 0.22, gain: 0.35, fade: 0.23, stop: 0.24 });
                    } else if (type === 'win') {
                        // Triumphant 4-note victory flourish (C5 -> E5 -> G5 -> C6)
                        [
                            { f: 523.25, s: 0, d: 0.11 },
                            { f: 659.25, s: 0.1, d: 0.11 },
                            { f: 783.99, s: 0.2, d: 0.13 },
                            { f: 1046.50, s: 0.32, d: 0.42 }
                        ].forEach(function (n) {
                            tone(c, t + n.s, { wave: 'triangle', from: n.f, gain: 0.24, fade: n.d, stop: n.d + 0.05 });
                        });
                    } else if (type === 'star') {
                        // Sparkle crystal ping
                        tone(c, t, { wave: 'sine', from: 1174.66, to: 1760, ramp: 0.18, gain: 0.22, fade: 0.2, stop: 0.22 });
                    }
                } catch (err) {}
            }
        };
    })();

    /* ───────────────────────────── Language ───────────────────────────── */

    var lang = DEFAULT_LANG;

    function resolveLang() {
        var q = new URLSearchParams(location.search).get('lang');
        if (q && LANGS.indexOf(q) >= 0) { store.set('lang', q); return q; }
        var saved = store.get('lang', null);
        return LANGS.indexOf(saved) >= 0 ? saved : DEFAULT_LANG;
    }

    function loadStrings(code) {
        // Strings come from js/i18n.js (built from i18n/*.json by tools/build_i18n.py),
        // loaded by a <script> tag: no fetch(), so the page also works from file://.
        var all = window.ITF_I18N || {};
        if (!all[code]) return Promise.reject(new Error('No strings for language "' + code + '" (is js/i18n.js loaded?)'));
        T = all[code];
        lang = code;
        document.documentElement.lang = code;
        applyStaticStrings();
        return Promise.resolve();
    }

    // Texts in index.html: data-i18n (textContent), data-i18n-title (title attribute).
    function applyStaticStrings() {
        Array.prototype.forEach.call(document.querySelectorAll('[data-i18n]'), function (node) {
            node.textContent = t(node.getAttribute('data-i18n'));
        });
        Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-title]'), function (node) {
            node.title = t(node.getAttribute('data-i18n-title'));
        });
        var desc = document.querySelector('meta[name="description"]');
        if (desc) desc.setAttribute('content', t('game_' + GAME_ID + '_desc'));
        Array.prototype.forEach.call(document.querySelectorAll('[data-lang]'), function (btn) {
            var on = btn.getAttribute('data-lang') === lang;
            btn.classList.toggle('is-active', on);
            btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        updateHeaderTitle(GAME_ID, currentLevel);
    }

    function initLangSwitch(onChange) {
        Array.prototype.forEach.call(document.querySelectorAll('[data-lang]'), function (btn) {
            btn.addEventListener('click', function () {
                var code = btn.getAttribute('data-lang');
                Sound.play('click');
                if (code === lang) return;
                loadStrings(code).then(function () {
                    store.set('lang', code);
                    setUrlParam('lang', null);
                    if (onChange) onChange(code);
                }).catch(function (e) { console.warn('Could not load language ' + code, e); });
            });
        });
    }

    /* ────────────────────── Route & Header UI Controls ────────────────────── */

    var currentLevel = null;
    var replaceNextRoute = false;

    function updateHeaderTitle(gameId, levelNum) {
        var titleEl = document.getElementById('gm-header-title');
        var baseTitle = t('game_' + gameId);
        if (!titleEl) return;
        if (levelNum) {
            var lvlText = t('level_n', { n: levelNum });
            titleEl.textContent = baseTitle + ' (' + lvlText + ')';
            document.title = baseTitle + ' (' + lvlText + ') — ' + t('title') + ' | IT House';
        } else {
            titleEl.textContent = baseTitle;
            document.title = baseTitle + ' — ' + t('title') + ' | IT House';
        }
    }

    // Change one query parameter in place (null removes it), keep the rest.
    function setUrlParam(name, value) {
        try {
            var url = new URL(location.href);
            if (value == null) url.searchParams.delete(name);
            else url.searchParams.set(name, value);
            history.replaceState(history.state, '', url.pathname + url.search + url.hash);
        } catch (e) { /* file:// in some browsers */ }
    }

    // Static-host routing: the level lives in ?level=N (#N is read too).
    function setRoute(gameId, levelNum, replace) {
        currentLevel = levelNum || null;
        if (window.history && history.pushState) {
            try {
                var url = new URL(location.href);
                if (levelNum) url.searchParams.set('level', levelNum);
                else url.searchParams.delete('level');
                url.searchParams.delete('lesson');
                url.hash = '';
                var next = url.pathname + url.search;
                if (location.pathname + location.search + location.hash !== next) {
                    var state = { game: gameId, level: levelNum || null };
                    if (replace || replaceNextRoute) history.replaceState(state, '', next);
                    else history.pushState(state, '', next);
                }
            } catch (e) { /* file:// in some browsers refuses history changes */ }
        }
        updateHeaderTitle(gameId, levelNum);
    }

    // During boot the first route replaces the entry instead of stacking one.
    function routeReplacing(fn) {
        replaceNextRoute = true;
        try { fn(); } finally { replaceNextRoute = false; }
    }

    // The level asked for in the URL: ?level=N, ?lesson=N or #N.
    function levelFromUrl() {
        var search = new URLSearchParams(location.search);
        var q = search.get('level') || search.get('lesson');
        var h = (location.hash || '').replace('#', '');
        var n = parseInt(q || h || '', 10);
        return isNaN(n) || n < 1 ? null : n;
    }

    function initHeaderControls() {
        var soundBtn = document.getElementById('gm-sound-toggle');
        if (soundBtn) {
            var updateSoundIcon = function () {
                var enabled = Sound.isEnabled();
                var onIcon = soundBtn.querySelector('.gm-sound-on');
                var offIcon = soundBtn.querySelector('.gm-sound-off');
                if (onIcon) onIcon.style.display = enabled ? 'inline-block' : 'none';
                if (offIcon) offIcon.style.display = enabled ? 'none' : 'inline-block';
                soundBtn.classList.toggle('is-muted', !enabled);
            };
            updateSoundIcon();
            soundBtn.addEventListener('click', function () {
                Sound.toggle();
                updateSoundIcon();
                if (Sound.isEnabled()) Sound.play('click');
            });
        }

        var fsBtn = document.getElementById('gm-fs-toggle');
        if (fsBtn) {
            var updateFsIcon = function () {
                var isFs = !!(document.fullscreenElement || document.webkitFullscreenElement);
                var enterIcon = fsBtn.querySelector('.gm-fs-enter');
                var exitIcon = fsBtn.querySelector('.gm-fs-exit');
                if (enterIcon) enterIcon.style.display = isFs ? 'none' : 'inline-block';
                if (exitIcon) exitIcon.style.display = isFs ? 'inline-block' : 'none';
            };
            fsBtn.addEventListener('click', function () {
                Sound.play('click');
                if (!document.fullscreenElement && !document.webkitFullscreenElement) {
                    var de = document.documentElement;
                    if (de.requestFullscreen) de.requestFullscreen().catch(function () {});
                    else if (de.webkitRequestFullscreen) de.webkitRequestFullscreen();
                } else {
                    if (document.exitFullscreen) document.exitFullscreen().catch(function () {});
                    else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
                }
            });
            document.addEventListener('fullscreenchange', updateFsIcon);
            document.addEventListener('webkitfullscreenchange', updateFsIcon);
        }
    }

    /* ──────────────────────────── Shared screens ─────────────────────────── */

    // The "you won" window: centred over the page, the result in big type and
    // the next step as the one bright button. Esc, the cross or the backdrop
    // close it.
    function modal(o) {
        var prev = document.querySelector('.gm-modal');
        if (prev) prev.remove();
        var close = function () {
            wrap.classList.remove('is-open');
            document.removeEventListener('keydown', onKey);
            setTimeout(function () { wrap.remove(); }, 180);
        };
        var onKey = function (e) { if (e.key === 'Escape') close(); };
        var box = el('div', { class: 'gm-modal-box' + (o.tone ? ' is-' + o.tone : ''), role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'gm-modal-title' });
        box.appendChild(el('button', { type: 'button', class: 'gm-modal-x', 'aria-label': t('close'), html: icon('x'), onclick: close }));
        if (o.top) box.appendChild(el('div', { class: 'gm-modal-top', html: o.top }));
        if (o.kicker) box.appendChild(el('p', { class: 'gm-kicker', text: o.kicker }));
        box.appendChild(el('p', { class: 'gm-modal-title', id: 'gm-modal-title', text: o.title }));
        if (o.text) box.appendChild(el('p', { class: 'gm-modal-text', html: o.text }));
        if (o.stats) {
            var st = el('div', { class: 'gm-result-stats' });
            o.stats.forEach(function (pair) { st.appendChild(el('div', null, [el('strong', { text: String(pair[0]) }), el('span', { text: pair[1] })])); });
            box.appendChild(st);
        }
        var acts = el('div', { class: 'gm-result-actions' });
        (o.actions || []).forEach(function (a) {
            if (!a) return;
            acts.appendChild(el('button', { type: 'button', class: 'lp-btn h-12 px-5 ' + (a.primary ? 'lp-btn-yellow' : (a.dark ? 'lp-btn-navy' : 'lp-btn-ghost')), html: (a.icon && !a.after ? icon(a.icon) : '') + '<span>' + escapeHtml(a.label) + '</span>' + (a.icon && a.after ? icon(a.icon) : ''), onclick: function () { Sound.play('click'); close(); a.run(); } }));
        });
        box.appendChild(acts);
        var wrap = el('div', { class: 'gm-modal', onclick: function (e) { if (e.target === wrap) { Sound.play('click'); close(); } } }, [box]);
        document.body.appendChild(wrap);
        document.addEventListener('keydown', onKey);
        requestAnimationFrame(function () { wrap.classList.add('is-open'); });
        var main = acts.querySelector('.lp-btn-yellow') || acts.querySelector('.lp-btn');
        if (main) main.focus({ preventScroll: true });

        if (o.tone === 'win') {
            Sound.play('win');
            var starEls = box.querySelectorAll('.gm-star.is-on');
            starEls.forEach(function (st, idx) {
                setTimeout(function () { Sound.play('star'); }, 200 + idx * 200);
            });
        }

        return close;
    }

    function closeModal() {
        var m = document.querySelector('.gm-modal');
        if (m) m.remove();
    }

    // "How to play" in three numbered steps, at the top of the game.
    function howTo(id) {
        var row = el('ol', { class: 'gm-how', 'aria-label': t('how') });
        [1, 2, 3].forEach(function (n) {
            row.appendChild(el('li', null, [el('span', { class: 'gm-how-n', text: String(n) }), el('span', { text: t('how_' + id + '_' + n) })]));
        });
        return row;
    }

    // The levels screen: overall progress, one bright "continue" button, then
    // the levels grouped into stages, each card saying plainly what it is —
    // done, next or locked.
    function lessonBoard(o) {
        var nodes = [];
        var doneCount = o.items.filter(function (it) { return it.stars > 0; }).length;
        var starSum = o.items.reduce(function (sum, it) { return sum + it.stars; }, 0);
        var nextIndex = o.items.findIndex(function (it) { return it.open && it.stars === 0; });
        if (nextIndex < 0) nextIndex = Math.max(0, o.items.reduce(function (last, it, i) { return it.open ? i : last; }, 0));

        var pct = Math.round(doneCount / o.items.length * 100);
        var summary = el('div', { class: 'gm-summary' }, [
            el('div', { class: 'gm-summary-main' }, [
                el('p', { class: 'gm-kicker', text: t('overall') }),
                el('p', { class: 'gm-summary-num', html: '<strong>' + doneCount + '</strong> / ' + o.items.length + ' <span>' + escapeHtml(o.unitLabel) + '</span>' }),
                el('div', { class: 'gm-bar gm-bar-lg' }, [el('span', { class: 'gm-bar-fill', style: 'width:' + pct + '%' })]),
                el('p', { class: 'gm-sub', html: '<span class="gm-star is-on">' + icon('star', 'gm-ic gm-ic-sm') + '</span> ' + starSum + ' / ' + o.items.length * 3 })
            ]),
            el('button', { type: 'button', class: 'lp-btn lp-btn-yellow h-12 px-6 gm-continue', html: icon('play') + '<span>' + escapeHtml(t('continue', { name: o.items[nextIndex].short })) + '</span>', onclick: function () { Sound.play('click'); o.onOpen(nextIndex); } })
        ]);
        nodes.push(summary);
        if (o.extra) nodes.push(o.extra);

        o.stages.forEach(function (stage, si) {
            var items = o.items.slice(stage.from, stage.to);
            var stageDone = items.filter(function (it) { return it.stars > 0; }).length;
            var sec = el('section', { class: 'gm-stage-sec' });
            sec.appendChild(el('div', { class: 'gm-stage-head' }, [
                el('span', { class: 'gm-stage-n', text: String(si + 1) }),
                el('div', null, [el('p', { class: 'gm-stage-name', text: stage.name }), el('p', { class: 'gm-sub', text: t('stage_progress', { done: stageDone, total: items.length }) })])
            ]));
            var grid = el('div', { class: 'gm-lesson-grid' });
            items.forEach(function (it, k) {
                var i = stage.from + k;
                var state = !it.open ? 'locked' : (it.stars > 0 ? 'done' : (i === nextIndex ? 'next' : 'open'));
                var card = el('button', { type: 'button', class: 'gm-lesson is-' + state, onclick: function () { if (it.open) { Sound.play('click'); o.onOpen(i); } } });
                var chip = { locked: t('locked'), done: t('status_done'), next: t('status_next'), open: t('status_open') }[state];
                card.innerHTML =
                    '<span class="gm-lesson-n">' + (it.open ? (i + 1) : icon('lock', 'gm-ic gm-ic-sm')) + '</span>' +
                    '<span class="gm-lesson-t">' + escapeHtml(it.title) + '</span>' +
                    '<span class="gm-lesson-s">' + (state === 'done' ? stars(it.stars, 'gm-ic gm-ic-sm') : '') + '<span class="gm-chip gm-chip-' + state + '">' + escapeHtml(chip) + '</span></span>';
                if (!it.open) { card.disabled = true; card.title = t('locked_hint'); }
                grid.appendChild(card);
            });
            sec.appendChild(grid);
            nodes.push(sec);
        });

        nodes.push(el('div', { class: 'gm-foot' }, [el('button', { type: 'button', class: 'gm-link', text: t('reset'), onclick: function () {
            if (window.confirm(t('reset_confirm'))) o.onReset();
        } })]));
        return nodes;
    }

    window.ITF = {
        GAME_ID: GAME_ID,
        t: t,
        el: el,
        escapeHtml: escapeHtml,
        store: store,
        icon: icon,
        stars: stars,
        Sound: Sound,
        resolveLang: resolveLang,
        loadStrings: loadStrings,
        initLangSwitch: initLangSwitch,
        updateHeaderTitle: updateHeaderTitle,
        setRoute: setRoute,
        routeReplacing: routeReplacing,
        levelFromUrl: levelFromUrl,
        currentLevel: function () { return currentLevel; },
        initHeaderControls: initHeaderControls,
        modal: modal,
        closeModal: closeModal,
        howTo: howTo,
        lessonBoard: lessonBoard
    };
})();
