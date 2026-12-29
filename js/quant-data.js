/* Data analysis: averages and spread, probability, counting, charts and tables. */
(function (root) {
  'use strict';
  var GRE = root.GRE, gen = GRE.gen, M = GRE.M, Q = GRE.Q, F = GRE.F, v = M.v, n = M.n, C = GRE.choose, val = GRE.val;
  function sum(a) { return a.reduce(function (s, t) { return s + t; }, 0); }
  function sd(a) { var m = sum(a) / a.length; return Math.sqrt(sum(a.map(function (t) { return (t - m) * (t - m); })) / a.length); }
  function asc(a) { return a.slice().sort(function (p, q) { return p - q; }); }
  function median(a) { var s = asc(a), h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; }

  /* ----- Averages and spread ----- */
  gen('st.missing', { skill: 'stats', fmt: 'num', d: [1], make: function (r) {
    var N = r.int(4, 9), m = r.int(60, 88), up = r.pick([-3, -2, -1, 1, 2, 3]), w = m + up * (N + 1);
    return {
      stem: 'The average (arithmetic mean) of ' + N + ' test scores is ' + m + '. When one more score is included, the average becomes ' + (m + up) + '. What is the new score?', right: w,
      explain: 'Work with totals. Before: ' + N + ' × ' + m + ' = ' + N * m + '. After: ' + (N + 1) + ' × ' + (m + up) + ' = ' + (N + 1) * (m + up) + '. The difference is ' + w + '.',
      check: function () { for (var t = 0; t < 200; t++) if (Math.abs((N * m + t) / (N + 1) - m - up) < 1e-9) return t; }
    };
  } });

  gen('st.median', { skill: 'stats', fmt: 'one', d: [1, 2], make: function (r) {
    var L, X, all, m; do { L = Array.from({ length: 5 }, function () { return r.int(2, 24); }); X = r.int(2, 30); all = L.concat([X]); m = sum(all) / 6; } while (m % 1 || X === m || median(all) === m || median(all) === median(L));
    var right = median(all);
    return {
      stem: 'The average (arithmetic mean) of the six numbers below is ' + m + '. What is their median?' + M.eq(L.concat([v('x')]).join(', ')), right: right, step: 0.5,
      wrong: [[m, 'That is the mean.'], [median(L), 'That is the median without ' + v('x') + '.'], [(L[2] + L[3]) / 2, 'Put the numbers in order first.'], [X, 'That is ' + v('x') + '.']],
      explain: 'The total is 6 × ' + m + ' = ' + 6 * m + ', so ' + v('x') + ' = ' + X + '. In order: ' + asc(all).join(', ') + '. The median is halfway between the third and fourth: ' + n(right) + '.',
      check: function () { var a = asc(L.concat([6 * m - sum(L)])); return (a[2] + a[3]) / 2; }
    };
  } });

  gen('st.weighted', { skill: 'stats', fmt: 'one', d: [2], make: function (r) {
    var p, q, a, b, m; do { p = r.int(2, 9) * 5; q = r.int(2, 9) * 5; a = r.int(62, 90); b = r.int(62, 90); m = (p * a + q * b) / (p + q); } while (p === q || Math.abs(a - b) < 6 || (m * 10) % 1);
    return {
      stem: 'In a course, the ' + p + ' students in the morning section averaged ' + a + ' on a quiz and the ' + q + ' students in the evening section averaged ' + b + '. What was the average for all ' + (p + q) + ' students?', right: m,
      wrong: [[(a + b) / 2, 'A plain average treats the sections as equal in size.'], [(p * b + q * a) / (p + q), 'The weights are swapped.'].map(function (t, i) { return i ? t : Math.round(t * 10) / 10; }), Math.round((m + 1.5) * 10) / 10],
      explain: 'Weight each average by its section: (' + p + ' × ' + a + ' + ' + q + ' × ' + b + ') ÷ ' + (p + q) + ' = ' + n(p * a + q * b) + ' ÷ ' + (p + q) + ' = ' + n(m) + '. It lies closer to ' + (p > q ? a + ', the larger section.' : b + ', the larger section.'),
      check: function () { var l = Array(p).fill(a).concat(Array(q).fill(b)); return sum(l) / l.length; }
    };
  } });

  gen('st.spread', { skill: 'stats', fmt: 'qc', d: [2, 3], make: function (r) {
    var s = r.int(2, 9), g = r.int(2, 6), S = [0, 1, 2, 3, 4].map(function (i) { return s + i * g; }), c = r.int(3, 20), k = r.int(0, 3), T, right, why;
    if (k === 0) { T = S.map(function (t) { return t + c; }); right = 'C'; why = 'The second list is the first with ' + c + ' added to every number. Sliding a list along does not change how spread out it is.'; }
    else if (k === 1) { T = S.map(function (t) { return t * 2; }); right = 'B'; why = 'Doubling every number doubles every gap, and so doubles the standard deviation.'; }
    else if (k === 2) { T = asc(S.concat([S[2], S[2]])); right = 'A'; why = 'The second list adds two values exactly at the mean, ' + S[2] + '. They have no deviation, so the typical distance from the mean goes down.'; }
    else { T = [S[0], S[0], S[2], S[4], S[4]]; right = 'B'; why = 'Both lists have mean ' + S[2] + ' and the same range. The second pushes its middle values out to the ends, so its numbers sit farther from the mean.'; }
    return { cond: 'List 1: ' + S.join(', ') + '<br>List 2: ' + T.join(', '), a: 'The standard deviation of list 1', b: 'The standard deviation of list 2', right: right,
      explain: why + ' You never need to calculate a standard deviation here, only picture the spread.', sample: function () { return [sd(S), sd(T)]; } };
  } });

  gen('st.normal', { skill: 'stats', fmt: 'one', d: [3], make: function (r) {
    var m = r.int(8, 30) * 10, s = r.pick([5, 10, 15, 20]), t = r.pick([[0, 1, 34], [0, 2, 48], [-1, 1, 68], [-1, 2, 82], [-2, 2, 96], [1, 2, 14], [-2, 0, 48], [-2, -1, 14], [-1, 0, 34], [-2, 1, 82]]);
    var P = function (z) { return val(M.pct(z), z); }, what = r.pick(['The weights, in grams, of the apples at an orchard', 'The lifetimes, in hours, of a type of battery', 'The scores on an aptitude test']);
    var place = function (z) { return z === 0 ? 'the mean' : Math.abs(z) + (Math.abs(z) > 1 ? ' standard deviations ' : ' standard deviation ') + (z > 0 ? 'above' : 'below'); };
    return {
      stem: what + ' are normally distributed with a mean of ' + m + ' and a standard deviation of ' + s + '. Approximately what percent of the values are between ' + (m + t[0] * s) + ' and ' + (m + t[1] * s) + '?',
      right: P(t[2]), noFill: true, wrong: r.shuffle([14, 34, 48, 68, 82, 96]).filter(function (z) { return z !== t[2]; }).map(P),
      explain: 'Moving out from the mean on either side, the slices one standard deviation wide hold about 34%, then 14%, then 2%. This range runs from ' + place(t[0]) + ' to ' + place(t[1]) + ', which adds up to about ' + t[2] + '%.',
      check: function () { var cut = [2, 14, 34, 34, 14, 2]; return sum(cut.slice(t[0] + 3, t[1] + 3)); }
    };
  } });

  /* ----- Probability ----- */
  gen('pr.twodraw', { skill: 'probability', fmt: 'one', d: [2], make: function (r) {
    var a = r.int(3, 8), b = r.int(2, 8), T = a + b, cs = r.pick([['red', 'blue'], ['green', 'white'], ['silver', 'black']]);
    return {
      stem: 'A bag holds ' + a + ' ' + cs[0] + ' and ' + b + ' ' + cs[1] + ' marbles and nothing else. Two marbles are taken at random, without replacement. What is the probability that both are ' + cs[0] + '?', right: Q(a * (a - 1), T * (T - 1)),
      wrong: [[Q(a * a, T * T), 'That puts the first marble back before drawing the second.'], [Q(a, T), 'That is one draw only.'], [Q(2, a), 'Count favorable outcomes over all outcomes.'], Q(a * (a - 1), T * T), Q(a - 1, T - 1), Q(1, T)],
      explain: 'The first is ' + cs[0] + ' with probability ' + a + '/' + T + '. Then ' + (a - 1) + ' of the remaining ' + (T - 1) + ' are ' + cs[0] + '. Multiply: ' + M.frac(a, T) + ' × ' + M.frac(a - 1, T - 1) + ' = ' + Q(a * (a - 1), T * (T - 1)).h + '.',
      check: function () { var h = 0, t = 0; for (var i = 0; i < T; i++) for (var j = 0; j < T; j++) if (i !== j) { t++; if (i < a && j < a) h++; } return h / t; }
    };
  } });

  gen('pr.atleast', { skill: 'probability', fmt: 'one', d: [2, 3], make: function (r, d) {
    var k = d === 2 ? 2 : r.pick([3, 4, 5]), N = d === 2 ? r.int(3, 5) : r.int(2, 3), all = Math.pow(k, N), none = Math.pow(k - 1, N);
    var stem = d === 2 ? 'A fair coin is flipped ' + N + ' times. What is the probability that it lands heads at least once?' : 'A spinner has ' + k + ' equal sections, one of them gold. If it is spun ' + N + ' times, what is the probability that it lands on gold at least once?';
    return {
      stem: stem, right: Q(all - none, all),
      wrong: [[Q(none, all), 'That is the probability of it never happening.'], N < k ? [Q(N, k), 'Probabilities of repeated tries do not simply add.'] : Q(N, all), [Q(1, all), 'That is the probability of it happening every time.'], Q(1, k), Q(all - none - 1, all), Q(1, N + k)],
      explain: '“At least once” is easiest backwards. The chance of never is (' + (k - 1) + '/' + k + ')<sup>' + N + '</sup> = ' + none + '/' + all + '. Subtract from 1: ' + Q(all - none, all).h + '.',
      check: function () { var h = 0; for (var i = 0; i < all; i++) { var t = i, ok = false; for (var j = 0; j < N; j++) { if (t % k === 0) ok = true; t = Math.floor(t / k); } if (ok) h++; } return h / all; }
    };
  } });

  gen('pr.either', { skill: 'probability', fmt: 'num', d: [1, 2], make: function (r) {
    var both = r.int(3, 15), a = both + r.int(4, 25), b = both + r.int(4, 25), none = r.int(2, 18), T = a + b - both + none;
    var w = r.pick([['people at a café', 'drink tea', 'drink coffee'], ['students', 'study Spanish', 'study music'], ['members of a club', 'swim', 'cycle']]);
    return {
      stem: 'Of ' + T + ' ' + w[0] + ', ' + a + ' ' + w[1] + ', ' + b + ' ' + w[2] + ' and ' + both + ' do both. How many do neither?', right: none,
      explain: 'Adding ' + a + ' and ' + b + ' counts the ' + both + ' overlapping people twice, so take them out once: ' + a + ' + ' + b + ' \u2212 ' + both + ' = ' + (a + b - both) + ' do at least one. That leaves ' + T + ' \u2212 ' + (a + b - both) + ' = ' + none + '.',
      check: function () { return T - (a - both) - (b - both) - both; }
    };
  } });

  gen('pr.dice', { skill: 'probability', fmt: 'one', d: [1, 2], make: function (r) {
    var s = r.int(4, 10), k = r.int(0, 1), f = function (t) { return k ? t >= s : t === s; }, h = 0, i, j;
    for (i = 1; i <= 6; i++) for (j = 1; j <= 6; j++) if (f(i + j)) h++;
    return {
      stem: 'Two fair six-sided dice are rolled. What is the probability that the sum is ' + (k ? s + ' or more' : 'exactly ' + s) + '?', right: Q(h, 36),
      wrong: [[Q(k ? 13 - s : 1, 11), 'The 11 possible sums are not equally likely.'], Q(h - 1, 36), Q(h + 1, 36), Q(h + 3, 36), Q(h, 12), Q(1, 6)].filter(function (w) { var t = Array.isArray(w) ? w[0] : w; return t.x > 0 && t.x < 1; }),
      explain: 'There are 6 × 6 = 36 equally likely rolls, and ' + h + ' of them work. That gives ' + (Q(h, 36).h) + '. Count (2, 6) and (6, 2) as different rolls.',
      check: function () { var ways = [0, 0, 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1]; return (k ? sum(ways.slice(s)) : ways[s]) / 36; }
    };
  } });

  gen('pr.qc', { skill: 'probability', fmt: 'qc', d: [2, 3], make: function (r) {
    var a = r.int(3, 6), b = r.int(3, 6), A = v('A'), B = v('B'), P = function (t) { return v('P') + '(' + t + ')'; }, base = P(A) + ' = 0.' + a + ' and ' + P(B) + ' = 0.' + b, k = r.int(0, 2);
    var ind = Math.round((a + b - a * b / 10) * 10) / 100, or = P(A + ' or ' + B);
    return [
      { cond: base + '. Events ' + A + ' and ' + B + ' are independent.', a: or, b: ind, right: 'C', explain: 'For independent events, the chance of both is 0.' + a + ' × 0.' + b + ' = ' + n(a * b / 100) + '. Then 0.' + a + ' + 0.' + b + ' \u2212 ' + n(a * b / 100) + ' = ' + n(ind) + '.', sample: function () { return [1 - (1 - a / 10) * (1 - b / 10), ind]; } },
      { cond: base + '.', a: or, b: ind, right: 'D', explain: 'The overlap is unknown. Heavy overlap makes ' + or + ' as small as 0.' + Math.max(a, b) + ', and little overlap makes it as large as ' + n(Math.min(10, a + b) / 10) + '.', sample: function (z) { var o = z.real(Math.max(0, a + b - 10) / 10, Math.min(a, b) / 10); return [(a + b) / 10 - o, ind]; } },
      { cond: base + '.', a: P(A + ' and ' + B), b: n((Math.min(a, b) + 1) / 10), right: 'B', explain: 'Both happening can never be likelier than the less likely one alone, which is 0.' + Math.min(a, b) + '.', sample: function (z) { return [z.real(Math.max(0, a + b - 10) / 10, Math.min(a, b) / 10), (Math.min(a, b) + 1) / 10]; } }
    ][k];
  } });

  /* ----- Counting ----- */
  gen('co.committee', { skill: 'counting', fmt: 'one', d: [2], make: function (r) {
    var a = r.int(4, 8), b = r.int(4, 7), p = 2, q = r.int(1, 3), right = C(a, p) * C(b, q);
    var w = r.pick([['poets', 'painters', 'A panel'], ['doctors', 'nurses', 'A team'], ['juniors', 'seniors', 'A committee']]);
    return {
      stem: w[2] + ' of ' + p + ' ' + w[0] + ' and ' + q + ' ' + (q === 1 ? w[1].slice(0, -1) : w[1]) + ' is to be chosen from ' + a + ' ' + w[0] + ' and ' + b + ' ' + w[1] + '. How many different selections are possible?', right: right, step: a,
      wrong: [[C(a, p) + C(b, q), 'Every first choice pairs with every second choice, so multiply.'], [right * 2 * GRE.fact(q), 'That counts different orders of the same people as different groups.'], [C(a + b, p + q), 'That ignores how many of each are required.'], a * b * p * q],
      explain: 'Order does not matter. Choose the ' + w[0] + ' in ' + a + ' × ' + (a - 1) + ' ÷ 2 = ' + C(a, p) + ' ways and the ' + w[1] + ' in ' + C(b, q) + ' ways. Multiply to get ' + n(right) + '.',
      check: function () { var c = 0, bits = function (t) { var k = 0; while (t) { k += t & 1; t >>= 1; } return k; }; for (var i = 0; i < 1 << a; i++) if (bits(i) === p) for (var j = 0; j < 1 << b; j++) if (bits(j) === q) c++; return c; }
    };
  } });

  gen('co.together', { skill: 'counting', fmt: 'one', d: [2, 3], make: function (r, d) {
    var N = r.int(4, 7), who = r.pick([['Mina', 'Theo'], ['Ravi', 'Lena'], ['Olu', 'Grace'], ['Hana', 'Sam']]), pair = who.join(' and '), tog = 2 * GRE.fact(N - 1), all = GRE.fact(N), right = d === 2 ? tog : all - tog;
    return {
      stem: N + ' friends stand in a row for a photograph. In how many different orders can they stand if two of them, ' + pair + ', must ' + (d === 2 ? 'stand next to each other?' : '<em>not</em> stand next to each other?'), right: right, step: 6,
      wrong: [[d === 2 ? tog / 2 : tog, d === 2 ? who[0] + ' can be on the left or on the right, so double it.' : 'That is the number of orders with them together.'], [all, 'That is every order, with no condition.'], [d === 2 ? all - tog : all - tog / 2, d === 2 ? 'That is the number of orders with them apart.' : who[0] + ' can be on the left or on the right, so the number to remove is double.'], GRE.fact(N - 1) + 2],
      explain: 'Glue the pair into one person. That leaves ' + (N - 1) + ' things to arrange, ' + GRE.fact(N - 1) + ' ways, and the pair can face either way: ' + tog + '.' + (d === 3 ? ' All orders number ' + N + '! = ' + all + ', so ' + all + ' \u2212 ' + tog + ' = ' + right + ' keep them apart.' : ''),
      check: function () { var c = 0; (function go(p, left) { if (!left.length) { if ((Math.abs(p.indexOf(0) - p.indexOf(1)) === 1) === (d === 2)) c++; return; } left.forEach(function (t, i) { go(p.concat(t), left.slice(0, i).concat(left.slice(i + 1))); }); })([], Array.from({ length: N }, function (_, i) { return i; })); return c; }
    };
  } });

  gen('co.digits', { skill: 'counting', fmt: 'num', d: [2], make: function (r) {
    var k = r.int(5, 9), len = r.int(3, 4), even = r.chance(0.5), ends = even ? k >> 1 : (k + 1) >> 1, right = ends * (k - 1) * (k - 2) * (len === 4 ? k - 3 : 1);
    return {
      stem: 'How many ' + (even ? 'even' : 'odd') + ' ' + len + '-digit integers can be formed from the digits 1 through ' + k + ' if no digit is used more than once?', right: right,
      explain: 'Fill the most restricted place first. The units digit must be ' + (even ? 'even' : 'odd') + ': ' + ends + ' choices. The other places then have ' + (len === 4 ? (k - 1) + ', ' + (k - 2) + ' and ' + (k - 3) : (k - 1) + ' and ' + (k - 2)) + ' choices. Multiply to get ' + n(right) + '.',
      check: function () { var c = 0; for (var t = Math.pow(10, len - 1); t < Math.pow(10, len); t++) { if (t % 2 === (even ? 1 : 0)) continue; var s = String(t).split(''); if (new Set(s).size === len && s.every(function (e) { return +e >= 1 && +e <= k; })) c++; } return c; }
    };
  } });

  gen('co.handshakes', { skill: 'counting', fmt: 'num', d: [1, 2], make: function (r, d) {
    var N = r.int(6, 16), T = N * (N - 1) / 2;
    return d === 1 ? {
      stem: 'Each of the ' + N + ' teams in a league plays every other team exactly once. How many games are played?', right: T,
      explain: 'Each team plays ' + (N - 1) + ' games, but ' + N + ' × ' + (N - 1) + ' counts every game from both sides. Halve it: ' + T + '.', check: function () { return C(N, 2); }
    } : {
      stem: 'At a party, every guest shook hands with every other guest exactly once. There were ' + T + ' handshakes in all. How many guests were there?', right: N,
      explain: 'With ' + v('n') + ' guests there are ' + v('n') + '(' + v('n') + ' \u2212 1) ÷ 2 handshakes. So ' + v('n') + '(' + v('n') + ' \u2212 1) = ' + 2 * T + ', and ' + N + ' × ' + (N - 1) + ' = ' + 2 * T + '.', check: function () { for (var t = 2; ; t++) if (C(t, 2) === T) return t; }
    };
  } });

  gen('co.qc', { skill: 'counting', fmt: 'qc', d: [1, 2], make: function (r) {
    var N = r.int(8, 14), k = r.int(2, 3), t = r.int(0, 2), G = function (j) { return 'The number of different groups of ' + j + ' that can be chosen from ' + N + ' people'; };
    return [
      { a: G(k), b: G(N - k), right: 'C', explain: 'Choosing ' + k + ' people to include is the same act as choosing ' + (N - k) + ' to leave out.', sample: function () { return [C(N, k), C(N, N - k)]; } },
      { a: G(k), b: 'The number of ways to give ' + (k === 3 ? 'first, second and third prizes' : 'first and second prizes') + ' to ' + k + ' different people out of ' + N, right: 'B', explain: 'With prizes, order matters, so every group is counted ' + GRE.fact(k) + ' times over.', sample: function () { return [C(N, k), C(N, k) * GRE.fact(k)]; } },
      { a: G(k), b: G(k + 1), right: 'B', explain: 'The number of groups grows until the group is about half of the total. Here ' + n(C(N, k)) + ' is less than ' + n(C(N, k + 1)) + '.', sample: function () { return [C(N, k), C(N, k + 1)]; } }
    ][t];
  } });

  /* ----- Charts and tables. All four generators build the same data from the same seed,
     so a test-style section can ask three questions about one chart, as the real test does. ----- */
  var THEMES = [
    ['Visitors to two museums', 'thousands per year', ['Science Museum', 'Art Museum'], 'visitors', 'thousand'],
    ['Books borrowed from two branches', 'thousands per year', ['Harbor branch', 'Hill branch'], 'books borrowed', 'thousand'],
    ['Bicycles sold by two shops', 'hundreds per year', ['Northside', 'Southside'], 'bicycles sold', 'hundred'],
    ['Rice harvested on two farms', 'tons per year', ['Lower Farm', 'Upper Farm'], 'rice harvested', 'tons'],
    ['Passengers on two ferry routes', 'thousands per year', ['Island route', 'Bay route'], 'passengers', 'thousand']];
  function dataset(seed) {
    var r = GRE.rng(GRE.hash('chart' + seed)), th = r.pick(THEMES), y0 = r.int(2008, 2019), rows, i;
    do {
      rows = []; var a = r.int(4, 9) * 5, b = r.int(4, 12) * 5;
      for (i = 0; i < 5; i++) { rows.push([String(y0 + i), a, b]); a = Math.min(80, Math.max(15, a + r.int(-2, 4) * 5)); b = Math.min(80, Math.max(15, b + r.int(-3, 3) * 5)); }
    } while (rows[4][1] <= rows[0][1] || !rows.some(function (t) { return t[1] > t[2]; }) || !rows.some(function (t) { return t[1] < t[2]; }));
    return { th: th, rows: rows, names: th[2], fig: F.columns(th[0], th[1], th[2], rows) };
  }
  GRE.chartData = dataset;

  gen('ch.change', { skill: 'charts', fmt: 'one', d: [1, 2], make: function (r, d, seed) {
    var D = dataset(seed), f = D.rows[0], l = D.rows[4], a = f[1], b = l[1], p = Math.round((b - a) / a * 100), P = function (t) { return val(M.pct(t), t); };
    return {
      stem: 'For ' + D.names[0] + ', by approximately what percent did the figure increase from ' + f[0] + ' to ' + l[0] + '?', fig: D.fig, right: P(p), wrap: P, step: 12, spread: 4,
      wrong: [[P(b - a), 'That is the change in the units on the chart. Divide it by the starting value.'], [P(Math.round((b - a) / b * 100)), 'Percent change divides by the <em>starting</em> value.'], [P(Math.round(b / a * 100)), 'That is the final value as a percent of the first, not the increase.']].filter(function (w) { return Math.abs(w[0].x - p) > 4; }),
      explain: 'It went from ' + a + ' to ' + b + ', a rise of ' + (b - a) + '. Divide by the starting value: ' + (b - a) + ' ÷ ' + a + ' is about ' + p + '%.',
      check: function () { return Math.round((b / a - 1) * 100); }
    };
  } });
  gen('ch.average', { skill: 'charts', fmt: 'num', d: [1, 2], make: function (r, d, seed) {
    var D = dataset(seed), k = r.int(1, 2), xs = D.rows.map(function (t) { return t[k]; });
    return {
      stem: 'What was the average (arithmetic mean) yearly figure for ' + D.names[k - 1] + ' over the five years shown, in ' + D.th[1].replace(' per year', '') + '?', fig: D.fig, right: sum(xs) / 5,
      explain: 'Read the five columns: ' + xs.join(' + ') + ' = ' + sum(xs) + '. Divide by 5 to get ' + n(sum(xs) / 5) + '.', check: function () { var m = 0; xs.forEach(function (t, i) { m += (t - m) / (i + 1); }); return Math.round(m * 1e6) / 1e6; }
    };
  } });
  gen('ch.years', { skill: 'charts', fmt: 'many', d: [2], make: function (r, d, seed) {
    var D = dataset(seed);
    return {
      stem: 'In which of the years shown was the figure for ' + D.names[0] + ' greater than the figure for ' + D.names[1] + '?', fig: D.fig,
      options: D.rows.map(function (t) { return [val(t[0], +t[0]), t[1] > t[2]]; }),
      explain: 'Compare the pair of columns in each year. ' + D.rows.map(function (t) { return t[0] + ': ' + t[1] + (t[1] > t[2] ? ' &gt; ' : t[1] < t[2] ? ' &lt; ' : ' = ') + t[2]; }).join('; ') + '.',
      check: function () { return D.rows.map(function (t) { return t[1] - t[2] > 0; }); }
    };
  } });
  gen('ch.share', { skill: 'charts', fmt: 'one', d: [2, 3], make: function (r, d, seed) {
    var D = dataset(seed), t = r.pick(D.rows), T = t[1] + t[2], q = Q(t[1], T);
    return {
      stem: 'In ' + t[0] + ', the figure for ' + D.names[0] + ' was what fraction of the total for the two combined?', fig: D.fig, right: q,
      wrong: [[Q(t[2], T), 'That is the share for ' + D.names[1] + '.'], [Q(t[1], t[2]), 'That compares the two with each other, not with the total.'], [Q(t[2], t[1]), 'That compares the two with each other, not with the total.'], Q(t[1], T + 20), Q(t[1] + 10, T + 5), Q(1, 5), Q(5, 6)],
      explain: 'The two columns are ' + t[1] + ' and ' + t[2] + ', so the total is ' + T + '. The fraction is ' + t[1] + '/' + T + ' = ' + q.h + '.', check: function () { return 1 - t[2] / T; }
    };
  } });
  gen('ch.table', { skill: 'charts', fmt: 'one', d: [2], make: function (r) {
    var T = r.int(4, 12) * 1000, sh, i, cats = ['Rent', 'Food', 'Transport', 'Savings', 'Other'];
    do { sh = [r.int(5, 8) * 5, r.int(3, 5) * 5, r.int(1, 4) * 5, r.int(1, 4) * 5]; sh.push(100 - sum(sh)); } while (sh[4] < 5);
    var ix = r.some([0, 1, 2, 3], 2), hi = ix[0], lo = ix[1]; if (sh[hi] < sh[lo]) { i = hi; hi = lo; lo = i; } if (sh[hi] === sh[lo]) { hi = 0; if (lo === 0) lo = 2; }
    var U = function (z) { return val(M.usd(z), z); }, right = T * (sh[hi] - sh[lo]) / 100;
    return {
      stem: 'If the household’s total monthly budget is ' + M.usd(T) + ', how much more does it spend on ' + cats[hi].toLowerCase() + ' than on ' + cats[lo].toLowerCase() + ' each month?',
      fig: F.table('Monthly budget by category', ['Category', 'Percent of total'], cats.map(function (c, j) { return [c, sh[j] + '%']; })), right: U(right), wrap: U, step: T / 20,
      wrong: [[U(T * sh[hi] / 100), 'That is ' + cats[hi].toLowerCase() + ' alone.'], [U(T * (sh[hi] + sh[lo]) / 100), 'That adds the two instead of comparing them.'], U(T * sh[lo] / 100)],
      explain: 'Subtract the percents first: ' + sh[hi] + '% \u2212 ' + sh[lo] + '% = ' + (sh[hi] - sh[lo]) + '%. Then ' + (sh[hi] - sh[lo]) + '% of ' + M.usd(T) + ' is ' + M.usd(right) + '. One calculation instead of two.',
      check: function () { return T * sh[hi] / 100 - T * sh[lo] / 100; }
    };
  } });
})(typeof window !== 'undefined' ? window : globalThis);
