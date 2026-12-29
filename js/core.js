/* Shared helpers: seeded randomness, maths typesetting, and the question registry.
   Plain scripts on one global (GRE), so index.html opens straight from disk. */
(function (root) {
  'use strict';
  var GRE = root.GRE = root.GRE || {};

  /* ---------- Seeded randomness: the same id always rebuilds the same question ---------- */
  GRE.rng = function (seed) {
    var s = (seed >>> 0) || 1;
    function next() {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    var r = {
      next: next,
      int: function (a, b) { return a + Math.floor(next() * (b - a + 1)); },
      real: function (a, b) { return a + next() * (b - a); },
      pick: function (arr) { return arr[Math.floor(next() * arr.length)]; },
      chance: function (p) { return next() < p; },
      shuffle: function (arr) {
        var a = arr.slice();
        for (var i = a.length - 1; i > 0; i--) {
          var j = Math.floor(next() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
        }
        return a;
      },
      some: function (arr, n) { return r.shuffle(arr).slice(0, n); }
    };
    return r;
  };
  GRE.hash = function (str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  };

  /* ---------- Arithmetic helpers ---------- */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
  GRE.gcd = gcd;
  GRE.lcm = function (a, b) { return a / gcd(a, b) * b; };
  GRE.fact = function (n) { var p = 1; for (var i = 2; i <= n; i++) p *= i; return p; };
  GRE.choose = function (n, k) {
    if (k < 0 || k > n) return 0;
    var x = 1; for (var i = 1; i <= k; i++) x = x * (n - k + i) / i; return Math.round(x);
  };

  /* ---------- Typesetting ---------- */
  var M = GRE.M = {};
  M.n = function (x) { // 1234.5 -> 1,234.5 with a true minus sign
    var r = Math.round(x * 1e4) / 1e4, s = Math.abs(r).toString().split('.');
    s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (r < 0 ? '\u2212' : '') + s.join('.');
  };
  M.v = function (name) { return '<i class="v">' + name + '</i>'; };
  M.frac = function (a, b) {
    return '<span class="frac"><span>' + a + '</span><span class="sr"> over </span><span>' + b + '</span></span>';
  };
  M.sup = function (base, e) { return base + '<sup>' + e + '</sup>'; };
  M.sqrt = function (x) { return '<span class="root"><span class="rad">√</span><span class="under">' + x + '</span></span>'; };
  M.pct = function (x) { return M.n(x) + '%'; };
  M.usd = function (x) { return '$' + (x % 1 ? x.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : M.n(x)); };
  M.eq = function (html) { return '<div class="eq">' + html + '</div>'; };
  M.lin = function (a, x, b) { // ax + b, written the way a person would
    var s = a === 1 ? x : a === -1 ? '\u2212' + x : M.n(a) + x;
    return b === 0 ? s : s + (b > 0 ? ' + ' : ' \u2212 ') + M.n(Math.abs(b));
  };
  M.plus = function (b) { return (b < 0 ? ' \u2212 ' : ' + ') + M.n(Math.abs(b)); };

  /* A value that is typeset one way (h) and compared another (x). */
  GRE.val = function (h, x) { return { h: h, x: x }; };
  GRE.Q = function (n, d) { // reduced fraction
    if (d < 0) { n = -n; d = -d; }
    var g = gcd(n, d) || 1; n /= g; d /= g;
    if (d === 1) return { h: M.n(n), x: n };
    return { h: (n < 0 ? '\u2212' : '') + M.frac(Math.abs(n), d), x: n / d };
  };
  GRE.surd = function (k, r) { // k√r
    return { h: r === 1 ? M.n(k) : (k === 1 ? '' : M.n(k)) + M.sqrt(r), x: k * Math.sqrt(r) };
  };
  GRE.pi = function (n, d) { // (n/d)π
    d = d || 1; var g = gcd(n, d); n /= g; d /= g;
    var top = (n === 1 ? '' : M.n(n)) + 'π';
    return { h: d === 1 ? top : M.frac(top, d), x: n / d * Math.PI };
  };
  function asVal(v) { return typeof v === 'number' ? { h: M.n(v), x: v } : typeof v === 'string' ? { h: v } : v; }
  function keyOf(v) { return v.x === undefined ? v.h : 'n' + Math.round(v.x * 1e6); }

  /* ---------- Question registry ---------- */
  GRE.gens = {};      // quant generators by id
  GRE.bySkill = {};   // skill -> [generator id]
  /* spec: {skill, fmt, d:[difficulties], make(r, d)} */
  GRE.gen = function (id, spec) {
    if (GRE.gens[id]) throw new Error('duplicate generator ' + id);
    spec.id = id; GRE.gens[id] = spec;
    (GRE.bySkill[spec.skill] = GRE.bySkill[spec.skill] || []).push(id);
  };

  var QC = ['Quantity A is greater.', 'Quantity B is greater.', 'The two quantities are equal.',
    'The relationship cannot be determined from the information given.'];

  /* Build a finished question from "generator:difficulty:seed". */
  GRE.buildQuant = function (qid) {
    var p = qid.split(':'), g = GRE.gens[p[0]];
    if (!g) return null;
    var d = +p[1], seed = +p[2], r = GRE.rng(seed ^ GRE.hash(p[0]));
    var raw = g.make(r, d, seed);
    var q = { id: qid, measure: 'quant', skill: g.skill, fmt: g.fmt, d: d,
      stem: raw.stem || '', fig: raw.fig || '', explain: raw.explain, raw: raw };
    if (g.fmt === 'qc') {
      q.a = asVal(raw.a).h; q.b = asVal(raw.b).h; q.cond = raw.cond || '';
      q.choices = QC.map(function (h) { return { h: h }; });
      q.answer = ['A', 'B', 'C', 'D'].indexOf(raw.right);
    } else if (g.fmt === 'one') {
      var right = asVal(raw.right), seen = {}, wrong = [];
      seen[keyOf(right)] = 1;
      raw.wrong.forEach(function (w) {
        var pair = Array.isArray(w) ? w : [w], v = asVal(pair[0]);
        if (v.x !== undefined && !isFinite(v.x)) return;
        if (seen[keyOf(v)] || wrong.length === 4) return;
        seen[keyOf(v)] = 1; wrong.push({ h: v.h, x: v.x, note: pair[1] });
      });
      // Short of four distinct wrong answers: fill with neighbours of the right one.
      var step = raw.step || 1, k = 1;
      while (wrong.length < 4 && right.x !== undefined && !raw.noFill && k < 60) {
        [1, -1].forEach(function (sgn) {
          var x = Math.round((right.x + sgn * k * step) * 1e4) / 1e4;
          var v = raw.wrap ? raw.wrap(x) : asVal(x);
          if (wrong.length < 4 && !seen[keyOf(v)] && (x > 0 || right.x <= 0)) { seen[keyOf(v)] = 1; wrong.push({ h: v.h, x: v.x }); }
        });
        k++;
      }
      var all = wrong.concat([{ h: right.h, x: right.x, ok: true }]);
      all = all.every(function (c) { return c.x !== undefined; }) && !raw.mix
        ? all.sort(function (a, b) { return a.x - b.x; }) : r.shuffle(all);
      q.choices = all; q.answer = all.findIndex(function (c) { return c.ok; });
    } else if (g.fmt === 'many') {
      q.choices = raw.options.map(function (o) { var v = asVal(o[0]); return { h: v.h, x: v.x, ok: !!o[1], note: o[2] }; });
      if (q.choices.every(function (c) { return c.x !== undefined; })) q.choices.sort(function (a, b) { return a.x - b.x; });
      q.answer = q.choices.map(function (c, i) { return c.ok ? i : -1; }).filter(function (i) { return i >= 0; });
    } else if (g.fmt === 'num') {
      var v = asVal(raw.right); q.answer = v.x; q.answerHtml = (raw.pre || '') + v.h + (raw.post || '');
      q.pre = raw.pre || ''; q.post = raw.post || '';
    }
    return q;
  };

  /* Numeric entry takes 12, -3.5, 1,200 or 3/4 */
  GRE.parseNum = function (s) {
    s = String(s).trim().replace(/[\u2212\u2013]/g, '-').replace(/[,$%\s]/g, '');
    var m = s.match(/^(-?\d*\.?\d+|-?\d+\.)(?:\/(-?\d*\.?\d+))?$/);
    if (!m) return null;
    var x = parseFloat(m[1]); if (m[2] !== undefined) x /= parseFloat(m[2]);
    return isFinite(x) ? x : null;
  };

  /* Is this response right? Responses: index | [indexes] | string */
  GRE.isRight = function (q, resp) {
    if (resp === null || resp === undefined) return false;
    if (q.fmt === 'num') { var x = GRE.parseNum(resp); return x !== null && Math.abs(x - q.answer) < 1e-6 * Math.max(1, Math.abs(q.answer)); }
    if (Array.isArray(q.answer)) {
      if (!Array.isArray(resp) || resp.length !== q.answer.length) return false;
      if (q.fmt === 'tc') return resp.every(function (v, i) { return v === q.answer[i]; });
      return q.answer.every(function (v) { return resp.indexOf(v) >= 0; });
    }
    return resp === q.answer;
  };
})(typeof window !== 'undefined' ? window : globalThis);
