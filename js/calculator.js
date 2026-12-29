/* The on-screen calculator: four operations, brackets and square root, in the usual order of operations.
   Like the real one, it can send its result to a numeric-entry box. */
(function (root) {
  'use strict';
  var GRE = root.GRE, box, field, fresh = false;
  var KEYS = ['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '\u2212', '0', '.', '±', '+', '(', ')', '√', '='];

  GRE.calculate = function (src) {
    var s = src.replace(/\s|,/g, '').replace(/×/g, '*').replace(/÷/g, '/').replace(/\u2212/g, '-'), i = 0;
    function atom() {
      if (s[i] === '-') { i++; return -atom(); }
      if (s[i] === '√') { i++; return Math.sqrt(atom()); }
      if (s[i] === '(') { i++; var v = sum(); if (s[i] === ')') i++; return v; }
      var m = s.slice(i).match(/^(\d+\.?\d*|\.\d+)/); if (!m) return NaN;
      i += m[0].length; return parseFloat(m[0]);
    }
    function product() { var v = atom(); while (s[i] === '*' || s[i] === '/') { var o = s[i++], w = atom(); v = o === '*' ? v * w : v / w; } return v; }
    function sum() { var v = product(); while (s[i] === '+' || s[i] === '-') { var o = s[i++], w = product(); v = o === '+' ? v + w : v - w; } return v; }
    var out = sum();
    return i < s.length || !isFinite(out) ? null : Math.round(out * 1e8) / 1e8;
  };

  function press(k) {
    var v = field.value;
    if (k === '=') { if (!v) return; var r = GRE.calculate(v); field.value = r === null ? 'Error' : String(r).replace('-', '\u2212'); fresh = true; return; }
    if (k === 'C') { field.value = ''; fresh = false; return; }
    if (v === 'Error') v = '';
    if (k === '±') { field.value = v[0] === '\u2212' ? v.slice(1).replace(/^\((.*)\)$/, '$1') : v ? '\u2212' + (/^[\d.]+$/.test(v) ? v : '(' + v + ')') : '\u2212'; fresh = false; return; }
    if (fresh && /[\d.(√]/.test(k)) v = '';
    fresh = false; field.value = v + k;
  }

  GRE.calc = {
    toggle: function (open) {
      box = document.getElementById('calc');
      if (!box.firstChild) {
        box.innerHTML = '<div class="calc-top"><label class="sr" for="calcf">Calculation</label><input id="calcf" type="text" inputmode="none" autocomplete="off" spellcheck="false"><button type="button" data-k="C" aria-label="Clear">C</button></div><div class="keys">' +
          KEYS.map(function (k) { return '<button type="button" data-k="' + k + '"' + ({ '±': ' aria-label="Change sign"', '√': ' aria-label="Square root"' }[k] || '') + '>' + k + '</button>'; }).join('') +
          '</div><div class="calc-end"><button type="button" class="plain" data-send>Put in answer box</button><button type="button" class="plain" data-shut>Close</button></div>';
        field = box.querySelector('input');
        box.addEventListener('click', function (e) {
          var b = e.target.closest('button'); if (!b) return;
          if (b.dataset.k) press(b.dataset.k);
          if ('shut' in b.dataset) GRE.calc.toggle(false);
          if ('send' in b.dataset) { press('='); var a = document.getElementById('numeric'); if (a && !a.disabled && field.value !== 'Error') { a.value = field.value; a.dispatchEvent(new Event('input', { bubbles: true })); a.focus(); } }
        });
        field.addEventListener('keydown', function (e) {
          e.stopPropagation();
          if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); press('='); }
          else if (e.key === 'Escape') GRE.calc.toggle(false);
          else if (fresh && /^[\d.(]$/.test(e.key)) { field.value = ''; fresh = false; } else fresh = false;
        });
      }
      box.hidden = open === undefined ? !box.hidden : !open;
      box.querySelector('[data-send]').hidden = !document.getElementById('numeric');
      if (!box.hidden) field.focus();
    }
  };
})(window);
