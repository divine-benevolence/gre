/* SVG figures for geometry and data questions. Colours come from CSS classes. */
(function (root) {
  'use strict';
  var GRE = root.GRE, F = GRE.F = {};
  function svg(w, h, body, label, cls) {
    return '<svg class="fig ' + (cls || '') + '" viewBox="0 0 ' + w + ' ' + h + '" style="max-width:' + w + 'px" role="img" aria-label="' + label + '">' + body + '</svg>';
  }
  function t(x, y, s, cls, anchor) { return '<text x="' + x + '" y="' + y + '" class="' + (cls || 'lab') + '" text-anchor="' + (anchor || 'middle') + '">' + s + '</text>'; }
  function poly(p, cls) { return '<polygon class="' + (cls || 'shape') + '" points="' + p.map(function (q) { return q.join(','); }).join(' ') + '"/>'; }
  function line(a, b, cls) { return '<line class="' + (cls || 'stroke') + '" x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '"/>'; }
  F.svg = svg; F.text = t; F.poly = poly; F.line = line;

  F.rightTriangle = function (base, height, hyp) { // labels, '' to omit
    return svg(260, 170, poly([[50, 140], [220, 140], [50, 30]]) + '<path class="stroke" d="M50 126h14v14"/>' + t(135, 160, base) + t(36, 89, height, 'lab', 'end') + t(146, 76, hyp, 'lab', 'start'),
      'Right triangle. Base ' + (base || 'not labelled') + ', height ' + (height || 'not labelled') + ', hypotenuse ' + (hyp || 'not labelled'));
  };
  F.isosceles = function (top, ext) {
    return svg(300, 180, poly([[60, 145], [180, 145], [120, 25]]) + line([180, 145], [280, 145]) + '<path class="stroke" d="M86 82l10 5M154 82l-10 5"/>' +
      t(120, 17, 'A') + t(52, 162, 'B') + t(178, 164, 'C') + t(286, 141, 'D') + t(120, 62, top) + t(206, 137, ext),
      'Triangle ABC with AB equal to AC, angle A equal to ' + top + ', and side BC extended through C to D');
  };
  F.similar = function (ad, db) {
    return svg(280, 200, poly([[30, 175], [250, 175], [110, 25]]) + line([70, 100], [180, 100]) + t(110, 17, 'A') + t(60, 97, 'D', 'lab', 'end') + t(190, 97, 'E', 'lab', 'start') + t(20, 188, 'B') + t(260, 188, 'C') + t(82, 62, ad, 'lab', 'end') + t(42, 140, db, 'lab', 'end'),
      'Triangle ABC with D on AB and E on AC. DE is parallel to BC. AD is ' + ad + ' and DB is ' + db);
  };
  F.sector = function (deg, label) {
    var a = deg * Math.PI / 180, R = 75, cx = 110, cy = 95, ex = cx + R * Math.cos(a), ey = cy - R * Math.sin(a);
    return svg(220, 190, '<circle class="shape" cx="' + cx + '" cy="' + cy + '" r="' + R + '"/><path class="shade" d="M' + cx + ' ' + cy + 'L' + (cx + R) + ' ' + cy + 'A' + R + ' ' + R + ' 0 ' + (deg > 180 ? 1 : 0) + ' 0 ' + ex.toFixed(1) + ' ' + ey.toFixed(1) + 'Z"/>' + t(cx + 38, cy + 18, label) + '<circle class="dot" cx="' + cx + '" cy="' + cy + '" r="3"/>',
      'Circle with radius ' + label + ' and a shaded sector with a central angle of ' + deg + ' degrees');
  };
  F.circleSquare = function (inside, label) { // inside: the circle sits in the square
    if (inside) return svg(200, 200, '<rect class="shade" x="25" y="20" width="150" height="150"/><circle class="hole" cx="100" cy="95" r="75"/>' + t(100, 190, label), 'Circle inside a square of side ' + label + ', touching all four sides. The corners are shaded');
    return svg(200, 200, '<circle class="shade" cx="100" cy="100" r="85"/><rect class="hole" x="39.9" y="39.9" width="120.2" height="120.2"/>' + t(100, 151, label), 'Square of side ' + label + ' inside a circle, with its corners on the circle. The area between them is shaded');
  };
  F.semicircle = function (ang) {
    return svg(260, 200, '<circle class="shape" cx="130" cy="100" r="80"/>' + poly([[50, 100], [210, 100], [160, 26]], 'shape') + t(38, 104, 'A') + t(222, 104, 'B') + t(166, 16, 'C') + t(88, 95, ang) + '<circle class="dot" cx="130" cy="100" r="3"/>' + t(130, 118, 'O'),
      'Triangle ABC drawn in a circle with center O. AB is a diameter, C is on the circle, and angle A is ' + ang);
  };

  /* Grouped columns: rows [label, a, b], two named series */
  F.columns = function (title, unit, names, rows) {
    var W = 560, H = 300, L = 44, B = 46, T = 20, max = Math.ceil(Math.max.apply(0, rows.map(function (r) { return Math.max(r[1], r[2]); })) / 20) * 20;
    var ph = H - T - B, pw = W - L - 10, step = pw / rows.length, s = '', y = function (v) { return T + ph - v / max * ph; };
    for (var g = 0; g <= max; g += 10) s += '<line class="' + (g ? 'grid' : 'base') + '" x1="' + L + '" x2="' + (W - 10) + '" y1="' + y(g) + '" y2="' + y(g) + '"/>' + (g % 20 ? '' : t(L - 8, y(g) + 4, g, 'tick', 'end'));
    rows.forEach(function (r, i) {
      var c = L + step * (i + 0.5);
      [1, 2].forEach(function (k) {
        var x = c + (k === 1 ? -23 : 1), top = y(r[k]), h = T + ph - top;
        s += '<path class="s' + k + '" d="M' + x + ' ' + (T + ph) + 'v' + -(h - 3) + 'q0 -3 3 -3h16q3 0 3 3v' + (h - 3) + 'z"><title>' + names[k - 1] + ', ' + r[0] + '</title></path>';
      });
      s += t(c, H - 26, r[0], 'tick');
    });
    return '<figure class="chart"><figcaption><b>' + title + '</b> <span>' + unit + '</span></figcaption>' +
      '<div class="legend"><span><i class="k1"></i>' + names[0] + '</span><span><i class="k2"></i>' + names[1] + '</span></div>' +
      svg(W, H - 14, s, title + '. ' + rows.map(function (r) { return r[0] + ': ' + names[0] + ' ' + r[1] + ', ' + names[1] + ' ' + r[2]; }).join('; '), 'wide') + '</figure>';
  };
  F.table = function (title, head, rows) {
    return '<figure class="chart"><figcaption><b>' + title + '</b></figcaption><table class="data"><thead><tr>' + head.map(function (h) { return '<th scope="col">' + h + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) { return '<tr>' + r.map(function (c, i) { return i ? '<td>' + c + '</td>' : '<th scope="row">' + c + '</th>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></figure>';
  };
})(typeof window !== 'undefined' ? window : globalThis);
