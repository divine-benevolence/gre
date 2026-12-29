/* Routing and events. */
(function (root) {
  'use strict';
  var GRE = root.GRE, S = GRE.store, P = GRE.play, pages = GRE.pages, main = document.getElementById('main'), route = '';
  var TITLES = { map: 'GRE, revisited', practice: 'Practice', words: 'Words', essay: 'Essay', progress: 'Progress', play: 'Practice' };
  S.load();

  /* still = true keeps the scroll position and focus: used when only part of a page has changed. */
  GRE.render = function (still) {
    var h = root.location.hash.slice(1), next = TITLES[h] ? h : 'map', y = root.scrollY, was = document.activeElement, sel = null;
    if (still && was && main.contains(was)) sel = was.id ? '#' + was.id : [].map.call(was.attributes, function (a) { return /^data-(b|i|word|act)$/.test(a.name) ? '[' + a.name + '="' + a.value + '"]' : ''; }).join('');
    if (pages.ro) { pages.ro.disconnect(); pages.ro = null; }
    var view = next === 'play' ? P.view : pages[next];
    main.innerHTML = view(); main.className = 'p-' + next; if (view.after) view.after();
    document.title = next === 'map' ? TITLES.map : TITLES[next] + ' · GRE, revisited';
    [].forEach.call(document.querySelectorAll('nav a'), function (a) { var on = a.hash === '#' + (next === 'play' ? 'practice' : next); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (next !== 'play') GRE.calc.toggle(false);
    else if (P.live() && (P.cur.clock || (P.cur.mode === 'test' && !P.cur.between))) P.runClock();
    if (still) { root.scrollTo(0, y); var el = sel && main.querySelector(sel); if (el && !el.disabled) el.focus({ preventScroll: true }); }
    else { root.scrollTo(0, 0); if (route) main.focus({ preventScroll: true }); }
    route = next;
  };
  GRE.go = function (r) { if (root.location.hash === '#' + r) GRE.render(); else root.location.hash = r; };

  main.addEventListener('click', function (e) {
    var b = e.target.closest('button, a, .sent'); if (!b || b.disabled) return; var d = b.dataset;
    if (d.act) return P.act(d.act, b);
    if (d.go !== undefined) return P.goTo(+d.go);
    if (b.classList.contains('sent') || (b.classList.contains('choice') && d.i !== undefined)) return P.pick(+(d.b || 0), +d.i);
    if (d.word !== undefined) return pages.answerWord(+d.word);
    if ('nextword' in d) return pages.nextWord();
    if (d.skill) return d.skill === 'essay' ? GRE.go('essay') : begin({ what: d.skill, count: 10, level: 'auto' });
    if ('quick' in d) return P.live() ? GRE.go('play') : P.start({ what: 'mix', count: 10, level: 'auto' });
    if (d.test) return begin(d.test, true);
    if ('missed' in d) return begin({ what: 'missed', ids: GRE.rng(Math.random() * 4e9).some(S.data.missed, 10) });
    if (d.essay) return pages.essayAct(d.essay);
    if (d.delessay !== undefined) return pages.essayDelete(+d.delessay);
    if (d.data) return pages.dataAct(d.data);
  });
  function begin(o, test) { // a half-finished test section would be lost, so ask first
    if (P.live() && P.cur.mode === 'test' && !root.confirm('You have a test-style section open. Drop it and start something else?')) return;
    if (test) P.startTest(o); else P.start(o);
  }
  main.addEventListener('submit', function (e) {
    e.preventDefault();
    if (e.target.id === 'setup') {
      var f = new FormData(e.target), p = S.data.prefs; ['what', 'count', 'level', 'clock'].forEach(function (k) { p[k] = f.get(k); }); S.save();
      begin({ what: p.what, count: +p.count, level: p.level === 'auto' ? 'auto' : +p.level, clock: p.clock === 'on' });
    }
    if (e.target.id === 'selfcheck') pages.essaySave(e.target);
  });
  main.addEventListener('input', function (e) {
    if (e.target.id === 'numeric') P.type(e.target.value);
    if (e.target.id === 'essay') pages.essayInput(e.target.value);
    if (e.target.id === 'find') {
      var t = e.target.value.trim().toLowerCase(), n = 0;
      [].forEach.call(document.querySelectorAll('#wordlist > div'), function (r) { r.hidden = r.dataset.w.indexOf(t) < 0; if (!r.hidden) n++; });
      document.getElementById('nofind').hidden = n > 0;
    }
  });
  main.addEventListener('change', function (e) { if (e.target.id === 'loadfile' && e.target.files[0]) { pages.loadFile(e.target.files[0]); e.target.value = ''; } });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') GRE.calc.toggle(false);
    if (route === 'play') P.key(e);
    if (route === 'words' && !/^(INPUT|TEXTAREA)$/.test(e.target.tagName) && !e.metaKey && !e.ctrlKey && !e.altKey) { var i = 'abcd'.indexOf(e.key.toLowerCase()); if (i < 0) i = '1234'.indexOf(e.key); if (i >= 0 && e.key.length === 1) pages.answerWord(i); }
  });
  root.addEventListener('hashchange', function () { GRE.render(); });
  root.addEventListener('beforeunload', function (e) { if (P.live() && P.cur.mode === 'test' && !P.cur.between) e.preventDefault(); });
  // Another tab saved something: pick it up, unless this tab is in the middle of a question.
  root.addEventListener('storage', function (e) { if (e.key === 'gre-revisited') { S.load(); if (route === 'map' || route === 'progress') GRE.render(true); } });

  var tb = document.getElementById('theme'), dark = function () { var t = document.documentElement.dataset.theme; return t ? t === 'dark' : root.matchMedia('(prefers-color-scheme: dark)').matches; };
  function label() { tb.textContent = dark() ? 'Light' : 'Dark'; tb.setAttribute('aria-label', 'Switch to ' + (dark() ? 'light' : 'dark') + ' colors'); }
  tb.addEventListener('click', function () { var t = dark() ? 'light' : 'dark'; document.documentElement.dataset.theme = t; try { root.localStorage.setItem('gre-theme', t); } catch (e) {} label(); });
  label(); GRE.render();
})(window);
