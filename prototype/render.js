// ===== IRON EMPIRE (prototipo) - DIBUJO =====
// Todo se dibuja con código, en isométrico: x va hacia abajo-derecha, y hacia abajo-izquierda, z hacia arriba.

const TW = 64, TH = 32, ZH = 37;
var cv, cx, view = { s: 1, ox: 0, oy: 0, zoom: 1, px: 0, py: 0, w: 0, h: 0, dpr: 1 };
var clock = 0, fx = [], ghost = null, selected = null, reveal = 0;
var still = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

function P(x, y, z) { return [(x - y) * TW / 2, (x + y) * TH / 2 - (z || 0) * ZH]; }
var _sh = {};
function shade(c, f) {
  var k = c + f; if (_sh[k]) return _sh[k];
  var n = parseInt(c.slice(1), 16), t = f > 1 ? 255 : 0, a = f > 1 ? f - 1 : 1 - f;
  var m = function (v) { return Math.round(v + (t - v) * a); };
  return _sh[k] = 'rgb(' + m(n >> 16) + ',' + m(n >> 8 & 255) + ',' + m(n & 255) + ')';
}
function poly(c, pts, fill) { c.beginPath(); pts.forEach(function (p, i) { i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.closePath(); c.fillStyle = fill; c.fill(); }
function flat(c, x0, y0, x1, y1, fill, z) { poly(c, [P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)], fill); }
function box(c, x0, y0, z0, x1, y1, z1, col) {
  poly(c, [P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], shade(col, 0.86));
  poly(c, [P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)], shade(col, 0.68));
  poly(c, [P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], shade(col, 1.1));
}
function rod(c, a, b, w, col) { var p = P(a[0], a[1], a[2]), q = P(b[0], b[1], b[2]); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.stroke(); }
function can(c, x, y, z, r, h, col) {      // cilindro parado
  var a = P(x, y, z), b = P(x, y, z + h), rx = r * TW / 1.42, ry = rx / 2;
  var g = c.createLinearGradient(a[0] - rx, 0, a[0] + rx, 0); g.addColorStop(0, shade(col, 0.92)); g.addColorStop(0.35, shade(col, 1.08)); g.addColorStop(1, shade(col, 0.62));
  c.fillStyle = g; c.beginPath(); c.ellipse(a[0], a[1], rx, ry, 0, 0, Math.PI); c.ellipse(b[0], b[1], rx, ry, 0, Math.PI, 0, true); c.closePath(); c.fill();
  c.fillStyle = shade(col, 1.18); c.beginPath(); c.ellipse(b[0], b[1], rx, ry, 0, 0, 7); c.fill();
}
function disc(c, x, y, z, r, axis, th, col) {   // disco parado, con el eje sobre x o y
  for (var i = 0; i < 2; i++) {
    var o = i ? th / 2 : -th / 2, p = axis === 'x' ? P(x + o, y, z) : P(x, y + o, z), sx = axis === 'x' ? -TW / 2 : TW / 2;
    c.save(); c.transform(sx * r, TH / 2 * r, 0, -ZH * r, p[0], p[1]); c.beginPath(); c.arc(0, 0, 1, 0, 7); c.restore();
    c.fillStyle = shade(col, i ? 1 : 0.6); c.fill();
    if (i) { c.save(); c.transform(sx * r, TH / 2 * r, 0, -ZH * r, p[0], p[1]); c.beginPath(); c.arc(0, 0, 0.3, 0, 7); c.restore(); c.fillStyle = shade(col, 0.55); c.fill(); }
  }
}
function blob(c, x, y, r, a) { var p = P(x, y, 0); c.fillStyle = 'rgba(20,24,40,' + (a || 0.22) + ')'; c.beginPath(); c.ellipse(p[0], p[1], r * TW * 0.7, r * TH * 0.7, 0, 0, 7); c.fill(); }

// Orden del pintor entre cajas alineadas a los ejes: [x0,y0,z0,x1,y1,z1]
function before(a, b) {
  var e = 0.01, n = 0, m = 0;
  for (var i = 0; i < 3; i++) { if (a[i + 3] <= b[i] + e) n = 1; if (b[i + 3] <= a[i] + e) m = 1; }
  return n && !m;
}
function paintSort(list) {
  var out = [], mark = new Array(list.length).fill(0);
  list.sort(function (a, b) { return (a.b[0] + a.b[3] + a.b[1] + a.b[4]) - (b.b[0] + b.b[3] + b.b[1] + b.b[4]) || a.b[2] - b.b[2]; });
  function visit(i) { if (mark[i]) return; mark[i] = 1; for (var j = 0; j < list.length; j++) if (!mark[j] && before(list[j].b, list[i].b)) visit(j); out.push(list[i]); }
  for (var i = 0; i < list.length; i++) visit(i);
  return out;
}

// ===== Máquinas =====
// Cada una es una lista de piezas en coordenadas propias (u, v, z); se acomoda sola según la rotación.
const FINISH = [
  { f: '#8d6a52', p: '#7d5b4b', d: '#5d5550', a: '#a3835f' },   // usada: óxido y cuerina gastada
  { f: '#c8372d', p: '#2b2f3a', d: '#3a3f4b', a: '#f2b91d' },   // nueva: esmalte rojo
  { f: '#eef1f2', p: '#17507f', d: '#f2b91d', a: '#17b2a4' }    // profesional: blanco, azul y discos de color
];
function B(u0, v0, z0, u1, v1, z1, c) { return { t: 'b', b: [u0, v0, z0, u1, v1, z1], c: c }; }
function C(u, v, z, r, h, c) { return { t: 'c', b: [u - r, v - r, z, u + r, v + r, z + h], p: [u, v, z, r, h], c: c }; }
function D(u, v, z, r, ax, th, c) { var a = ax === 'u'; return { t: 'd', b: a ? [u - th / 2, v - r, z - r, u + th / 2, v + r, z + r] : [u - r, v - th / 2, z - r, u + r, v + th / 2, z + r], p: [u, v, z, r, ax, th], c: c }; }
function N(a, b, w, c) { return { t: 'n', b: [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.max(a[2], b[2])], p: [a, b], w: w, c: c }; }

