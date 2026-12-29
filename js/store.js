/* Progress lives in this browser's localStorage and nowhere else. */
(function (root) {
  'use strict';
  var GRE = root.GRE, KEY = 'gre-revisited', MAX = 20000;
  var S = GRE.store = { ok: true };
  function blank() { return { v: 1, answers: [], missed: [], words: {}, days: {}, essays: [], draft: null, runs: [], prefs: {} }; }
  function obj(o) { return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; }
  function num(x) { return typeof x === 'number' && isFinite(x) ? x : 0; }
  function str(x) { return typeof x === 'string' ? x : ''; }

  /* Accept only the shapes this app writes, so a damaged or hand-edited file cannot break it. */
  function clean(raw) {
    var d = blank(); raw = obj(raw);
    if (Array.isArray(raw.answers)) d.answers = raw.answers.filter(function (a) { return a && GRE.SKILLS[a.s] && typeof a.q === 'string' && num(a.t); })
      .map(function (a) { return { t: a.t, q: a.q, s: a.s, ok: a.ok ? 1 : 0, ms: num(a.ms), d: num(a.d) }; }).slice(-MAX);
    if (Array.isArray(raw.missed)) d.missed = raw.missed.filter(function (q) { return typeof q === 'string' && GRE.build(q); });
    GRE.WORDS.forEach(function (w) { var e = obj(raw.words)[w[0]]; if (e) d.words[w[0]] = { b: Math.max(0, Math.min(5, num(e.b) | 0)), due: num(e.due) }; });
    Object.keys(obj(raw.days)).forEach(function (k) { if (/^\d{4}-\d\d-\d\d$/.test(k)) d.days[k] = num(raw.days[k]); });
    if (Array.isArray(raw.essays)) d.essays = raw.essays.filter(function (e) { return e && str(e.text); }).map(function (e) { return { t: num(e.t), p: Math.max(0, Math.min(GRE.ESSAYS.length - 1, num(e.p) | 0)), text: e.text, min: num(e.min), checks: num(e.checks) }; });
    if (raw.draft && str(raw.draft.text)) d.draft = { p: Math.max(0, Math.min(GRE.ESSAYS.length - 1, num(raw.draft.p) | 0)), text: raw.draft.text };
    if (Array.isArray(raw.runs)) d.runs = raw.runs.filter(function (r) { return r && num(r.t) && num(r.n); }).map(function (r) { return { t: r.t, n: r.n, ok: num(r.ok), name: str(r.name).slice(0, 60) }; }).slice(-200);
    ['what', 'count', 'level', 'clock'].forEach(function (k) { if (typeof obj(raw.prefs)[k] === 'string') d.prefs[k] = raw.prefs[k]; });
    return d;
  }

  S.load = function () {
    try { S.data = clean(JSON.parse(root.localStorage.getItem(KEY) || '{}')); }
    catch (e) { S.data = blank(); try { root.localStorage.getItem(KEY); } catch (e2) { S.ok = false; } }
  };
  S.save = function () {
    try { root.localStorage.setItem(KEY, JSON.stringify(S.data)); S.ok = true; } catch (e) { S.ok = false; }
  };
  S.day = function (t) { var d = new Date(t || Date.now()); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
  S.touch = function () { var k = S.day(); S.data.days[k] = (S.data.days[k] || 0) + 1; };

  S.record = function (q, ok, ms) {
    var D = S.data;
    D.answers.push({ t: Date.now(), q: q.id, s: q.skill, ok: ok ? 1 : 0, ms: Math.min(Math.round(ms), 600000), d: q.d });
    if (D.answers.length > MAX) D.answers.shift();
    var i = D.missed.indexOf(q.id);
    if (ok && i >= 0) D.missed.splice(i, 1);
    if (!ok && i < 0) { D.missed.push(q.id); if (D.missed.length > 300) D.missed.shift(); }
    S.touch(); S.save();
  };
  S.seen = function () { // id -> when it was last answered
    var m = {}; S.data.answers.forEach(function (a) { m[a.q] = a.t; });
    return function (id) { return m[id] || 0; };
  };
  S.of = function (skill) { return S.data.answers.filter(function (a) { return a.s === skill; }); };
  /* How full a bubble is: right answers among the last ten on that topic, out of ten. */
  S.fill = function (skill) {
    if (skill === 'essay') return Math.min(1, S.data.essays.length / 5);
    return S.of(skill).slice(-10).reduce(function (n, a) { return n + a.ok; }, 0) / 10;
  };
  /* The level that follows you: right answers nudge it up, wrong ones nudge it down. */
  S.level = function (skill) {
    var l = 1.4; S.of(skill).slice(-20).forEach(function (a) { l = Math.max(1, Math.min(3, l + (a.ok ? 0.3 : -0.4))); });
    return Math.round(l);
  };
  S.replace = function (raw) { S.data = clean(raw); S.save(); };
  S.erase = function () { S.data = blank(); S.save(); };
  S.isBackup = function (raw) { return !!raw && raw.v === 1 && Array.isArray(raw.answers); };
})(window);
