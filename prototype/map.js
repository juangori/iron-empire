// ===== IRON EMPIRE (prototipo) - LA CIUDAD =====
// Una hoja de guía de calles con tus gimnasios en miniatura. Cada uno es el de verdad, funcionando:
// la misma gente, las mismas máquinas. Tocás uno para ver cómo viene, y entrás.

var city = { on: false, sel: null, t: 0, acc: 0, w: 0, h: 0, dpr: 1, paper: null, rooms: {}, pins: '', sheet: '' };
const COAST = [[41, 0], [52, 9], [67, 15], [81, 27], [91, 38], [94, 55], [96, 68], [100, 74]];
const LINE60 = [[70, 71], [66, 60], [66, 47], [60, 37], [45, 26], [32, 17], [22, 8], [16, -3]];
const AVENUES = [
  [[[-2, 71], [30, 62], [58, 56], [82, 56]], 'Av. Rivadavia', 0.3], [[[-2, 47], [26, 45], [54, 47], [84, 45]], 'Av. Corrientes', 0.34],
  [[[8, -2], [28, 14], [48, 24], [64, 33], [70, 40]], 'Av. Cabildo', 0.17], [[[69, 36], [70, 54], [70, 74], [71, 88]], '9 de Julio', 0.52], [[[20, 100], [44, 84], [68, 74], [92, 68]], 'Av. San Juan', 0.42], [[[12, 88], [30, 56], [52, 22]], 'J. B. Justo', 0.22]
];
const PARKS = [[[58, 18], [68, 22], [66, 29], [56, 26]], [[18, 76], [27, 73], [29, 80], [20, 83]], [[46, 52], [51, 50], [53, 56], [48, 58]], [[84, 60], [90, 59], [92, 70], [87, 70]], [[8, 30], [15, 28], [16, 38], [9, 39]]];
const CELL_LINES = ['60 68', '41 59', '152', '', '19 71', '39 111', '60 12', '', '24 168', '92 109', '29 64', '7 111', '2 26', '86 84', '53 28', '64 152', '180', '4 97', '46 25', '20 86'];