function parts(it, busy, t) {
  var k = FINISH[it.lvl - 1], o = [], i, sw = busy ? Math.sin(t * 7) : 0;
  switch (it.type) {
    case 'mat': o.push(B(0.15, 0.2, 0, 1.85, 0.8, 0.07, ['#6f86a8', '#e0526b', '#17b2a4'][it.lvl - 1]), B(0.15, 0.2, 0.07, 0.5, 0.8, 0.1, ['#5c7191', '#f07d90', '#f2b91d'][it.lvl - 1])); break;
    case 'dumbbell':
      o.push(B(0.12, 0.08, 0, 0.2, 0.34, 0.75, k.f), B(1.8, 0.08, 0, 1.88, 0.34, 0.75, k.f), B(0.2, 0.08, 0.26, 1.8, 0.34, 0.32, k.f), B(0.2, 0.08, 0.6, 1.8, 0.3, 0.66, k.f));
      for (i = 0; i < 5; i++) { o.push(D(0.38 + i * 0.31, 0.16, 0.74, 0.1, 'v', 0.07, k.d), D(0.38 + i * 0.31, 0.3, 0.74, 0.1, 'v', 0.07, k.d)); if (i < 4) o.push(D(0.5 + i * 0.33, 0.34, 0.42, 0.12, 'v', 0.08, i % 2 ? k.d : k.a)); }
      break;
    case 'bench':
      o.push(B(0.3, 0.42, 0, 0.38, 0.58, 0.3, k.f), B(1.3, 0.42, 0, 1.38, 0.58, 0.3, k.f), B(0.2, 0.34, 0.3, 1.45, 0.66, 0.4, k.p), B(0.42, 0.06, 0, 0.5, 0.14, 0.95, k.f), B(0.42, 0.86, 0, 0.5, 0.94, 0.95, k.f));
      if (!busy) o.push(N([0.46, -0.1, 0.98], [0.46, 1.1, 0.98], 2.6, '#c9ced4'), D(0.46, -0.02, 0.98, 0.24, 'v', 0.1, k.d), D(0.46, 1.02, 0.98, 0.24, 'v', 0.1, k.d));
      break;
    case 'bike':
      o.push(B(0.15, 0.4, 0, 0.85, 0.6, 0.07, k.f), D(0.26, 0.5, 0.3, 0.23, 'v', 0.1, k.d), B(0.6, 0.45, 0.07, 0.68, 0.55, 0.62, k.f), B(0.52, 0.38, 0.62, 0.8, 0.62, 0.7, k.p), B(0.22, 0.45, 0.45, 0.3, 0.55, 0.92, k.f), N([0.26, 0.28, 0.95], [0.26, 0.72, 0.95], 3, '#2b2f3a'));
      if (it.lvl > 1) o.push(B(0.18, 0.4, 0.97, 0.22, 0.6, 1.12, '#22303c'));
      break;
    case 'rack':
      [[0.12, 0.3], [0.12, 1.62], [0.8, 0.3], [0.8, 1.62]].forEach(function (p) { o.push(B(p[0], p[1], 0, p[0] + 0.08, p[1] + 0.08, 1.75, k.f)); });
      o.push(B(0.12, 0.38, 1.67, 0.2, 1.62, 1.75, k.f), B(0.8, 0.38, 1.67, 0.88, 1.62, 1.75, k.f), B(0.2, 0.3, 1.67, 0.8, 0.38, 1.75, k.f), B(0.2, 1.62, 1.67, 0.8, 1.7, 1.75, k.f));
      if (it.lvl > 1) o.push(B(0.22, 0.42, 0, 0.78, 1.58, 0.03, k.a));
      if (!busy) o.push(N([0.46, 0.12, 1.15], [0.46, 1.88, 1.15], 2.6, '#c9ced4'), D(0.46, 0.18, 1.15, 0.28, 'v', 0.1, k.d), D(0.46, 1.82, 1.15, 0.28, 'v', 0.1, k.d));
      break;
    case 'bag':
      o.push(B(0.1, 0.3, 0, 0.5, 0.7, 0.06, k.f), B(0.12, 0.45, 0.06, 0.22, 0.55, 1.85, k.f), B(0.22, 0.46, 1.77, 0.72, 0.54, 1.85, k.f), N([0.66, 0.5, 1.77], [0.66 - sw * 0.03, 0.5, 1.5], 1.6, '#9aa0a8'), C(0.66 - sw * 0.06, 0.5, 0.55, 0.17, 0.95, ['#8c5a44', '#c8372d', '#17507f'][it.lvl - 1]), C(0.66 - sw * 0.06, 0.5, 1.05, 0.175, 0.12, k.a));
      break;
    case 'treadmill':
      o.push(B(0.25, 0.18, 0, 1.85, 0.82, 0.14, k.f), B(0.4, 0.27, 0.14, 1.8, 0.73, 0.16, '#2b2f3a'), B(0.25, 0.18, 0.14, 0.33, 0.26, 1.05, k.f), B(0.25, 0.74, 0.14, 0.33, 0.82, 1.05, k.f), B(0.2, 0.18, 1.02, 0.38, 0.82, 1.12, k.p), B(0.22, 0.32, 1.12, 0.27, 0.68, 1.36, '#22303c'));
      if (busy) for (i = 0; i < 4; i++) { var bx = 0.45 + ((i * 0.33 + t * 1.6) % 1.32); o.push(B(bx, 0.27, 0.16, bx + 0.05, 0.73, 0.165, '#59606e')); }
      break;
    case 'cable':
      var h = busy ? 0.5 + 0.4 * (0.5 + 0.5 * Math.sin(t * 2.6)) : 0.15;
      o.push(B(0.1, 0.25, 0, 0.5, 0.75, 0.08, k.f), B(0.12, 0.28, 0.08, 0.2, 0.36, 1.95, k.f), B(0.12, 0.64, 0.08, 0.2, 0.72, 1.95, k.f), B(0.12, 0.38, h, 0.3, 0.62, h + 0.5, k.d), B(0.12, 0.28, 1.95, 0.9, 0.72, 2.03, k.f), N([0.84, 0.5, 1.95], [0.84, 0.5, busy ? 2.0 - h : 1.55], 1.4, '#555b66'));
      if (!busy) o.push(N([0.84, 0.3, 1.55], [0.84, 0.7, 1.55], 3, '#c9ced4'));
      break;
    case 'legpress':
      var q = busy ? 0.12 * Math.sin(t * 2.4) : 0;
      o.push(B(0.2, 0.25, 0, 1.8, 0.75, 0.08, k.f), B(1.2, 0.3, 0.08, 1.7, 0.7, 0.36, k.p), B(1.62, 0.3, 0.36, 1.8, 0.7, 0.95, k.p), B(0.42 - q, 0.22, 0.4, 0.5 - q, 0.78, 1.05, k.f), D(0.3 - q, 0.16, 0.7, 0.27, 'v', 0.12, k.d), D(0.3 - q, 0.86, 0.7, 0.27, 'v', 0.12, k.d));
      break;
    case 'ring':
      o.push(B(0.05, 0.05, 0, 2.95, 2.95, 0.32, it.lvl > 1 ? '#17507f' : '#6d6a68'), B(0.2, 0.2, 0.32, 2.8, 2.8, 0.35, ['#cfc6b4', '#eef1f2', '#e9f4f2'][it.lvl - 1]));
      [[0.12, 0.12], [2.76, 0.12], [0.12, 2.76], [2.76, 2.76]].forEach(function (p, n) { o.push(B(p[0], p[1], 0.32, p[0] + 0.12, p[1] + 0.12, 1.25, n % 3 ? '#eef1f2' : '#c8372d')); });
      [0.65, 0.9, 1.15].forEach(function (z, n) { var c = ['#c8372d', '#eef1f2', '#3f7fc4'][n]; o.push(N([0.18, 0.18, z], [2.82, 0.18, z], 1.8, c), N([0.18, 0.18, z], [0.18, 2.82, z], 1.8, c), N([2.82, 0.18, z], [2.82, 2.82, z], 1.8, c), N([0.18, 2.82, z], [2.82, 2.82, z], 1.8, c)); });
      break;
    case 'plant': o.push(C(0.5, 0.5, 0, 0.2, 0.32, '#c9623f')); for (i = 0; i < 9; i++) { var an = i * 2.4, r = 0.12 + (i % 3) * 0.09; o.push({ t: 'leaf', b: [0.3, 0.3, 0.32 + i * 0.01, 0.7, 0.7, 0.4 + i * 0.01], p: [0.5 + Math.cos(an) * r, 0.5 + Math.sin(an) * r, 0.5 + (i % 4) * 0.13], c: i % 2 ? '#3f9a5c' : '#2f7d4c' }); } break;
    case 'water': o.push(B(0.32, 0.32, 0, 0.68, 0.68, 0.75, '#eef1f2'), B(0.68, 0.4, 0.42, 0.7, 0.6, 0.6, '#3f7fc4'), C(0.5, 0.5, 0.75, 0.15, 0.4, '#8fd0ee')); break;
    case 'fan':
      o.push(C(0.5, 0.5, 0, 0.22, 0.06, '#3a3f4b'), B(0.47, 0.47, 0.06, 0.53, 0.53, 0.95, '#9aa0a8'), { t: 'fan', b: [0.4, 0.2, 0.75, 0.6, 0.8, 1.35], p: [0.55, 0.5, 1.1, 0.3] }); break;
    case 'speaker': var bm = 1 + (R && R.open ? 0.06 * Math.abs(Math.sin(t * 6)) : 0); o.push(B(0.28, 0.28, 0, 0.72, 0.72, 1.2, '#2b2f3a'), { t: 'cone', b: [0.72, 0.28, 0, 0.74, 0.72, 1.2], p: [0.725, 0.5, 0.36, 0.17 * bm] }, { t: 'cone', b: [0.72, 0.28, 0, 0.74, 0.72, 1.2], p: [0.725, 0.5, 0.85, 0.12 * bm] }, { t: 'conev', b: [0.28, 0.72, 0, 0.72, 0.74, 1.2], p: [0.5, 0.725, 0.36, 0.17 * bm] }); break;
    case 'buffet':
      o.push(B(0.1, 0.15, 0, 1.9, 0.7, 0.72, '#17507f'), B(0.05, 0.1, 0.72, 1.95, 0.8, 0.8, '#eef1f2'), B(0.2, 0.25, 0.8, 0.7, 0.6, 1.15, '#bfe3ea'), C(1.0, 0.45, 0.8, 0.08, 0.28, '#c9ced4'), C(1.25, 0.42, 0.8, 0.07, 0.14, '#8a5a3c'), C(1.45, 0.5, 0.8, 0.07, 0.24, '#e0526b'), C(1.65, 0.42, 0.8, 0.07, 0.24, '#f2b91d')); break;
  }
  return o;
}
// caja/puntos propios -> mundo
function boxW(it, b) { var p = toWorld(it, b[0], b[1]), q = toWorld(it, b[3], b[4]); return [Math.min(p[0], q[0]), Math.min(p[1], q[1]), b[2], Math.max(p[0], q[0]), Math.max(p[1], q[1]), b[5]]; }
function drawPart(c, it, o) {
  var b = o.b, q, r = it.rot % 2;
  if (o.t === 'b') box(c, b[0], b[1], b[2], b[3], b[4], b[5], o.c);
  else if (o.t === 'c') { q = toWorld(it, o.p[0], o.p[1]); can(c, q[0], q[1], o.p[2], o.p[3], o.p[4], o.c); }
  else if (o.t === 'd') { q = toWorld(it, o.p[0], o.p[1]); disc(c, q[0], q[1], o.p[2], o.p[3], (o.p[4] === 'u') !== !!r ? 'x' : 'y', o.p[5], o.c); }
  else if (o.t === 'n') { var a = toWorld(it, o.p[0][0], o.p[0][1]), z = toWorld(it, o.p[1][0], o.p[1][1]); rod(c, [a[0], a[1], o.p[0][2]], [z[0], z[1], o.p[1][2]], o.w, o.c); }
  else if (o.t === 'leaf') { q = toWorld(it, o.p[0], o.p[1]); var s = P(q[0], q[1], o.p[2]); c.fillStyle = o.c; c.beginPath(); c.ellipse(s[0], s[1], 8, 5, (o.p[0] - 0.5) * 4, 0, 7); c.fill(); }
  else if (o.t === 'fan') {
    q = toWorld(it, o.p[0], o.p[1]); var f = P(q[0], q[1], o.p[2]); c.save(); c.transform((r ? 1 : -1) * TW / 2 * 0.32, TH / 2 * 0.32, 0, -ZH * 0.32, f[0], f[1]);
    c.fillStyle = 'rgba(238,241,242,.35)'; c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); c.rotate(clock * 14); c.fillStyle = '#3f7fc4';
    for (var i = 0; i < 3; i++) { c.rotate(2.094); c.beginPath(); c.ellipse(0.45, 0, 0.42, 0.2, 0, 0, 7); c.fill(); }
    c.restore(); c.save(); c.transform((r ? 1 : -1) * TW / 2 * 0.32, TH / 2 * 0.32, 0, -ZH * 0.32, f[0], f[1]); c.beginPath(); c.arc(0, 0, 1, 0, 7); c.restore(); c.strokeStyle = '#6b7280'; c.lineWidth = 1.6; c.stroke();
  } else if (o.t === 'cone' || o.t === 'conev') { q = toWorld(it, o.p[0], o.p[1]); disc(c, q[0], q[1], o.p[2], o.p[3], (o.t === 'cone') !== !!r ? 'x' : 'y', 0.01, '#6b7280'); }
}

// ===== Gente =====
const SKIN = ['#f3c9a5', '#e0a878', '#c98c5e', '#a56b43', '#7b4d31'], HAIR = ['#2a211d', '#4a2f22', '#8a5a34', '#d8a94c', '#9a9a9a', '#b5452c'];
const SHIRT = ['#e0526b', '#3f7fc4', '#f2b91d', '#17b2a4', '#eef1f2', '#7a57b5', '#f08a3c', '#3a3f4b', '#9fcdea', '#dfe8f2'], SHORT = ['#22303c', '#17507f', '#7d3440', '#4b5563', '#2f7d4c'];
const POSE_BOX = { abs: [0.3, 0.25, 0.1, 1.8, 0.75, 0.8], bench: [0.2, 0.0, 0.4, 1.7, 1.0, 1.3], ring: null };

