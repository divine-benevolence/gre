/* Arithmetic: number properties, percents, ratios, powers and roots.
   Every generator also returns check() or sample(): a second route to the answer, used by test/run.js. */
(function (root) {
  'use strict';
  var GRE = root.GRE, gen = GRE.gen, M = GRE.M, Q = GRE.Q, v = M.v, n = M.n;
  var x = v('x'), y = v('y');

  /* ----- Number properties ----- */
  gen('num.remainder', { skill: 'numbers', fmt: 'one', d: [1, 2], make: function (r, d) {
    var m = r.pick([5, 6, 7, 8, 9, 11]), rem = r.int(2, m - 1), k = r.int(2, d === 1 ? 4 : 9), c = d === 1 ? 0 : r.int(1, m - 1);
    if (k * rem + c < m) k += Math.ceil(m / rem);
    var raw = k * rem + c, right = raw % m;
    var others = r.shuffle(Array.from({ length: m }, function (_, i) { return i; }).filter(function (i) { return i !== right && i !== rem; }));
    var expr = k + v('n') + (c ? ' + ' + c : '');
    return {
      stem: 'When the positive integer ' + v('n') + ' is divided by ' + m + ', the remainder is ' + rem + '. What is the remainder when ' + expr + ' is divided by ' + m + '?',
      right: right, wrong: [[rem, 'That is the remainder of ' + v('n') + ' itself; multiplying changes it.']].concat(others),
      explain: 'Only the remainder matters, so replace ' + v('n') + ' with ' + rem + ': ' + k + ' × ' + rem + (c ? ' + ' + c : '') + ' = ' + raw + '. Then ' + raw + ' ÷ ' + m + ' leaves ' + right + '.',
      check: function () { return (k * (m * 13 + rem) + c) % m; }
    };
  } });

  gen('num.factors', { skill: 'numbers', fmt: 'one', d: [2, 3], make: function (r, d) {
    var ps = r.some([2, 3, 5, 7], 2).sort(function (a, b) { return a - b; }), a = r.int(2, d === 2 ? 3 : 4), b = r.int(1, 2);
    if (ps[0] > 2) { a = 2; b = r.int(1, 2); }
    var N = Math.pow(ps[0], a) * Math.pow(ps[1], b), right = (a + 1) * (b + 1);
    return {
      stem: 'How many different positive integers are factors of ' + n(N) + '?',
      right: right, wrong: [[a * b, 'That multiplies the exponents without adding 1 to each.'], [right - 2, 'That leaves out 1 and ' + n(N) + ' themselves, which both count.'], [a + b, 'That counts prime factors, not all factors.'], right + 2, right + 1],
      explain: n(N) + ' = ' + M.sup(ps[0], a) + ' × ' + (b === 1 ? ps[1] : M.sup(ps[1], b)) + '. Any factor uses 0 to ' + a + ' copies of ' + ps[0] + ' and 0 to ' + b + ' of ' + ps[1] + ', so there are (' + a + ' + 1)(' + b + ' + 1) = ' + right + '.',
      check: function () { var c = 0; for (var i = 1; i <= N; i++) if (N % i === 0) c++; return c; }
    };
  } });

  gen('num.parity', { skill: 'numbers', fmt: 'many', d: [1, 2], make: function (r) {
    var a = v('a'), b = v('b');
    var pool = [
      [a + ' + ' + b, function (p, q) { return p + q; }], [a + b, function (p, q) { return p * q; }],
      [M.sup(a, 2) + ' + ' + b, function (p, q) { return p * p + q; }], ['2' + a + ' + ' + b, function (p, q) { return 2 * p + q; }],
      [a + ' + 2' + b, function (p, q) { return p + 2 * q; }], [a + b + ' + 1', function (p, q) { return p * q + 1; }],
      ['3' + a + ' + ' + b + ' + 1', function (p, q) { return 3 * p + q + 1; }], [M.sup(a, 2) + ' + ' + M.sup(b, 2), function (p, q) { return p * p + q * q; }],
      [a + '(' + b + ' + 1)', function (p, q) { return p * (q + 1); }], [b + '(' + a + ' + 1)', function (p, q) { return q * (p + 1); }]];
    var odd = function (f) { return Math.abs(f(3, 4)) % 2 === 1; };
    var yes = r.some(pool.filter(function (e) { return odd(e[1]); }), r.int(1, 3));
    var no = r.some(pool.filter(function (e) { return !odd(e[1]); }), 5 - yes.length > 4 ? 4 : 5 - yes.length);
    var opts = r.shuffle(yes.concat(no));
    return {
      stem: 'If ' + a + ' is an odd integer and ' + b + ' is an even integer, which of the following must be odd?',
      options: opts.map(function (e) { return [e[0], odd(e[1])]; }),
      explain: 'Try one easy pair, ' + a + ' = 1 and ' + b + ' = 2. Parity never depends on which odd or even number you pick, so one test settles all of them. Odd results: ' + yes.map(function (e) { return e[0]; }).join('; ') + '.',
      check: function () {
        return opts.map(function (e) { for (var p = -5; p <= 5; p += 2) for (var q = -4; q <= 4; q += 2) if (Math.abs(e[1](p, q)) % 2 !== 1) return false; return true; });
      }
    };
  } });

  gen('num.factorial', { skill: 'numbers', fmt: 'num', d: [3], make: function (r) {
    var p = r.pick([2, 3, 5]), N = p === 2 ? r.int(8, 16) : p === 3 ? r.int(12, 30) : r.int(20, 60), k = 0, parts = [];
    for (var q = p; q <= N; q *= p) { k += Math.floor(N / q); parts.push(Math.floor(N / q) + ' multiple' + (Math.floor(N / q) > 1 ? 's' : '') + ' of ' + q); }
    return {
      stem: 'What is the greatest integer ' + v('k') + ' for which ' + M.sup(p, v('k')) + ' is a factor of ' + N + '! ?<p class="aside">' + N + '! is the product of the integers from 1 to ' + N + '.</p>',
      right: k,
      explain: 'Count the ' + p + 's hiding in 1 × 2 × … × ' + N + '. There ' + (Math.floor(N / p) === 1 ? 'is ' : 'are ') + parts.join(', then ') + '. Each higher power gives one extra ' + p + ', so the total is ' + k + '.',
      check: function () { var f = 1n, c = 0; for (var i = 2; i <= N; i++) f *= BigInt(i); while (f % BigInt(p) === 0n) { f /= BigInt(p); c++; } return c; }
    };
  } });

  gen('num.lcm', { skill: 'numbers', fmt: 'one', d: [1], make: function (r) {
    var p = r.pick([[12, 18], [8, 12], [10, 15], [16, 24], [20, 30], [14, 21], [18, 24], [12, 20], [15, 25], [24, 36]]), a = p[0], b = p[1], L = GRE.lcm(a, b);
    var s = r.pick([['Two lighthouse lamps flash together at midnight. One flashes every ', ' seconds and the other every ', 'After how many seconds will they next flash together?'],
      ['Two buses leave a station together. One route leaves every ', ' minutes and the other every ', 'After how many minutes will they next leave together?']]);
    return {
      stem: s[0] + a + s[1] + b + '. ' + s[2], right: L, step: GRE.gcd(a, b),
      wrong: [[a * b, 'They do meet then, but not for the first time.'], [GRE.gcd(a, b), 'That is the greatest common factor; you need the least common multiple.'], [a + b, 'Adding the intervals does not give a shared multiple.'], L * 2],
      explain: 'They meet at common multiples of ' + a + ' and ' + b + ', and the least one is ' + L + ' (' + L / a + ' × ' + a + ' = ' + L / b + ' × ' + b + ').',
      check: function () { for (var t = 1; ; t++) if (t % a === 0 && t % b === 0) return t; }
    };
  } });

  gen('num.qcfactors', { skill: 'numbers', fmt: 'qc', d: [2, 3], make: function (r, d) {
    var a = r.int(1, d), b = 1, off = r.pick([-1, 0, 0, 1]), true_ = (a + 1) * (b + 1), p = v('p'), q = v('q');
    return {
      cond: p + ' and ' + q + ' are different prime numbers.',
      a: 'The number of positive factors of ' + (a === 1 ? p : M.sup(p, a)) + q, b: true_ + off,
      right: off < 0 ? 'A' : off > 0 ? 'B' : 'C',
      explain: 'You do not need to know the primes. The factors use 0 to ' + a + ' copies of ' + p + ' and 0 or 1 of ' + q + ', which makes ' + (a + 1) + ' × 2 = ' + true_ + ' every time.',
      sample: function (z) { var t = z.some([2, 3, 5, 7, 11], 2), N = Math.pow(t[0], a) * t[1], c = 0; for (var i = 1; i <= N; i++) if (N % i === 0) c++; return [c, true_ + off]; }
    };
  } });

  /* ----- Percents ----- */
  gen('pct.successive', { skill: 'percents', fmt: 'one', d: [1, 2], make: function (r, d) {
    var p = r.pick([10, 20, 25, 30, 40, 50]), q = r.pick(d === 1 ? [10, 20, 50] : [10, 15, 20, 25, 30, 35, 40]), net = Math.round(((1 + p / 100) * (1 - q / 100) - 1) * 1e4) / 100;
    var show = function (z) { return GRE.val(z === 0 ? 'No change' : M.pct(Math.abs(z)) + (z > 0 ? ' increase' : ' decrease'), z); };
    var thing = r.pick(['The price of a jacket', 'The price of a used bicycle', 'The rent on a studio', 'The price of a concert ticket']);
    return {
      stem: thing + ' rises by ' + p + '% and then falls by ' + q + '%. What is the overall percent change?',
      right: show(net), wrap: show, step: 2,
      wrong: [[show(p - q), 'Percents cannot be added here: the second one is taken from a bigger price.'], [show(-net), 'Right size, wrong direction.'], [show(-(p + q)), 'Adding the two ignores that one of them goes up.'], show(net + 5), show(net - 5), show(net + 10)],
      explain: 'Start from 100. Up ' + p + '% gives ' + (100 + p) + '. Then ' + q + '% off <em>that</em> leaves ' + n(100 + p) + ' × ' + n((100 - q) / 100) + ' = ' + n(100 + net) + '.' + (net ? ' Compared with 100, that is a ' + show(net).h + '.' : ' You are back where you started.'),
      check: function () { var c = 640; c += c * p / 100; c -= c * q / 100; return (c - 640) / 6.4; }
    };
  } });

  gen('pct.reverse', { skill: 'percents', fmt: 'num', d: [2], make: function (r) {
    var p = r.pick([15, 20, 25, 30, 35, 40, 60]), orig = r.int(3, 14) * 20, sale = orig * (100 - p) / 100;
    var it = r.pick(['A lamp', 'A pair of boots', 'A desk chair', 'A guitar case', 'A winter coat']);
    return {
      stem: it + ' is on sale for ' + M.usd(sale) + ' after a ' + p + '% discount. What was the original price, in dollars?', pre: '$', right: orig,
      explain: 'The sale price is ' + (100 - p) + '% of the original, so divide: ' + M.n(sale) + ' ÷ ' + n((100 - p) / 100) + ' = ' + orig + '. Adding ' + p + '% back to ' + M.usd(sale) + ' would give ' + M.usd(Math.round(sale * (100 + p)) / 100) + ', which is the classic slip.',
      check: function () { for (var o = 1; o < 2000; o++) if (Math.abs(o - o * p / 100 - sale) < 1e-9) return o; }
    };
  } });

  gen('pct.greaterless', { skill: 'percents', fmt: 'one', d: [2, 3], make: function (r, d) {
    var t = r.pick([[25, 20], [100, 50], [150, 60], [300, 75], [60, 37.5], [400, 80]]), p = t[0], right = t[1], a = v('a'), b = v('b');
    var P = function (z) { return GRE.val(M.pct(z), z); };
    return {
      stem: 'If ' + a + ' is ' + p + '% greater than ' + b + ', and both are positive, then ' + b + ' is what percent less than ' + a + '?',
      right: P(right), wrap: P, step: 10,
      wrong: [[P(p), 'That would only work if both percents were taken of the same number.'], [P(100 - right), 'That is ' + b + ' as a percent <em>of</em> ' + a + ', not how much less it is.'], P(right / 2), P(right + 5)],
      explain: 'Let ' + b + ' = 100. Then ' + a + ' = ' + (100 + p) + '. The gap is ' + p + ', and the question measures it against ' + a + ': ' + p + ' ÷ ' + (100 + p) + ' = ' + M.pct(right) + '.',
      check: function () { var B = 40, A = B * (1 + p / 100); return (A - B) / A * 100; }
    };
  } });

  gen('pct.qc', { skill: 'percents', fmt: 'qc', d: [1, 2], make: function (r) {
    var p = r.pick([10, 15, 20, 30, 40]), q = r.pick([25, 35, 45, 60, 80]), k = r.int(0, 3);
    return [
      { cond: x + ' &gt; 0', a: p + '% of ' + q + '% of ' + x, b: q + '% of ' + p + '% of ' + x, right: 'C',
        explain: 'Both are ' + n(p / 100) + ' × ' + n(q / 100) + ' × ' + x + '. Multiplication does not care about order.',
        sample: function (z) { var t = z.int(1, 900); return [p * q * t / 1e4, q * p * t / 1e4]; } },
      { cond: x + ' &gt; 0', a: 'The result of increasing ' + x + ' by ' + p + '% and then decreasing the result by ' + p + '%', b: x, right: 'B',
        explain: 'The decrease is taken from a larger number, so it removes more than the increase added. You end at ' + n((100 + p) * (100 - p) / 1e4) + x + '.',
        sample: function (z) { var t = z.real(0.1, 90); return [t * (1 + p / 100) * (1 - p / 100), t]; } },
      { cond: x + ' ≠ 0', a: (100 + p) + '% of ' + x, b: x, right: 'D',
        explain: 'If ' + x + ' is positive, Quantity A is larger. If ' + x + ' is negative, ' + (100 + p) + '% of it is <em>more</em> negative, so B is larger.',
        sample: function (z) { var t = z.real(-50, 50) || 1; return [t * (1 + p / 100), t]; } },
      { cond: '', a: p + '% of ' + q, b: q + '% of ' + (p + 5), right: 'B',
        explain: p + '% of ' + q + ' equals ' + q + '% of ' + p + '. Quantity B takes ' + q + '% of a slightly larger number.',
        sample: function () { return [p * q / 100, q * (p + 5) / 100]; } }
    ][k];
  } });

  /* ----- Ratios ----- */
  gen('rat.chain', { skill: 'ratios', fmt: 'one', d: [1, 2], make: function (r) {
    var a = r.int(2, 5), b = r.pick([3, 4, 5, 6, 7]), c = r.pick([2, 3, 4, 5]), e = r.pick([5, 7, 8, 9]);
    if (a === b) a = b + 1;
    if (c === b) c = b + 1;
    var show = function (p, q) { var g = GRE.gcd(p, q); return GRE.val(p / g + ' : ' + q / g, p / q); };
    var names = r.pick([['violins', 'cellos', 'flutes'], ['oak', 'birch', 'pine'], ['novels', 'atlases', 'comics']]);
    return {
      stem: 'The ratio of ' + names[0] + ' to ' + names[1] + ' is ' + a + ' : ' + b + ', and the ratio of ' + names[1] + ' to ' + names[2] + ' is ' + c + ' : ' + e + '. What is the ratio of ' + names[0] + ' to ' + names[2] + '?',
      right: show(a * c, b * e), noFill: true,
      wrong: [[show(a, e), 'The two ratios use different numbers for ' + names[1] + ', so the ends cannot simply be joined.'], show(a * e, b * c), show(a * b, c * e), show(b * e, a * c), show(a + c, b + e), show(b * c, a * e), show(a * c + 1, b * e), show(a, b), show(c, e)],
      explain: 'Make the middle term match. ' + names[0][0].toUpperCase() + names[0].slice(1) + ' to ' + names[1] + ' is ' + a * c + ' : ' + b * c + ', and ' + names[1] + ' to ' + names[2] + ' is ' + b * c + ' : ' + b * e + '. So the ends are ' + a * c + ' : ' + b * e + ', which is ' + show(a * c, b * e).h + ' in lowest terms.',
      check: function () { return (a / b) * (c / e); }
    };
  } });

  gen('rat.share', { skill: 'ratios', fmt: 'num', d: [1], make: function (r) {
    var p = r.some([1, 2, 3, 4, 5, 6, 7], 3), k = r.int(6, 25), T = k * (p[0] + p[1] + p[2]), hi = Math.max.apply(0, p), lo = Math.min.apply(0, p);
    return {
      stem: 'A prize of ' + M.usd(T) + ' is split among three people in the ratio ' + p.join(' : ') + '. How many dollars more does the largest share have than the smallest?', pre: '$', right: k * (hi - lo),
      explain: 'There are ' + (p[0] + p[1] + p[2]) + ' equal parts, each worth ' + n(T) + ' ÷ ' + (p[0] + p[1] + p[2]) + ' = ' + M.usd(k) + '. The largest and smallest differ by ' + (hi - lo) + ' part' + (hi - lo > 1 ? 's' : '') + ', or ' + M.usd(k * (hi - lo)) + '.',
      check: function () { var s = p.map(function (t) { return T * t / (p[0] + p[1] + p[2]); }); return Math.max.apply(0, s) - Math.min.apply(0, s); }
    };
  } });

  gen('rat.adjust', { skill: 'ratios', fmt: 'one', d: [2, 3], make: function (r) {
    var t = r.pick([[2, 3], [3, 4], [3, 5], [4, 5], [5, 8], [2, 5]]), k = r.int(4, 12), add, g, P, S;
    do { add = r.int(2, 14); P = t[0] * k + add; S = t[1] * k; g = GRE.gcd(P, S); } while (g < 3);
    var A = t[0] * k;
    return {
      stem: 'At a chess club the ratio of juniors to seniors is ' + t[0] + ' : ' + t[1] + '. After ' + add + ' more juniors join, the ratio becomes ' + P / g + ' : ' + S / g + '. How many juniors were in the club originally?',
      right: A, step: t[0],
      wrong: [[P, 'That is the number of juniors <em>after</em> the new ones join.'], [S, 'That is the number of seniors.'], [A + S, 'That is the whole club.'], A - t[0], A + 2 * t[0]],
      explain: 'Call the numbers ' + t[0] + v('k') + ' and ' + t[1] + v('k') + '. Then (' + t[0] + v('k') + ' + ' + add + ') / ' + t[1] + v('k') + ' = ' + P / g + '/' + S / g + '. Cross-multiplying gives ' + v('k') + ' = ' + k + ', so there were ' + t[0] + ' × ' + k + ' = ' + A + ' juniors.',
      check: function () { for (var j = 1; j < 400; j++) if (Math.abs((t[0] * j + add) / (t[1] * j) - P / S) < 1e-12) return t[0] * j; }
    };
  } });

  gen('rat.qc', { skill: 'ratios', fmt: 'qc', d: [2], make: function (r) {
    var a = r.int(2, 9), b; do { b = r.int(2, 9); } while (b === a || GRE.gcd(a, b) > 1);
    var c = r.int(1, 6);
    return {
      cond: x + ' and ' + y + ' are positive, and ' + M.frac(x, y) + ' = ' + M.frac(a, b) + '.',
      a: M.frac(x + ' + ' + c, y + ' + ' + c), b: M.frac(a, b), right: a < b ? 'A' : 'B',
      explain: 'Adding the same positive number to the top and bottom pulls a fraction toward 1. ' + M.frac(a, b) + ' is ' + (a < b ? 'below 1, so it goes up.' : 'above 1, so it comes down.'),
      sample: function (z) { var t = z.real(0.05, 30); return [(a * t + c) / (b * t + c), a / b]; }
    };
  } });

  /* ----- Powers and roots ----- */
  gen('pow.bases', { skill: 'powers', fmt: 'one', d: [1, 2], make: function (r, d) {
    var s = r.pick(d === 1 ? [[2, 4, 2, 2, 1], [3, 9, 2, 3, 1]] : [[2, 4, 2, 8, 3], [3, 9, 2, 27, 3], [2, 8, 3, 16, 4], [5, 25, 2, 125, 3]]);
    var a = r.int(3, 9), b = r.int(2, 7), right = s[2] * a + s[4] * b;
    return {
      stem: 'If ' + M.sup(s[1], a) + ' × ' + M.sup(s[3], b) + ' = ' + M.sup(s[0], v('n')) + ', what is the value of ' + v('n') + '?', right: right,
      wrong: [[a + b, 'You can only add exponents once the bases are the same.'], [s[2] * s[4] * a * b, 'Multiplying powers adds the exponents.'], [s[2] * a * b, 'Multiplying powers adds the exponents.'], [(s[2] + s[4]) * (a + b), 'Each exponent needs its own multiplier.'], right + 2],
      explain: 'Write everything in base ' + s[0] + ': ' + s[1] + ' = ' + M.sup(s[0], s[2]) + (s[4] > 1 ? ' and ' + s[3] + ' = ' + M.sup(s[0], s[4]) : '') + '. The exponents add: ' + s[2] + ' × ' + a + ' + ' + (s[4] > 1 ? s[4] + ' × ' : '') + b + ' = ' + right + '.',
      check: function () { return Math.round((a * Math.log(s[1]) + b * Math.log(s[3])) / Math.log(s[0])); }
    };
  } });

  gen('pow.roots', { skill: 'powers', fmt: 'one', d: [2], make: function (r) {
    var c = r.pick([2, 3, 5, 6, 7]), ks = r.some([2, 3, 4, 5, 6], 2), hi = Math.max(ks[0], ks[1]), lo = Math.min(ks[0], ks[1]), minus = r.chance(0.4);
    var k = minus ? hi - lo : hi + lo, S = GRE.surd;
    return {
      stem: 'Which of the following is equal to ' + M.sqrt(hi * hi * c) + (minus ? ' \u2212 ' : ' + ') + M.sqrt(lo * lo * c) + '?', right: S(k, c),
      wrong: [[GRE.val(M.sqrt((minus ? hi * hi - lo * lo : hi * hi + lo * lo) * c), Math.sqrt((minus ? hi * hi - lo * lo : hi * hi + lo * lo) * c)), 'Roots do not combine like that: √9 + √16 is 7, not √25.'], S(hi * lo, c), S(minus ? hi + lo : hi - lo, c), S(k + 2, c), S(k, c + 1), S(hi * lo + 1, c)],
      explain: 'Pull out the squares: ' + M.sqrt(hi * hi * c) + ' = ' + S(hi, c).h + ' and ' + M.sqrt(lo * lo * c) + ' = ' + S(lo, c).h + '. Matching roots then add like any other matching terms, giving ' + S(k, c).h + '.',
      check: function () { return Math.sqrt(hi * hi * c) + (minus ? -1 : 1) * Math.sqrt(lo * lo * c); }
    };
  } });

  gen('pow.units', { skill: 'powers', fmt: 'one', d: [2, 3], make: function (r) {
    var b = r.pick([2, 3, 7, 8]) + (r.chance(0.5) ? 10 * r.int(1, 4) : 0), e = r.int(21, 99), cyc = [], u = 1;
    for (var i = 0; i < 4; i++) { u = u * (b % 10) % 10; cyc.push(u); }
    var right = cyc[(e - 1) % 4], pos = e % 4 || 4;
    return {
      stem: 'What is the units digit of ' + M.sup(b, e) + '?', right: right,
      wrong: r.shuffle(cyc.filter(function (z) { return z !== right; })).concat(r.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9])),
      explain: 'Only the units digit ' + b % 10 + ' matters, and its powers end in ' + cyc.join(', ') + ', then repeat every 4. ' + e + ' leaves remainder ' + e % 4 + ' when divided by 4, so take the ' + ['first', 'second', 'third', 'fourth'][pos - 1] + ' one: ' + right + '.',
      check: function () { return Number(BigInt(b) ** BigInt(e) % 10n); }
    };
  } });

  gen('pow.qc', { skill: 'powers', fmt: 'qc', d: [1, 2, 3], make: function (r, d) {
    var k = d === 1 ? r.int(0, 2) : r.int(0, 6), x2 = M.sup(x, 2), x3 = M.sup(x, 3), rt = M.sqrt(x);
    var S = function (lo, hi, f) { return function (z) { return f(z.real(lo, hi)); }; };
    return [
      { cond: '0 &lt; ' + x + ' &lt; 1', a: x2, b: x, right: 'B', explain: 'Squaring a number between 0 and 1 shrinks it: half of a half is a quarter.', sample: S(0.01, 0.99, function (t) { return [t * t, t]; }) },
      { cond: x + ' &gt; 1', a: x2, b: x3, right: 'B', explain: 'Above 1, every extra factor of ' + x + ' makes the number bigger, so the cube wins.', sample: S(1.01, 20, function (t) { return [t * t, t * t * t]; }) },
      { cond: x + ' &gt; 0', a: x2, b: x, right: 'D', explain: 'Try ' + x + ' = 2 (A is bigger), then ' + x + ' = ½ (B is bigger). Fractions between 0 and 1 are always worth testing.', sample: S(0.01, 5, function (t) { return [t * t, t]; }) },
      { cond: '\u22121 &lt; ' + x + ' &lt; 0', a: x2, b: x3, right: 'A', explain: 'An even power of a negative number is positive and an odd power is negative, so A wins without any calculation.', sample: S(-0.99, -0.01, function (t) { return [t * t, t * t * t]; }) },
      { cond: '0 &lt; ' + x + ' &lt; 1', a: rt, b: x2, right: 'A', explain: 'Between 0 and 1, taking a root pushes a number up toward 1 and squaring pulls it down. Try ' + x + ' = ¼: the root is ½ and the square is 1/16.', sample: S(0.01, 0.99, function (t) { return [Math.sqrt(t), t * t]; }) },
      { cond: x + ' &lt; 0', a: x3, b: x, right: 'D', explain: 'With ' + x + ' = \u22122 the cube is \u22128, so B is greater. With ' + x + ' = \u2212½ the cube is \u22121/8, so A is greater.', sample: S(-4, -0.01, function (t) { return [t * t * t, t]; }) },
      { cond: x + ' &lt; 0', a: M.sqrt(x2), b: x, right: 'A', explain: 'The root sign means the non-negative root, so ' + M.sqrt(x2) + ' is |' + x + '|, which is positive while ' + x + ' is negative.', sample: S(-9, -0.01, function (t) { return [Math.sqrt(t * t), t]; }) }
    ][k];
  } });

  gen('pow.copies', { skill: 'powers', fmt: 'one', d: [2, 3], make: function (r) {
    var b = r.pick([2, 3, 4, 5]), e = r.int(6, 30), t = M.sup(b, e);
    return {
      stem: 'What is the sum of ' + b + ' copies of ' + t + '? <div class="eq">' + Array(b).fill(t).join(' + ') + '</div>', noFill: true,
      right: M.sup(b, e + 1),
      wrong: [[M.sup(b, b * e), 'That would be the <em>product</em> of ' + b + ' copies, not the sum.'], [M.sup(b * b, e), 'Adding equal powers does not change the base.'], M.sup(b * b, b * e), M.sup(b, e + b)],
      explain: b + ' copies of ' + t + ' is ' + b + ' × ' + t + ' = ' + M.sup(b, 1) + ' × ' + t + ' = ' + M.sup(b, e + 1) + '.',
      check: function () { return BigInt(b) * BigInt(b) ** BigInt(e) === BigInt(b) ** BigInt(e + 1) ? M.sup(b, e + 1) : 'wrong'; }
    };
  } });
})(typeof window !== 'undefined' ? window : globalThis);
