/* Asking questions: rounds with instant feedback, and test-style sections that hold it back. */
(function (root) {
  'use strict';
  var GRE = root.GRE, S = GRE.store, P = GRE.play = { cur: null }, ui = GRE.ui = {};
  var LET = 'ABCDEFGHI';

  /* ---------- The bubble: an answer-sheet oval, pencilled in from 0 to 1 ---------- */
  ui.bubble = function (fill, o) {
    o = o || {};
    var sq = o.square, id = 'b' + (ui.uid = (ui.uid || 0) + 1);
    var shape = sq ? '<rect x="7" y="2" width="16" height="16" rx="2"' : '<ellipse cx="15" cy="10" rx="13" ry="8"';
    var dash = Math.max(0, Math.min(1, fill)) * 100;
    return '<svg class="bub ' + (o.cls || '') + '" viewBox="0 0 30 20" aria-hidden="true"><clipPath id="' + id + '">' + shape + '/></clipPath>' + shape + ' class="oval"/>' +
      (o.letter ? '<text x="15" y="14" text-anchor="middle">' + o.letter + '</text>' : '') +
      '<path clip-path="url(#' + id + ')" class="pencil" pathLength="100" style="stroke-dasharray:' + dash + ' 200" d="M1 13L5 4L6 17L10 2L11 18L15 2L16 18L20 2L21 18L25 3L26 16L30 7"/></svg>';
  };
  ui.esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  ui.clock = function (s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); };
  ui.say = function (t) { document.getElementById('live').textContent = t; };
  ui.count = function (n, one, many) { return n.toLocaleString('en-US') + ' ' + (n === 1 ? one : many || one + 's'); };

  /* ---------- Starting ---------- */
  P.skillsFor = function (what) {
    var all = Object.keys(GRE.SKILLS).filter(function (k) { return k !== 'essay'; });
    if (what === 'quant' || what === 'verbal') return all.filter(function (k) { return GRE.measureOf[k] === what; });
    return GRE.SKILLS[what] && what !== 'essay' ? [what] : all;
  };
  P.nameFor = function (what) { return { quant: 'Maths', verbal: 'English', missed: 'Second chances' }[what] || GRE.SKILLS[what] || 'A bit of everything'; };

  P.start = function (opt) { // {what, count (0 = keep going), level ('auto'|1|2|3), clock, ids}
    P.stopClock();
    P.cur = { mode: 'round', what: opt.what, name: P.nameFor(opt.what), count: opt.ids ? opt.ids.length : opt.count, level: opt.level || 'auto', clock: !!opt.clock, ids: opt.ids || null,
      items: [], i: -1, used: GRE.newUsed(), bags: {}, turn: Math.random() < 0.5 ? 0 : 1, done: false };
    advance(); GRE.go('play');
  };
  function nextSkill(c) {
    var skills = P.skillsFor(c.what), side = 'x';
    if (c.what === 'mix') { side = c.turn++ % 2 ? 'quant' : 'verbal'; skills = P.skillsFor(side); }
    if (!c.bags[side] || !c.bags[side].length) c.bags[side] = GRE.rng(Math.random() * 4e9).shuffle(skills);
    return c.bags[side].pop();
  }
  function advance() {
    var c = P.cur, q = null, seen = S.seen(), tries = 0;
    if (c.ids) q = GRE.build(c.ids[c.items.length]);
    while (!q && tries++ < 30) {
      var k = nextSkill(c), lv = c.level === 'auto' ? S.level(k) : +c.level;
      q = GRE.pickOne(k, lv, seen, c.used);
    }
    if (!q) { finish(); return; } // a small verbal topic can run out in one long round
    GRE.markUsed(c.used, q);
    c.items.push({ q: q, r: empty(q), state: 'open', start: Date.now() }); c.i = c.items.length - 1;
  }
  function empty(q) { return q.fmt === 'tc' ? q.blanks.map(function () { return null; }) : q.fmt === 'many' || q.fmt === 'se' ? [] : q.fmt === 'num' ? '' : null; }
  function answered(q, r) {
    if (q.fmt === 'tc') return r.every(function (v) { return v !== null; });
    if (q.fmt === 'se') return r.length === 2;
    if (q.fmt === 'many') return r.length > 0;
    if (q.fmt === 'num') return GRE.parseNum(r) !== null;
    return r !== null;
  }

  /* Test-style: two sections, and how the first goes sets the level of the second. */
  P.startTest = function (measure) {
    P.stopClock();
    P.cur = { mode: 'test', what: measure, name: measure === 'quant' ? 'Maths, test style' : 'English, test style', used: GRE.newUsed(), section: 0, past: [], items: [], i: 0, done: false };
    openSection(2); GRE.go('play');
  };
  function openSection(level) {
    var c = P.cur; c.section++; c.level = level;
    var n = c.section === 1 ? 12 : 15, min = c.what === 'quant' ? [21, 26] : [18, 23];
    c.items = GRE.section(c.what, n, level, S.seen(), c.used).map(function (q) { return { q: q, r: empty(q), state: 'open', ms: 0, mark: false }; });
    c.i = 0; c.review = false; c.between = false; c.enter = Date.now(); c.end = Date.now() + min[c.section - 1] * 60000;
    P.runClock();
  }
  function leaveItem() { var c = P.cur, it = c.items[c.i]; if (it && c.enter) it.ms += Date.now() - c.enter; c.enter = Date.now(); }
  function closeSection(late) {
    var c = P.cur; leaveItem(); P.stopClock();
    c.items.forEach(function (it) { it.ok = answered(it.q, it.r) && GRE.isRight(it.q, it.r); it.state = 'done'; S.record(it.q, it.ok, it.ms); });
    c.past.push(c.items); c.late = late; c.right = c.items.filter(function (it) { return it.ok; }).length;
    if (c.section === 1) { c.between = true; } else finish();
    GRE.render();
  }

  P.runClock = function () {
    P.stopClock();
    P.timer = setInterval(function () {
      var c = P.cur, el = document.getElementById('clock'); if (!c || c.done) return P.stopClock();
      if (c.mode === 'test') { var left = (c.end - Date.now()) / 1000; if (left <= 0) return closeSection(true); if (el) el.textContent = ui.clock(left); }
      else { var it = c.items[c.i]; if (el && it && it.state === 'open') el.textContent = ui.clock((Date.now() - it.start) / 1000); }
    }, 500);
  };
  P.stopClock = function () { clearInterval(P.timer); };

  function finish() {
    var c = P.cur; P.stopClock(); GRE.calc.toggle(false);
    if (c.mode === 'round') c.items = c.items.filter(function (it) { return it.state === 'done' || it.state === 'skipped'; });
    else c.items = [].concat.apply([], c.past);
    var graded = c.items.filter(function (it) { return it.state === 'done'; });
    c.done = true; c.n = graded.length; c.ok = graded.filter(function (it) { return it.ok; }).length;
    if (c.n) { S.data.runs.push({ t: Date.now(), n: c.n, ok: c.ok, name: c.name }); S.save(); }
    else { P.cur = null; }
  }

  /* ---------- Drawing a question ---------- */
  function choice(q, it, i, h, picked, right, square, attr) {
    var shown = it.state !== 'open', cls = shown ? (right ? ' right' : picked ? ' wrong' : '') : '';
    return '<button type="button" class="choice' + cls + (picked ? ' on' : '') + '" ' + attr + ' role="' + (square ? 'checkbox' : 'radio') + '" aria-checked="' + !!picked + '"' + (shown ? ' disabled' : '') + '>' +
      ui.bubble(picked ? 1 : 0, { letter: LET[i], square: square }) + '<span class="txt">' + h + '</span>' + (shown && right ? '<span class="tag">Right</span>' : shown && picked ? '<span class="tag">Not this</span>' : '') + '</button>';
  }
  P.question = function (it) {
    var q = it.q, r = it.r, done = it.state !== 'open', out = '', f = GRE.FORMATS[q.fmt];
    var head = '<p class="kind"><b>' + f[0] + '</b> ' + f[1] + '</p>';
    if (q.fmt === 'qc') {
      out = head + (q.cond ? '<div class="cond">' + q.cond + '</div>' : '') + q.fig + '<div class="qc"><div><h3>Quantity A</h3><p>' + q.a + '</p></div><div><h3>Quantity B</h3><p>' + q.b + '</p></div></div>';
    } else if (q.fmt === 'tc') {
      var n = -1, gaps = q.stem.replace(/___/g, function () { n++; var c = r[n]; return '<span class="gap' + (c === null ? '' : ' full') + (done ? (c === q.answer[n] ? ' right' : ' wrong') : '') + '">' + (c === null ? '<span class="sr">blank</span>' : q.blanks[n].choices[c].h) + '</span>'; });
      out = head + '<p class="stem read">' + gaps + '</p>';
    } else out = head + '<div class="stem' + (q.measure === 'verbal' ? ' read' : '') + '">' + q.stem.replace('___', '<span class="gap"><span class="sr">blank</span></span>') + '</div>' + (q.fig || '');

    var body = '';
    if (q.fmt === 'tc') {
      var k = -1;
      body = '<div class="blanks n' + q.blanks.length + '">' + q.blanks.map(function (b, j) {
        return '<div class="choices" role="radiogroup" aria-label="Blank ' + (j + 1) + '">' + (q.blanks.length > 1 ? '<h3>Blank (' + ['i', 'ii', 'iii'][j] + ')</h3>' : '') +
          b.choices.map(function (c, i) { k++; return choice(q, it, k, c.h, r[j] === i, i === b.answer, false, 'data-b="' + j + '" data-i="' + i + '"'); }).join('') + '</div>';
      }).join('') + '</div>';
    } else if (q.fmt === 'num') {
      body = '<div class="entry"><label for="numeric">Your answer</label><span>' + (q.pre || '') + '<input id="numeric" type="text" inputmode="text" autocomplete="off" value="' + ui.esc(r) + '"' + (done ? ' disabled' : '') + '>' + (q.post || '') + '</span>' + (done ? '<p>The answer is <b>' + q.answerHtml + '</b>.</p>' : '') + '</div>';
    } else if (q.choices) {
      var multi = q.fmt === 'many' || q.fmt === 'se';
      body = '<div class="choices" role="' + (multi ? 'group' : 'radiogroup') + '" aria-label="Answer choices">' + q.choices.map(function (c, i) {
        return choice(q, it, i, c.h, multi ? r.indexOf(i) >= 0 : r === i, Array.isArray(q.answer) ? q.answer.indexOf(i) >= 0 : q.answer === i, multi, 'data-i="' + i + '"');
      }).join('') + '</div>';
    }
    if (q.passage) {
      var open = false, ps = q.passage.map(function (s, i) {
        var brk = s[0] === '¶', t = brk ? s.slice(1) : s, h = t;
        if (q.fmt === 'sent') h = '<span role="button" class="sent' + (r === i ? ' on' : '') + (done && i === q.answer ? ' right' : done && r === i ? ' wrong' : '') + '" data-i="' + i + '" aria-pressed="' + (r === i) + '"' + (done ? ' aria-disabled="true"' : ' tabindex="0"') + '>' + t + '</span>';
        var pre = !open ? '<p>' : brk ? '</p><p>' : ' '; open = true; return pre + h;
      }).join('') + '</p>';
      return '<div class="split"><section class="passage read" aria-label="Passage">' + ps + '</section><section>' + out + body + '</section></div>';
    }
    return out + body;
  };
  P.feedback = function (it) {
    var q = it.q, note = '';
    if (!it.ok && typeof it.r === 'number' && q.choices && q.choices[it.r] && q.choices[it.r].note) note = '<p><b>About your choice:</b> ' + q.choices[it.r].note + '</p>';
    return '<div class="feedback ' + (it.state === 'skipped' ? '' : it.ok ? 'good' : 'bad') + '"><h3>' + (it.state === 'skipped' ? 'Skipped. Here is how it goes.' : it.ok ? 'Right.' : it.r === null || it.r === '' || (Array.isArray(it.r) && !it.r.length) ? 'Left blank.' : 'Not this time.') + '</h3>' + note + '<p>' + q.explain + '</p></div>';
  };

  function sheet(c) {
    var total = c.mode === 'test' ? c.items.length : c.count || 0, cells = [];
    for (var i = 0; i < Math.max(total, c.items.length); i++) {
      var it = c.items[i], full = it && (c.mode === 'test' ? answered(it.q, it.r) : it.state === 'done');
      var cls = (i === c.i ? 'now ' : '') + (it && it.state === 'done' && !it.ok ? 'miss ' : '') + (it && it.mark ? 'flag' : '');
      var b = ui.bubble(full ? 1 : 0, { cls: cls, letter: full ? '' : String(i + 1) });
      cells.push(c.mode === 'test' ? '<button type="button" data-go="' + i + '" aria-label="Question ' + (i + 1) + (full ? ', answered' : ', not answered') + (it.mark ? ', marked' : '') + '"' + (i === c.i ? ' aria-current="true"' : '') + '>' + b + '</button>' : b);
    }
    return '<div class="sheet"' + (c.mode === 'test' ? '' : ' role="img" aria-label="Question ' + (c.i + 1) + (total ? ' of ' + total : '') + ', ' + c.items.filter(function (t) { return t.ok; }).length + ' right so far"') + '>' + cells.slice(-40).join('') + '</div>';
  }

  P.view = function () {
    var c = P.cur;
    if (!c) return '<h1>Nothing under way</h1><p>Start a round whenever you like.</p><p><a class="btn" href="#practice">Choose a round</a></p>';
    if (c.done) return summary(c);
    if (c.between) return between(c);
    var it = c.items[c.i], q = it.q, test = c.mode === 'test', done = it.state !== 'open';
    var bar = '<div class="bar"><div><b>' + c.name + '</b>' + (test ? ', section ' + c.section + ' of 2' : '') + '</div>' + (test || c.clock ? '<div class="time">' + (test ? 'Time left ' : 'This question ') + '<span id="clock">' + ui.clock(test ? (c.end - Date.now()) / 1000 : done ? it.ms / 1000 : (Date.now() - it.start) / 1000) + '</span></div>' : '') +
      '<button type="button" class="plain" data-act="' + (test ? 'end' : 'stop') + '">' + (test ? 'End section' : 'Stop here') + '</button></div>';
    var foot = '<div class="acts">';
    if (test) foot += '<button type="button" class="btn" data-act="' + (c.i === c.items.length - 1 ? 'end' : 'fwd') + '">' + (c.i === c.items.length - 1 ? 'Finish section' : 'Next') + '</button><button type="button" class="btn ghost" data-act="back"' + (c.i ? '' : ' disabled') + '>Back</button><button type="button" class="btn ghost" data-act="mark" aria-pressed="' + it.mark + '">' + (it.mark ? 'Unmark' : 'Mark for later') + '</button>';
    else if (done) foot += '<button type="button" class="btn" data-act="next">' + (c.count && c.items.length >= c.count ? 'See how it went' : 'Next question') + '</button>';
    else foot += '<button type="button" class="btn" data-act="check"' + (answered(q, it.r) ? '' : ' disabled') + '>Check</button><button type="button" class="btn ghost" data-act="skip">Skip</button>';
    if (q.measure === 'quant') foot += '<button type="button" class="btn ghost" data-act="calc">Calculator</button>';
    foot += '</div>';
    return bar + sheet(c) + '<article class="q ' + q.measure + (q.passage ? ' wide' : '') + '"><p class="topic">' + (test ? 'Question ' + (c.i + 1) : GRE.SKILLS[q.skill] + '<span>' + ['', 'Easy', 'Medium', 'Hard'][q.d] + '</span>') + '</p>' + P.question(it) + (done && !test ? P.feedback(it) : '') + foot + '</article>';
  };

  function between(c) {
    var next = c.right >= 8 ? 3 : c.right >= 5 ? 2 : 1;
    return '<h1>First section done</h1><p class="lede">' + (c.late ? 'Time ran out, so it closed on its own. ' : '') + 'You got ' + c.right + ' of 12. On the real test, how you do here sets how hard the second section is. Yours will be ' + ['', 'on the gentle side', 'about the same', 'harder'][next] + '.</p>' +
      '<p>The next one has 15 questions in ' + (c.what === 'quant' ? 26 : 23) + ' minutes. The clock starts when you do.</p><div class="acts"><button type="button" class="btn" data-act="second" data-lv="' + next + '">Start section 2</button><button type="button" class="btn ghost" data-act="enough">That’s enough for now</button></div>';
  }
  function summary(c) {
    var by = {}; c.items.forEach(function (it) { if (it.state !== 'done') return; var b = by[it.q.skill] = by[it.q.skill] || [0, 0]; b[0]++; if (it.ok) b[1]++; });
    var pct = c.ok / c.n, line = pct === 1 ? 'A clean sheet.' : pct >= 0.8 ? 'That went well.' : pct >= 0.5 ? 'A good mix of easy ones and useful ones.' : 'A tough set. The notes below are the useful part.';
    var ms = c.items.reduce(function (s, it) { return s + (it.state === 'done' ? it.ms || 0 : 0); }, 0) / c.n / 1000;
    var show = c.items.map(function (it, i) { return { it: it, i: i }; }).filter(function (e) { return !e.it.ok; });
    return '<h1>' + c.ok + ' of ' + c.n + ' right</h1><p class="lede">' + line + ' You took about ' + ui.clock(ms) + ' a question.</p><div class="sheet big" aria-hidden="true">' + c.items.map(function (it, i) { return ui.bubble(it.state === 'done' ? 1 : 0, { cls: it.state === 'done' && !it.ok ? 'miss' : '', letter: it.state === 'done' ? '' : String(i + 1) }); }).join('') + '</div>' +
      '<div class="acts"><button type="button" class="btn" data-act="again">' + (c.mode === 'test' ? 'Take another' : c.ids ? 'Choose another round' : 'Another round') + '</button><a class="btn ghost" href="#map">Back to the map</a><a class="btn ghost" href="#progress">See progress</a></div>' +
      '<h2>By topic</h2><ul class="bytopic">' + Object.keys(by).map(function (k) { return '<li>' + ui.bubble(S.fill(k)) + '<span>' + GRE.SKILLS[k] + '</span><span>' + by[k][1] + ' of ' + by[k][0] + '</span></li>'; }).join('') + '</ul>' +
      (show.length ? '<h2>Worth another look</h2>' + show.map(function (e) { var w = e.it.state === 'skipped' ? 'skipped' : 'missed'; return '<details class="look"><summary>Question ' + (e.i + 1) + ', ' + GRE.SKILLS[e.it.q.skill].toLowerCase() + ' <span>' + w + '</span></summary><div class="q">' + P.question(e.it) + P.feedback(e.it) + '</div></details>'; }).join('') : '');
  }

  /* ---------- Answering ---------- */
  P.pick = function (b, i) {
    var c = P.cur, it = c && !c.done && !c.between && c.items[c.i]; if (!it || it.state !== 'open') return;
    var q = it.q;
    if (q.fmt === 'tc') it.r[b] = it.r[b] === i ? null : i;
    else if (q.fmt === 'many' || q.fmt === 'se') { var at = it.r.indexOf(i); if (at >= 0) it.r.splice(at, 1); else { if (q.fmt === 'se' && it.r.length === 2) it.r.shift(); it.r.push(i); } }
    else it.r = i;
    GRE.render(true);
  };
  P.type = function (v) {
    var it = P.cur.items[P.cur.i]; it.r = v;
    var b = document.querySelector('[data-act="check"]'); if (b) b.disabled = !answered(it.q, v);
  };
  P.act = function (a, el) {
    var c = P.cur; if (!c) return; var it = c.items[c.i];
    if (a === 'calc') return GRE.calc.toggle();
    if (a === 'again') return c.mode === 'test' ? P.startTest(c.what) : c.ids ? GRE.go('practice') : P.start({ what: c.what, count: c.count, level: c.level, clock: c.clock });
    if (c.done) return;
    if (a === 'check') { if (it.state !== 'open' || !answered(it.q, it.r)) return; it.ms = Date.now() - it.start; it.ok = GRE.isRight(it.q, it.r); it.state = 'done'; S.record(it.q, it.ok, it.ms); ui.say(it.ok ? 'Right.' : 'Not this time. The explanation is below the question.'); GRE.render(true); focusAct('next'); return; }
    if (a === 'skip') { it.state = 'skipped'; it.ms = Date.now() - it.start; ui.say('Skipped.'); GRE.render(true); focusAct('next'); return; }
    if (a === 'next') { if (c.count && c.items.length >= c.count) finish(); else advance(); }
    if (a === 'stop') { finish(); if (!P.cur) return GRE.go('practice'); }
    if (a === 'fwd' || a === 'back') { leaveItem(); c.i = Math.max(0, Math.min(c.items.length - 1, c.i + (a === 'fwd' ? 1 : -1))); }
    if (a === 'mark') { it.mark = !it.mark; GRE.render(true); return; }
    if (a === 'end') {
      var left = c.items.filter(function (t) { return !answered(t.q, t.r); }).length, marked = c.items.filter(function (t) { return t.mark; }).length;
      if (!root.confirm((left || marked ? 'You have ' + [left ? ui.count(left, 'unanswered question') : '', marked ? ui.count(marked, 'marked question') : ''].filter(Boolean).join(' and ') + '. ' : '') + 'End this section? You cannot come back to it.')) return;
      return closeSection(false);
    }
    if (a === 'second') openSection(+el.dataset.lv);
    if (a === 'enough') finish();
    GRE.render();
  };
  function focusAct(a) { var b = document.querySelector('[data-act="' + a + '"]'); if (b) b.focus({ preventScroll: true }); }
  P.goTo = function (i) { leaveItem(); P.cur.i = i; GRE.render(); };
  P.key = function (e) {
    var c = P.cur; if (!c || c.done || c.between || e.metaKey || e.ctrlKey || e.altKey) return;
    var it = c.items[c.i], q = it.q, inField = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
    if (e.target.classList.contains('sent') && it.state === 'open' && (e.key === ' ' || (e.key === 'Enter' && it.r !== +e.target.dataset.i))) { e.preventDefault(); return P.pick(0, +e.target.dataset.i); }
    if (e.key === 'Enter' && (inField || e.target.tagName !== 'BUTTON' || e.target.classList.contains('choice') || e.target.classList.contains('sent'))) {
      e.preventDefault(); P.act(c.mode === 'test' ? (c.i < c.items.length - 1 ? 'fwd' : '') : it.state === 'open' ? 'check' : 'next'); return;
    }
    if (inField || it.state !== 'open' || e.key.length !== 1) return;
    var i = LET.indexOf(e.key.toUpperCase()); if (i < 0 && /[1-9]/.test(e.key)) i = +e.key - 1; if (i < 0) return;
    if (q.fmt === 'tc') { for (var b = 0; b < q.blanks.length; b++) { if (i < q.blanks[b].choices.length) return P.pick(b, i); i -= q.blanks[b].choices.length; } }
    else if (q.choices && i < q.choices.length) P.pick(0, i);
  };
  P.live = function () { var c = P.cur; return !!c && !c.done; };
})(window);