// Arma el esqueleto: puntos (x, y, z) en baldosas del mundo
function skeleton(pose, at, d, t) {
  var s = [-d[1], d[0]], w = function (f, k, z) { return [at[0] + d[0] * f + s[0] * k, at[1] + d[1] * f + s[1] * k, z]; };
  var hip = 0.52, nk = 0.98, a = Math.sin(t), J = { d: d };
  var stand = function (h, lean) {
    J.hip = w(0, 0, h); J.neck = w(lean || 0, 0, h + 0.44); J.head = w((lean || 0) * 1.2 + 0.02, 0, h + 0.62);
    J.L = [w(0, -0.08, h), w(0.02, -0.09, h * 0.52), w(0, -0.1, 0.03)]; J.R = [w(0, 0.08, h), w(0.02, 0.09, h * 0.52), w(0, 0.1, 0.03)];
    J.l = [w(lean || 0, -0.17, h + 0.4), w(0.02, -0.21, h + 0.2), w(0.05, -0.2, h + 0.02)]; J.r = [w(lean || 0, 0.17, h + 0.4), w(0.02, 0.21, h + 0.2), w(0.05, 0.2, h + 0.02)];
  };
  var up;
  switch (pose) {
    case 'walk': stand(hip + Math.abs(a) * 0.03);
      J.L[1] = w(a * 0.1 + 0.04, -0.08, 0.28); J.L[2] = w(a * 0.2, -0.08, 0.03 + Math.max(0, -a) * 0.08); J.R[1] = w(-a * 0.1 + 0.04, 0.08, 0.28); J.R[2] = w(-a * 0.2, 0.08, 0.03 + Math.max(0, a) * 0.08);
      J.l[2] = w(-a * 0.18, -0.2, hip + 0.04); J.r[2] = w(a * 0.18, 0.2, hip + 0.04); break;
    case 'wait': stand(hip + Math.sin(t * 0.4) * 0.008); J.l[1] = w(0.06, -0.2, 0.7); J.l[2] = w(0.16, 0.06, 0.74); J.r[1] = w(0.06, 0.2, 0.7); J.r[2] = w(0.16, -0.06, 0.76); break;
    case 'curl': stand(hip); up = 0.5 + 0.5 * a; [['l', -1, up], ['r', 1, 1 - up]].forEach(function (q) { J[q[0]][2] = w(0.2, q[1] * 0.2, 0.62 + q[2] * 0.32); }); J.bells = [J.l[2], J.r[2]]; break;
    case 'squat': up = 0.5 + 0.5 * a; stand(0.3 + up * 0.22, 0.08 * (1 - up)); J.L[1] = w(0.16 * (1 - up) + 0.03, -0.12, 0.28); J.R[1] = w(0.16 * (1 - up) + 0.03, 0.12, 0.28);
      J.l = [J.l[0], w(-0.06, -0.3, J.neck[2] - 0.12), w(-0.03, -0.3, J.neck[2] + 0.02)]; J.r = [J.r[0], w(-0.06, 0.3, J.neck[2] - 0.12), w(-0.03, 0.3, J.neck[2] + 0.02)]; J.bar = [w(-0.05, -0.88, J.neck[2] + 0.02), w(-0.05, 0.88, J.neck[2] + 0.02), 0.28]; break;
    case 'bench': up = 0.5 + 0.5 * a; J.head = w(-0.5, 0, 0.52); J.neck = w(-0.32, 0, 0.5); J.hip = w(0.18, 0, 0.5);
      J.L = [w(0.18, -0.09, 0.48), w(0.48, -0.17, 0.46), w(0.52, -0.2, 0.04)]; J.R = [w(0.18, 0.09, 0.48), w(0.48, 0.17, 0.46), w(0.52, 0.2, 0.04)];
      J.l = [w(-0.3, -0.16, 0.5), w(-0.28, -0.32, 0.52 + up * 0.18), w(-0.26, -0.3, 0.7 + up * 0.32)]; J.r = [w(-0.3, 0.16, 0.5), w(-0.28, 0.32, 0.52 + up * 0.18), w(-0.26, 0.3, 0.7 + up * 0.32)]; J.bar = [w(-0.26, -0.62, 0.7 + up * 0.32), w(-0.26, 0.62, 0.7 + up * 0.32), 0.24]; break;
    case 'abs': up = 0.5 + 0.5 * a; J.hip = w(0.1, 0, 0.14); J.neck = w(-0.3 + up * 0.14, 0, 0.16 + up * 0.34); J.head = w(-0.46 + up * 0.22, 0, 0.2 + up * 0.44);
      J.L = [w(0.1, -0.08, 0.14), w(0.4, -0.09, 0.42), w(0.6, -0.09, 0.1)]; J.R = [w(0.1, 0.08, 0.14), w(0.4, 0.09, 0.42), w(0.6, 0.09, 0.1)];
      J.l = [J.neck, w(-0.3 + up * 0.2, -0.2, 0.3 + up * 0.36), w(-0.42 + up * 0.2, -0.08, 0.26 + up * 0.42)]; J.r = [J.neck, w(-0.3 + up * 0.2, 0.2, 0.3 + up * 0.36), w(-0.42 + up * 0.2, 0.08, 0.26 + up * 0.42)]; break;
    case 'run': stand(hip + 0.17 + Math.abs(a) * 0.06, 0.05); up = 0.16;
      J.L[1] = w(a * 0.16 + 0.06, -0.08, up + 0.3); J.L[2] = w(a * 0.28 - 0.04, -0.08, up + 0.04 + Math.max(0, -a) * 0.2); J.R[1] = w(-a * 0.16 + 0.06, 0.08, up + 0.3); J.R[2] = w(-a * 0.28 - 0.04, 0.08, up + 0.04 + Math.max(0, a) * 0.2);
      J.l[1] = w(-a * 0.12, -0.21, 0.9); J.l[2] = w(0.14 - a * 0.14, -0.17, 0.98); J.r[1] = w(a * 0.12, 0.21, 0.9); J.r[2] = w(0.14 + a * 0.14, 0.17, 0.98); break;
    case 'bike': stand(0.74, 0.12); var f = function (k, o) { var c = Math.cos(t * 1.4 + o), n = Math.sin(t * 1.4 + o); return [w(-0.02, k * 0.08, 0.74), w(0.2 + c * 0.04, k * 0.09, 0.56 + n * 0.07), w(0.14 + c * 0.1, k * 0.09, 0.22 + n * 0.1)]; };
      J.L = f(-1, 0); J.R = f(1, 3.14); J.l[1] = w(0.2, -0.2, 0.98); J.l[2] = w(0.34, -0.18, 0.97); J.r[1] = w(0.2, 0.2, 0.98); J.r[2] = w(0.34, 0.18, 0.97); break;
    case 'punch': case 'spar': stand(hip - 0.03 + Math.abs(Math.sin(t * 0.8)) * 0.03, 0.05); J.L[2] = w(0.12, -0.12, 0.03); J.R[2] = w(-0.12, 0.12, 0.03); up = Math.sin(t * 1.6);
      J.l[1] = w(0.1, -0.2, 0.8); J.r[1] = w(0.1, 0.2, 0.8); J.l[2] = w(0.16 + Math.max(0, up) * 0.24, -0.08, 1.0); J.r[2] = w(0.16 + Math.max(0, -up) * 0.24, 0.08, 1.0); J.gloves = 1; break;
    case 'pull': stand(hip); up = 0.5 + 0.5 * Math.sin(t * 0.75); J.l = [J.l[0], w(0.1, -0.24, 0.8 + up * 0.32), w(0.2, -0.18, 0.92 + up * 0.55)]; J.r = [J.r[0], w(0.1, 0.24, 0.8 + up * 0.32), w(0.2, 0.18, 0.92 + up * 0.55)]; J.bar = [w(0.2, -0.24, 0.92 + up * 0.55), w(0.2, 0.24, 0.92 + up * 0.55), 0]; break;
    case 'press': up = 0.5 + 0.5 * Math.sin(t * 0.7); J.hip = w(-0.42, 0, 0.44); J.neck = w(-0.58, 0, 0.88); J.head = w(-0.58, 0, 1.06);
      J.L = [w(-0.42, -0.08, 0.44), w(-0.05, -0.1, 0.78 - up * 0.12), w(0.34 + up * 0.1, -0.1, 0.7)]; J.R = [w(-0.42, 0.08, 0.44), w(-0.05, 0.1, 0.78 - up * 0.12), w(0.34 + up * 0.1, 0.1, 0.7)];
      J.l = [w(-0.56, -0.17, 0.84), w(-0.44, -0.24, 0.62), w(-0.32, -0.2, 0.5)]; J.r = [w(-0.56, 0.17, 0.84), w(-0.44, 0.24, 0.62), w(-0.32, 0.2, 0.5)]; break;
    case 'mop': stand(hip, 0.06); J.l[2] = w(0.22 + a * 0.06, -0.05, 0.72); J.r[2] = w(0.2 + a * 0.06, 0.07, 0.58); J.stick = [w(0.14, 0, 1.05), w(0.36 + a * 0.16, 0, 0.04)]; break;
    case 'fix': stand(0.34, 0.12); J.L[1] = w(0.18, -0.1, 0.3); J.R[1] = w(0.18, 0.1, 0.3); J.l[2] = w(0.3, -0.06, 0.55 + a * 0.05); J.r[2] = w(0.32, 0.08, 0.6 - a * 0.08); break;
    case 'cheer': stand(hip); J.l[1] = w(0.06, -0.24, 0.92); J.l[2] = w(0.1 + a * 0.08, -0.1, 1.0); J.r[1] = w(0.06, 0.24, 0.92); J.r[2] = w(0.1 - a * 0.08, 0.1, 1.0); break;
    case 'jump': stand(hip + Math.abs(a) * 0.22); [J.L, J.R].forEach(function (q) { q[1][2] += Math.abs(a) * 0.1; q[2][2] += Math.abs(a) * 0.2; }); J.l[1] = w(0, -0.27, J.neck[2] + 0.12); J.l[2] = w(0.04, -0.24, J.neck[2] + 0.4); J.r[1] = w(0, 0.27, J.neck[2] + 0.12); J.r[2] = w(0.04, 0.24, J.neck[2] + 0.4); break;
    case 'tired': stand(0.46, 0.24); J.neck[2] = 0.78 + Math.sin(t * 0.5) * 0.015; J.head = w(0.38, 0, J.neck[2] + 0.12); J.l = [w(0.22, -0.17, J.neck[2] - 0.02), w(0.2, -0.21, 0.5), w(0.1, -0.13, 0.3)]; J.r = [w(0.22, 0.17, J.neck[2] - 0.02), w(0.2, 0.21, 0.5), w(0.1, 0.13, 0.3)]; break;
    case 'offer': stand(hip); J.r[1] = w(0.14, 0.2, 0.78); J.r[2] = w(0.3 + a * 0.05, 0.14, 0.86 + a * 0.03); J.l[1] = w(0.08, -0.22, 0.72); J.l[2] = w(0.18, -0.08, 0.7); break;
    case 'mate': stand(hip); up = Math.max(0, Math.sin(t * 0.35)); J.r[1] = w(0.12, 0.2, 0.76); J.r[2] = w(0.2 - up * 0.06, 0.08, 0.82 + up * 0.22); J.mate = J.r[2]; break;
    default: stand(hip + Math.sin(t * 0.3) * 0.008);
  }
  return J;
}
function drawPerson(c, J, k, lift) {
  var big = 0.86 + k.size * 0.3 + Math.min(0.5, k.gains || 0) * 0.7, sk = SKIN[k.skin], up = lift || 0;
  var M = function (p) { return P(p[0], p[1], p[2] + up); };
  var limb = function (q, w, col, tip) {
    var a = M(q[0]), b = M(q[1]), e = M(q[2]); c.lineCap = c.lineJoin = 'round'; c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(e[0], e[1]); c.stroke();
    if (tip) { c.strokeStyle = tip; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); c.stroke(); }
  };
  var far = function (q) { return q[1][0] + q[1][1]; };
  var legs = [J.L, J.R].sort(function (a, b) { return far(a) - far(b); }), arms = [J.l, J.r].sort(function (a, b) { return far(a) - far(b); });
  var arm = function (q, f) { limb(q, 5.2 * big, k.sleeve ? shade(k.cloth, f) : shade(sk, f), k.cloth); var h = M(q[2]); if (J.gloves) { c.fillStyle = '#c8372d'; c.beginPath(); c.arc(h[0], h[1], 4.6, 0, 7); c.fill(); } };
  var leg = function (q, f) { limb(q, 6.4 * (0.9 + big * 0.1), k.long ? shade(k.pants, f) : shade(sk, f), shade(k.pants, f)); var h = M(q[2]); c.fillStyle = '#f7f7f5'; c.beginPath(); c.ellipse(h[0] + (J.d[0] - J.d[1]) * 1.6, h[1], 4.2, 2.6, 0, 0, 7); c.fill(); };
  if (J.bar) {
    var b0 = J.bar[0], b1 = J.bar[1], ax = Math.abs(b0[0] - b1[0]) > Math.abs(b0[1] - b1[1]) ? 'x' : 'y', ends = [b0, b1].sort(function (a, b) { return a[0] + a[1] - b[0] - b[1]; });
    if (J.bar[2]) disc(c, ends[0][0], ends[0][1], ends[0][2] + up, J.bar[2], ax, 0.1, k.plate || '#3a3f4b');
  }
  leg(legs[0], 0.82); arm(arms[0], 0.82); leg(legs[1], 1);
  var h = M(J.hip), n = M(J.neck); c.lineCap = 'round'; c.strokeStyle = k.pants; c.lineWidth = 10.5 * (0.8 + big * 0.2); c.beginPath(); c.moveTo(h[0], h[1]); c.lineTo(h[0] + (n[0] - h[0]) * 0.1, h[1] + (n[1] - h[1]) * 0.1); c.stroke();
  c.strokeStyle = k.cloth; c.lineWidth = 11.5 * big; c.beginPath(); c.moveTo(h[0] + (n[0] - h[0]) * 0.28, h[1] + (n[1] - h[1]) * 0.28); c.lineTo(h[0] + (n[0] - h[0]) * 0.86, h[1] + (n[1] - h[1]) * 0.86); c.stroke();
  if (k.bib) { var bx = h[0] + (n[0] - h[0]) * 0.55, by = h[1] + (n[1] - h[1]) * 0.55; c.fillStyle = '#fff'; c.fillRect(bx - 5.5, by - 4.5, 11, 9); c.fillStyle = '#c8372d'; c.font = '900 8px Chivo, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(k.bib, bx, by + 0.5); }      // número de la copa
  // cabeza
  var q = M(J.head), r = 7.4, fx1 = (J.d[0] - J.d[1]) * 0.7, fy = (J.d[0] + J.d[1]) * 0.7, hc = HAIR[k.hairC];
  if (k.hair === 3) { c.fillStyle = hc; c.beginPath(); c.ellipse(q[0] - fx1 * 3, q[1] + 3, r * 0.95, r * 1.15, 0, 0, 7); c.fill(); }
  if (k.hair === 2) { c.fillStyle = hc; c.beginPath(); c.arc(q[0] - fx1 * 5, q[1] - 6.5, 3.6, 0, 7); c.fill(); }
  c.fillStyle = sk; c.beginPath(); c.arc(q[0], q[1], r, 0, 7); c.fill();
  if (k.hair) {
    c.fillStyle = k.hair === 4 ? k.cloth === '#eef1f2' ? '#c8372d' : k.cloth : hc;
    c.beginPath(); if (fy < -0.15) c.arc(q[0], q[1], r + 0.4, 0, 7); else c.arc(q[0], q[1], r + 0.5, Math.PI * (1 - fx1 * 0.12), Math.PI * (2 - fx1 * 0.12)); c.closePath(); c.fill();
    if (k.hair === 4 && fy >= -0.15) { c.beginPath(); c.ellipse(q[0] + fx1 * 7, q[1] - 0.5, 5.5, 2, 0, 0, 7); c.fill(); }
    if (k.hair === 5) { c.strokeStyle = '#f7f7f5'; c.lineWidth = 2; c.beginPath(); c.moveTo(q[0] - r, q[1] - 1.5); c.lineTo(q[0] + r, q[1] - 1.5); c.stroke(); }
  }
  if (fy > -0.15) { c.fillStyle = '#22242c'; [-2.3, 2.3].forEach(function (o) { c.beginPath(); c.arc(q[0] + fx1 * 3.4 + o, q[1] + 1.6, 1.05, 0, 7); c.fill(); }); }
  arm(arms[1], 1);
  if (k.paper) { var pp = M(J.r[2]); c.save(); c.translate(pp[0], pp[1]); c.rotate(-0.25); c.fillStyle = '#fffdf6'; c.fillRect(-5, -11, 10, 13); c.fillStyle = k.paper; c.fillRect(-3.8, -9.8, 7.6, 10.6); c.restore(); }      // un volante en la mano
  if (J.mate) { var mt = M(J.mate); c.fillStyle = '#6d4a2c'; c.beginPath(); c.arc(mt[0], mt[1] - 2, 4.4, 0, 7); c.fill(); c.strokeStyle = '#c9ced4'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(mt[0], mt[1] - 4); c.lineTo(mt[0] + 3, mt[1] - 12); c.stroke(); }
  if (J.bells) J.bells.forEach(function (p) { [-0.08, 0.08].forEach(function (o) { disc(c, p[0] + J.d[0] * o, p[1] + J.d[1] * o, p[2] + up, 0.09, Math.abs(J.d[0]) > 0.5 ? 'x' : 'y', 0.05, k.plate || '#3a3f4b'); }); });
  if (J.bar) { rod(c, [ends[0][0], ends[0][1], ends[0][2] + up], [ends[1][0], ends[1][1], ends[1][2] + up], 2.6, '#d5dade'); if (J.bar[2]) disc(c, ends[1][0], ends[1][1], ends[1][2] + up, J.bar[2], ax, 0.1, k.plate || '#3a3f4b'); }
  if (J.stick) { rod(c, J.stick[0], J.stick[1], 2.4, '#8a5a34'); var m = M(J.stick[1]); c.fillStyle = '#eef1f2'; c.beginPath(); c.ellipse(m[0], m[1], 6, 3, 0, 0, 7); c.fill(); }
}
function kit(m) { return { bib: m.bib || (cupIs(m) ? 10 + m.id % 90 : 0), skin: m.look.skin, hair: m.look.hair, hairC: m.look.hairC, size: m.look.size, gains: m.gains, cloth: SHIRT[m.look.shirt], pants: SHORT[m.look.shorts], long: m.look.long, sleeve: m.look.sleeve }; }
const CREW = {
  cleaner: { skin: 1, hair: 2, hairC: 4, size: 0.4, cloth: STAFF.cleaner.color, pants: '#4b5563' },
  coach: { skin: 2, hair: 0, hairC: 0, size: 1.1, cloth: STAFF.coach.color, pants: '#22303c' },
  fixer: { skin: 0, hair: 4, hairC: 4, size: 0.9, cloth: STAFF.fixer.color, pants: '#3f7fc4' },
  manager: { skin: 1, hair: 3, hairC: 0, size: 0.5, cloth: STAFF.manager.color, pants: '#22303c', long: true },
  guard: { skin: 3, hair: 1, hairC: 0, size: 1.7, gains: 0.4, cloth: STAFF.guard.color, pants: '#22262e', long: true }
};
const THIEVES = [{ skin: 0, hair: 4, hairC: 0, size: 0.9, cloth: '#3a3f4b', pants: '#2b2f3a', long: true, sleeve: true }, { skin: 2, hair: 4, hairC: 0, size: 0.2, cloth: '#5a4a5e', pants: '#2b2f3a', long: true, sleeve: true }];
// En cada barrio trabaja otra gente: mismo uniforme, otra cara
function crewKit(k) { var n = HOODS.indexOf(hood()), c = CREW[k]; return n ? Object.assign({}, c, { skin: (c.skin + n * 2) % 5, hairC: (c.hairC + n) % 6 }) : c; }

