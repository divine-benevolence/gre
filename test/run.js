/* Run with: node test/run.js
   Solves every generated maths question a second way and checks the verbal bank's structure. */
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), vm = require('vm');
const { Worker, isMainThread, workerData, parentPort } = require('worker_threads');
const verbose = process.argv.includes('-v');
const ctx = vm.createContext({ console, BigInt });
const load = f => vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8'), ctx, { filename: f });
['core.js', 'figures.js', 'quant-arithmetic.js', 'quant-algebra.js', 'quant-geometry.js', 'quant-data.js',
  'verbal-completion.js', 'verbal-equivalence.js', 'verbal-reading.js', 'words.js', 'essays.js', 'syllabus.js', 'picker.js']
  .filter(f => fs.existsSync(path.join(__dirname, '..', 'js', f))).forEach(load);
const GRE = ctx.GRE, SEEDS = +process.argv[2] || 600;
let bad = 0, made = 0; const seen = {};
const fail = (id, why) => { seen[id.split(':')[0] + why] = (seen[id.split(':')[0] + why] || 0) + 1; if (seen[id.split(':')[0] + why] <= 2) console.log('  ✗ ' + id + ' ' + why); bad++; };
const near = (a, b) => typeof a === 'string' || typeof b === 'string' ? a === b : Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b));

function testGenerators(ids) {
  for (const id of ids) {
    const g = GRE.gens[id], unique = new Set();
    for (const d of g.d) for (let s = 1; s <= SEEDS; s++) {
      const qid = `${id}:${d}:${s}`, q = GRE.buildQuant(qid), raw = q.raw; made++;
      unique.add(q.stem + q.cond + q.a + q.b + q.fig + (q.choices || []).map(c => c.h).join());
      const html = [q.stem, q.fig, q.cond, q.a, q.b, q.explain, ...(q.choices || []).map(c => c.h + (c.note || ''))].join(' ');
      if (/undefined|NaN|Infinity|\[object/.test(html)) fail(qid, 'broken text: ' + html.match(/.{0,30}(undefined|NaN|Infinity|\[object).{0,20}/)[0]);
      if (/\d\.\d{5,}/.test(html.replace(/<svg.*?<\/svg>/gs, ''))) fail(qid, 'long decimal');
      if (g.fmt === 'qc') {
        // Independent route: draw values that satisfy the condition and see which relations occur.
        const z = GRE.rng(s * 7919 + 3), rel = new Set();
        for (let i = 0; i < 400; i++) { const [a, b] = raw.sample(z); rel.add(Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b)) ? 'C' : a > b ? 'A' : 'B'); }
        const got = rel.size > 1 ? 'D' : [...rel][0];
        if (got !== raw.right) fail(qid, `qc says ${raw.right}, sampling says ${got}`);
      } else if (g.fmt === 'one') {
        const c = q.choices, right = c[q.answer];
        if (c.length !== 5) fail(qid, `${c.length} choices`);
        if (new Set(c.map(e => e.h)).size !== c.length) fail(qid, 'repeated choice');
        if (c.filter(e => e.ok).length !== 1) fail(qid, 'not exactly one right choice');
        const chk = raw.check(); if (!near(typeof chk === 'number' ? right.x : right.h, chk)) fail(qid, `answer ${right.h}, check ${chk}`);
      } else if (g.fmt === 'many') {
        const chk = raw.check(); raw.options.forEach((o, i) => { if (!!o[1] !== chk[i]) fail(qid, 'select-all mismatch'); });
        if (!q.answer.length) fail(qid, 'nothing to select');
        if (q.choices.length < 3) fail(qid, 'too few options');
      } else {
        if (!near(q.answer, raw.check())) fail(qid, `answer ${q.answer}, check ${raw.check()}`);
        if (!GRE.isRight(q, String(q.answer))) fail(qid, 'own answer not accepted');
      }
    }
    if (verbose) console.log(id.padEnd(16), g.skill.padEnd(14), g.fmt.padEnd(5), unique.size, 'distinct');
    if (unique.size < 4) fail(id + ':', `only ${unique.size} distinct questions`);
  }
}

