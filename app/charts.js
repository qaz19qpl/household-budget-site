/* NestEgg charts: small hand-written SVG builders. No chart library
   is used; every bar is drawn from the numbers in data.js, so the
   charts work offline and stay tiny. All functions return an SVG
   string with a title and labelled values for screen readers. */
'use strict';

function escText(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function niceMax(v) {
  if (v <= 0) return 10;
  var p = Math.pow(10, Math.floor(Math.log10(v)));
  var n = v / p;
  var step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
  return step * p;
}

/* Horizontal bars, one row per item: label left, bar, value right.
   items: [{label, value, href}]. over: a label whose bar is drawn
   in the over-budget colour. */
function hbarChart(items, formatValue, over) {
  var max = 0;
  for (var i = 0; i < items.length; i++) max = Math.max(max, items[i].value);
  max = niceMax(max * 1.05);
  var rowH = 34, labelW = 130, valueW = 92, top = 8;
  var width = 660;
  var height = top + items.length * rowH + 8;
  var plotW = width - labelW - valueW;
  var out = [];
  out.push('<svg viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="Bar chart" class="chart">');
  for (var j = 0; j < items.length; j++) {
    var it = items[j];
    var y = top + j * rowH;
    var w = Math.max(2, it.value / max * plotW);
    var hot = over && it.label === over;
    var bar = hot ? '#b3402a' : '#2e7d4f';
    var label = escText(it.label);
    var row = '<text x="' + (labelW - 10) + '" y="' + (y + 19) + '" text-anchor="end" class="chart-label">' + label + '</text>'
      + '<rect x="' + labelW + '" y="' + (y + 5) + '" width="' + w.toFixed(1) + '" height="18" rx="3" fill="' + bar + '">'
      + '<title>' + label + ': ' + escText(formatValue(it.value)) + '</title></rect>'
      + '<text x="' + (labelW + w + 8) + '" y="' + (y + 19) + '" class="chart-value">' + escText(formatValue(it.value)) + '</text>';
    if (it.href) row = '<a href="' + escText(it.href) + '">' + row + '</a>';
    out.push('<g>' + row + '</g>');
  }
  out.push('</svg>');
  return out.join('');
}

/* Vertical bars, one column per item: value on top, label below.
   items: [{label, value}]. highlight: a label drawn in the accent. */
function vbarChart(items, formatValue, highlight) {
  var max = 0;
  for (var i = 0; i < items.length; i++) max = Math.max(max, items[i].value);
  max = niceMax(max * 1.05);
  var width = 660, height = 260, base = 220, top = 24;
  var slot = width / items.length;
  var barW = Math.min(64, slot * 0.55);
  var out = [];
  out.push('<svg viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="Column chart" class="chart">');
  out.push('<line x1="0" y1="' + base + '" x2="' + width + '" y2="' + base + '" stroke="#c9c2b4" stroke-width="1"/>');
  for (var j = 0; j < items.length; j++) {
    var it = items[j];
    var h = Math.max(2, it.value / max * (base - top));
    var x = j * slot + (slot - barW) / 2;
    var hot = highlight && it.label === highlight;
    var fill = hot ? '#b3402a' : '#2e7d4f';
    out.push('<g><rect x="' + x.toFixed(1) + '" y="' + (base - h).toFixed(1) + '" width="' + barW.toFixed(1)
      + '" height="' + h.toFixed(1) + '" rx="3" fill="' + fill + '"><title>' + escText(it.label) + ': '
      + escText(formatValue(it.value)) + '</title></rect>'
      + '<text x="' + (j * slot + slot / 2).toFixed(1) + '" y="' + (base - h - 6).toFixed(1)
      + '" text-anchor="middle" class="chart-value">' + escText(formatValue(it.value)) + '</text>'
      + '<text x="' + (j * slot + slot / 2).toFixed(1) + '" y="' + (base + 20) + '" text-anchor="middle" class="chart-label">'
      + escText(it.label) + '</text></g>');
  }
  out.push('</svg>');
  return out.join('');
}

/* A simple progress bar: value of max, in percent, with a label. */
function progressBar(value, max, label) {
  var p = max > 0 ? Math.min(100, Math.round(value / max * 100)) : 0;
  var over = value > max;
  return '<div class="progress" role="img" aria-label="' + escText(label) + ': ' + p + ' percent">'
    + '<div class="progress-fill' + (over ? ' over' : '') + '" style="width:' + Math.min(100, p) + '%"></div></div>';
}
