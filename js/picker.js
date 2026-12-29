/* Chooses which question comes next, and builds any question from its id. */
(function (root) {
  'use strict';
  var GRE = root.GRE, tc = {}, se = {}, rc = {};
  GRE.TC.forEach(function (q) { tc[q.id] = q; });
  GRE.SE.forEach(function (q) { se[q.id] = q; });
  GRE.PASSAGES.forEach(function (p) { rc[p.id] = p; });

  function shuffled(id, n) { return GRE.rng(GRE.hash('order' + id)).shuffle(Array.from({ length: n }, function (_, i) { return i; })); }

  GRE.build = function (id) {
    if (id.indexOf(':') > 0) return GRE.buildQuant(id);
    if (tc[id]) {
      var t = tc[id], blanks = t.b.map(function (b, i) { var o = shuffled(id + i, b.length); return { choices: o.map(function (j) { return { h: b[j] }; }), answer: o.indexOf(0) }; });
      return { id: id, measure: 'verbal', skill: t.b.length === 1 ? 'tc1' : 'tc2', fmt: 'tc', d: t.d, stem: t.s, blanks: blanks, answer: blanks.map(function (b) { return b.answer; }), explain: t.x };
    }
    if (se[id]) {
      var s = se[id], o = shuffled(id, 6);
      return { id: id, measure: 'verbal', skill: 'se', fmt: 'se', d: s.d, stem: s.s, choices: o.map(function (j) { return { h: s.c[j], ok: j < 2 }; }), answer: [o.indexOf(0), o.indexOf(1)].sort(), explain: s.x };
    }
    var m = id.match(/^(rc-\w+)\.(\d+)$/), p = m && rc[m[1]], q = p && p.q[m[2]];
    if (!q) return null;
    var out = { id: id, measure: 'verbal', skill: q.k, fmt: q.f, d: q.d, stem: q.s, passage: p.t, explain: q.x };
    if (q.f === 'one') { var r = shuffled(id, 5); out.choices = r.map(function (j) { return { h: q.c[j], ok: j === 0 }; }); out.answer = r.indexOf(0); }
    else if (q.f === 'many') { out.choices = q.c.map(function (h, i) { return { h: h, ok: q.a.indexOf(i) >= 0 }; }); out.answer = q.a.slice(); }
    else out.answer = q.a;
    return out;
  };

  var verbal = [];
  GRE.TC.forEach(function (q) { verbal.push({ id: q.id, k: q.b.length === 1 ? 'tc1' : 'tc2', d: q.d }); });
  GRE.SE.forEach(function (q) { verbal.push({ id: q.id, k: 'se', d: q.d }); });
  GRE.PASSAGES.forEach(function (p) { p.q.forEach(function (q, i) { verbal.push({ id: p.id + '.' + i, k: q.k, d: q.d }); }); });
  GRE.verbalIds = function () { return verbal.map(function (v) { return v.id; }); };
  GRE.poolFor = function (k) { return GRE.bySkill[k] || verbal.filter(function (v) { return v.k === k; }); };

  function newSeed() { return 1 + Math.floor(Math.random() * 2147483000); }
  /* What a question looks like to a person: used to avoid asking the same thing twice in a sitting. */
  function face(q) { return [q.stem, q.cond, q.a, q.b, q.fmt === 'many' ? q.choices.map(function (c) { return c.h; }).join() : ''].join('|'); }

  /* One question on a skill at about level d. seen(id) -> times/recency already answered; used: this sitting's {ids, faces}. */
  GRE.pickOne = function (skill, d, seen, used) {
    if (GRE.bySkill[skill]) {
      var gens = GRE.bySkill[skill], best = Math.min.apply(0, gens.map(function (g) { return off(GRE.gens[g].d, d); }));
      var fit = gens.filter(function (g) { return off(GRE.gens[g].d, d) <= best; });
      var fresh = fit.filter(function (g) { return used.gens.indexOf(g) < 0; });
      if (!fresh.length) fresh = fit;
      for (var i = 0, q; i < 30; i++) {
        var g = GRE.gens[fresh[Math.floor(Math.random() * fresh.length)]], ds = g.d.slice().sort(function (a, b) { return Math.abs(a - d) - Math.abs(b - d); });
        q = GRE.build(g.id + ':' + ds[0] + ':' + newSeed());
        if (used.faces.indexOf(face(q)) < 0) break;
        if (i > 8) fresh = gens;
      }
      return q;
    }
    var pool = verbal.filter(function (v) { return v.k === skill && used.ids.indexOf(v.id) < 0; });
    if (!pool.length) return null;
    // Least recently seen first, then closest in level, then chance.
    pool = pool.map(function (v) { return { v: v, s: seen(v.id), d: Math.abs(v.d - d), r: Math.random() }; });
    pool.sort(function (a, b) { return (a.s ? 1 : 0) - (b.s ? 1 : 0) || (a.s && b.s ? a.s - b.s : 0) || a.d - b.d || a.r - b.r; });
    return GRE.build(pool[0].v.id);
  };
  function off(ds, d) { return Math.min.apply(0, ds.map(function (t) { return Math.abs(t - d); })); }
  GRE.newUsed = function () { return { ids: [], faces: [], gens: [] }; };
  GRE.markUsed = function (used, q) { used.ids.push(q.id); used.faces.push(face(q)); used.gens.push(q.id.split(':')[0]); if (used.gens.length > 12) used.gens.shift(); };

  /* A test-style section: the right mix of formats, with charts and passages kept as sets.
     n is 12 or 15, matching the first and second sections of the real test. */
  GRE.section = function (measure, n, level, seen, used) {
    var out = [], rnd = GRE.rng(newSeed()), typed = 0, maxTyped = n === 12 ? 2 : 3,
      add = function (q) { if (q) { GRE.markUsed(used, q); out.push(q); if (q.fmt === 'num') typed++; } };
    var lv = function () { return Math.max(1, Math.min(3, level + (rnd.chance(0.3) ? rnd.pick([-1, 1]) : 0))); };
    if (measure === 'quant') {
      var want = { qc: n === 12 ? 4 : 5 }, skills = Object.keys(GRE.bySkill).filter(function (k) { return k !== 'charts'; }), order = rnd.shuffle(skills);
      var qcs = Object.keys(GRE.gens).filter(function (g) { return GRE.gens[g].fmt === 'qc'; }), oth = Object.keys(GRE.gens).filter(function (g) { return GRE.gens[g].fmt !== 'qc' && GRE.gens[g].skill !== 'charts'; });
      var draw = function (pool, count) {
        var got = 0, tries = 0;
        while (got < count && tries++ < 400) {
          var k = order[0], c = pool.filter(function (g) { return GRE.gens[g].skill === k && used.gens.indexOf(g) < 0 && (GRE.gens[g].fmt !== 'num' || typed < maxTyped); });
          order.push(order.shift());
          if (!c.length) continue;
          var g = GRE.gens[rnd.pick(c)], d = lv(), ds = g.d.slice().sort(function (a, b) { return Math.abs(a - d) - Math.abs(b - d); }), q = GRE.build(g.id + ':' + ds[0] + ':' + newSeed());
          if (used.faces.indexOf(face(q)) >= 0) continue;
          add(q); got++;
        }
      };
      draw(qcs, want.qc); draw(oth, n - want.qc - 3);
      var seed = newSeed(), kinds = rnd.shuffle(typed < maxTyped ? ['ch.average', 'ch.years', 'ch.share'] : ['ch.years', 'ch.share']);
      add(GRE.build('ch.change:' + Math.min(2, level) + ':' + seed)); add(GRE.build(kinds[0] + ':2:' + seed)); add(GRE.build(kinds[1] + ':2:' + seed));
      return out;
    }
    var rcWant = n === 12 ? 6 : 7, seWant = n === 12 ? 3 : 4, tcWant = n - rcWant - seWant;
    for (var i = 0; i < tcWant; i++) add(GRE.pickOne(i % 2 ? 'tc2' : 'tc1', lv(), seen, used));
    // Passages: least recently seen first, whole passages at a time.
    var ps = GRE.PASSAGES.filter(function (p) { return p.q.every(function (_, j) { return used.ids.indexOf(p.id + '.' + j) < 0; }); }).map(function (p) {
      return { p: p, s: Math.max.apply(0, p.q.map(function (_, j) { return seen(p.id + '.' + j) || 0; })), r: rnd.next() };
    }).sort(function (a, b) { return a.s - b.s || a.r - b.r; }), left = rcWant, reading = [];
    ps.forEach(function (e) { if (left < 1) return; e.p.q.slice(0, left).forEach(function (_, j) { reading.push(e.p.id + '.' + j); left--; }); });
    reading.forEach(function (id) { add(GRE.build(id)); });
    for (i = 0; i < seWant; i++) add(GRE.pickOne('se', lv(), seen, used));
    return out;
  };
})(typeof window !== 'undefined' ? window : globalThis);