async function main() {
  // Maths generators are independent of each other, so share them out across the CPU cores.
  const all = Object.keys(GRE.gens), n = Math.min(8, os.availableParallelism());
  await Promise.all(Array.from({ length: n }, (_, i) => new Promise((ok, no) => {
    const w = new Worker(__filename, { argv: process.argv.slice(2), workerData: all.filter((_, j) => j % n === i) });
    w.on('message', m => { bad += m.bad; made += m.made; }); w.on('error', no); w.on('exit', ok);
  })));
  console.log(`Maths: ${made.toLocaleString()} questions from ${Object.keys(GRE.gens).length} generators.`);

  if (GRE.TC) {
    const words = h => h.replace(/<[^>]+>/g, '').toLowerCase();
    GRE.TC.forEach(q => {
      const gaps = (q.s.match(/___/g) || []).length;
      if (gaps !== q.b.length) fail(q.id, 'blank count');
      q.b.forEach(b => { if (b.length !== (q.b.length === 1 ? 5 : 3) || new Set(b).size !== b.length) fail(q.id, 'choice count'); });
      if (!(q.d >= 1 && q.d <= 3) || !q.x) fail(q.id, 'missing level or explanation');
    });
    GRE.SE.forEach(q => { if ((q.s.match(/___/g) || []).length !== 1 || q.c.length !== 6 || new Set(q.c).size !== 6 || !q.x) fail(q.id, 'sentence equivalence shape'); });
    GRE.PASSAGES.forEach(p => p.q.forEach((q, i) => {
      const id = p.id + '.' + i;
      if (q.f === 'one' && q.c.length !== 5) fail(id, 'needs five choices');
      if (q.f === 'many' && (q.c.length !== 3 || !q.a.length)) fail(id, 'needs three choices');
      if (q.f === 'sent' && !(q.a >= 0 && q.a < p.t.length)) fail(id, 'sentence index');
      if (!q.x || !GRE.SKILLS[q.k]) fail(id, 'missing skill or explanation');
    }));
    const ids = [...GRE.TC, ...GRE.SE, ...GRE.PASSAGES].map(q => q.id);
    if (new Set(ids).size !== ids.length) fail('bank', 'duplicate id');
    const terms = GRE.WORDS.map(w => w[0]); if (new Set(terms).size !== terms.length) fail('words', 'duplicate word ' + terms.find((t, i) => terms.indexOf(t) !== i));
    GRE.NEAR.flat().forEach(w => { if (!terms.includes(w)) fail('near', w + ' is not in the word list'); });
    console.log(`Verbal: ${GRE.TC.length} completions, ${GRE.SE.length} equivalences, ${GRE.PASSAGES.length} passages with ${GRE.PASSAGES.reduce((s, p) => s + p.q.length, 0)} questions, ${GRE.WORDS.length} words, ${GRE.ESSAYS.length} essay prompts.`);
    // Every verbal question can be built, and its own answer is marked right.
    GRE.verbalIds().forEach(id => { const q = GRE.build(id); if (!q || !GRE.isRight(q, q.answer)) fail(id, 'does not accept its own answer'); });
    Object.keys(GRE.SKILLS).forEach(k => { if (k !== 'essay' && !GRE.poolFor(k).length) fail(k, 'skill has no questions'); });
  }
  for (const m of ['quant', 'verbal']) for (let i = 0; i < 60; i++) {
    const used = GRE.newUsed(), a = GRE.section(m, 12, 1 + i % 3, () => 0, used), b = GRE.section(m, 15, 1 + i % 3, () => 0, used);
    if (a.length !== 12 || b.length !== 15) fail(m + '-section:', `has ${a.length} and ${b.length} questions`);
    if (new Set([...a, ...b].map(q => q.id)).size !== 27) fail(m + '-section:', 'repeats a question');
    if (m === 'quant' && a.filter(q => q.fmt === 'num').length > 2) fail(m + '-section:', 'too many typed answers');
  }
  console.log(bad ? `${bad} problems.` : 'All good.');
  process.exit(bad ? 1 : 0);
}

if (isMainThread) main();
else { testGenerators(workerData); parentPort.postMessage({ bad, made }); }