// ===== El barrio (de fondo) =====
function wallPlane(c, side, len, h, fn) {   // dibujar sobre una pared: unidades en cm, origen arriba a la izquierda
  var o = side === 'back' ? P(0, 0, h) : P(0, len, h);
  c.save(); if (side === 'back') c.transform(TW / 200, TH / 200, 0, ZH / 100, o[0], o[1]); else c.transform(TW / 200, -TH / 200, 0, ZH / 100, o[0], o[1]);
  fn(c, len * 100, h * 100); c.restore();
}
function facade(c, side, at, from, to, h, fn) {  // frente de una casa vecina
  var o = side === 'y' ? P(from, at, h) : P(at, to, h);
  c.save(); if (side === 'y') c.transform(TW / 200, TH / 200, 0, ZH / 100, o[0], o[1]); else c.transform(TW / 200, -TH / 200, 0, ZH / 100, o[0], o[1]);
  fn(c, (to - from) * 100, h * 100); c.restore();
}
function rect(c, x, y, w, h, f) { c.fillStyle = f; c.fillRect(x, y, w, h); }
function windowArt(c, x, y, w, h, lit) { rect(c, x - 6, y - 6, w + 12, h + 12, '#f7f7f5'); rect(c, x, y, w, h, lit ? '#ffd98a' : '#5b8ba0'); c.fillStyle = 'rgba(40,50,60,.55)'; for (var i = 10; i < w; i += 14) c.fillRect(x + i, y, 2.5, h); }
function tree(c, x, y, s) {
  blob(c, x, y, 0.9 * s, 0.2); rod(c, [x, y, 0], [x, y, 1.5 * s], 8 * s, '#8a7560'); rod(c, [x, y, 1.2 * s], [x + 0.25, y - 0.2, 2 * s], 5 * s, '#8a7560');
  [[0, 0, 2.2, 34], [-0.5, 0.2, 1.9, 24], [0.5, -0.1, 2.0, 26], [0.1, 0.4, 1.8, 24], [0, -0.2, 2.8, 26]].forEach(function (l, i) { var p = P(x + l[0] * s, y + l[1] * s, l[2] * s); c.fillStyle = ['#3f8a56', '#357a4b', '#4b9a62', '#469059', '#5cab70'][i]; c.beginPath(); c.arc(p[0], p[1], l[3] * s, 0, 7); c.fill(); });
}
// Cómo es la cuadra en cada barrio
const BLOCK = {
  colegiales: { paint: ['#e8a598', '#8fbfc4', '#efd08a', '#b7c99a', '#d9b8cf'], back: 1.7, up: 0, park: '#7fae7a', walk: '#e3cf8f' },
  boca: { paint: ['#2f7fc0', '#f2b91d', '#d8432f', '#2f9a62', '#e9823a'], back: 1.5, up: 0.2, park: '#5b8d97', walk: '#d9c9a4', style: 'chapa' },
  caballito: { paint: ['#e9dcc4', '#d6bf9d', '#cdd6c4', '#e6c6ac', '#c9b79c'], back: 3.4, up: 2.6, park: '#6fa468', walk: '#dccb96', style: 'edificio' },
  palermo: { paint: ['#f4f1ea', '#3a4150', '#e9a99a', '#d3ddd6', '#5f7a6c'], back: 2.2, up: 0.5, park: '#86b57c', walk: '#d8d3c4', style: 'mural' },
  micro: { paint: ['#6f8fa6', '#8aa3b3', '#56748c', '#a7b4bb', '#7b8a94'], back: 5.5, up: 6, park: '#a4a8a6', walk: '#cfd0cb', style: 'torre' }
};
// frente de una casa según el barrio; dir marca la vereda para variar
function front(c, w, z, n, lit, dir, style) {
  var i, y, x;
  if (style === 'torre') { for (y = 24; y < z - 190; y += 46) for (x = 14; x < w - 30; x += 44) rect(c, x, y, 34, 32, lit && (x * 7 + y * 3 + n * 5) % 4 < 2 ? '#ffe2a0' : '#bfd6e0'); rect(c, 14, z - 160, w - 28, 160, '#2f4252'); rect(c, w / 2 - 34, z - 150, 68, 150, lit ? '#ffe2a0' : '#8fb0c0'); return; }
  if (style === 'edificio') {
    for (y = 34; y < z - 230; y += 120) { for (x = 26; x < w - 80; x += 110) { rect(c, x, y, 62, 74, lit && (x + y + n * 40) % 3 ? '#ffd98a' : '#6f93a0'); rect(c, x - 10, y + 66, 82, 6, '#f7f7f5'); c.strokeStyle = 'rgba(50,55,60,.6)'; c.lineWidth = 2; c.beginPath(); for (i = 0; i < 8; i++) { c.moveTo(x - 8 + i * 11, y + 44); c.lineTo(x - 8 + i * 11, y + 66); } c.moveTo(x - 10, y + 44); c.lineTo(x + 72, y + 44); c.stroke(); } }
    rect(c, 0, z - 200, w, 200, 'rgba(70,60,50,.18)'); rect(c, w / 2 - 34, z - 170, 68, 170, '#54392c'); return;
  }
  if (style === 'chapa') {      // conventillo de chapa acanalada
    c.fillStyle = 'rgba(0,0,0,.13)'; for (x = 0; x < w; x += 13) c.fillRect(x, 0, 5, z); rect(c, 0, z * 0.46, w, 9, '#f7f7f5');
    var alt = ['#f2b91d', '#2f7fc0', '#2f9a62', '#d8432f', '#f7f7f5'][(n + dir * 2) % 5];
    [[36, 34], [w - 110, 34], [36, z * 0.56]].forEach(function (p) { rect(c, p[0] - 8, p[1] - 8, 78, 92, alt); rect(c, p[0], p[1], 62, 76, lit ? '#ffd98a' : '#3f5a66'); rect(c, p[0] + 28, p[1], 6, 76, alt); }); rect(c, w - 112, z - 150, 66, 150, alt); return;
  }
  rect(c, 0, 0, w, 14, '#f7f7f5');
  if (style === 'mural' && n !== 1) {
    c.save(); c.beginPath(); c.rect(12, 26, w - 24, z - 40); c.clip(); [['#f2b91d', 0.2, 0.9, 150], ['#e0526b', 0.75, 0.35, 120], ['#17b2a4', 0.45, 0.6, 95], ['#17507f', 0.9, 1, 90]].forEach(function (q) { c.fillStyle = q[0]; c.beginPath(); c.arc(w * q[1], z * q[2], q[3], 0, 7); c.fill(); }); c.fillStyle = '#fffdf6'; c.beginPath(); c.arc(w * 0.45, z * 0.6, 34, 0, 7); c.fill(); c.fillStyle = '#1d2733'; c.beginPath(); c.arc(w * 0.45, z * 0.6, 16, 0, 7); c.fill(); c.restore();
    rect(c, w - 100, z - 165, 62, 165, '#1d2733'); return;
  }
  if (dir) { windowArt(c, 40, 60, 60, 90, lit && n !== 1); windowArt(c, w - 130, 60, 60, 90, lit); rect(c, w / 2 - 28, z - 160, 56, 160, '#4d6b57'); }
  else { windowArt(c, 40, 70, 70, 90, lit); rect(c, w - 110, z - 175, 62, 175, '#7a4a35'); rect(c, 0, z - 40, w, 40, 'rgba(60,60,70,.16)'); if (n === 2) { rect(c, 26, 40, w - 52, 22, '#c8372d'); c.fillStyle = '#fff'; c.font = '700 18px Chivo'; c.fillText(style === 'mural' ? 'CAFÉ' : 'KIOSCO', 40, 57); } }
}
function drawCity(c, t, hour) {
  var W = t.W, H = t.H, i, j, F = 26, lit = hour > 18.7 && !dark(), K = BLOCK[gym().hood], id = gym().hood;
  flat(c, -F, -F, W + F, H + F, '#7f8a86');
  // calles y veredas: el local está en la esquina
  flat(c, -F, H + 2, W + F, H + 6.5, '#5f676e'); flat(c, W + 2.2, -F, W + 6.7, H + F, '#5f676e');
  flat(c, -F, H + 6.5, W + 2.2, H + F, K.park); flat(c, W + 6.7, H + 6.5, W + F, H + F, K.park); flat(c, W + 6.7, -F, W + F, H + 2, '#a9a79c');
  flat(c, -F, H + 6.5, W + 2.2, H + 7.6, '#c9c4b2'); flat(c, W + 6.7, H + 6.5, W + F, H + 7.6, '#c9c4b2'); flat(c, W + 6.7, -F, W + 7.8, H + 2, '#c9c4b2');
  flat(c, -F, H + 0.12, W + 2.2, H + 2, K.walk); flat(c, W + 0.12, -F, W + 2.2, H + 2, K.walk);
  c.strokeStyle = 'rgba(150,120,60,.28)'; c.lineWidth = 1; c.beginPath();          // baldosas vainilla
  for (i = -14; i <= W + 2; i += 0.5) { var a = P(i, H + 0.12), b = P(i, H + 1.85); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); }
  for (j = 0.5; j < 1.9; j += 0.5) { a = P(-14, H + j); b = P(W + 2.05, H + j); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); a = P(W + j, -14); b = P(W + j, H + 2); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); }
  for (i = -14; i <= H; i += 0.5) { a = P(W + 0.12, i); b = P(W + 2.05, i); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); } c.stroke();
  flat(c, -F, H + 1.85, W + 2.2, H + 2, '#f4f1e6'); flat(c, W + 2.05, -F, W + 2.2, H + 2, '#f4f1e6');
  for (i = -14; i < W; i += 1.6) flat(c, i, H + 4.2, i + 0.8, H + 4.32, '#e8e6d8');
  for (i = -14; i < H; i += 1.6) flat(c, W + 4.4, i, W + 4.52, i + 0.8, '#e8e6d8');
  for (i = 0; i < 6; i++) flat(c, W + 0.6 - 0.1, H + 2.3 + i * 0.7, W + 1.9, H + 2.65 + i * 0.7, '#eceade');
  if (id === 'boca') for (i = 0; i < 26; i++) { var ww = P(-14 + (i * 5.3) % (W + 14), H + 8.3 + (i * 1.7) % 9); c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 2; c.beginPath(); c.moveTo(ww[0] - 14, ww[1]); c.quadraticCurveTo(ww[0], ww[1] - 5, ww[0] + 14, ww[1]); c.stroke(); }
  if (id === 'caballito') [4.95, 5.95].forEach(function (y) { flat(c, -F, H + y, W + F, H + y + 0.07, '#c3cace'); });      // las vías del tranvía
  // manzana de atrás y casas vecinas
  box(c, -14, -14, 0, -0.3, -0.3, K.back, id === 'micro' ? '#8296a3' : '#b9aa98');
  var paint = K.paint, x = W;
  [[-3.6, -0.35, 3.3], [-7, -3.6, 2.7], [-11, -7, 3.6]].reverse().forEach(function (h, n) {      // sobre la otra vereda
    var up = h[2] + K.up * (1 - (n % 2) * 0.35);
    box(c, W - 5, h[0], 0, W, h[1], up, paint[(n + 3) % 5]);
    facade(c, 'x', W, h[0], h[1], up, function (c, w, z) { front(c, w, z, n, lit, 1, K.style); });
  });
  [[-3.6, -0.35, 3.0], [-7.2, -3.6, 3.5], [-11, -7.2, 2.6]].reverse().forEach(function (h, n) {
    var up = h[2] + K.up * (1 - ((n + 1) % 2) * 0.35);
    box(c, h[0], H - 5, 0, h[1], H, up, paint[n]);
    facade(c, 'y', H, h[0], h[1], up, function (c, w, z) { front(c, w, z, n, lit, 0, K.style); });
  });
  can(c, -2, -2, K.back, 0.7, 1.1, '#8b9aa0'); can(c, -4.5, -1.5, K.back, 0.5, 0.9, '#c5b29a');
  if (id !== 'micro') tree(c, W + 1.6, 1.2, 1); if (id !== 'boca') tree(c, -5.4, H + 1.5, 1.05);
  if (id === 'caballito') { tree(c, W + 1.6, 4.2, 1.1); tree(c, -8.6, H + 1.5, 1.15); [-7, -3, 1].forEach(function (x) { tree(c, x, H + 9, 1.2); }); }
  if (id === 'palermo') [[-2.6, H + 1.45, '#c8372d'], [-4.1, H + 1.45, '#17507f'], [W + 1.6, 4, '#f2b91d']].forEach(function (q) { blob(c, q[0], q[1], 0.5, 0.18); can(c, q[0], q[1], 0, 0.06, 0.55, '#6b7280'); can(c, q[0], q[1], 0.55, 0.3, 0.05, '#f7f7f5'); rod(c, [q[0], q[1], 0.6], [q[0], q[1], 1.5], 2.4, '#8a7560'); var u = P(q[0], q[1], 1.75); poly(c, [[u[0] - 32, u[1] + 12], [u[0], u[1] - 10], [u[0] + 32, u[1] + 12], [u[0], u[1] + 24]], q[2]); poly(c, [[u[0] - 32, u[1] + 12], [u[0], u[1] - 10], [u[0], u[1] + 24]], shade(q[2], 1.25)); });
  if (id === 'boca') { [[-9, 9.5, '#c8372d'], [-1.5, 11, '#f2b91d']].forEach(function (q) { var y = H + q[1]; box(c, q[0], y, 0, q[0] + 2.6, y + 0.9, 0.35, q[2]); box(c, q[0] + 0.3, y + 0.15, 0.35, q[0] + 1.1, y + 0.75, 0.85, '#f7f7f5'); rod(c, [q[0] + 1.7, y + 0.45, 0.35], [q[0] + 1.7, y + 0.45, 1.7], 2.4, '#5d5550'); }); }
}

