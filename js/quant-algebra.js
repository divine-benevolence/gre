/* Algebra: equations, inequalities, word problems, functions and lines. */
(function (root) {
  'use strict';
  var GRE = root.GRE, gen = GRE.gen, M = GRE.M, Q = GRE.Q, v = M.v, n = M.n, val = GRE.val;
  var x = v('x'), y = v('y'), MINUS = ' \u2212 ';
  function nz(r, a, b) { var t; do { t = r.int(a, b); } while (t === 0); return t; }

  /* ----- Equations ----- */
  gen('eq.system', { skill: 'equations', fmt: 'num', d: [1, 2], make: function (r, d) {
    var X = nz(r, d === 1 ? 1 : -6, 9), Y = nz(r, d === 1 ? 1 : -6, 9), a, b, c, e;
    do { a = r.int(1, 5); b = r.int(1, 5); c = r.int(1, 5); e = -r.int(1, 5); } while (a * e === b * c);
    var ask = r.pick(d === 1 ? ['x', 'y'] : ['x + y', 'x - y', 'x']), f = { x: X, y: Y, 'x + y': X + Y, 'x - y': X - Y }[ask];
    var line = function (p, q, t) { return M.lin(p, x, 0) + (q < 0 ? MINUS : ' + ') + (Math.abs(q) === 1 ? '' : Math.abs(q)) + y + ' = ' + n(t); };
    return {
      stem: 'If the two equations below are both true, what is the value of ' + ask.replace('-', '\u2212').replace('x', x).replace('y', y) + '?' + M.eq(line(a, b, a * X + b * Y) + '<br>' + line(c, e, c * X + e * Y)),
      right: f,
      explain: 'Multiply the first equation by ' + -e + ' and the second by ' + b + ', then add: the ' + y + ' terms cancel and leave ' + (a * -e + c * b) + x + ' = ' + n((a * X + b * Y) * -e + (c * X + e * Y) * b) + ', so ' + x + ' = ' + n(X) + '. Substituting back gives ' + y + ' = ' + n(Y) + '.',
      check: function () { for (var p = -20; p <= 20; p++) for (var q = -20; q <= 20; q++) if (a * p + b * q === a * X + b * Y && c * p + e * q === c * X + e * Y) return { x: p, y: q, 'x + y': p + q, 'x - y': p - q }[ask]; }
    };
  } });

  gen('eq.roots', { skill: 'equations', fmt: 'one', d: [2], make: function (r) {
    var p = nz(r, -8, 9), q; do { q = nz(r, -8, 9); } while (q === p || q === -p);
    var hi = Math.max(p, q), lo = Math.min(p, q), b = -(p + q), c = p * q, k = r.int(0, 2);
    var ask = ['the greater of the two solutions', 'the positive difference between the two solutions', 'the sum of the two solutions'][k], right = [hi, hi - lo, hi + lo][k];
    return {
      stem: 'What is ' + ask + ' of the equation below?' + M.eq(M.sup(x, 2) + (b < 0 ? MINUS : ' + ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + x + M.plus(c) + ' = 0'),
      right: right, wrong: [k === 1 ? c : [-right, 'Watch the signs: a factor of (' + x + MINUS + '3) gives a solution of +3.'], k === 0 ? lo : hi, k === 1 ? Math.abs(hi + lo) : hi - lo, c, right + 1, right - 1, right + 2],
      explain: 'Find two numbers that multiply to ' + n(c) + ' and add to ' + n(b) + ': ' + n(-hi) + ' and ' + n(-lo) + '. So the equation is (' + M.lin(1, x, -hi) + ')(' + M.lin(1, x, -lo) + ') = 0 and the solutions are ' + n(hi) + ' and ' + n(lo) + '.',
      check: function () { var D = Math.sqrt(b * b - 4 * c), s = (-b + D) / 2, t = (-b - D) / 2; return [s, s - t, s + t][k]; }
    };
  } });

  gen('eq.identity', { skill: 'equations', fmt: 'one', d: [2, 3], make: function (r, d) {
    var X = r.int(2, 9), Y; do { Y = r.int(1, 8); } while (Y === X); if (Y > X) { var t = X; X = Y; Y = t; }
    var s = X + Y, p = X * Y, df = X - Y, x2 = M.sup(x, 2), y2 = M.sup(y, 2);
    if (d === 2) return {
      stem: 'If ' + x2 + MINUS + y2 + ' = ' + s * df + ' and ' + x + ' + ' + y + ' = ' + s + ', what is the value of ' + x + MINUS + y + '?', right: df,
      wrong: [[s * df - s, 'The two expressions multiply; they do not subtract.'], [s, 'That is ' + x + ' + ' + y + '.'], X, Y, df + 2],
      explain: 'Difference of squares: ' + x2 + MINUS + y2 + ' = (' + x + ' + ' + y + ')(' + x + MINUS + y + '). So ' + s * df + ' = ' + s + '(' + x + MINUS + y + '), and ' + x + MINUS + y + ' = ' + df + '. There is no need to find ' + x + ' or ' + y + '.',
      check: function () { return (X * X - Y * Y) / (X + Y); }
    };
    return {
      stem: 'If ' + x + ' + ' + y + ' = ' + s + ' and ' + x + y + ' = ' + p + ', what is the value of ' + x2 + ' + ' + y2 + '?', right: s * s - 2 * p, step: 2,
      wrong: [[s * s, 'Squaring ' + x + ' + ' + y + ' also creates a middle term, 2' + x + y + '.'], [s * s - p, 'The middle term is 2' + x + y + ', not ' + x + y + '.'], s * s + 2 * p, s * p],
      explain: '(' + x + ' + ' + y + ')² = ' + x2 + ' + 2' + x + y + ' + ' + y2 + '. So ' + x2 + ' + ' + y2 + ' = ' + s + '²' + MINUS + '2 × ' + p + ' = ' + (s * s - 2 * p) + '.',
      check: function () { return X * X + Y * Y; }
    };
  } });

  gen('eq.qc', { skill: 'equations', fmt: 'qc', d: [1, 2], make: function (r) {
    var k = r.int(2, 9), p = r.int(2, 5), q = p + r.int(2, 5), t = r.int(0, 3);
    return [
      { cond: M.sup(x, 2) + ' = ' + k * k, a: x, b: k, right: 'D', explain: x + ' could be ' + k + ' or \u2212' + k + '. One makes the quantities equal and the other makes B greater. Forgetting the negative root is one of the commonest slips on this test.', sample: function (z) { return [z.pick([k, -k]), k]; } },
      { cond: M.sup(x, 3) + ' = ' + -k * k * k, a: x, b: -k, right: 'C', explain: 'Unlike a square, a cube keeps its sign, so there is only one real solution: ' + x + ' = \u2212' + k + '.', sample: function () { return [Math.cbrt(-k * k * k), -k]; } },
      { cond: '(' + x + MINUS + p + ')(' + x + MINUS + q + ') = 0', a: x, b: p - 1, right: 'A', explain: x + ' is ' + p + ' or ' + q + '. Both are greater than ' + (p - 1) + ', so the uncertainty does not matter.', sample: function (z) { return [z.pick([p, q]), p - 1]; } },
      { cond: '(' + x + MINUS + p + ')(' + x + MINUS + q + ') = 0', a: x, b: p + 1, right: 'D', explain: x + ' is ' + p + ' or ' + q + '. One is below ' + (p + 1) + ' and the other is above it.', sample: function (z) { return [z.pick([p, q]), p + 1]; } }
    ][t];
  } });

  /* ----- Inequalities and absolute value ----- */
  gen('ineq.solve', { skill: 'inequalities', fmt: 'one', d: [1, 2], make: function (r) {
    var a = r.int(2, 7), k = nz(r, -6, 8), b = r.int(1, 20), c = b - a * k, gt = r.chance(0.5);
    var L = function (s, t) { return x + ' ' + s + ' ' + n(t); }, rs = gt ? '&lt;' : '&gt;', ws = gt ? '&gt;' : '&lt;';
    return {
      stem: 'Which of the following describes every solution of the inequality below?' + M.eq(b + MINUS + a + x + ' ' + (gt ? '&gt;' : '&lt;') + ' ' + n(c)),
      right: L(rs, k), noFill: true,
      wrong: [[L(ws, k), 'Dividing by a negative number flips the inequality sign.'], [L(rs, -k), 'Check the sign of the boundary by substituting it.'], L(ws, -k), L(rs, k + a), L(ws, b + c)],
      explain: 'Subtract ' + b + ' from both sides: \u2212' + a + x + ' ' + (gt ? '&gt;' : '&lt;') + ' ' + n(c - b) + '. Divide by \u2212' + a + ' and flip the sign: ' + L(rs, k) + '.',
      check: function () { var f = function (t) { return gt ? b - a * t > c : b - a * t < c; }; return f(k - 1) && !f(k) && !f(k + 1) ? L('&lt;', k) : !f(k - 1) && !f(k) && f(k + 1) ? L('&gt;', k) : 'none'; }
    };
  } });

  gen('ineq.abs', { skill: 'inequalities', fmt: 'many', d: [2], make: function (r) {
    var a = nz(r, -5, 6), b = r.int(2, 6), inside = r.chance(0.6), f = function (t) { return inside ? Math.abs(t - a) < b : Math.abs(t - a) >= b; };
    var opts; do { opts = r.some(Array.from({ length: 2 * b + 7 }, function (_, i) { return a - b - 3 + i; }), 6); } while (!opts.some(f) || opts.every(f));
    return {
      stem: 'Which of the following could be the value of ' + x + '?' + M.eq('|' + M.lin(1, x, -a) + '| ' + (inside ? '&lt; ' : '≥ ') + b),
      options: opts.map(function (t) { return [t, f(t)]; }),
      explain: 'Read |' + M.lin(1, x, -a) + '| as the distance from ' + x + ' to ' + n(a) + '. It must be ' + (inside ? 'less than ' + b + ', so ' + x + ' lies strictly between ' + n(a - b) + ' and ' + n(a + b) : 'at least ' + b + ', so ' + x + ' is ' + n(a - b) + ' or less, or ' + n(a + b) + ' or more') + '.',
      check: function () { return opts.map(function (t) { return inside ? t > a - b && t < a + b : t <= a - b || t >= a + b; }); }
    };
  } });

  gen('ineq.count', { skill: 'inequalities', fmt: 'num', d: [2, 3], make: function (r) {
    var k = r.int(2, 4), m = nz(r, -7, 7), lo = r.int(-12, 0), hi = lo + r.int(8, 26), c = 0, list = [];
    for (var t = -60; t <= 60; t++) if (lo < k * t + m && k * t + m <= hi) { c++; list.push(t); }
    return {
      stem: 'How many integers ' + x + ' satisfy the inequality below?' + M.eq(n(lo) + ' &lt; ' + M.lin(k, x, m) + ' ≤ ' + n(hi)), right: c,
      explain: (m > 0 ? 'Subtract ' + m : 'Add ' + -m) + ' and divide by ' + k + ' throughout: ' + Q(lo - m, k).h + ' &lt; ' + x + ' ≤ ' + Q(hi - m, k).h + '. The integers run from ' + n(list[0]) + ' to ' + n(list[list.length - 1]) + ', which is ' + c + ' of them.',
      check: function () { return Math.floor((hi - m) / k) - Math.floor((lo - m) / k); }
    };
  } });

  gen('ineq.qc', { skill: 'inequalities', fmt: 'qc', d: [2, 3], make: function (r) {
    var k = r.int(0, 5), a = v('a'), b = v('b'), abs = function (t) { return '|' + t + '|'; };
    var two = function (z, lo, hi) { var p = z.real(lo, hi), q = z.real(lo, hi); return p < q ? [p, q] : [q, p]; };
    return [
      { cond: a + ' &lt; ' + b, a: M.sup(a, 2), b: M.sup(b, 2), right: 'D', explain: 'Fine when both are positive: 1 &lt; 2 and 1 &lt; 4. But with ' + a + ' = \u22123 and ' + b + ' = 1, the squares are 9 and 1.', sample: function (z) { var t = two(z, -9, 9); return [t[0] * t[0], t[1] * t[1]]; } },
      { cond: x + ' &lt; ' + y + ' &lt; 0', a: M.frac(1, x), b: M.frac(1, y), right: 'A', explain: 'Try ' + x + ' = \u22122 and ' + y + ' = \u22121: the reciprocals are \u2212½ and \u22121, and \u2212½ is greater. Taking reciprocals of two numbers with the same sign reverses their order.', sample: function (z) { var t = two(z, -9, -0.1); return [1 / t[0], 1 / t[1]]; } },
      { cond: x + ' &lt; ' + y + ' &lt; 0', a: x + y, b: M.sup(y, 2), right: 'A', explain: 'Start from ' + x + ' &lt; ' + y + ' and multiply both sides by ' + y + ', which is negative, so the sign flips: ' + x + y + ' &gt; ' + M.sup(y, 2) + '.', sample: function (z) { var t = two(z, -9, -0.1); return [t[0] * t[1], t[1] * t[1]]; } },
      { cond: a + ' &gt; 0 &gt; ' + b, a: abs(a + MINUS + b), b: abs(a) + ' + ' + abs(b), right: 'C', explain: 'Subtracting a negative adds its size. On a number line, both quantities are the distance from ' + b + ' across 0 to ' + a + '.', sample: function (z) { var p = z.int(1, 90), q = -z.int(1, 90); return [Math.abs(p - q), Math.abs(p) + Math.abs(q)]; } },
      { cond: a + b + ' ≠ 0', a: abs(a + ' + ' + b), b: abs(a) + ' + ' + abs(b), right: 'D', explain: 'If ' + a + ' and ' + b + ' share a sign, the two are equal. If their signs differ, they partly cancel in A and B is greater.', sample: function (z) { var p = z.int(1, 9) * z.pick([1, -1]), q = z.int(1, 9) * z.pick([1, -1]); return [Math.abs(p + q), Math.abs(p) + Math.abs(q)]; } },
      { cond: a + b + ' &lt; 0 and ' + a + ' &gt; ' + b, a: a, b: 0, right: 'A', explain: 'A negative product means one is positive and one is negative. ' + a + ' is the larger of the two, so it is the positive one.', sample: function (z) { return [z.real(0.1, 9), 0]; } }
    ][k];
  } });

  gen('ineq.product', { skill: 'inequalities', fmt: 'one', d: [3], make: function (r) {
    var a = -r.int(2, 9), b = r.int(1, 7), c = -r.int(2, 9), e = r.int(1, 7), ps = [a * c, a * e, b * c, b * e], hi = Math.max.apply(0, ps), lo = Math.min.apply(0, ps), max = r.chance(0.6), right = max ? hi : lo;
    return {
      stem: 'If ' + n(a) + ' ≤ ' + x + ' ≤ ' + b + ' and ' + n(c) + ' ≤ ' + y + ' ≤ ' + e + ', what is the ' + (max ? 'greatest' : 'least') + ' possible value of ' + x + y + '?', right: right,
      wrong: ps.filter(function (t) { return t !== right; }).map(function (t) { return t === b * e && max ? [t, 'Two negatives make a positive, and here they make a bigger one.'] : t; }).concat([max ? b * e + 1 : a + c, a * c + (max ? 2 : 0), right + 3, right - 4]),
      explain: 'The extreme products come from the ends of the ranges. Check all four: ' + n(a) + ' × ' + n(c) + ' = ' + n(a * c) + ', ' + n(a) + ' × ' + e + ' = ' + n(a * e) + ', ' + b + ' × ' + n(c) + ' = ' + n(b * c) + ', ' + b + ' × ' + e + ' = ' + b * e + '. The ' + (max ? 'greatest' : 'least') + ' is ' + n(right) + '.',
      check: function () { var best = null; for (var p = a; p <= b; p++) for (var q = c; q <= e; q++) if (best === null || (max ? p * q > best : p * q < best)) best = p * q; return best; }
    };
  } });

  /* ----- Word problems ----- */
  gen('word.work', { skill: 'wordproblems', fmt: 'one', d: [1, 2], make: function (r) {
    var t = r.pick([[3, 6, 2], [4, 12, 3], [6, 12, 4], [10, 15, 6], [12, 24, 8], [20, 30, 12], [5, 20, 4], [9, 18, 6], [8, 24, 6], [14, 35, 10]]), a = t[0], b = t[1], s = t[2];
    var w = r.pick([['One printer finishes a job in ', ' hours and a second printer finishes it in ', ' hours. Working together at those rates, how many hours do they need?'], ['One tap fills a tank in ', ' minutes and another fills it in ', ' minutes. With both open, how many minutes does the tank take to fill?'], ['Asha can paint a fence in ', ' hours and Ben can paint it in ', ' hours. How many hours do they need together?']]);
    return {
      stem: w[0] + a + w[1] + b + w[2], right: s,
      wrong: [[(a + b) / 2, 'An average is longer than the faster one working alone. Help should make it quicker.'], [b - a, 'Subtracting times has no meaning here; add the rates.'], [a + b, 'Together must be faster than either one alone.'], Q(a * b, a + b + 2), s + 1.5],
      explain: 'Add rates, not times: 1/' + a + ' + 1/' + b + ' = 1/' + s + ' of the job in each unit of time. So the whole job takes ' + s + '.',
      check: function () { return 1 / (1 / a + 1 / b); }
    };
  } });

  gen('word.avgspeed', { skill: 'wordproblems', fmt: 'one', d: [2], make: function (r) {
    var t = r.pick([[30, 60, 40], [40, 60, 48], [20, 30, 24], [60, 90, 72], [40, 120, 60], [10, 15, 12], [12, 60, 20], [45, 90, 60], [20, 80, 32]]);
    return {
      stem: r.pick(['A cyclist rides up a hill road at ', 'A truck follows a mountain road at ', 'A boat travels up a river at ']) +  + t[0] / (t[0] > 30 ? 5 : 2) + ' miles per hour and returns the same way at ' + t[1] / (t[0] > 30 ? 5 : 2) + ' miles per hour. What is the average speed for the whole trip, in miles per hour?',
      right: t[2] / (t[0] > 30 ? 5 : 2),
      wrong: [[(t[0] + t[1]) / 2 / (t[0] > 30 ? 5 : 2), 'More time is spent at the slower speed, so a plain average comes out too high.'], [(t[1] - t[0]) / (t[0] > 30 ? 5 : 2), 'That is the difference of the speeds.']],
      explain: 'Average speed is total distance over total time. Choose an easy distance of ' + t[0] * t[1] / GRE.gcd(t[0], t[1]) / (t[0] > 30 ? 5 : 2) + ' miles each way: the times are ' + t[1] / GRE.gcd(t[0], t[1]) + ' and ' + t[0] / GRE.gcd(t[0], t[1]) + ' hours. Total distance divided by total time is ' + n(t[2] / (t[0] > 30 ? 5 : 2)) + '.',
      check: function () { var k = t[0] > 30 ? 5 : 2, a = t[0] / k, b = t[1] / k, D = 7; return 2 * D / (D / a + D / b); }
    };
  } });

  gen('word.mixture', { skill: 'wordproblems', fmt: 'num', d: [2, 3], make: function (r) {
    var p, q, m, X, Y;
    do { p = r.int(1, 8) * 5; q = p + r.int(3, 10) * 5; m = p + r.int(1, (q - p) / 5 - 1) * 5; X = r.int(2, 15) * 2; Y = X * (m - p) / (q - m); } while (Y % 1 || Y > 60);
    return {
      stem: 'How many liters of a ' + q + '% salt solution must be added to ' + X + ' liters of a ' + p + '% salt solution to make a ' + m + '% salt solution?', post: ' liters', right: Y,
      explain: 'Compare each solution with the target. The weak one is ' + (m - p) + ' points below and the strong one is ' + (q - m) + ' points above, and these must balance: ' + X + ' × ' + (m - p) + ' = ' + v('y') + ' × ' + (q - m) + ', so ' + v('y') + ' = ' + Y + '.',
      check: function () { for (var t = 1; t < 200; t++) if (Math.abs((X * p + t * q) / (X + t) - m) < 1e-9) return t; }
    };
  } });

  gen('word.tickets', { skill: 'wordproblems', fmt: 'num', d: [1], make: function (r) {
    var c = r.int(4, 9), a = c + r.int(3, 9), A = r.int(15, 90), C = r.int(15, 90), N = A + C, T = a * A + c * C;
    var w = r.pick([['adult', 'child', 'theater'], ['full-price', 'student', 'museum'], ['balcony', 'floor', 'music hall']]);
    return {
      stem: 'A ' + w[2] + ' sold ' + N + ' tickets for a total of ' + M.usd(T) + '. Each ' + w[0] + ' ticket cost ' + M.usd(a) + ' and each ' + w[1] + ' ticket cost ' + M.usd(c) + '. How many ' + w[0] + ' tickets were sold?', right: A,
      explain: 'Pretend all ' + N + ' were ' + w[1] + ' tickets: ' + N + ' × ' + M.usd(c) + ' = ' + M.usd(N * c) + '. The missing ' + M.usd(T - N * c) + ' comes from ' + w[0] + ' tickets, each worth ' + M.usd(a - c) + ' more: ' + n(T - N * c) + ' ÷ ' + (a - c) + ' = ' + A + '.',
      check: function () { for (var t = 0; t <= N; t++) if (a * t + c * (N - t) === T) return t; }
    };
  } });

  gen('word.qcspeed', { skill: 'wordproblems', fmt: 'qc', d: [2, 3], make: function (r) {
    var a = r.int(4, 9) * 5, b = a + r.int(2, 6) * 5, k = r.int(0, 2), avg = n((a + b) / 2) + ' miles per hour';
    var base = 'A van travels part of a trip at ' + a + ' miles per hour and the rest at ' + b + ' miles per hour';
    return [
      { cond: base + '. The two parts cover equal <em>distances</em>.', a: 'The average speed for the whole trip', b: avg, right: 'B', explain: 'Equal distances mean more time at the slower speed, which pulls the average below the midpoint.', sample: function (z) { var D = z.real(1, 90); return [2 * D / (D / a + D / b), (a + b) / 2]; } },
      { cond: base + '. The two parts take equal <em>times</em>.', a: 'The average speed for the whole trip', b: avg, right: 'C', explain: 'With equal times, each speed carries equal weight, so the average speed is the plain average of the two.', sample: function (z) { var T = z.int(1, 9); return [(a * T + b * T) / (2 * T), (a + b) / 2]; } },
      { cond: base + '.', a: 'The average speed for the whole trip', b: avg, right: 'D', explain: 'Nothing says how the trip was divided. A long slow stretch pulls the average toward ' + a + ' and a long fast one pulls it toward ' + b + '.', sample: function (z) { var T = z.real(0.1, 9), U = z.real(0.1, 9); return [(a * T + b * U) / (T + U), (a + b) / 2]; } }
    ][k];
  } });

  /* ----- Functions, sequences and lines ----- */
  gen('fn.compose', { skill: 'functions', fmt: 'one', d: [1, 2], make: function (r) {
    var a = r.int(2, 5), b = nz(r, -6, 7), c = nz(r, -5, 6), k = nz(r, -3, 4), f = function (t) { return a * t + b; }, g = function (t) { return t * t + c; }, F = v('f'), G = v('g');
    return {
      stem: 'If ' + F + '(' + x + ') = ' + M.lin(a, x, b) + ' and ' + G + '(' + x + ') = ' + M.sup(x, 2) + M.plus(c) + ', what is the value of ' + F + '(' + G + '(' + n(k) + '))?', right: f(g(k)),
      wrong: [[g(f(k)), 'That is ' + G + '(' + F + '(' + n(k) + ')). Work from the inside out.'], [f(k) * g(k), 'That multiplies the two outputs instead of nesting them.'], [f(k) + g(k), 'That adds the two outputs.'], [g(k), 'That stops after the inside function.'], f(g(k)) + a],
      explain: 'Inside first: ' + G + '(' + n(k) + ') = ' + n(k * k) + M.plus(c) + ' = ' + n(g(k)) + '. Then ' + F + '(' + n(g(k)) + ') = ' + a + '(' + n(g(k)) + ')' + M.plus(b) + ' = ' + n(f(g(k))) + '.',
      check: function () { return a * k * k + a * c + b; }
    };
  } });

  gen('fn.line', { skill: 'functions', fmt: 'one', d: [1, 2], make: function (r, d) {
    var m = nz(r, -4, 4), b = nz(r, -7, 8), x1 = r.int(1, 4), x2 = x1 + r.int(1, 4), y1 = m * x1 + b, y2 = m * x2 + b, P = '(' + n(x1) + ', ' + n(y1) + ')', R = '(' + n(x2) + ', ' + n(y2) + ')';
    if (d === 1) return {
      stem: 'In the ' + x + y + '-plane, a line passes through ' + P + ' and ' + R + '. What is its ' + y + '-intercept?', right: b,
      wrong: [[m, 'That is the slope.'], [-b, 'Check the sign by substituting one of the points.'], [y1, 'That is a ' + y + '-coordinate at ' + x + ' = ' + x1 + ', not at 0.'], b + m, b - m, b + 2],
      explain: 'Slope = (' + n(y2) + M.plus(-y1) + ') ÷ (' + x2 + MINUS + x1 + ') = ' + n(m) + '. Walk back ' + x1 + ' step' + (x1 > 1 ? 's' : '') + ' from ' + P + ' to ' + x + ' = 0: ' + n(y1) + MINUS + (m < 0 ? '(' + n(m) + ')' : m) + ' × ' + x1 + ' = ' + n(b) + '.',
      check: function () { return y1 - (y2 - y1) / (x2 - x1) * x1; }
    };
    return {
      stem: 'In the ' + x + y + '-plane, line ' + v('k') + ' passes through ' + P + ' and ' + R + '. What is the slope of a line perpendicular to ' + v('k') + '?', right: Q(-1, m),
      wrong: [[Q(m, 1), 'That is the slope of ' + v('k') + ' itself, or of a parallel line.'], [Q(-m, 1), 'Flip the fraction as well as the sign.'], [Q(1, m), 'Flip the sign as well as the fraction.'], Q(-1, 2 * m), Q(1, m + (m > 0 ? 1 : -1)), Q(3, 2), Q(-3, 2), Q(2, 1)],
      explain: 'The slope of ' + v('k') + ' is ' + n(m) + '. Perpendicular slopes multiply to \u22121, so the other slope is ' + Q(-1, m).h + '.',
      check: function () { return -(x2 - x1) / (y2 - y1); }
    };
  } });

  gen('fn.symbol', { skill: 'functions', fmt: 'num', d: [2], make: function (r) {
    var k = r.int(3, 8), X = r.int(2, 12), T = X * k - X - k, a = v('a'), b = v('b');
    return {
      stem: 'For all numbers ' + a + ' and ' + b + ', the operation ◆ is defined by ' + a + ' ◆ ' + b + ' = ' + a + b + MINUS + a + MINUS + b + '. If ' + x + ' ◆ ' + k + ' = ' + n(T) + ', what is the value of ' + x + '?', right: X,
      explain: 'An invented symbol is only an instruction. Substitute: ' + k + x + MINUS + x + MINUS + k + ' = ' + n(T) + ', so ' + (k - 1) + x + ' = ' + n(T + k) + ' and ' + x + ' = ' + X + '.',
      check: function () { for (var t = -50; t <= 50; t++) if (t * k - t - k === T) return t; }
    };
  } });

  gen('fn.sequence', { skill: 'functions', fmt: 'num', d: [2, 3], make: function (r, d) {
    var a = r.int(-5, 12), s = nz(r, -4, 8); if (Math.abs(s) < 2) s = 3; var i = r.int(3, 6), j = i + r.int(3, 6), N = r.int(15, 40), at = function (t) { return a + (t - 1) * s; }, A = function (t) { return v('a') + '<sub>' + t + '</sub>'; };
    if (d === 2) return {
      stem: 'In an arithmetic sequence, each term after the first is a fixed amount more or less than the term before it. If ' + A(i) + ' = ' + n(at(i)) + ' and ' + A(j) + ' = ' + n(at(j)) + ', what is ' + A(N) + '?', right: at(N),
      explain: 'From term ' + i + ' to term ' + j + ' there are ' + (j - i) + ' steps and a change of ' + n(at(j) - at(i)) + ', so each step is ' + n(s) + '. Term ' + N + ' is ' + (N - j) + ' more steps: ' + n(at(j)) + ' + ' + (N - j) + ' × ' + (s < 0 ? '(' + n(s) + ')' : s) + ' = ' + n(at(N)) + '.',
      check: function () { var t = at(i), st = (at(j) - at(i)) / (j - i); for (var q = i; q < N; q++) t += st; return t; }
    };
    var lo = r.int(2, 9) * 2, cnt = r.int(11, 30), hi = lo + 2 * (cnt - 1);
    return {
      stem: 'What is the sum of the even integers from ' + lo + ' to ' + hi + ', inclusive?', right: (lo + hi) / 2 * cnt,
      explain: 'Evenly spaced numbers sum to their average times how many there are. The average is (' + lo + ' + ' + hi + ') ÷ 2 = ' + (lo + hi) / 2 + '. The count is (' + hi + MINUS + lo + ') ÷ 2 + 1 = ' + cnt + '. The product is ' + n((lo + hi) / 2 * cnt) + '.',
      check: function () { var t = 0; for (var q = lo; q <= hi; q += 2) t += q; return t; }
    };
  } });

  gen('fn.qc', { skill: 'functions', fmt: 'qc', d: [1, 2], make: function (r) {
    var k = r.int(0, 3), a = v('a'), b = v('b'), S = 'The slope of the line through (0, 0) and (' + a + ', ' + b + ')';
    var h = r.int(2, 7), c = r.int(1, 9);
    return [
      { cond: '0 &lt; ' + a + ' &lt; ' + b, a: S, b: 1, right: 'A', explain: 'The slope is ' + M.frac(b, a) + ', and the top is larger than the bottom, so it is more than 1.', sample: function (z) { var p = z.real(0.1, 9); return [(p + z.real(0.1, 9)) / p, 1]; } },
      { cond: a + ' &lt; 0 &lt; ' + b, a: S, b: 0, right: 'B', explain: 'The point sits up and to the left of the origin, so the line falls as it moves right. Its slope is negative.', sample: function (z) { return [z.real(0.1, 9) / -z.real(0.1, 9), 0]; } },
      { cond: a + ' &lt; ' + b + ' and ' + a + ' ≠ 0', a: S, b: 1, right: 'D', explain: 'With (1, 2) the slope is 2. With (\u22122, \u22121) it is ½. Both points satisfy the condition.', sample: function (z) { var p = z.real(-9, 9) || 1; return [(p + z.real(0.1, 9)) / p, 1]; } },
      { cond: v('f') + '(' + x + ') = (' + x + MINUS + h + ')² + ' + c, a: 'The least value of ' + v('f') + '(' + x + ')', b: c, right: 'C', explain: 'A square is never below 0, and it reaches 0 when ' + x + ' = ' + h + '. So the least value is ' + c + '.', sample: function () { var m = Infinity; for (var t = -20; t <= 20; t++) m = Math.min(m, (t - h) * (t - h) + c); return [m, c]; } }
    ][k];
  } });
})(typeof window !== 'undefined' ? window : globalThis);