function sizeMap() {
  var b = $('mapbox').getBoundingClientRect(); city.w = b.width; city.h = b.height; city.dpr = Math.min(2, window.devicePixelRatio || 1);
  var m = $('map'); m.width = Math.round(city.w * city.dpr); m.height = Math.round(city.h * city.dpr); city.paper = null; city.rooms = {}; city.acc = 1;
}
function M(p) { return [p[0] / 100 * city.w, p[1] / 100 * city.h]; }
function trace(c, pts, close) { c.beginPath(); pts.forEach(function (p, i) { p = M(p); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); if (close) c.closePath(); }
function along(pts, k) {        // punto a una fracción del recorrido, con su ángulo
  var q = pts.map(M), len = [], tot = 0, i; for (i = 1; i < q.length; i++) { len.push(Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); tot += len[i - 1]; }
  var d = k * tot; for (i = 0; i < len.length - 1 && d > len[i]; i++) d -= len[i];
  var f = d / len[i], a = q[i], b = q[i + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[1] - a[1], b[0] - a[0])];
}
function label(c, txt, p, font, col, halo) { var a = p[2]; if (a > 1.6 || a < -1.6) a += Math.PI; c.save(); c.translate(p[0], p[1]); c.rotate(a); c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle'; if (halo) { c.strokeStyle = halo; c.lineWidth = 4; c.lineJoin = 'round'; c.strokeText(txt, 0, 0); } c.fillStyle = col; c.fillText(txt, 0, 0); c.restore(); }

function drawPaper() {
  var o = city.paper = document.createElement('canvas'), c = o.getContext('2d'), w = city.w, h = city.h, i, j, small = w < 560; o.width = w * city.dpr; o.height = h * city.dpr; c.scale(city.dpr, city.dpr);
  c.fillStyle = '#eadfbe'; c.fillRect(0, 0, w, h);
  // manzanas: dos tramas de calles, como si el damero se hubiera torcido
  var streets = function (ang, step, clip) { c.save(); if (clip) { trace(c, clip, true); c.clip(); c.fillStyle = '#eadfbe'; c.fillRect(0, 0, w, h); } c.translate(w / 2, h / 2); c.rotate(ang); c.strokeStyle = '#fbf6e6'; c.lineWidth = small ? 1.8 : 2.6; c.beginPath(); var R0 = w + h; for (i = -R0; i < R0; i += step) { c.moveTo(i, -R0); c.lineTo(i, R0); c.moveTo(-R0, i * 1.15); c.lineTo(R0, i * 1.15); } c.stroke(); c.restore(); };
  var st = small ? 11 : 17; streets(-0.62, st); streets(0.03, st, [[62, 30], [100, 30], [100, 80], [62, 78]]); streets(0.3, st, [[-2, 72], [40, 60], [62, 78], [58, 102], [-2, 102]]);
  PARKS.forEach(function (p, n) { trace(c, p, true); c.fillStyle = '#a5c98c'; c.fill(); c.fillStyle = '#7fae6c'; for (i = 0; i < 7; i++) { var q = M([p[0][0] + (p[2][0] - p[0][0]) * ((i * 0.37 + 0.2) % 0.9), p[0][1] + (p[2][1] - p[0][1]) * ((i * 0.53 + 0.15) % 0.9)]); c.beginPath(); c.arc(q[0], q[1], small ? 2.4 : 4, 0, 7); c.fill(); } });
  // río y Riachuelo
  trace(c, COAST.concat([[102, 74], [102, -2], [41, -2]]), true); c.fillStyle = '#a9cbd2'; c.fill(); c.save(); c.clip(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.6;
  for (i = 0; i < 90; i++) { var x = (i * 97) % w, y = (i * 53) % (h * 0.75); c.beginPath(); c.moveTo(x - 8, y); c.quadraticCurveTo(x - 4, y - 4, x, y); c.quadraticCurveTo(x + 4, y + 4, x + 8, y); c.stroke(); } c.restore();
  trace(c, COAST); c.strokeStyle = '#17507f'; c.lineWidth = 2.4; c.stroke();
  trace(c, [[102, 90], [93, 93], [84, 97], [74, 95], [64, 102]]); c.strokeStyle = '#17507f'; c.lineWidth = small ? 13 : 20; c.lineJoin = 'round'; c.stroke(); c.strokeStyle = '#a9cbd2'; c.lineWidth -= 4; c.stroke();
  // tren y avenidas
  trace(c, [[-2, 24], [18, 34], [38, 40], [60, 42], [82, 34]]); c.strokeStyle = '#4a5560'; c.lineWidth = 3; c.stroke(); c.setLineDash([7, 7]); c.strokeStyle = '#f7f3e6'; c.lineWidth = 1.6; c.stroke(); c.setLineDash([]);
  AVENUES.forEach(function (a) { trace(c, a[0]); c.lineCap = 'round'; c.strokeStyle = '#c99a2a'; c.lineWidth = small ? 7 : 11; c.stroke(); c.strokeStyle = '#fbe39a'; c.lineWidth -= 3; c.stroke(); });
  trace(c, LINE60); c.strokeStyle = '#fff'; c.lineWidth = small ? 6.5 : 9; c.stroke(); c.strokeStyle = '#c8372d'; c.lineWidth = small ? 3.6 : 5; c.stroke();
  if (!small) AVENUES.forEach(function (a) { label(c, a[1], along(a[0], a[2]), '700 12px Chivo, sans-serif', '#5b4a1c', '#fbe39a'); });
  label(c, 'Río de la Plata', small ? [w * 0.8, h * 0.09, 0.3] : [w * 0.84, h * 0.13, 0.42], (small ? 24 : 38) + 'px Bahiana, Chivo, sans-serif', '#17507f');
  // cuadrícula de la guía: letra, número y los colectivos de cada casillero
  var nx = small ? 4 : 5, ny = 4; c.strokeStyle = 'rgba(23,80,127,.55)'; c.lineWidth = 1.2; c.beginPath(); for (i = 1; i < nx; i++) { c.moveTo(i * w / nx, 0); c.lineTo(i * w / nx, h); } for (j = 1; j < ny; j++) { c.moveTo(0, j * h / ny); c.lineTo(w, j * h / ny); } c.stroke();
  for (i = 0; i < nx; i++) for (j = 0; j < ny; j++) { c.textAlign = 'left'; c.textBaseline = 'top'; c.font = '900 13px Chivo, sans-serif'; c.fillStyle = '#17507f'; c.fillText('ABCD'[j] + (i + 1), i * w / nx + 6, j * h / ny + 6); if (!small) { c.textAlign = 'right'; c.font = '700 11px Chivo, sans-serif'; c.fillStyle = 'rgba(23,80,127,.8)'; c.fillText(CELL_LINES[(j * nx + i) % 20], (i + 1) * w / nx - 6, (j + 1) * h / ny - 17); } }
}

// Un gimnasio entero, chiquito: la cáscara se dibuja una vez y la gente se mueve encima
function miniWidth() { return clamp(Math.min(city.w * 0.2, city.h * 0.25), 74, 168); }
function drawMini(c, i, x, y) {
  at(i, function () {
    var t = tier(), g = gym(), w = miniWidth() * (0.84 + g.tier * 0.09), s = w / ((t.W + t.H) * TW / 2), ctr = P(t.W / 2, t.H / 2, 0.5), key = [g.tier, g.alarm, g.parts.sign, g.parts.walls, g.parts.floor, G.level, G.name, cupWallKey(), w].join('|'), k = city.rooms[g.hood];
    if (!k || k.key !== key) {
      k = city.rooms[g.hood] = { key: key, c: document.createElement('canvas') }; k.c.width = k.c.height = Math.ceil(w * 1.6 * city.dpr); var q = k.c.getContext('2d'); q.scale(city.dpr * s, city.dpr * s); q.translate(w * 0.8 / s - ctr[0], w * 0.8 / s - ctr[1]);
      flat(q, -0.4, -0.4, t.W + 1.5, t.H + 1.5, 'rgba(40,50,60,.28)', -0.25); box(q, -0.6, -0.6, -0.2, t.W + 1.2, t.H + 1.2, 0, BLOCK[g.hood].walk); drawRoom(q, t, g);
    }
    c.drawImage(k.c, x - w * 0.8, y - w * 0.8, w * 1.6, w * 1.6);
    c.save(); c.translate(x, y); c.scale(s, s); c.translate(-ctr[0], -ctr[1]);
    var all = g.items.map(function (it) { var z = size(it); return { b: [it.x + 0.05, it.y + 0.05, 0, it.x + z.w - 0.05, it.y + z.h - 0.05, 2], f: function () { drawItem(c, it, R.vis.filter(function (v) { return v.st === 'use' && v.item === it.id; }), clock); } }; });
    var add = function (o, kk, pose, sp) { if (o.x < 0 || o.y > t.H || o.x > t.W) return; all.push({ b: [o.x - 0.12, o.y - 0.12, 0, o.x + 0.12, o.y + 0.12, 1.3], f: function () { drawPerson(c, skeleton(pose, [o.x, o.y], o.dir, sp), kk); } }); };
    R.vis.forEach(function (v) { if (v.st !== 'use') add(v, kit(v.m), v.st === 'queue' ? 'wait' : 'walk', v.ph); }); R.workers.forEach(function (v) { add(v, crewKit(v.k), v.path ? 'walk' : 'stand', v.ph); });
    paintSort(all).forEach(function (e) { e.f(); }); drawFront(c, t, g); c.restore();
  });
}
function forRent(c, h, x, y) {       // cartel de inmobiliaria
  var s = clamp(miniWidth() / 130, 0.62, 1.1), lock = G.level < h.lvl; c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(40,50,60,.25)'; c.beginPath(); c.ellipse(4, 34, 40, 11, 0, 0, 7); c.fill(); c.fillStyle = '#6d5a4a'; c.fillRect(-30, -8, 6, 42); c.fillRect(24, -8, 6, 42);
  c.fillStyle = lock ? '#8f9a9f' : '#c8372d'; c.beginPath(); c.roundRect(-48, -46, 96, 56, 5); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.strokeRect(-43, -41, 86, 46);
  c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '27px Bahiana, Chivo, sans-serif'; c.fillText(L('SE ALQUILA', 'FOR RENT'), 0, -23, 78); c.font = '800 11px Chivo, sans-serif'; c.fillText(lock ? L('NIVEL ', 'LEVEL ') + h.lvl : L('DUEÑO DIRECTO', 'BY OWNER'), 0, -5, 78); c.restore();
}
function drawMap(dt) {
  if (!paused) clock += dt; city.t += dt; if ((city.acc += dt) < 0.05) return; city.acc = 0; if (!city.paper) drawPaper();
  var c = $('map').getContext('2d'), order = HOODS.slice().sort(function (a, b) { return a.y - b.y; }); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(city.paper, 0, 0); c.setTransform(city.dpr, 0, 0, city.dpr, 0, 0);
  // el 60 hace su recorrido, y si pasa por la puerta saluda
  var b = along(LINE60, still ? 0.5 : (city.t * 0.035) % 1), home = M([HOODS[0].x, HOODS[0].y]); c.save(); c.translate(b[0], b[1]); c.rotate(b[2]); c.fillStyle = '#c8372d'; c.beginPath(); c.roundRect(-13, -6, 26, 12, 3); c.fill(); c.fillStyle = '#f2b91d'; c.fillRect(-9, -4, 18, 8); c.restore();
  order.forEach(function (h) { othersIn(h.id).slice(0, 6).forEach(function (o, n) { otherPin(c, h, n, o); }); });
  order.forEach(function (h) {
    var p = M([h.x, h.y]), i = owned(h.id); if (h.id === city.sel) { c.fillStyle = 'rgba(242,185,29,.55)'; c.strokeStyle = '#c8372d'; c.lineWidth = 3; c.beginPath(); c.ellipse(p[0], p[1] + 8, miniWidth() * 0.62, miniWidth() * 0.38, 0, 0, 7); c.fill(); c.stroke(); }
    if (i < 0) forRent(c, h, p[0], p[1]); else { drawMini(c, i, p[0], p[1]); mapBanner(c, i, p[0], p[1] - miniWidth() * 0.55); if (needsYou(i)) { var q = miniWidth() * 0.42; c.fillStyle = '#c8372d'; c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.beginPath(); c.arc(p[0] + q, p[1] - q * 0.8 + Math.sin(city.t * 5) * 2, 11, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.font = '900 15px Chivo, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', p[0] + q, p[1] - q * 0.8 + 1 + Math.sin(city.t * 5) * 2); } }
  });
  if (G.day <= G.honkUntil && Math.hypot(b[0] - home[0], b[1] - home[1]) < city.w * 0.14) label(c, L('¡Piii!', 'Honk!'), [b[0], b[1] - 17, 0], '22px Bahiana, Chivo, sans-serif', '#c8372d', '#fff');
}

// casita de otro jugador, alrededor del barrio
function othersIn(id) { return cloud.others.filter(function (o) { return o.uid !== cloud.uid && o.gyms.some(function (g) { return g.hood === id; }); }); }
function otherPin(c, h, n, o) {
  var p = M([h.x, h.y]), w = miniWidth(), a = [2.75, 0.4, 3.5, -0.35, 2.1, 1.05][n], g = o.gyms.filter(function (q) { return q.hood === h.id; })[0], k = clamp(w / 330, 0.24, 0.46);
  c.save(); c.translate(p[0] + Math.cos(a) * w * 0.82, p[1] + Math.sin(a) * w * 0.55); c.scale(k, k); flat(c, -1, -1, 1.3, 1.3, 'rgba(40,50,60,.25)'); box(c, -0.9, -0.9, 0, 0.9, 0.9, 0.9 + g.tier * 0.35, ['#b8ada0', '#4fa394', '#17507f', '#f3a65a'][g.parts.walls]); var z = 0.9 + g.tier * 0.35; box(c, -0.9, 0.72, z, 0.9, 0.9, z + 0.6, ['#c49a68', '#f2b91d', '#fff3c9', '#c8372d'][g.parts.sign]); c.restore();
}

// ===== Carteles de cada barrio y ficha =====
function openMap() { if (busy || city.on || VISIT || !cityOpen()) return; cloudFetch(); openTab(null); $('toasts').innerHTML = ''; $('title').classList.remove('go'); city.on = true; city.sel = gym().hood; city.pins = city.sheet = ''; $('city').hidden = false; document.body.classList.add('mapping'); drawCityUI(); sizeMap(); drawMap(0); }
function closeMap() { if (!city.on) return; city.on = false; $('city').hidden = true; $('map').className = ''; document.body.classList.remove('mapping'); }
function live(root, k, v) { root.querySelectorAll('[data-live="' + k + '"]').forEach(function (e) { if (e.textContent !== v) e.textContent = v; }); }
function drawCityUI() {
  var P0 = $('pins'), S = $('sheet'), sig = HOODS.map(function (h) { return owned(h.id); }).join() + city.sel + lang + G.level;
  if (city.pins !== sig) {
    city.pins = sig; P0.innerHTML = HOODS.map(function (h) { return '<button class="pin' + (owned(h.id) >= 0 ? ' mine' : '') + (city.sel === h.id ? ' on' : '') + '" data-h="' + h.id + '" style="left:' + h.x + '%;top:' + h.y + '%"><span><b>' + tx(h.name) + '</b><small data-live="' + h.id + '"></small><i class="strip" data-strip="' + h.id + '"></i></span></button>'; }).join('');
    P0.querySelectorAll('button').forEach(function (b) { b.onclick = function () { if (city.sel === b.dataset.h && owned(city.sel) >= 0) return enterGym(owned(city.sel)); city.sel = b.dataset.h; drawCityUI(); }; });
  }
  HOODS.forEach(function (h) { var i = owned(h.id); live(P0, h.id, i < 0 ? (G.level < h.lvl ? L('Nivel ', 'Level ') + h.lvl : money(h.cost)) : gymInfo(i).inside + L(' entrenando', ' training')); if (i >= 0 && streetOn()) { var e = P0.querySelector('[data-strip="' + h.id + '"]'), s = at(i, function () { return shareStrip(hoodRank()); }); if (e && e.dataset.s !== s) { e.dataset.s = s; e.innerHTML = s; } } });
  // ficha
  var h = hoodById(city.sel), i = owned(h.id), why = i < 0 ? hoodWhy(h) : null, f = i < 0 ? null : gymInfo(i), g = G.gyms[i], row = function (a, k) { return '<dt>' + a + '</dt><dd data-live="' + k + '"></dd>'; };
  var near = othersIn(h.id), offer = g && i !== G.cur ? cashOffer(i) : null, fresh = g ? g.log[0] : null;
  var crew = g ? Object.keys(g.staff).map(function (k) { return h.crew[k]; }) : [], k2 = [h.id, i, G.cur, why, crew.join(), f && f.broken, f && f.dirt >= 5, lang, G.heat, g && g.alarm, g && g.auto, fresh && fresh.d + fresh.k + fresh.x, near.length, cloud.state, barrioKey(i)].join('|');
  if (city.sheet !== k2) {
    city.sheet = k2; var warn = [];
    if (f) { if (f.broken) warn.push(f.broken > 1 ? f.broken + L(' máquinas rotas', ' broken machines') : L('Una máquina rota', 'One broken machine')); if (f.dirt >= 5) warn.push(L('Está sucio', 'It\'s dirty')); if (i !== G.cur && !g.staff.manager) warn.push(L('Sin encargada, nadie lo cuida cuando no estás', 'With no manager, nobody looks after it while you\'re away')); }
    S.innerHTML = '<header><h2>' + tx(h.name) + '</h2><button class="x" aria-label="' + L('Volver al gimnasio', 'Back to the gym') + '">×</button></header><div class="in"><p>' + tx(h.about) + '</p>' +
      (f ? '<dl>' + row(L('Entrenando ahora', 'Training now'), 'in') + row(L('En la caja', 'In the till'), 'till') + row(L('Entró hoy', 'Taken in today'), 'cash') + row(L('Socios', 'Members'), 'mem') + (g.last ? row(L('Ayer quedó', 'Yesterday\'s net'), 'last') : '') + '</dl><small class="crew">' + (crew.length ? L('Trabajan: ', 'Staff: ') + crew.join(', ') : L('No trabaja nadie más que vos', 'Nobody works here but you')) + (G.heat ? '. ' + (g.alarm ? L('Tiene alarma', 'Has an alarm') : L('Sin alarma', 'No alarm')) : '') + '</small>' + warn.map(function (w) { return '<span class="warn">' + w + '</span>'; }).join('') + barrioHtml(i) +
        (i !== G.cur && g.staff.manager ? '<div class="boss"><label><input type="checkbox" data-auto' + (g.auto ? ' checked' : '') + '> ' + h.crew.manager + L(' compra y mejora', ' buys and improves') + '</label>' + g.log.slice(0, 3).map(function (o) { return '<small>' + L('Día ', 'Day ') + o.d + '. ' + logText(o) + '</small>'; }).join('') + (g.log.length ? '' : '<small>' + L('Usa solo la plata de esta caja', 'Only uses this till\'s money') + '</small>') + '</div>' : '') +
        (offer ? '<div class="two"><button class="btn alt" data-cash="send"></button><button class="btn alt" data-cash="bring"></button></div>' : '') +
        '<button class="btn big" data-c="go">' + (i === G.cur ? L('Volver al gimnasio', 'Back to the gym') : L('Entrar', 'Go in')) + '</button>' + (i > 0 ? '<button class="link" data-c="sell">' + L('Cerrar esta sucursal', 'Close this branch') + '</button>' : '')
        : '<dl>' + row(L('Local', 'Place'), 'place') + row(L('Pase', 'Pass'), 'pass') + row(L('Alquiler por día', 'Rent per day'), 'rent') + row(L('Viene en la caja', 'Comes in the till'), 'seed') + '</dl><button class="btn big" data-c="open"' + (why ? ' disabled' : '') + '>' + L('Abrir acá', 'Open here') + ' ' + money(h.cost) + '<small>' + (why || L('Lo paga la caja de ', 'Paid from the till in ') + tx(hood().name)) + '</small></button>') + othersHtml(near) + '</div>';
    S.querySelector('.x').onclick = function () { closeMap(); };
    S.querySelectorAll('[data-cash]').forEach(function (b) { b.onclick = function () { if (moveCash(i, +b.dataset.n)) { SND.coin(); refresh(true); drawCityUI(); } }; });
    var au = S.querySelector('[data-auto]'); if (au) au.onchange = function () { g.auto = au.checked; save(); };
    S.querySelectorAll('[data-visit]').forEach(function (b) { b.onclick = function () { goVisit(near[+b.dataset.visit], h.id); }; });
    var fl = S.querySelector('[data-fly]'); if (fl) fl.onclick = function () { barrioClick(i); };
    var lg = S.querySelector('[data-login]'); if (lg) lg.onclick = function () { openAccount(); };
    S.querySelectorAll('[data-c]').forEach(function (b) { b.onclick = function () {
      if (b.dataset.c === 'go') return enterGym(i); if (b.dataset.c === 'open') return doOpen(h);
      if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = L('¿Seguro? Te devuelven ', 'Sure? You get back ') + money(branchValue(i)); return; }
      var was = G.cur; if (closeBranch(i)) { SND.coin(); city.sel = gym().hood; if (was !== G.cur || was === i) sceneChanged(); chrome(); refresh(true); }
    }; });
  }
  if (offer) S.querySelectorAll('[data-cash]').forEach(function (b) { var k = b.dataset.cash, n = offer[k], t = (k === 'send' ? L('Mandar ', 'Send ') : L('Traer ', 'Bring ')) + money(n); if (b.textContent !== t) b.textContent = t; b.disabled = !n; b.dataset.n = k === 'send' ? n : -n; });      // sin rehacer la ficha: el botón no se mueve bajo el dedo
  if (f) barrioLive(S, i);
  if (f) { live(S, 'in', String(f.inside)); live(S, 'cash', money(f.income)); live(S, 'till', money(f.cash) + (g.debt ? L(' (debe ', ' (owes ') + money(g.debt) + ')' : '')); live(S, 'mem', String(f.members)); if (g.last) live(S, 'last', (g.last.net < 0 ? '' : '+') + money(g.last.net)); }
  else { live(S, 'place', TIERS[h.tier].W + '×' + TIERS[h.tier].H + L(' baldosas', ' tiles')); live(S, 'pass', money(PRICES[1].pay * TIERS[h.tier].mult * h.pay)); live(S, 'rent', money(rentOf(TIERS[h.tier], h))); live(S, 'seed', money(seedCash(h))); }
}
function othersHtml(near) {
  if (!cloud.on) return ''; var t = '<h3>' + L('Otros gimnasios del barrio', 'Other gyms around here') + '</h3>';
  if (cloud.state === 'out') return t + '<small>' + L('Entrá con tu cuenta para verlos y visitarlos.', 'Sign in to see and visit them.') + '</small><button class="btn alt" data-login>' + L('Entrar con mi cuenta', 'Sign in') + '</button>';
  if (cloud.state !== 'in') return t + '<small>' + (cloud.state === 'loading' ? L('Buscando…', 'Looking…') : cloudError()) + '</small>';
  if (!near.length) return t + '<small>' + L('Todavía no hay nadie más. Pasale el link a un amigo.', 'Nobody else yet. Send a friend the link.') + '</small>';
  return t + near.slice(0, 12).map(function (o, n) { var g = o.gyms.filter(function (q) { return q.hood === city.sel; })[0]; return '<div class="row"><div><b>' + esc(o.name) + '</b><small>' + L('Nivel ', 'Level ') + o.level + ' · ' + g.count + L(' socios', ' members') + '</small></div><button class="btn alt" data-visit="' + n + '">' + L('Visitar', 'Visit') + '</button></div>'; }).join('');
}
function goVisit(o, id) {
  if (busy) return; save(); if (!startVisit(o, id)) return; closeMap(); document.body.classList.add('visiting'); sceneChanged(); shown = 0; refresh(true); SND.clean(); bigTitle(G.name);
  $('visitbar').innerHTML = '<span></span><button class="btn">' + L('Volver', 'Go back') + '</button>'; $('visitbar').querySelector('span').textContent = G.name + ', ' + tx(hood().name); $('visitbar').hidden = false; $('visitbar').querySelector('button').onclick = leaveVisit;
}
function leaveVisit() { if (!VISIT) return; endVisit(); document.body.classList.remove('visiting'); $('visitbar').hidden = true; sceneChanged(); shown = G.money; chrome(); refresh(true); openMap(); }
function sceneChanged() { selected = null; ghost = null; fx = []; drops = {}; cache = {}; ride.x = -14; ride.honk = 9; view.zoom = 1; view.px = view.py = 0; resize(); }
function enterGym(i) {
  if (i === G.cur) return closeMap(); if (busy) return;
  var h = hoodById(G.gyms[i].hood), m = $('map'); m.style.transformOrigin = h.x + '% ' + h.y + '%'; m.className = 'zoom'; $('pins').hidden = true; busy = true; SND.clean();
  setTimeout(function () { busy = false; $('pins').hidden = false; closeMap(); if (!dayOn || !G.gyms[i]) return; switchGym(i); sceneChanged(); shown = G.money; chrome(); refresh(true); bigTitle(tx(h.name)); }, 420);
}
function doOpen(h) {
  if (busy || hoodWhy(h)) return; closeMap();
  shutter('<h1 class="mid">' + tx(h.name) + '</h1><p>' + L('Firmaste el contrato. Falta colgar el cartel.', 'You signed the lease. Now hang the sign.') + '</p>', function () {
    SND.hammer(); openBranch(h.id); sceneChanged(); shown = G.money; chrome(); refresh(true);
    setTimeout(function () { lift(); setTimeout(function () { confetti(); SND.level(); bigTitle(L('¡Inauguración!', 'Grand opening!')); setTimeout(function () { if (!city.on) toast(L('Hoy no pagás alquiler. En <b>Gente</b> podés contratar una encargada para cuando no estés.', 'No rent today. Under <b>People</b> you can hire a manager for when you\'re away.'), '', 7000); }, 2800); }, 650); }, 1900);
  });
}