// ===== El local =====
function paintedSign(c, w, h, lvl) {
  var name = G.name.toUpperCase(), sw = Math.min(w - 60, 520), x = (w - sw) / 2, y = 26, sh = Math.min(104, h * 0.42);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  var write = function (font, col, dy, max) { c.font = font; c.fillStyle = col; c.fillText(name, w / 2, y + sh / 2 + (dy || 0), max || sw - 50); };
  if (lvl === 0) { c.save(); c.translate(w / 2, y + sh / 2); c.rotate(-0.03); rect(c, -150, -34, 300, 68, '#c49a68'); c.font = '46px Bahiana, sans-serif'; c.fillStyle = '#2b2f3a'; c.fillText(name, 0, 3, 270); c.restore(); }
  if (lvl === 1) { rect(c, x, y, sw, sh, '#17507f'); c.strokeStyle = '#f2b91d'; c.lineWidth = 4; c.strokeRect(x + 8, y + 8, sw - 16, sh - 16); write('74px Bahiana, sans-serif', '#0c2c49', 6); write('74px Bahiana, sans-serif', '#fff6dc', 2); [x + 26, x + sw - 26].forEach(function (q, i) { curl(c, q, y + sh / 2, i ? -1 : 1, '#e0526b'); }); }
  if (lvl === 2) { rect(c, x - 6, y - 6, sw + 12, sh + 12, '#3a3f4b'); rect(c, x, y, sw, sh, '#fff3c9'); write('84px Bahiana, sans-serif', '#c8372d', 3); }
  if (lvl === 3) { rect(c, x - 14, y - 14, sw + 28, sh + 28, '#7d1f2b'); rect(c, x, y, sw, sh, '#c8372d'); write('88px Bahiana, sans-serif', '#7d1f2b', 7); write('88px Bahiana, sans-serif', '#ffe9a8', 2); }
}
function curl(c, x, y, d, col) { c.save(); c.translate(x, y); c.scale(d, 1); c.strokeStyle = col; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.arc(0, -14, 9, 0.5, 5); c.moveTo(8, -10); c.bezierCurveTo(16, 4, -14, 10, 0, 28); c.stroke(); c.restore(); }
function wallArt(c, w, h, side, g) {
  var i, l = g.parts.walls, big = side === 'back';
  if (l === 0) {
    rect(c, 0, 0, w, h, big ? '#b8ada0' : '#a99e92');
    [[0.12, 0.5, 90, 60], [0.72, 0.62, 120, 70], [0.42, 0.86, 100, 34]].forEach(function (q) { var x = w * q[0], y = h * q[1]; c.save(); c.beginPath(); c.ellipse(x + q[2] / 2, y, q[2] / 1.7, q[3] / 1.5, 0.2, 0, 7); c.clip(); rect(c, x - 60, y - 70, 260, 160, '#c9bfb2'); for (var r = 0; r < 9; r++) for (var k = 0; k < 8; k++) rect(c, x - 50 + k * 32 + (r % 2) * 16, y - 66 + r * 15, 29, 12, (r + k) % 3 ? '#b5583e' : '#a34c35'); c.restore(); });
    c.fillStyle = 'rgba(70,80,70,.18)'; c.fillRect(0, h - 26, w, 26);
  }
  if (l === 1) { rect(c, 0, 0, w, h, big ? '#f2ecd9' : '#e4dcc6'); rect(c, 0, h * 0.52, w, h * 0.48, big ? '#4fa394' : '#439183'); rect(c, 0, h * 0.52 - 6, w, 7, '#c8372d'); }
  if (l === 2) { rect(c, 0, 0, w, h, big ? '#f7f4ea' : '#e8e4d6'); rect(c, 0, h * 0.44, w, h * 0.16, big ? '#c8372d' : '#b02f27'); rect(c, 0, h * 0.62, w, h * 0.38, big ? '#17507f' : '#13446d'); }
  if (l === 3) {
    rect(c, 0, 0, w, h, big ? '#f3a65a' : '#e29448');
    c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip(); for (i = 0; i < 22; i++) { c.fillStyle = i % 2 ? '#f6bd6c' : 'rgba(0,0,0,0)'; c.beginPath(); c.moveTo(w / 2, h); c.arc(w / 2, h, w, Math.PI + i * 0.143, Math.PI + (i + 1) * 0.143); c.fill(); }
    if (!big) { // brazo del mural
      c.translate(w * 0.5, h); c.fillStyle = '#8c3b2a'; c.beginPath(); c.moveTo(-170, 0); c.bezierCurveTo(-190, -120, -120, -150, -60, -112); c.bezierCurveTo(-20, -180, 40, -190, 60, -236); c.lineTo(120, -214); c.bezierCurveTo(120, -140, 90, -70, 20, -40); c.lineTo(10, 0); c.fill();
      rect(c, -10, -262, 200, 22, '#2b2f3a'); rect(c, -40, -292, 34, 82, '#17507f'); rect(c, 186, -292, 34, 82, '#17507f');
    }
    c.restore(); rect(c, 0, h - 40, w, 40, '#17507f');
  }
  if (!big) for (i = 0; i < 1 + g.tier; i++) if (l < 3 || i !== 1 + (g.tier > 2)) windowPane(c, 60 + i * 210, h * 0.16, 130, h * 0.36, g.tier, w);
}
function windowPane(c, x, y, w, h, tier, max) {
  if (x + w > max - 30) return; var night = R.hour > 18.7 || dark();
  rect(c, x - 7, y - 7, w + 14, h + 14, tier ? '#f7f7f5' : '#6d5a4a'); var g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, night ? '#26345c' : '#9fd8ee'); g.addColorStop(1, night ? '#4d5a8c' : '#e2f5fa'); c.fillStyle = g; c.fillRect(x, y, w, h);
  rect(c, x + w / 2 - 3, y, 6, h, tier ? '#f7f7f5' : '#6d5a4a'); rect(c, x, y + h / 2 - 3, w, 5, tier ? '#f7f7f5' : '#6d5a4a');
  if (gym().alarm) { for (var i = 1; i < 7; i++) rect(c, x + i * w / 7 - 2, y - 4, 4, h + 8, '#2b2f3a'); rect(c, x - 3, y + h * 0.3, w + 6, 4, '#2b2f3a'); rect(c, x - 3, y + h * 0.72, w + 6, 4, '#2b2f3a'); }    // reja
}
function drawFloor(c, t, g) {
  var l = g.parts.floor, x, y;
  flat(c, 0, 0, t.W, t.H, ['#a7a5a0', '#eee8d6', '#c98f55', '#3b434e'][l]);
  for (x = 0; x < t.W; x++) for (y = 0; y < t.H; y++) {
    if (l === 0 && (x * 7 + y * 13) % 5 === 0) flat(c, x, y, x + 1, y + 1, 'rgba(90,86,80,.09)');
    if (l === 1 && (x + y) % 2) flat(c, x, y, x + 1, y + 1, '#5f9d90');
    if (l === 2) for (var k = 0; k < 4; k++) { var v = (x + y) % 2; flat(c, v ? x + k * 0.25 : x, v ? y : y + k * 0.25, v ? x + k * 0.25 + 0.23 : x + 0.98, v ? y + 0.98 : y + k * 0.25 + 0.23, (k + x) % 2 ? '#d49d62' : '#bd834b'); }
    if (l === 3) flat(c, x + 0.02, y + 0.02, x + 0.98, y + 0.98, '#434c58');
  }
  if (l === 0) { c.strokeStyle = 'rgba(70,66,60,.5)'; c.lineWidth = 1.3; [[0.4, 1.2, 1.3, 2, 2.1, 1.9], [4.2, 4.6, 4.9, 3.7, 5.7, 3.9]].forEach(function (q) { c.beginPath(); for (var i = 0; i < 6; i += 2) { var p = P(q[i], q[i + 1]); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.stroke(); }); var o = P(1.4, 4.4); c.fillStyle = 'rgba(50,46,44,.2)'; c.beginPath(); c.ellipse(o[0], o[1], 24, 11, 0, 0, 7); c.fill(); }
  if (l === 3) { flat(c, 0.35, 0.35, t.W - 0.35, 0.45, '#f2b91d'); flat(c, 0.35, 0.35, 0.45, t.H - 0.35, '#f2b91d'); flat(c, t.W - 0.45, 0.35, t.W - 0.35, t.H - 0.35, '#f2b91d'); flat(c, 0.35, t.H - 0.45, t.W - 0.35, t.H - 0.35, '#f2b91d'); }
  flat(c, DOOR_X + 0.12, t.H - 0.72, DOOR_X + 0.88, t.H - 0.12, l ? '#c8372d' : '#7c6a58');
}
function drawRoom(c, t, g) {
  drawFloor(c, t, g);
  var h = t.wall, col = ['#8f857b', '#f2ecd9', '#17507f', '#7d1f2b'][g.parts.walls];
  box(c, -0.22, -0.22, 0, t.W, 0, h, col); box(c, -0.22, 0, 0, 0, t.H, h, col);
  wallPlane(c, 'back', t.W, h, function (c, w, z) { wallArt(c, w, z, 'back', g); paintedSign(c, w, z, g.parts.sign); });
  wallPlane(c, 'left', t.H, h, function (c, w, z) { wallArt(c, w, z, 'left', g); });
  if (g.alarm) wallPlane(c, 'left', t.H, h, function (c, w, z) { var x = w - 46, y = z * 0.2; rect(c, x - 3, y - 3, 38, 50, '#7d8a90'); rect(c, x, y, 32, 44, '#f7f7f5'); c.fillStyle = '#c8372d'; c.beginPath(); c.arc(x + 16, y + 14, 9, 0, 7); c.fill(); rect(c, x + 6, y + 30, 20, 3, '#2b2f3a'); rect(c, x + 6, y + 36, 20, 3, '#2b2f3a'); });
  cupWall(c, t);
  // un banderín por cada nivel que subiste
  wallPlane(c, 'back', t.W, h, function (c, w, z) { var n = Math.min(G.level, Math.floor(w / 34)); c.strokeStyle = '#6b6258'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 5); c.lineTo(w, 5); c.stroke(); for (var i = 0; i < n; i++) { c.fillStyle = ['#c8372d', '#f2b91d', '#3f7fc4', '#17b2a4'][i % 4]; c.beginPath(); c.moveTo(6 + i * 34, 5); c.lineTo(32 + i * 34, 5); c.lineTo(19 + i * 34, 27); c.fill(); } });
  var s = c.createLinearGradient(0, P(0, 0)[1], 0, P(0, 0)[1] + 40); s.addColorStop(0, 'rgba(20,24,40,.22)'); s.addColorStop(1, 'rgba(20,24,40,0)');
  flat(c, 0, 0, t.W, 0.5, 'rgba(20,24,40,.10)'); flat(c, 0, 0, 0.5, t.H, 'rgba(20,24,40,.10)');
}
function lamps(t, g) { var o = [], k = g.parts.lights === 3 ? 6 : 4, nx = Math.max(1, Math.round(t.W / k)), ny = Math.max(1, Math.round(t.H / k)); if (!g.parts.lights) return [[t.W / 2, t.H / 2]]; for (var i = 0; i < nx; i++) for (var j = 0; j < ny; j++) o.push([(i + 0.5) * t.W / nx, (j + 0.5) * t.H / ny]); return o; }
function drawLamps(c, t, g) {
  var l = g.parts.lights, on = (R.hour > 17 || l > 1) && dark() !== 'candle' && dark() !== 'night';
  lamps(t, g).forEach(function (p) {
    var z = t.wall + 0.05, a = P(p[0], p[1], z);
    if (l === 0) { rod(c, [p[0], p[1], z + 0.5], [p[0], p[1], z], 1.2, '#3a3f4b'); c.fillStyle = on ? '#ffe9a8' : '#e9e6da'; c.beginPath(); c.arc(a[0], a[1] + 4, 4.5, 0, 7); c.fill(); }
    if (l === 1) { rod(c, [p[0] - 0.7, p[1], z], [p[0] + 0.7, p[1], z], 6, '#dfe5e8'); rod(c, [p[0] - 0.62, p[1], z - 0.06], [p[0] + 0.62, p[1], z - 0.06], 3, on ? '#ffffff' : '#c8d2d6'); }
    if (l === 2) { rod(c, [p[0], p[1], z + 0.6], [p[0], p[1], z], 1.4, '#3a3f4b'); c.fillStyle = '#c8372d'; c.beginPath(); c.moveTo(a[0] - 5, a[1] - 9); c.lineTo(a[0] + 5, a[1] - 9); c.lineTo(a[0] + 17, a[1] + 3); c.lineTo(a[0] - 17, a[1] + 3); c.fill(); c.fillStyle = '#ffe9a8'; c.beginPath(); c.ellipse(a[0], a[1] + 3, 17, 5, 0, 0, 7); c.fill(); }
    if (l === 3) { var q = [P(p[0] - 0.8, p[1] - 0.8, z), P(p[0] + 0.8, p[1] - 0.8, z), P(p[0] + 0.8, p[1] + 0.8, z), P(p[0] - 0.8, p[1] + 0.8, z)]; c.beginPath(); q.forEach(function (k, i) { i ? c.lineTo(k[0], k[1]) : c.moveTo(k[0], k[1]); }); c.closePath(); c.lineJoin = 'round'; c.strokeStyle = 'rgba(23,178,164,.35)'; c.lineWidth = 9; c.stroke(); c.strokeStyle = '#c9fff6'; c.lineWidth = 3; c.stroke(); }
  });
}
function drawFront(c, t, g) {      // el zócalo de adelante, con el hueco de la puerta
  var col = ['#8f857b', '#4fa394', '#17507f', '#7d1f2b'][g.parts.walls], h = 0.2;
  box(c, t.W, -0.22, 0, t.W + 0.12, t.H + 0.12, h, col); box(c, 0 - 0.22, t.H, 0, DOOR_X + 0.02, t.H + 0.12, h, col); box(c, DOOR_X + 0.98, t.H, 0, t.W + 0.12, t.H + 0.12, h, col);
  if (g.tier > 0) { c.globalAlpha = 0.16; poly(c, [P(t.W + 0.06, 0, h), P(t.W + 0.06, t.H, h), P(t.W + 0.06, t.H, 1), P(t.W + 0.06, 0, 1)], '#d8f2fa'); poly(c, [P(DOOR_X + 1, t.H + 0.06, h), P(t.W, t.H + 0.06, h), P(t.W, t.H + 0.06, 1), P(DOOR_X + 1, t.H + 0.06, 1)], '#d8f2fa'); c.globalAlpha = 1; }
  // cartel en la vereda
  var x = t.W + 1.35, y = t.H + 1.35, H = 1.75 + g.tier * 0.12, sg = ['#c49a68', '#17507f', '#fff3c9', '#c8372d'][g.parts.sign];
  blob(c, x, y, 0.22); rod(c, [x, y, 0], [x, y, H], 4, '#3a3f4b'); box(c, x - 0.08, y - 0.5, H - 1.3, x + 0.08, y + 0.5, H, sg);
  c.save(); var p = P(x + 0.08, y + 0.5, H); c.transform(TW / 200, -TH / 200, 0, ZH / 100, p[0], p[1]); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = ['#2b2f3a', '#fff6dc', '#c8372d', '#ffe9a8'][g.parts.sign]; c.font = '64px Bahiana, sans-serif'; c.fillText('GYM', 50, 46, 84); c.font = '800 20px Chivo'; c.fillText(L('ABIERTO', 'OPEN'), 50, 98, 84); c.restore();
}

