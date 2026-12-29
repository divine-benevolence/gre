/* The map, practice, words, essay and progress pages. Each returns HTML; after() wires up what needs measuring. */
(function (root) {
  'use strict';
  var GRE = root.GRE, S = GRE.store, ui = GRE.ui, P = GRE.play, pages = GRE.pages = {}, D = function () { return S.data; };
  var TOTAL = GRE.MEASURES.reduce(function (s, m) { return s + m.minutes; }, 0);

  /* ================= Map ================= */
  function skillButton(k) {
    var f = S.fill(k), n = k === 'essay' ? D().essays.length : S.of(k).length;
    return '<li><button type="button" class="skill" data-skill="' + k + '" aria-label="Practice ' + GRE.SKILLS[k].toLowerCase() + '. ' + (n ? 'Bubble ' + Math.round(f * 100) + '% filled' : 'Not tried yet') + '">' + ui.bubble(f) + '<span>' + GRE.SKILLS[k] + '</span></button></li>';
  }
  pages.map = function () {
    var n = D().answers.length;
    return '<section class="intro"><h1>The GRE, this time for fun</h1><p class="lede">Three measures, ' + GRE.AREAS.length + ' areas, 1 hour 58 minutes. Here is everything the test is made of, and why each part is there.</p>' +
      '<div class="acts"><button type="button" class="btn" data-quick>' + (P.live() ? 'Pick up where you were' : 'Surprise me') + '</button><a class="btn ghost" href="#practice">Set up a round</a></div></section>' +
      '<section class="map" id="themap" aria-label="What the GRE is made of"><svg class="wires" aria-hidden="true"></svg>' +
      '<div class="node rootn"><h2>GRE General Test</h2><p>1 h 58 min</p></div><div class="groups">' +
      GRE.MEASURES.map(function (m) {
        return '<div class="group" data-m="' + m.id + '"><div class="node measure"><h2>' + m.name + '</h2><p class="mins">' + m.minutes + ' min</p><p>' + m.why + '</p><p class="small">' + m.shape + '. ' + m.scale + '.</p></div><div class="areas">' +
          GRE.AREAS.filter(function (a) { return a.m === m.id; }).map(function (a) {
            return '<div class="area"><div class="node what"><h3>' + a.name + '</h3><p>' + a.why + '</p></div><ul class="skills">' + a.skills.map(skillButton).join('') + '</ul></div>';
          }).join('') + '</div></div>';
      }).join('') + '</div></section>' +
      '<p class="key">' + ui.bubble(0) + ui.bubble(0.5) + ui.bubble(1) + '<span>Thicker trunks take more of the test’s time. Each bubble is a topic: choose one to practice it. ' + (n ? 'Bubbles fill with the right answers among your last ten.' : 'It fills in as you get questions right.') + '</span></p>' +
      '<section class="facts"><h2>How the real one runs</h2><dl><div><dt>It adapts</dt><dd>How you do in the first section of maths or English sets how hard the second one is.</dd></div><div><dt>Guessing is free</dt><dd>Wrong answers cost nothing, so never leave a question blank.</dd></div><div><dt>You can move around</dt><dd>Within a section, skip a question, mark it and come back.</dd></div><div><dt>There is a calculator</dt><dd>In the maths sections, on the screen. It is basic, and estimating is often faster.</dd></div></dl></section>';
  };
  function wires() {
    var map = document.getElementById('themap'); if (!map) return;
    var svg = map.querySelector('svg.wires'), o = map.getBoundingClientRect(), out = '';
    var box = function (el) { var r = el.getBoundingClientRect(); return { l: r.left - o.left, r: r.right - o.left, t: r.top - o.top, b: r.bottom - o.top }; };
    var pathDown = function (x, y0, y1, x1, r) { r = Math.max(1, Math.min(r, x1 - x, y1 - y0)); return 'M' + x + ' ' + y0 + 'V' + (y1 - r) + 'Q' + x + ' ' + y1 + ' ' + (x + r) + ' ' + y1 + 'H' + x1; };
    var narrow = root.matchMedia('(max-width: 899px)').matches, k = narrow ? 0.22 : 0.36, R = box(map.querySelector('.rootn')), x = R.l + (narrow ? 5 : 22), groups = [].slice.call(map.querySelectorAll('.group'));
    // Trunks: one per measure, as wide as its share of the clock. The nearest measure peels off from the outside.
    var trunk = GRE.MEASURES.map(function (m) { return m.minutes * k; }), pos = [], at = x;
    for (var i = groups.length - 1; i >= 0; i--) { pos[i] = at + trunk[i] / 2; at += trunk[i] + 2; }
    groups.forEach(function (g, j) {
      var mb = g.querySelector('.measure'), M = box(mb), ty = M.t + 18;
      out += '<path class="trunk" style="stroke-width:' + trunk[j].toFixed(1) + '" d="' + pathDown(pos[j], R.b, ty, M.l, 26) + '"/>';
      var areas = [].slice.call(g.querySelectorAll('.area'));
      areas.forEach(function (a, n) {
        var W = box(a.querySelector('.what')), H = box(a.querySelector('h3')), y = W.t + 16;
        if (narrow) out += '<path class="branch" d="' + pathDown(M.l + 8, M.b + 2, y, W.l, 10) + '"/>';
        else { var rail = W.l - 26; out += '<path class="branch" d="' + (n === 0 ? 'M' + M.r + ' ' + ty + 'H' + (W.l) : pathDown(rail, ty, y, W.l, 12)) + '"/>'; }
        if (!narrow) {
          var ovals = [].slice.call(a.querySelectorAll('.bub')).map(box), sx = ovals[0].l - 24;
          ovals.forEach(function (b, q) { var by = (b.t + b.b) / 2; out += '<path class="twig" d="' + (q === 0 ? 'M' + (H.r + 12) + ' ' + by + 'H' + (b.l + 1) : pathDown(sx, (ovals[0].t + ovals[0].b) / 2, by, b.l + 1, 8)) + '"/>'; });
        }
      });
    });
    svg.setAttribute('viewBox', '0 0 ' + o.width + ' ' + o.height); svg.innerHTML = out;
  }
  pages.map.after = function () {
    wires(); if (pages.ro) pages.ro.disconnect();
    pages.ro = new ResizeObserver(wires); pages.ro.observe(document.getElementById('themap'));
    if (document.fonts) document.fonts.ready.then(wires);
  };

  /* ================= Practice ================= */
  function radios(name, label, opts, val) {
    return '<fieldset><legend>' + label + '</legend><div class="opts">' + opts.map(function (o) {
      return '<label><input type="radio" name="' + name + '" value="' + o[0] + '"' + (o[0] === val ? ' checked' : '') + '>' + ui.bubble(1) + '<span>' + o[1] + '</span></label>';
    }).join('') + '</div></fieldset>';
  }
  pages.practice = function () {
    var p = D().prefs, what = p.what || 'mix', miss = D().missed.length;
    return '<h1>Practice</h1><p class="lede">Five questions or fifty. Stop in the middle if you like; everything you answered still counts.</p>' +
      (P.live() ? '<p class="resume"><span>You have a round open: ' + P.cur.name + '.</span><a class="btn" href="#play">Go back to it</a></p>' : '') +
      '<form id="setup" class="setup"><div class="field"><label for="what">What do you feel like?</label><select id="what" name="what"><option value="mix">A bit of everything</option><option value="quant">All maths</option><option value="verbal">All English</option>' +
      GRE.AREAS.filter(function (a) { return a.id !== 'issue'; }).map(function (a) { return '<optgroup label="' + a.name + '">' + a.skills.map(function (k) { return '<option value="' + k + '">' + GRE.SKILLS[k] + '</option>'; }).join('') + '</optgroup>'; }).join('').replace('value="' + what + '"', 'value="' + what + '" selected') + '</select></div>' +
      radios('count', 'How many?', [['5', '5'], ['10', '10'], ['20', '20'], ['0', 'Until I stop']], p.count || '10') +
      radios('level', 'How hard?', [['auto', 'Follow my level'], ['1', 'Easy'], ['2', 'Medium'], ['3', 'Hard']], p.level || 'auto') +
      radios('clock', 'Clock?', [['off', 'No clock'], ['on', 'Show my time']], p.clock || 'off') + '<button class="btn" type="submit">Start</button></form>' +
      '<section class="more"><div><h2>Second chances</h2><p>' + (miss ? ui.count(miss, 'question') + ' you missed ' + (miss === 1 ? 'is' : 'are') + ' waiting. Get one right and it leaves the pile.' : 'Questions you miss will wait here for another go. The pile is empty.') + '</p><button type="button" class="btn ghost" data-missed' + (miss ? '' : ' disabled') + '>Try ' + (miss > 10 ? '10 of them' : miss > 1 ? 'them' : 'it') + ' again</button></div>' +
      '<div><h2>Test style</h2><p>Two sections with the real question counts and the real clock: 12 questions, then 15. No feedback until a section ends, and the second adjusts to how you did.</p><div class="acts"><button type="button" class="btn ghost" data-test="quant">Maths, 47 min</button><button type="button" class="btn ghost" data-test="verbal">English, 41 min</button></div></div></section>';
  };
  pages.practice.after = function () { var s = document.getElementById('what'); s.value = D().prefs.what || 'mix'; if (!s.value) s.value = 'mix'; };

  /* ================= Words ================= */
  var GAP = [0, 1, 3, 7, 16, 40], DAY = 86400000, W = { cur: null, streak: [] };
  function nextWord() {
    var now = Date.now(), ws = D().words, last = W.streak.slice(-4);
    var due = GRE.WORDS.filter(function (w) { return ws[w[0]] && ws[w[0]].due <= now && last.indexOf(w[0]) < 0; }).sort(function (a, b) { return ws[a[0]].due - ws[b[0]].due; });
    var fresh = GRE.WORDS.filter(function (w) { return !ws[w[0]]; });
    var easy = Math.min.apply(0, fresh.map(function (w) { return w[4]; })), pool = fresh.filter(function (w) { return w[4] === easy; });
    var w = due.length && (Math.random() < 0.6 || !pool.length) ? due[0] : pool.length ? pool[Math.floor(Math.random() * pool.length)] : due[0];
    if (!w) return null;
    var r = GRE.rng(Math.random() * 4e9), near = GRE.NEAR.filter(function (g) { return g.indexOf(w[0]) >= 0; }),
      others = r.some(GRE.WORDS.filter(function (o) { return o[0] !== w[0] && o[1] === w[1] && !near.some(function (g) { return g.indexOf(o[0]) >= 0; }); }), 3);
    return { w: w, opts: r.shuffle([w].concat(others)), pick: null, isNew: !ws[w[0]] };
  }
  pages.words = function () {
    if (!W.cur) W.cur = nextWord();
    var ws = D().words, met = Object.keys(ws).length, known = Object.keys(ws).filter(function (k) { return ws[k].b >= 3; }).length, c = W.cur, h;
    h = '<h1>Words</h1><p class="lede">English questions lean on vocabulary. Words you know come back less and less often; words you miss come back soon.</p>';
    if (!c) h += '<div class="card"><h2>All caught up</h2><p>You have met every word, and none is due yet. Come back tomorrow, or read the list below.</p></div>';
    else {
      var done = c.pick !== null;
      h += '<article class="card"><p class="topic">' + (c.isNew ? 'New word' : 'Seen before') + '</p><h2 class="word">' + c.w[0] + ' <span>' + c.w[1] + '</span></h2><div class="choices" role="radiogroup" aria-label="Meanings">' + c.opts.map(function (o, i) {
        var on = c.pick === i, right = o === c.w;
        return '<button type="button" class="choice' + (done ? right ? ' right' : on ? ' wrong' : '' : '') + '" data-word="' + i + '" role="radio" aria-checked="' + on + '"' + (done ? ' disabled' : '') + '>' + ui.bubble(on ? 1 : 0, { letter: 'ABCD'[i] }) + '<span class="txt">' + o[2] + '</span>' + (done && right ? '<span class="tag">Right</span>' : done && on ? '<span class="tag">Means “' + o[0] + '”</span>' : '') + '</button>';
      }).join('') + '</div>' + (done ? '<p class="eg read">' + c.w[3] + '</p>' : '') + '<div class="acts">' + (done ? '<button type="button" class="btn" data-nextword>Next word</button>' : '<button type="button" class="btn ghost" data-word="-1">I don’t know it</button>') + '</div></article>';
    }
    h += '<p class="tally">' + known + ' known well, ' + (met - known) + ' still settling, ' + (GRE.WORDS.length - met) + ' not met yet.</p>';
    return h + '<details class="list"><summary>Read the whole list</summary><label for="find">Find a word</label><input id="find" type="search" autocomplete="off"><dl id="wordlist">' + GRE.WORDS.map(function (w) { return '<div data-w="' + (w[0] + ' ' + w[2]).toLowerCase() + '"><dt>' + w[0] + ' <span>' + w[1] + '</span></dt><dd>' + w[2] + '</dd></div>'; }).join('') + '</dl><p id="nofind" hidden>No word matches that.</p></details>';
  };
  pages.answerWord = function (i) {
    var c = W.cur; if (!c || c.pick !== null) return; c.pick = i;
    var ok = c.opts[i] === c.w, e = D().words[c.w[0]], b = ok ? Math.min(5, (e ? e.b : 1) + 1) : 0;
    D().words[c.w[0]] = { b: b, due: Date.now() + GAP[b] * DAY + (b ? -DAY / 4 : 0) }; W.streak.push(c.w[0]); S.touch(); S.save();
    ui.say(ok ? 'Right.' : c.w[0] + ' means ' + c.w[2]); GRE.render(true);
    var n = document.querySelector('[data-nextword]'); if (n) n.focus({ preventScroll: true });
  };
  pages.nextWord = function () { W.cur = null; GRE.render(true); };
  pages.wordsReset = function () { W.cur = null; W.streak = []; };

  /* ================= Essay ================= */
  var E = { p: null, end: 0, began: 0, stage: 'write' };
  pages.essay = function () {
    var dr = D().draft; if (E.p === null) E.p = dr ? dr.p : Math.floor(Math.random() * GRE.ESSAYS.length);
    var p = GRE.ESSAYS[E.p], text = dr && dr.p === E.p ? dr.text : '', past = D().essays;
    var h = '<h1>Essay</h1><p class="lede">One claim, thirty minutes on the real test. Take the time you want here. Even an outline is good exercise.</p><article class="card prompt"><p class="read claim">' + p[0] + '</p><p>' + p[1] + '</p>';
    if (E.stage === 'check') {
      h += '<form id="selfcheck"><fieldset class="checks"><legend>Read it back. What is true of your essay?</legend>' + GRE.ESSAY_CHECKS.map(function (c, i) { return '<label><input type="checkbox" name="c' + i + '">' + ui.bubble(1, { square: true }) + '<span>' + c + '</span></label>'; }).join('') + '</fieldset><div class="acts"><button class="btn" type="submit">Save it</button><button type="button" class="btn ghost" data-essay="write">Keep writing</button></div></form><div class="read mine">' + ui.esc(text).replace(/\n+/g, '<br><br>') + '</div></article>';
    } else h += '<div class="bar"><button type="button" class="plain" data-essay="swap">Different claim</button><div class="time">' + (E.end ? '<span id="eclock">' + ui.clock((E.end - Date.now()) / 1000) + '</span> left' : '<button type="button" class="plain" data-essay="clock">Start a 30-minute clock</button>') + '</div></div><label class="sr" for="essay">Your essay</label><textarea id="essay" class="read" rows="14" placeholder="Start with your position.">' + ui.esc(text) + '</textarea><div class="acts"><button type="button" class="btn" data-essay="done"' + (text.trim() ? '' : ' disabled') + '>I’m done</button><span class="tally" id="wc">' + words(text) + '</span></div></article>';
    return h + (past.length ? '<h2>Earlier essays</h2>' + past.map(function (e, i) { return '<details class="look"><summary>' + GRE.ESSAYS[e.p][0] + ' <span>' + when(e.t) + ', ' + words(e.text) + ', ' + e.checks + ' of ' + GRE.ESSAY_CHECKS.length + ' checks</span></summary><div class="read mine">' + ui.esc(e.text).replace(/\n+/g, '<br><br>') + '</div><button type="button" class="plain" data-delessay="' + i + '">Delete this essay</button></details>'; }).reverse().join('') : '');
  };
  function words(t) { var n = (t.trim().match(/\S+/g) || []).length; return ui.count(n, 'word'); }
  function when(t) { return new Date(t).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }); }
  pages.essay.after = function () {
    clearInterval(E.timer);
    if (E.end && E.stage === 'write') E.timer = setInterval(function () { var c = document.getElementById('eclock'), l = (E.end - Date.now()) / 1000; if (!c) return clearInterval(E.timer); c.textContent = ui.clock(l); if (l <= 0) { clearInterval(E.timer); ui.say('Thirty minutes are up. You can keep writing.'); c.parentNode.textContent = 'Time is up. Keep going if you like.'; E.end = 0; } }, 500);
  };
  pages.essayInput = function (v) {
    if (!E.began) E.began = Date.now();
    D().draft = v ? { p: E.p, text: v } : null; S.save();
    document.getElementById('wc').textContent = words(v); document.querySelector('[data-essay="done"]').disabled = !v.trim();
  };
  pages.essayAct = function (a) {
    if (a === 'swap') { if (D().draft && !root.confirm('Switch to a different claim? What you have written here will be cleared.')) return; D().draft = null; S.save(); E.p = (E.p + 1 + Math.floor(Math.random() * (GRE.ESSAYS.length - 1))) % GRE.ESSAYS.length; E.end = 0; E.began = 0; }
    if (a === 'clock') E.end = Date.now() + 1800000;
    if (a === 'done') E.stage = 'check';
    if (a === 'write') E.stage = 'write';
    GRE.render(true); if (a === 'clock' || a === 'write') document.getElementById('essay').focus();
  };
  pages.essaySave = function (form) {
    if (!D().draft) return;
    D().essays.push({ t: Date.now(), p: E.p, text: D().draft.text, min: E.began ? Math.round((Date.now() - E.began) / 60000) : 0, checks: form.querySelectorAll('input:checked').length });
    D().draft = null; S.touch(); S.save(); pages.essayReset(); ui.say('Essay saved.'); GRE.render();
  };
  pages.essayReset = function () { E.p = null; E.stage = 'write'; E.end = 0; E.began = 0; };
  pages.essayDelete = function (i) { if (!root.confirm('Delete this essay? This cannot be undone.')) return; D().essays.splice(i, 1); S.save(); GRE.render(true); };

  /* ================= Progress ================= */
  pages.progress = function () {
    var a = D().answers, right = a.filter(function (x) { return x.ok; }).length, days = Object.keys(D().days), ws = D().words;
    var known = Object.keys(ws).filter(function (k) { return ws[k].b >= 3; }).length;
    if (!days.length) return '<h1>Progress</h1><p class="lede">A blank sheet, for now. Answer a question or two and this page starts filling in: which days you came by, how each topic is going, and your pace.</p><p class="acts"><a class="btn" href="#practice">Start a round</a></p>' + keep();
    var tile = function (l, v, s) { return '<div><dt>' + l + '</dt><dd>' + v + '</dd>' + (s ? '<dd class="small">' + s + '</dd>' : '') + '</div>'; };
    var week = a.filter(function (x) { return x.t > Date.now() - 7 * DAY; }).length;
    var h = '<h1>Progress</h1><dl class="tiles">' + tile('Questions answered', a.length.toLocaleString('en-US'), week + ' in the last 7 days') + tile('Right', a.length ? Math.round(right / a.length * 100) + '%' : 'None yet', a.length ? right.toLocaleString('en-US') + ' of ' + a.length.toLocaleString('en-US') : '') + tile('Days you came by', days.length, 'No streaks to protect') + tile('Words known well', known, 'of ' + GRE.WORDS.length) + '</dl>' + calendar() +
      '<h2>Topic by topic</h2><p>The bar shows your share of right answers. Pace compares your average time with what the real test allows: about 1:44 for maths and 1:31 for English.</p><div class="scroll"><table class="topics"><thead><tr><th scope="col">Topic</th><th scope="col">Right</th><th scope="col" class="n">Answered</th><th scope="col" class="n">Pace</th><th scope="col"><span class="sr">Practice</span></th></tr></thead>' +
      GRE.AREAS.filter(function (ar) { return ar.id !== 'issue'; }).map(function (ar) {
        return '<tbody><tr class="areah"><th colspan="5" scope="rowgroup">' + ar.name + '</th></tr>' + ar.skills.map(function (k) {
          var l = S.of(k), n = l.length, ok = l.filter(function (x) { return x.ok; }).length, p = n ? Math.round(ok / n * 100) : 0, ms = n ? l.reduce(function (s, x) { return s + x.ms; }, 0) / n / 1000 : 0;
          return '<tr><th scope="row"><span class="cell">' + ui.bubble(S.fill(k)) + GRE.SKILLS[k] + '</span></th><td class="barcell">' + (n ? '<span class="track"><span style="width:' + p + '%"></span></span><span class="val">' + p + '%</span>' : '<span class="none">Not tried yet</span>') + '</td><td class="n">' + (n || '') + '</td><td class="n">' + (n ? ui.clock(ms) : '') + '</td><td class="n"><button type="button" class="plain" data-skill="' + k + '" aria-label="Practice ' + GRE.SKILLS[k].toLowerCase() + '">Practice</button></td></tr>';
        }).join('') + '</tbody>';
      }).join('') + '</table></div>';
    var runs = D().runs.slice(-8).reverse();
    if (runs.length) h += '<h2>Recent rounds</h2><ul class="runs">' + runs.map(function (r) { return '<li><span>' + ui.esc(r.name) + '</span><span>' + r.ok + ' of ' + r.n + '</span><span>' + when(r.t) + '</span></li>'; }).join('') + '</ul>';
    return h + keep();
  };
  function calendar() {
    var WK = 20, now = new Date(), start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay() - 7 * (WK - 1)), cols = '', months = '', lastM = -1;
    for (var w = 0; w < WK; w++) {
      var first = new Date(start.getFullYear(), start.getMonth(), start.getDate() + w * 7), m = first.getMonth();
      months += '<span>' + (m !== lastM && (w === 0 || first.getDate() <= 7) ? first.toLocaleDateString('en-US', { month: 'short' }) : '') + '</span>'; lastM = m;
      cols += '<div>';
      for (var i = 0; i < 7; i++) {
        var d = new Date(first.getFullYear(), first.getMonth(), first.getDate() + i), n = D().days[S.day(d)] || 0;
        cols += d > now ? '<i></i>' : '<i title="' + d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) + ': ' + (n ? ui.count(n, 'answer') : 'nothing') + '">' + ui.bubble(n === 0 ? 0 : n < 5 ? 0.35 : n < 15 ? 0.65 : 1) + '</i>';
      }
      cols += '</div>';
    }
    var act = Object.keys(D().days).length;
    return '<h2>Days you came by</h2><div class="scroll" id="calwrap"><div class="cal" role="img" aria-label="Calendar of the last ' + WK + ' weeks. You have practiced on ' + ui.count(act, 'day') + ' in all."><div class="months">' + months + '</div><div class="weeks">' + cols + '</div></div></div><p class="key">' + ui.bubble(0) + ui.bubble(0.35) + ui.bubble(0.65) + ui.bubble(1) + '<span>None, up to 4, up to 14, and 15 or more answers in a day.</span></p>';
  }
  function keep() {
    return '<section class="keep"><h2>Your data</h2><p>' + (S.ok ? 'Everything is stored in this browser, on this device. Clearing your browser data removes it, so save a copy now and then, or to move to another device.' : '<b>This browser is not letting the page store anything</b>, so progress will be lost when you close it. Save a copy to keep it.') + '</p><div class="acts"><button type="button" class="btn ghost" data-data="save">Save a copy</button><label class="btn ghost file">Load a copy<input type="file" id="loadfile" accept="application/json,.json"></label><button type="button" class="plain" data-data="erase">Erase everything</button></div><p id="datamsg" role="status"></p></section>';
  }
  pages.progress.after = function () { var c = document.getElementById('calwrap'); if (c) c.scrollLeft = c.scrollWidth; };
  pages.dataAct = function (a) {
    if (a === 'save') {
      var u = URL.createObjectURL(new Blob([JSON.stringify(D())], { type: 'application/json' })), l = document.createElement('a');
      l.href = u; l.download = 'gre-progress-' + S.day() + '.json'; l.click(); setTimeout(function () { URL.revokeObjectURL(u); }, 5000);
    }
    if (a === 'erase' && root.confirm('Erase all progress, words and essays in this browser? This cannot be undone.')) { S.erase(); P.cur = null; pages.wordsReset(); pages.essayReset(); GRE.render(); }
  };
  pages.loadFile = function (f) {
    var msg = function (t) { document.getElementById('datamsg').textContent = t; };
    f.text().then(function (t) {
      var raw; try { raw = JSON.parse(t); } catch (e) { raw = null; }
      if (!S.isBackup(raw)) return msg('That file is not a saved copy from this app. Choose one named gre-progress-….json.');
      if (D().answers.length && !root.confirm('Replace the progress in this browser with the saved copy?')) return;
      S.replace(raw); pages.wordsReset(); pages.essayReset(); GRE.render(); document.getElementById('datamsg').textContent = 'Loaded. ' + ui.count(D().answers.length, 'answer') + ' restored.';
    }, function () { msg('That file could not be read. Try choosing it again.'); });
  };
})(window);
