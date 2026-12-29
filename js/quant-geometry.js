/* Geometry: triangles, circles, polygons and solids. */
(function (root) {
  'use strict';
  var GRE = root.GRE, gen = GRE.gen, M = GRE.M, Q = GRE.Q, F = GRE.F, S = GRE.surd, PI = GRE.pi, v = M.v, n = M.n;
  var TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [20, 21, 29], [12, 16, 20], [10, 24, 26]];

  /* ----- Triangles ----- */
  gen('tri.pyth', { skill: 'triangles', fmt: 'one', d: [1, 2], make: function (r, d) {
    var t = r.pick(TRIPLES), a = t[0], b = t[1], c = t[2];
    if (d === 1) return {
      stem: 'What is the length of the unlabeled side of the right triangle?', fig: F.rightTriangle(b, a, ''), right: c,
      wrong: [[a + b, 'The straight route is always shorter than going round the corner.'], [GRE.val(M.sqrt(b * b - a * a), Math.sqrt(b * b - a * a)), 'You subtracted the squares. That works only when the hypotenuse is known.'], [Math.sqrt(a * b), ''], c + 1, c - 1, c + 2].filter(function (w) { return !(Array.isArray(w) && w[1] === ''); }),
      explain: a + '² + ' + b + '² = ' + a * a + ' + ' + b * b + ' = ' + c * c + ' = ' + c + '². Common triples such as 3-4-5 and 5-12-13, and their multiples, are worth knowing on sight.',
      check: function () { return Math.hypot(a, b); }
    };
    return {
      stem: 'What is the area of the right triangle?', fig: F.rightTriangle(b, '', c), right: a * b / 2, step: a,
      wrong: [[a * b, 'That is the rectangle; the triangle is half of it.'], [b * c / 2, 'The hypotenuse is not the height.'], [a + b + c, 'That is the perimeter.'], a * c / 2],
      explain: 'Find the missing leg first: ' + c + '²\u2009\u2212\u2009' + b + '² = ' + a * a + ', so it is ' + a + '. The area is ½ × ' + b + ' × ' + a + ' = ' + n(a * b / 2) + '.',
      check: function () { var s = (a + b + c) / 2; return Math.sqrt(s * (s - a) * (s - b) * (s - c)); }
    };
  } });

  gen('tri.special', { skill: 'triangles', fmt: 'one', d: [2], make: function (r) {
    var s = r.int(3, 12), k = r.int(0, 2);
    if (k === 0) return {
      stem: 'The diagonal of a square is ' + S(s, 2).h + '. What is the area of the square?', right: s * s, step: s,
      wrong: [[2 * s * s, 'That squares the diagonal, not the side.'], [4 * s, 'That is the perimeter.'], [S(s * s, 2), 'Divide the diagonal by √2 to get the side.'], s * s / 2],
      explain: 'A diagonal cuts a square into two 45-45-90 triangles, so the diagonal is the side times √2. The side is ' + s + ' and the area is ' + s * s + '.',
      check: function () { var D = s * Math.SQRT2; return D * D / 2; }
    };
    if (k === 1) return {
      stem: 'What is the area of an equilateral triangle with sides of length ' + 2 * s + '?', right: S(s * s, 3),
      wrong: [[2 * s * s, 'That uses the side as the height. The height is a little shorter.'], [S(2 * s * s, 3), 'That forgets the ½.'], S(s, 3), S(s * s, 2), S(4 * s * s, 3)],
      explain: 'Drop a height to make two 30-60-90 triangles with sides ' + s + ', ' + S(s, 3).h + ' and ' + 2 * s + '. The area is ½ × ' + 2 * s + ' × ' + S(s, 3).h + ' = ' + S(s * s, 3).h + '.',
      check: function () { var a = 2 * s, h = 3 * a / 2; return Math.sqrt(h * Math.pow(h - a, 3)); }
    };
    return {
      stem: 'In a right triangle with angles of 30°, 60° and 90°, the longest side is ' + 2 * s + '. What is the length of the side opposite the 60° angle?', right: S(s, 3),
      wrong: [[s, 'That side is opposite the 30° angle.'], [S(s, 2), '√2 belongs to the 45-45-90 triangle.'], S(2 * s, 3), S(s, 5)],
      explain: 'The sides of a 30-60-90 triangle are in the ratio 1 : √3 : 2. The hypotenuse is ' + 2 * s + ', so the short leg is ' + s + ' and the other is ' + S(s, 3).h + '.',
      check: function () { return Math.sqrt(4 * s * s - s * s); }
    };
  } });

  gen('tri.third', { skill: 'triangles', fmt: 'num', d: [2], make: function (r) {
    var a = r.int(3, 12), b = a + r.int(0, 9);
    return {
      stem: 'Two sides of a triangle have lengths ' + a + ' and ' + b + '. If the length of the third side is an integer, how many different values could it have?', right: 2 * a - 1,
      explain: 'The third side must be longer than the difference, ' + (b - a) + ', and shorter than the sum, ' + (a + b) + '. The integers from ' + (b - a + 1) + ' to ' + (a + b - 1) + ' number ' + (2 * a - 1) + '.',
      check: function () { var c = 0; for (var t = 1; t < 100; t++) if (a + b > t && a + t > b && b + t > a) c++; return c; }
    };
  } });

  gen('tri.angles', { skill: 'triangles', fmt: 'num', d: [1, 2], make: function (r) {
    var A = r.int(10, 55) * 2, base = (180 - A) / 2;
    return {
      stem: 'In the figure, ' + v('AB') + ' = ' + v('AC') + ' and ' + v('B') + ', ' + v('C') + ' and ' + v('D') + ' lie on a straight line. What is the value of ' + v('x') + '?<p class="aside">Figure not drawn to scale.</p>',
      fig: F.isosceles(A + '°', 'x°'), right: 180 - base,
      explain: 'Equal sides face equal angles, so angles ' + v('B') + ' and ' + v('C') + ' are each (180 \u2212 ' + A + ') ÷ 2 = ' + base + '°. The angle marked ' + v('x') + ' lies beside angle ' + v('C') + ' on a straight line: 180 \u2212 ' + base + ' = ' + (180 - base) + '.',
      check: function () { return A + base; }
    };
  } });

  gen('tri.similar', { skill: 'triangles', fmt: 'one', d: [2, 3], make: function (r) {
    var p = r.int(1, 4), q = r.int(1, 4), u = r.int(1, 3), T = p + q, area = p * p * u, big = T * T * u;
    var ad = p * 2, db = q * 2;
    return {
      stem: v('DE') + ' is parallel to ' + v('BC') + ', ' + v('AD') + ' = ' + ad + ' and ' + v('DB') + ' = ' + db + '. If the area of triangle ' + v('ADE') + ' is ' + area + ', what is the area of triangle ' + v('ABC') + '?<p class="aside">Figure not drawn to scale.</p>', fig: F.similar(ad, db),
      right: big, step: p + 1,
      wrong: [[Q(area * T, p), 'Areas scale with the <em>square</em> of the side ratio.'], [Q(area * q * q, p * p), 'Compare ' + v('AD') + ' with the whole of ' + v('AB') + ', not with ' + v('DB') + '.'], [big - area, 'That is only the part below ' + v('DE') + '.'], big + area],
      explain: 'The triangles are similar. ' + v('AB') + ' = ' + ad + ' + ' + db + ' = ' + (ad + db) + ', so the sides are in the ratio ' + p / GRE.gcd(p, T) + ' : ' + T / GRE.gcd(p, T) + ' and the areas in the ratio of the squares. The area is ' + area + ' × (' + (ad + db) + '/' + ad + ')² = ' + big + '.',
      check: function () { return area * Math.pow((ad + db) / ad, 2); }
    };
  } });

  gen('tri.qc', { skill: 'triangles', fmt: 'qc', d: [2, 3], make: function (r) {
    var a = r.int(3, 9), b = r.int(3, 9), k = r.int(0, 3), tri = 'Two sides of a triangle have lengths ' + a + ' and ' + b;
    var area = function (deg) { return a * b / 2 * Math.sin(deg * Math.PI / 180); };
    return [
      { cond: tri + '.', a: 'The area of the triangle', b: n(a * b / 2), right: 'D', explain: 'The area is largest when the two sides meet at 90°, and that largest value is ½ × ' + a + ' × ' + b + ' = ' + n(a * b / 2) + '. Nothing says whether the angle is 90°, so A may equal B or fall below it.', sample: function (z) { return [area(z.chance(0.2) ? 90 : z.int(5, 175)), a * b / 2]; } },
      { cond: tri + ', and the angle between them is greater than 90°.', a: 'The area of the triangle', b: n(a * b / 2), right: 'B', explain: 'With one side as the base, the height is greatest when the sides meet at 90°. Past 90° the triangle leans over and the height drops, so the area is below ½ × ' + a + ' × ' + b + '.', sample: function (z) { return [area(z.int(91, 178)), a * b / 2]; } },
      { cond: tri + '.', a: 'The perimeter of the triangle', b: 2 * (a + b), right: 'B', explain: 'The third side must be shorter than ' + a + ' + ' + b + ' = ' + (a + b) + '. So the perimeter is less than ' + (a + b) + ' + ' + (a + b) + '.', sample: function (z) { return [a + b + z.real(Math.abs(a - b) + 0.01, a + b - 0.01), 2 * (a + b)]; } },
      { cond: 'In triangle ' + v('PQR') + ', angle ' + v('P') + ' measures ' + (60 + a) + '° and angle ' + v('Q') + ' measures ' + (60 - b) + '°.', a: 'The length of ' + v('PR'), b: 'The length of ' + v('QR'), right: 'B', explain: 'In any triangle the longer side faces the larger angle. ' + v('QR') + ' faces ' + v('P') + ', the larger angle, and ' + v('PR') + ' faces ' + v('Q') + '.', sample: function (z) { var R = z.real(1, 9), s = function (t) { return Math.sin(t * Math.PI / 180) * R; }; return [s(60 - b), s(60 + a)]; } }
    ][k];
  } });

  /* ----- Circles ----- */
  gen('cir.sector', { skill: 'circles', fmt: 'one', d: [1, 2], make: function (r) {
    var deg = r.pick([30, 45, 60, 72, 90, 120, 135, 150]), R = r.int(3, 12), arc = r.chance(0.5), g = GRE.gcd(deg, 360), p = deg / g, q = 360 / g;
    return {
      stem: 'The shaded sector has a central angle of ' + deg + '°. What is ' + (arc ? 'the length of the curved edge of the sector' : 'the area of the sector') + '?', fig: F.sector(deg, String(R)),
      right: arc ? PI(2 * R * p, q) : PI(R * R * p, q),
      wrong: [[arc ? PI(R * R * p, q) : PI(2 * R * p, q), arc ? 'That is the area of the sector.' : 'That is the length of the arc.'], [arc ? PI(R * p, q) : PI(2 * R * R * p, q), arc ? 'The circumference is 2π' + v('r') + ', not π' + v('r') + '.' : 'The area of a circle is π' + v('r') + '², with no 2.'], arc ? PI(2 * R) : PI(R * R), PI(R * R * p + 1, q), PI(2 * R * p + 3, q), PI(R + 1)],
      explain: 'The sector is ' + deg + '/360 = ' + Q(deg, 360).h + ' of the circle. The whole ' + (arc ? 'circumference is 2π × ' + R + ' = ' + 2 * R + 'π' : 'area is π × ' + R + '² = ' + R * R + 'π') + ', so the answer is ' + (arc ? PI(2 * R * p, q) : PI(R * R * p, q)).h + '.',
      check: function () { var t = deg * Math.PI / 180; return arc ? R * t : R * R * t / 2; }
    };
  } });

  gen('cir.square', { skill: 'circles', fmt: 'one', d: [2, 3], make: function (r, d) {
    var s = r.int(2, 8) * 2, h = s / 2, inside = d === 2;
    var diff = function (a, b) { return GRE.val(n(a) + ' \u2212 ' + (b === 1 ? '' : n(b)) + 'π', a - b * Math.PI); }, dif2 = function (b, a) { return GRE.val((b === 1 ? '' : n(b)) + 'π \u2212 ' + n(a), b * Math.PI - a); };
    if (inside) return {
      stem: 'A circle is inscribed in a square with sides of length ' + s + '. What is the area of the shaded region?', fig: F.circleSquare(true, s), right: diff(s * s, h * h), noFill: true, mix: true,
      wrong: [[diff(s * s, s * s / 2), ''], [diff(4 * s, s), 'That mixes a perimeter and a circumference.'], [diff(s * s, s), 'That subtracts the circumference, not the area.'], dif2(s * s, s * s), diff(s * s, h), diff(2 * s * s, h * h), diff(s * s, 2 * h * h)].filter(function (w) { return w[1] !== ''; }),
      explain: 'Square minus circle. The circle is as wide as the square, so its radius is ' + h + '. That gives ' + s + '² \u2212 π × ' + h + '² = ' + diff(s * s, h * h).h + '.',
      check: function () { return s * s - Math.PI * Math.pow(s / 2, 2); }
    };
    return {
      stem: 'A square with sides of length ' + s + ' is inscribed in a circle. What is the area of the shaded region?', fig: F.circleSquare(false, s), right: dif2(s * s / 2, s * s), noFill: true, mix: true,
      wrong: [[dif2(s * s, s * s), 'The radius is half the diagonal of the square.'], [dif2(2 * s * s, s * s), 'That uses the whole diagonal as the radius.'], dif2(s * s / 2, 4 * s), dif2(s * s / 2, s), diff(s * s, h)],
      explain: 'The diagonal of the square is the diameter of the circle: ' + S(s, 2).h + '. The radius is ' + S(h, 2).h + ', so the area of the circle is ' + n(s * s / 2) + 'π. Subtract the square, ' + s * s + '.',
      check: function () { return Math.PI * Math.pow(Math.hypot(s, s) / 2, 2) - s * s; }
    };
  } });

  gen('cir.qc', { skill: 'circles', fmt: 'qc', d: [2], make: function (r) {
    var k = r.int(0, 2), R = v('r'), cond = 'A circle has radius ' + R;
    var A = 'The area of the circle, in square inches', B = 'The circumference of the circle, in inches', f = function (t) { return [Math.PI * t * t, 2 * Math.PI * t]; };
    return [
      { cond: cond + ' inches, where ' + R + ' &gt; ' + r.pick([2, 3]) + '.', a: A, b: B, right: 'A', explain: 'Compare π' + R + '² with 2π' + R + '. Dividing both by π' + R + ' leaves ' + R + ' against 2, and here ' + R + ' is greater than 2.', sample: function (z) { return f(z.real(3.01, 40)); } },
      { cond: cond + ' inches.', a: A, b: B, right: 'D', explain: 'Dividing π' + R + '² and 2π' + R + ' by π' + R + ' leaves ' + R + ' against 2. The radius could be below 2, equal to 2 or above it.', sample: function (z) { return f(z.real(0.1, 6)); } },
      { cond: 'A circle and a square have equal perimeters.', a: 'The area of the circle', b: 'The area of the square', right: 'A', explain: 'For a fixed perimeter, a circle encloses the most area. Check with 4π: the circle has radius 2 and area 4π, about 12.6. The square has side π and area π², about 9.9.', sample: function (z) { var P = z.real(1, 90); return [P * P / (4 * Math.PI), P * P / 16]; } }
    ][k];
  } });

  gen('cir.semi', { skill: 'circles', fmt: 'num', d: [2], make: function (r) {
    var A = r.int(20, 65), k = r.chance(0.5);
    return {
      stem: v('AB') + ' is a diameter of the circle with center ' + v('O') + ', and ' + v('C') + ' lies on the circle. What is the measure, in degrees, of angle ' + (k ? v('ABC') : v('COB')) + '?<p class="aside">Figure not drawn to scale.</p>', fig: F.semicircle(A + '°'), post: '°', right: k ? 90 - A : 2 * A,
      explain: k ? 'An angle inscribed in a semicircle is a right angle, so angle ' + v('C') + ' is 90°. That leaves 180 \u2212 90 \u2212 ' + A + ' = ' + (90 - A) + '° for angle ' + v('B') + '.' : v('OA') + ' and ' + v('OC') + ' are both radii, so triangle ' + v('AOC') + ' has two angles of ' + A + '°. Angle ' + v('COB') + ' is its exterior angle: ' + A + ' + ' + A + ' = ' + 2 * A + '°. A central angle is always twice the inscribed one.',
      check: function () { var t = 2 * A * Math.PI / 180, C = [Math.cos(t), Math.sin(t)]; return k ? Math.atan2(C[1], 1 - C[0]) * 180 / Math.PI : Math.atan2(C[1], C[0]) * 180 / Math.PI; }
    };
  } });

  gen('cir.scale', { skill: 'circles', fmt: 'one', d: [1, 2], make: function (r) {
    var p = r.pick([10, 20, 30, 40, 50, 60, 100]), sh = r.pick([['radius of a circle', 'circumference'], ['side of a square', 'perimeter'], ['diameter of a circle', 'circumference'], ['side of an equilateral triangle', 'perimeter']]), wd = sh[0].split(' of ')[0], P = function (t) { return GRE.val(M.pct(t), t); }, right = 2 * p + p * p / 100;
    return {
      stem: 'If the ' + sh[0] + ' increases by ' + p + '%, by what percent does its area increase?', right: P(right), wrap: P, step: 6,
      wrong: [[P(p), 'That is the change in the ' + sh[1] + '. Area grows with the square of the ' + wd + '.'], [P(2 * p), 'Close, but squaring also compounds the change.'], [P(100 + right), 'That is the new area as a percent of the old, not the increase.'], P(p * p / 100)],
      explain: 'The ' + wd + ' is multiplied by ' + n(1 + p / 100) + ', so the area is multiplied by ' + n(1 + p / 100) + '² = ' + n(1 + right / 100) + '. That is an increase of ' + M.pct(right) + '.',
      check: function () { var a = Math.PI * 49, R = 7 * (1 + p / 100); return (Math.PI * R * R - a) / a * 100; }
    };
  } });

  /* ----- Polygons and solids ----- */
  gen('sol.box', { skill: 'solids', fmt: 'num', d: [1, 2], make: function (r, d) {
    var a = r.int(2, 8), b = r.int(2, 9), c = r.int(2, 9), V = a * b * c;
    if (d === 1) return {
      stem: 'A closed rectangular box measures ' + a + ' by ' + b + ' by ' + c + ' inches. What is its total surface area, in square inches?', right: 2 * (a * b + b * c + a * c),
      explain: 'There are three pairs of matching faces: 2(' + a + ' × ' + b + ' + ' + b + ' × ' + c + ' + ' + a + ' × ' + c + ') = 2 × ' + (a * b + b * c + a * c) + ' = ' + 2 * (a * b + b * c + a * c) + '.',
      check: function () { return (a + 1) * (b + 1) * (c + 1) * 2 - 2 * V - 2 * (a + b + c) - 2; }
    };
    return {
      stem: 'A rectangular tank has a base measuring ' + a + ' feet by ' + b + ' feet and holds ' + V + ' cubic feet of water when full. Half of the water is drained. How many feet deep is the water that remains?', right: c / 2,
      explain: 'Full depth is ' + V + ' ÷ (' + a + ' × ' + b + ') = ' + c + ' feet. The base has not changed, so half the water means half the depth: ' + n(c / 2) + '.',
      check: function () { return V / 2 / (a * b); }
    };
  } });

  gen('sol.pour', { skill: 'solids', fmt: 'one', d: [2], make: function (r) {
    var t = r.pick([[2, 4], [3, 6], [2, 6], [4, 6], [3, 9], [4, 8], [6, 9], [2, 8]]), a = t[0], b = t[1], h = r.int(2, 5) * 4 * (b === 9 || b === 6 ? 9 : 4) / 4, R = Q(a * a * h, b * b);
    return {
      stem: 'A cylindrical glass with radius ' + a + ' inches is filled with water to a height of ' + h + ' inches. All the water is poured into an empty cylindrical bowl with radius ' + b + ' inches. How many inches deep is the water in the bowl?', right: R,
      wrong: [[Q(a * h, b), 'Volume depends on the square of the radius, not the radius.'], [Q(b * b * h, a * a), 'A wider bowl should make the water shallower.'], Q(h, 2), Q(a * a * h, b * b * 2), h],
      explain: 'The volume stays the same: π × ' + a + '² × ' + h + ' = π × ' + b + '² × depth. So the depth is ' + a * a * h + ' ÷ ' + b * b + ' = ' + R.h + '.',
      check: function () { return Math.PI * a * a * h / (Math.PI * b * b); }
    };
  } });

  gen('sol.polygon', { skill: 'solids', fmt: 'one', d: [1, 2], make: function (r, d) {
    var N = r.pick([5, 6, 8, 9, 10, 12, 15, 18, 20]), ang = 180 - 360 / N;
    if (d === 1) return {
      stem: 'What is the sum, in degrees, of the interior angles of a polygon with ' + N + ' sides?', right: (N - 2) * 180, step: 180,
      wrong: [[N * 180, 'Two triangles too many.'], [360, 'That is the sum of the <em>exterior</em> angles.'], (N - 1) * 180, (N - 3) * 180],
      explain: 'Draw every diagonal from one corner. They cut the shape into ' + (N - 2) + ' triangles, each worth 180°: ' + (N - 2) + ' × 180 = ' + n((N - 2) * 180) + '.',
      check: function () { return N * 180 - 360; }
    };
    return {
      stem: 'Each interior angle of a regular polygon measures ' + ang + '°. How many sides does the polygon have?', right: N, wrong: [N - 1, N + 1, N + 2, N - 2, N + 3],
      explain: 'Use the exterior angle, 180 \u2212 ' + ang + ' = ' + (180 - ang) + '°. All the exterior angles make one full turn, so there are 360 ÷ ' + (180 - ang) + ' = ' + N + ' sides.',
      check: function () { for (var t = 3; t < 99; t++) if (Math.abs((t - 2) * 180 / t - ang) < 1e-9) return t; }
    };
  } });

  gen('sol.painted', { skill: 'solids', fmt: 'num', d: [3], make: function (r) {
    var N = r.int(3, 8), k = r.int(0, 2), m = N - 2, right = [m * m * m, 6 * m * m, 12 * m][k];
    return {
      stem: 'A wooden cube with edges ' + N + ' inches long is painted on all six faces and then cut into 1-inch cubes. How many of the small cubes have ' + ['no paint on them', 'paint on exactly one face', 'paint on exactly two faces'][k] + '?', right: right,
      explain: ['The unpainted ones form a cube inside the skin, ' + m + ' on each edge: ' + m + '³ = ' + right + '.', 'These sit in the middle of each face, away from the edges: 6 faces × ' + m + '² = ' + right + '.', 'These sit along the edges, not counting the corners: 12 edges × ' + m + ' = ' + right + '.'][k],
      check: function () { var c = 0, e = function (t) { return (t === 0) + (t === N - 1); }; for (var i = 0; i < N; i++) for (var j = 0; j < N; j++) for (var l = 0; l < N; l++) if (e(i) + e(j) + e(l) === k) c++; return c; }
    };
  } });

  gen('sol.qc', { skill: 'solids', fmt: 'qc', d: [2, 3], make: function (r) {
    var s = r.int(4, 10), k = r.int(0, 3), P = 4 * s, rect = 'A rectangle has a perimeter of ' + P + '.', A = 'The area of the rectangle';
    var f = function (B) { return function (z) { var L = z.real(0.05, 2 * s - 0.05); return [L * (2 * s - L), B]; }; };
    return [
      { cond: rect, a: A, b: s * s + r.int(1, 6), right: 'B', explain: 'For a fixed perimeter the square has the most area. Here that is ' + s + ' × ' + s + ' = ' + s * s + ', which is still below Quantity B.', sample: f(s * s + 1) },
      { cond: rect, a: A, b: s * s - 1, right: 'D', explain: 'The area can be as large as ' + s * s + ' (a square) or close to 0 (a long, thin strip).', sample: f(s * s - 1) },
      { cond: 'A cube and a sphere each have a width of ' + s + ' at their widest: the edge of the cube and the diameter of the sphere are both ' + s + '.', a: 'The volume of the cube', b: 'The volume of the sphere', right: 'A', explain: 'You do not need the formula. The sphere fits inside the cube with room to spare at the corners.', sample: function () { return [s * s * s, Math.PI * s * s * s / 6]; } },
      { cond: 'The length of a rectangle is increased by ' + s * 5 + '% and its width is decreased by ' + s * 5 + '%.', a: 'The area of the original rectangle', b: 'The area of the new rectangle', right: 'A', explain: 'The new area is ' + n(1 + s / 20) + ' × ' + n(1 - s / 20) + ' = ' + n((1 + s / 20) * (1 - s / 20)) + ' of the old one, whatever the sides were.', sample: function (z) { var a = z.real(1, 9), b = z.real(1, 9); return [a * b, a * (1 + s / 20) * b * (1 - s / 20)]; } }
    ][k];
  } });
})(typeof window !== 'undefined' ? window : globalThis);