// ===== Cámara =====
function resize() {
  var r = cv.parentNode.getBoundingClientRect(); view.dpr = Math.min(2, window.devicePixelRatio || 1); view.w = r.width; view.h = r.height;
  cv.width = Math.round(r.width * view.dpr); cv.height = Math.round(r.height * view.dpr); cache = {}; fit();
}
function fit() {
  var t = tier(), narrow = view.w < 720, l = P(-0.4, t.H + 1.2)[0], r = P(t.W + 1.2, -0.4)[0], top = P(0, 0, t.wall + 0.5)[1], bot = P(t.W + 0.8, t.H + 0.8)[1];
  var pad = narrow ? { t: 118, b: 150, x: 4 } : { t: 78, b: 118, x: 30 };
  view.base = Math.min((view.w - pad.x * 2) / (r - l), (view.h - pad.t - pad.b) / (bot - top), 2.4);
  var s = view.s = view.base * view.zoom;
  view.ox = view.w / 2 - (l + r) / 2 * s + view.px; view.oy = pad.t + (view.h - pad.t - pad.b) / 2 - (top + bot) / 2 * s + view.py;
}
function toScreen(x, y, z) { var p = P(x, y, z); return [p[0] * view.s + view.ox, p[1] * view.s + view.oy]; }
function toTile(sx, sy, z) { var a = (sx - view.ox) / view.s, b = (sy - view.oy) / view.s + (z || 0) * ZH; return [a / TW + b / TH, b / TH - a / TW]; }

// Las capas que no se mueven se dibujan una vez y se reutilizan
var cache = {};
function layer(name, key, draw) {
  var k = [key, view.s.toFixed(3), Math.round(view.ox), Math.round(view.oy)].join('|'), o = cache[name];
  if (!o) { o = cache[name] = { c: document.createElement('canvas') }; o.c.width = cv.width; o.c.height = cv.height; }
  if (o.k !== k) { o.k = k; var c = o.c.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(view.dpr * view.s, 0, 0, view.dpr * view.s, view.dpr * view.ox, view.dpr * view.oy); draw(c); }
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.drawImage(o.c, 0, 0); world();
}
function world() { cx.setTransform(view.dpr * view.s, 0, 0, view.dpr * view.s, view.dpr * view.ox, view.dpr * view.oy); }
const SKY = [[8, 255, 236, 205], [10, 255, 252, 244], [15, 255, 255, 255], [17.5, 255, 222, 178], [19, 214, 160, 170], [20.5, 112, 116, 176], [23, 92, 98, 160]];
function tint(h) { for (var i = 1; i < SKY.length; i++) if (h <= SKY[i][0]) { var a = SKY[i - 1], b = SKY[i], k = clamp((h - a[0]) / (b[0] - a[0]), 0, 1); return [1, 2, 3].map(function (j) { return a[j] + (b[j] - a[j]) * k; }); } return SKY[6].slice(1); }
function dark() { if (R.heist) return R.heist.alarm ? 'gen' : 'night'; return R.dark && R.hour < R.dark.until ? R.dark.how : null; }    // corte de luz: 'gen' o 'candle'
function wash(rgb, amt) { cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalCompositeOperation = 'multiply'; cx.fillStyle = 'rgb(' + rgb.map(function (v) { return Math.round(255 - (255 - v) * amt); }).join(',') + ')'; cx.fillRect(0, 0, cv.width, cv.height); cx.globalCompositeOperation = 'source-over'; world(); }

// ===== Cuadro completo =====
function drawItem(c, it, users, t) {
  var d = ITEMS[it.type], list = parts(it, users.length, t).map(function (o) { return { b: boxW(it, o.b), o: o }; });
  users.forEach(function (v) {
    var pose = d.pose, p = slotPos(it, v.slot), u = toWorld(it, 0, d.h / 2), m = toWorld(it, d.w, d.h / 2), n = Math.hypot(u[0] - m[0], u[1] - m[1]), f = [(u[0] - m[0]) / n, (u[1] - m[1]) / n], at = p, lift = 0, z = [0, 1.4];
    var L2 = function (a, b) { return toWorld(it, a, b); };
    if (pose === 'curl') { at = L2(1, 0.68); var q = L2(1, 1.68); f = [q[0] - at[0], q[1] - at[1]]; }
    if (pose === 'bench') { at = L2(0.8, 0.5); f = [-f[0], -f[1]]; z = [0.41, 1.4]; }
    if (pose === 'abs') { at = L2(0.95, 0.5); f = [-f[0], -f[1]]; z = [0.11, 1]; }
    if (pose === 'bike') at = L2(0.62, 0.5); if (pose === 'punch') at = L2(1.2, 0.5); if (pose === 'run') at = L2(1.05, 0.5); if (pose === 'pull') at = L2(1.05, 0.5); if (pose === 'press') { at = L2(1.0, 0.5); }
    if (pose === 'squat') at = L2(0.5, 1);
    if (pose === 'spar') { lift = 0.35; at = L2(v.slot ? 1.85 : 1.15, 1.5); f = v.slot ? f : [-f[0], -f[1]]; z = [0.36, 1.8]; }
    var k = kit(v.m); k.plate = FINISH[it.lvl - 1].d;
    var J = skeleton(pose, at, f, v.ph * ({ run: 10, bike: 6, punch: 5, spar: 4, curl: 3.2, abs: 3 }[pose] || 3.2)), r = 0.14;
    list.push({ b: pose === 'bike' ? [at[0] - 0.05, at[1] - 0.05, 0.71, at[0] + 0.05, at[1] + 0.05, 1.5] : [at[0] - r, at[1] - r, z[0], at[0] + r, at[1] + r, z[1]], f: function () { drawPerson(c, J, k, lift); } });
  });
  paintSort(list).forEach(function (e) { e.f ? e.f() : drawPart(c, it, { t: e.o.t, b: e.b, p: e.o.p, c: e.o.c, w: e.o.w }); });
}
function shadowOf(c, it) { var s = size(it); if (ITEMS[it.type].comfort && it.type !== 'buffet') blob(c, it.x + 0.5, it.y + 0.5, 0.36); else flat(c, it.x + 0.1, it.y + 0.14, it.x + s.w + 0.04, it.y + s.h + 0.06, 'rgba(20,24,40,.16)'); }

function render(dt) {
  clock += dt; var t = tier(), g = gym(), h = R.hour, i;
  var rgb = tint(h), out0 = dark(), street = out0 ? rgb.map(function (v) { return v * (R.heist ? 0.68 : 0.42); }) : rgb;
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.fillStyle = '#7f8a86'; cx.fillRect(0, 0, cv.width, cv.height);
  layer('city', [g.hood, g.tier, h > 18.7, !!out0, lang].join(), function (c) { drawCity(c, t, h); });
  drawRide(t, dt);
  wash(street, 1);
  layer('room', [g.hood, !!out0, g.alarm, g.tier, g.parts.floor, g.parts.walls, g.parts.sign, G.level, h > 18.7, G.name, cupWallKey()].join(), function (c) { drawRoom(c, t, g); });
  if (g.parts.sign === 3) wallPlane(cx, 'back', t.W, t.wall, function (c, w, z) { var sw = Math.min(w - 60, 520) + 14, n = 22; for (i = 0; i < n; i++) { c.fillStyle = (i + Math.floor(clock * 4)) % 3 ? '#ffe9a8' : '#fffef2'; [19, 26 + Math.min(104, z * 0.42) + 7].forEach(function (y) { c.beginPath(); c.arc((w - sw) / 2 + i * sw / (n - 1), y, 5, 0, 7); c.fill(); }); } });
  // sol por la ventana
  if (h < 17) { cx.globalAlpha = 0.16 * clamp(1 - Math.abs(h - 11) / 7, 0, 1); for (i = 0; i <= g.tier; i++) { var y0 = t.H - 0.7 - i * 2.1, k = (h - 8) * 0.12; if (y0 > 1.4) poly(cx, [P(0.6, y0 + k), P(0.6, y0 - 1.2 + k), P(2.6, y0 - 1.5 + k), P(2.6, y0 - 0.2 + k)], '#fff3b0'); } cx.globalAlpha = 1; }

  drawLitter(t);
  g.dirt.forEach(function (d) {
    var p = P(d.x, d.y), hot = selected && selected.dirt === d;
    if (d.k === 0) { cx.fillStyle = 'rgba(70,130,190,.5)'; cx.beginPath(); cx.ellipse(p[0], p[1], 13, 6, 0, 0, 7); cx.ellipse(p[0] + 10, p[1] + 4, 6, 3, 0, 0, 7); cx.fill(); cx.fillStyle = 'rgba(255,255,255,.55)'; cx.beginPath(); cx.ellipse(p[0] - 4, p[1] - 1.5, 4, 1.5, 0, 0, 7); cx.fill(); }
    if (d.k === 1) { poly(cx, [[p[0] - 12, p[1]], [p[0] - 2, p[1] - 7], [p[0] + 12, p[1] - 1], [p[0] + 3, p[1] + 7]], '#f7f7f5'); poly(cx, [[p[0] - 6, p[1] + 2], [p[0] + 3, p[1] - 5], [p[0] + 6, p[1] - 4], [p[0] - 2, p[1] + 4]], '#e0526b'); }
    if (d.k === 3) for (i = 0; i < 16; i++) { cx.fillStyle = ['#c8372d', '#f2b91d', '#3f7fc4', '#17b2a4', '#f7f7f5'][i % 5]; cx.fillRect(p[0] - 17 + (i * 7.3 + d.x * 31) % 34, p[1] - 8 + (i * 4.1 + d.y * 17) % 16, 4, 2.4); }    // papel picado
    if (d.k === 2) { cx.fillStyle = 'rgba(95,70,45,.5)'; [[0, 0, 7], [9, 3, 4], [-8, 3, 5], [2, 6, 3]].forEach(function (q) { cx.beginPath(); cx.ellipse(p[0] + q[0], p[1] + q[1], q[2], q[2] / 2, 0, 0, 7); cx.fill(); }); }
  });
  if (ghost) drawGhostFloor(t);
  if (selected && selected.item) { var s0 = size(selected.item), q = selected.item; flat(cx, q.x, q.y, q.x + s0.w, q.y + s0.h, 'rgba(242,185,29,.55)'); }

  // todo lo que está parado sobre el piso
  var all = [], people = R.vis.filter(function (v) { return v.st !== 'use'; }), inside = function (o) { return o.y < t.H && o.x < t.W; };
  g.items.forEach(function (it) { if (ghost && ghost.move === it) return; shadowOf(cx, it); var s = size(it), z = drop(it); all.push({ b: [it.x + 0.05, it.y + 0.05, 0, it.x + s.w - 0.05, it.y + s.h - 0.05, 2], f: function () { if (z) { cx.save(); cx.translate(0, -z); } drawItem(cx, it, R.vis.filter(function (v) { return v.st === 'use' && v.item === it.id; }), clock); if (z) cx.restore(); if (it.broken) smoke(it); } }); });
  var addP = function (o, k, pose, sp) { blob(cx, o.x, o.y, 0.2); (inside(o) ? all : out).push({ b: [o.x - 0.12, o.y - 0.12, 0, o.x + 0.12, o.y + 0.12, 1.3], f: function () { drawPerson(cx, skeleton(pose, [o.x, o.y], o.dir, sp), k); } }); }, out = [];
  people.forEach(function (v) { var w = v.st === 'queue'; addP(v, v.paper ? paperKit(kit(v.m), v.paper) : kit(v.m), w ? 'wait' : 'walk', w ? clock * 3 + v.id : v.ph); });
  R.workers.forEach(function (w) { addP(w, crewKit(w.k), w.path ? 'walk' : w.job ? (w.k === 'cleaner' || (w.k === 'manager' && !w.job.type) ? 'mop' : 'fix') : w.k === 'coach' ? 'cheer' : w.k === 'guard' && !w.asleep ? 'wait' : 'stand', w.path ? w.ph : w.k === 'guard' ? clock : clock * 6); });
  if (!R.heist) drawWalkers(addP);
  addBanner(out, t);
  if (R.heist) {
    R.heist.th.forEach(function (o, n) { addP(o, THIEVES[n], R.heist.phase === 'work' ? 'fix' : 'walk', R.heist.phase === 'work' ? clock * 7 + n : o.ph); });
    if (R.heist.carry) { var ci = R.heist.carry, cs = size(ci), c0 = R.heist.th[0], c1 = R.heist.th[1], mx = (c0.x + c1.x) / 2, my = (c0.y + c1.y) / 2, fake = Object.assign({}, ci, { x: mx - cs.w / 2, y: my - cs.h / 2 }); (inside({ x: mx, y: my }) ? all : out).push({ b: [mx - 0.1, my - 0.1, 0.7, mx + 0.1, my + 0.1, 1.6], f: function () { cx.save(); cx.translate(0, -26 + Math.sin(c0.ph) * 1.5); drawItem(cx, fake, [], 0); cx.restore(); } }); }
  }
  if (ghost) { var gs = size(ghost.it); all.push({ b: [ghost.it.x + 0.05, ghost.it.y + 0.05, 0, ghost.it.x + gs.w - 0.05, ghost.it.y + gs.h - 0.05, 2], f: function () { cx.globalAlpha = 0.78; drawItem(cx, ghost.it, [], 0); cx.globalAlpha = 1; } }); }
  paintSort(all).forEach(function (e) { e.f(); });
  drawFront(cx, t, g); drawLamps(cx, t, g);
  paintSort(out).forEach(function (e) { e.f(); });

  wash(out0 === 'candle' ? street : rgb, out0 === 'candle' || out0 === 'night' ? 0.85 : 0.42);
  if (R.heist) nightFx(); if (out0 === 'candle') candles(t); else if (out0 === 'night') { /* a oscuras */ } else if (h > 17) glow(t, g, clamp((h - 17) / 3, 0, 1));
  honkBubble(t); if (!R.heist) streetBubbles();
  if (R.heist) R.heist.th.concat(R.workers).forEach(function (v) { if (v.say) bubble(v); });
  R.vis.forEach(function (v) { if (v.say) bubble(v); else if (v.st === 'queue' && v.t > 3) ring(v); });
  drawFx(dt);
}
function glow(t, g, k) {
  cx.globalCompositeOperation = 'screen'; var l = g.parts.lights, col = ['255,190,90', '200,225,255', '255,205,120', '255,214,170'][l];
  lamps(t, g).forEach(function (p) { var a = P(p[0], p[1], 0.3), r = (l ? 150 : 190), gr = cx.createRadialGradient(a[0], a[1], 0, a[0], a[1], r); gr.addColorStop(0, 'rgba(' + col + ',' + (l === 3 ? 0.3 : l ? 0.34 : 0.26) * k + ')'); gr.addColorStop(1, 'rgba(' + col + ',0)'); cx.fillStyle = gr; cx.fillRect(a[0] - r, a[1] - r, r * 2, r * 2); });
  cx.globalCompositeOperation = 'source-over';
}
// linternas, sirena y cuánto les falta para desarmarla
function nightFx() {
  var h = R.heist;
  cx.globalCompositeOperation = 'screen';
  h.th.forEach(function (o, n) { var a = P(o.x + o.dir[0] * 0.9, o.y + o.dir[1] * 0.9, 0.2), r = 92 + Math.sin(clock * 5 + n * 2) * 6, gr = cx.createRadialGradient(a[0], a[1], 0, a[0], a[1], r); gr.addColorStop(0, 'rgba(255,240,190,.62)'); gr.addColorStop(0.5, 'rgba(255,235,170,.22)'); gr.addColorStop(1, 'rgba(255,235,170,0)'); cx.fillStyle = gr; cx.fillRect(a[0] - r, a[1] - r, r * 2, r * 2); });
  cx.globalCompositeOperation = 'source-over';
  if (h.alarm) { cx.setTransform(1, 0, 0, 1, 0, 0); cx.fillStyle = 'rgba(200,40,30,' + (still ? 0.12 : 0.06 + 0.14 * (0.5 + 0.5 * Math.sin(clock * 7))) + ')'; cx.fillRect(0, 0, cv.width, cv.height); world(); }
  if (h.phase === 'work') { var s = size(h.it), p = P(h.it.x + s.w / 2, h.it.y + s.h / 2, 2.1); cx.lineWidth = 6; cx.strokeStyle = 'rgba(255,255,255,.8)'; cx.beginPath(); cx.arc(p[0], p[1], 14, 0, 7); cx.stroke(); cx.strokeStyle = '#c8372d'; cx.beginPath(); cx.arc(p[0], p[1], 14, -1.57, -1.57 + clamp(h.work, 0, 1) * 6.28); cx.stroke(); }
}
function candles(t) {
  [[0.3, 0.3], [t.W - 0.4, 0.35], [0.35, t.H - 0.5], [t.W / 2, 0.3], [0.3, t.H / 2], [t.W - 0.5, t.H - 0.6]].forEach(function (q, i) {
    var a = P(q[0], q[1], 0.3), f = 1 + Math.sin(clock * 9 + i * 2) * 0.06, r = 120 * f; box(cx, q[0] - 0.05, q[1] - 0.05, 0, q[0] + 0.05, q[1] + 0.05, 0.24, '#fff6dc'); cx.fillStyle = '#ffd36b'; cx.beginPath(); cx.ellipse(a[0], a[1] - 2, 2.6, 5 * f, 0, 0, 7); cx.fill();
    cx.globalCompositeOperation = 'screen'; var gr = cx.createRadialGradient(a[0], a[1], 0, a[0], a[1], r); gr.addColorStop(0, 'rgba(255,170,70,.5)'); gr.addColorStop(1, 'rgba(255,170,70,0)'); cx.fillStyle = gr; cx.fillRect(a[0] - r, a[1] - r, r * 2, r * 2); cx.globalCompositeOperation = 'source-over';
  });
}
// Lo que pasa por la calle. Si arreglaste con los choferes, el 60 saluda en la puerta.
var ride = { x: -18, honk: 9 };
function honks() { return !VISIT && G.day <= G.honkUntil && gym().hood === 'colegiales'; }
function honkBubble(t) {
  if (ride.honk > 1.7) return; var p = P(ride.x + 3.2, t.H + 6, 3), f = 1 / Math.max(0.55, Math.min(1.25, view.s)), j = still ? 0 : Math.sin(ride.honk * 40) * 1.5 * Math.max(0, 1 - ride.honk);
  cx.save(); cx.translate(p[0] + j, p[1]); cx.scale(f, f); cx.rotate(-0.05); cx.font = '30px Bahiana, Chivo, sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; var s = L('¡Piii, piii!', 'Honk honk!'), w = cx.measureText(s).width + 22;
  cx.fillStyle = '#fffdf6'; cx.beginPath(); cx.roundRect(-w / 2, -20, w, 36, 9); cx.fill(); cx.beginPath(); cx.moveTo(-4, 14); cx.lineTo(10, 14); cx.lineTo(8, 27); cx.fill(); cx.fillStyle = '#c8372d'; cx.fillText(s, 0, 0); cx.restore();
}
function drawRide(t, dt) {
  var mark = view.w * (view.w < 720 ? 0.26 : 0.17), front = function () { return toScreen(ride.x + 3.2, t.H + 6, 0)[0]; };    // que salude donde los botones no lo tapan
  var was = front(), k = hood().ride; ride.x += dt * (ride.honk < 1.5 ? 0.7 : 2.4); if (ride.x > 42) ride.x = -18; ride.honk += dt;
  if (honks() && was < mark && front() >= mark) onHonk();
  if (ride.x > t.W + 16) return; var x = ride.x, y = t.H + 4.75;
  if (k.k === 'taxi') {
    flat(cx, x, y + 0.2, x + 2.3, y + 1.3, 'rgba(20,24,40,.25)'); box(cx, x, y + 0.2, 0.18, x + 2.2, y + 1.2, 0.55, '#22262e'); box(cx, x + 0.5, y + 0.28, 0.55, x + 1.6, y + 1.12, 0.92, '#f2c81d'); box(cx, x + 0.9, y + 0.55, 0.92, x + 1.2, y + 0.85, 1.05, '#f7f7f5'); facade(cx, 'y', y + 1.12, x + 0.5, x + 1.6, 0.92, function (c) { rect(c, 10, 8, 40, 24, '#9fc7d6'); rect(c, 58, 8, 40, 24, '#9fc7d6'); });
    [0.45, 1.75].forEach(function (o) { disc(cx, x + o, y + 1.2, 0.2, 0.2, 'y', 0.06, '#2b2f3a'); }); return;
  }
  if (k.k === 'tram') {
    flat(cx, x, y + 0.1, x + 4.6, y + 1.5, 'rgba(20,24,40,.25)'); box(cx, x, y, 0.2, x + 4.5, y + 1.3, 0.85, '#2f6b4a'); box(cx, x + 0.1, y + 0.05, 0.85, x + 4.4, y + 1.25, 1.45, '#f3e6c2'); box(cx, x, y, 1.45, x + 4.5, y + 1.3, 1.62, '#8a4a30'); rod(cx, [x + 2.2, y + 0.65, 1.62], [x + 0.9, y + 0.65, 2.7], 2, '#3a3f4b');
    facade(cx, 'y', y + 1.25, x + 0.1, x + 4.4, 1.45, function (c, w) { for (var i = 0; i < 7; i++) rect(c, 16 + i * 59, 10, 42, 40, '#7fa6b0'); }); [1, 3.5].forEach(function (o) { disc(cx, x + o, y + 1.3, 0.2, 0.2, 'y', 0.06, '#2b2f3a'); }); return;
  }
  flat(cx, x, y + 0.1, x + 4.3, y + 1.5, 'rgba(20,24,40,.25)'); box(cx, x, y, 0.22, x + 4.2, y + 1.3, 0.7, k.body); box(cx, x, y, 0.7, x + 4.2, y + 1.3, 1.25, '#26333d'); box(cx, x, y, 1.25, x + 4.2, y + 1.3, 1.6, k.roof);
  facade(cx, 'y', y + 1.3, x, x + 4.2, 1.6, function (c, w) { for (var i = 0; i < 5; i++) rect(c, 20 + i * 78, 40, 62, 46, '#9fc7d6'); rect(c, 0, 100, w, 6, '#f7f7f5'); c.fillStyle = '#17507f'; c.font = '900 30px Chivo'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(k.n, w - 40, 18); });
  if (ride.honk < 1.7 && honks()) { var a = Math.sin(ride.honk * 13) * 0.16; rod(cx, [x + 3.75, y + 1.32, 0.98], [x + 3.75 + a, y + 1.62, 1.55], 5, SKIN[1]); rod(cx, [x + 3.75, y + 1.32, 0.98], [x + 3.75 + a / 3, y + 1.44, 1.18], 6, SHIRT[8]); }    // el chofer saluda
  [0.8, 3.4].forEach(function (o) { disc(cx, x + o, y + 1.3, 0.26, 0.26, 'y', 0.06, '#2b2f3a'); });
}
function drawGhostFloor(t) {
  var s = size(ghost.it), g = grid(), ok = !ghost.why;
  for (var x = 0; x < t.W; x++) for (var y = 0; y < t.H; y++) if (!g[y * t.W + x]) flat(cx, x + 0.04, y + 0.04, x + 0.96, y + 0.96, 'rgba(255,255,255,.2)');
  flat(cx, ghost.it.x, ghost.it.y, ghost.it.x + s.w, ghost.it.y + s.h, ok ? 'rgba(64,190,110,.75)' : 'rgba(216,50,45,.75)');
}
function smoke(it) { var s = size(it), x = it.x + s.w / 2, y = it.y + s.h / 2; for (var i = 0; i < 4; i++) { var k = (clock * 0.7 + i / 4) % 1, p = P(x, y, 0.8 + k * 1.3); cx.fillStyle = 'rgba(60,60,68,' + 0.45 * (1 - k) + ')'; cx.beginPath(); cx.arc(p[0] + Math.sin(k * 6 + i) * 6, p[1], 5 + k * 10, 0, 7); cx.fill(); } var q = P(x, y, 1.9 + Math.sin(clock * 5) * 0.06); cx.fillStyle = '#c8372d'; cx.beginPath(); cx.arc(q[0], q[1], 12, 0, 7); cx.fill(); cx.fillStyle = '#fff'; cx.font = '900 17px Chivo, sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText('!', q[0], q[1] + 1); }
function ring(v) { var p = P(v.x, v.y, 1.62), k = clamp(v.t / PATIENCE, 0, 1); cx.lineWidth = 3.4; cx.strokeStyle = 'rgba(255,255,255,.75)'; cx.beginPath(); cx.arc(p[0], p[1], 6, 0, 7); cx.stroke(); cx.strokeStyle = k > 0.6 ? '#c8372d' : '#f2b91d'; cx.beginPath(); cx.arc(p[0], p[1], 6, -1.57, -1.57 + k * 6.28); cx.stroke(); }
function bubble(v) {
  var p = P(v.x, v.y, 1.66), f = 1 / Math.max(0.55, Math.min(1.25, view.s)); cx.save(); cx.translate(p[0], p[1]); cx.scale(f, f); cx.font = '700 13px Chivo, sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
  var w = cx.measureText(v.say.txt).width + 18; cx.fillStyle = '#fffdf6'; cx.beginPath(); cx.roundRect(-w / 2, -27, w, 22, 7); cx.fill(); cx.beginPath(); cx.moveTo(-5, -6); cx.lineTo(5, -6); cx.lineTo(0, 1); cx.fill(); cx.fillStyle = '#1d2733'; cx.fillText(v.say.txt, 0, -15.5); cx.restore();
}

// ===== Efectos =====
var drops = {};
function drop(it) { var a = drops[it.id]; if (a === undefined || still) return 0; a = drops[it.id] = a + 1 / 22; if (a >= 1) { delete drops[it.id]; for (var i = 0; i < 9; i++) { var s = size(it); fx.push({ k: 'dust', x: it.x + Math.random() * s.w, y: it.y + s.h, z: 0, t: 0, life: 0.6, vx: (Math.random() - 0.5) * 2, vy: Math.random() }); } return 0; } return 90 * (1 - a) * (1 - a); }
function confetti() { if (still) return; var t = tier(); for (var i = 0; i < 130; i++) fx.push({ k: 'conf', x: Math.random() * t.W, y: Math.random() * t.H, z: 3 + Math.random() * 3, t: -Math.random() * 0.8, life: 3.2, c: ['#c8372d', '#f2b91d', '#3f7fc4', '#17b2a4', '#f7f7f5'][i % 5] }); }
function floatText(txt, x, y, col) { fx.push({ k: 'txt', txt: txt, x: x, y: y, z: 1.6, t: 0, life: 1.3, c: col || '#fff6dc' }); }
function drawFx(dt) {
  fx = fx.filter(function (f) {
    f.t += dt; if (f.t < 0) return true; var k = f.t / f.life; if (k >= 1) return false;
    if (f.k === 'txt') { var p = P(f.x, f.y, f.z + k * 0.9), s = 1 / Math.max(0.6, Math.min(1.3, view.s)); cx.save(); cx.translate(p[0], p[1]); cx.scale(s, s); cx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1; cx.font = '900 16px Chivo, sans-serif'; cx.textAlign = 'center'; cx.lineWidth = 4; cx.lineJoin = 'round'; cx.strokeStyle = '#1d2733'; cx.strokeText(f.txt, 0, 0); cx.fillStyle = f.c; cx.fillText(f.txt, 0, 0); cx.restore(); }
    if (f.k === 'dust') { p = P(f.x + f.vx * k * 0.5, f.y + f.vy * k * 0.5, k * 0.4); cx.fillStyle = 'rgba(235,228,212,' + 0.7 * (1 - k) + ')'; cx.beginPath(); cx.arc(p[0], p[1], 4 + k * 9, 0, 7); cx.fill(); }
    if (f.k === 'conf') { p = P(f.x + Math.sin(f.t * 3 + f.x * 9) * 0.2, f.y, Math.max(0.02, f.z - f.t * 1.9)); cx.save(); cx.translate(p[0], p[1]); cx.rotate(f.t * 4 + f.x); cx.globalAlpha = k > 0.8 ? (1 - k) * 5 : 1; cx.fillStyle = f.c; cx.fillRect(-3.5, -2 * Math.abs(Math.cos(f.t * 6)), 7, 4 * Math.abs(Math.cos(f.t * 6)) + 0.6); cx.restore(); }
    return true;
  });
}

// Miniatura de una máquina para las listas: es la misma que ves en el piso
function thumb(el, type, lvl) {
  var d = ITEMS[type], w = el.clientWidth || 96, h = el.clientHeight || 72, r = Math.min(2, window.devicePixelRatio || 1), c = el.getContext('2d'); el.width = w * r; el.height = h * r;
  var tall = type === 'ring' ? 1.3 : { mat: 0.3, bench: 1.1, plant: 1, bike: 1.2, water: 1.2, buffet: 1.2, dumbbell: 0.9, legpress: 1.1 }[type] || 2, sw = (d.w + d.h) * TW / 2, sh = (d.w + d.h) * TH / 2 + tall * ZH, s = Math.min((w - 10) / sw, (h - 8) / sh) * r;
  c.setTransform(s, 0, 0, s, w * r / 2 - (d.w - d.h) * TW / 4 * s, h * r - 5 * r - (d.w + d.h) * TH / 2 * s);
  var it = { id: 0, type: type, x: 0, y: 0, rot: 0, lvl: lvl || 1 }; shadowOf(c, it); drawItem(c, it, [], 0);
}
function face(el, m, isCrew) {
  var r = Math.min(2, window.devicePixelRatio || 1), w = el.clientWidth || 48, h = el.clientHeight || 48, c = el.getContext('2d'); el.width = w * r; el.height = h * r; var s = h / 46 * r;
  c.setTransform(s * 1.5, 0, 0, s * 1.5, w * r / 2, h * r * 1.86); drawPerson(c, skeleton('stand', [0, 0], [0.707, 0.707], 0), isCrew ? crewKit(m) : kit(m));
}
