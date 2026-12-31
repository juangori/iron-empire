// ===== IRON EMPIRE (prototipo) - MOTOR =====
// Lógica pura, sin DOM: también corre en Node (tools/sim_prototype.js).
// G = lo que se guarda. R = lo que está pasando ahora (se descarta al recargar).
// G.gyms es una lista: cada sucursal es un gimnasio completo y G.cur dice en cuál estás.
// Todas funcionan a la vez con las mismas reglas: RS guarda lo que pasa en cada una y R es la que estás mirando.

const OPEN = 8, CLOSE = 22, HOUR_SECS = 6;   // una hora de juego = 6 s; el día dura unos 90 s
const WALK_SPEED = 2.3, USE_SECS = 6, PATIENCE = 9;
const SAVE_KEY = 'ironEmpireProto1';

var G = null, R = null, RS = [];
var BG = false, dayOn = false, bgTime = 0;    // BG: se está moviendo una sucursal que no estás mirando
var storyAt = 99, storyNext = -1;
var onEvent = function () {};                 // la interfaz engancha acá

function gym() { return G.gyms[G.cur]; }
function tier() { return TIERS[gym().tier]; }
function hoodById(id) { return HOODS.filter(function (h) { return h.id === id; })[0]; }
function hood() { return hoodById(gym().hood); }
function owned(id) { for (var i = 0; i < G.gyms.length; i++) if (G.gyms[i].hood === id) return i; return -1; }
// hace algo parado en otra sucursal y vuelve
function at(i, fn) { var c = G.cur, r = R, b = BG; G.cur = i; R = RS[i]; BG = b || i !== c; try { return fn(i); } finally { G.cur = c; R = r; BG = b; } }
function eachGym(fn) { for (var i = 0; i < G.gyms.length; i++) at(i, fn); }
function rnd(n) { return Math.floor(Math.random() * n); }
function pick(a) { return a[rnd(a.length)]; }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function say(v, kind, x) { v.say = { txt: tx(pick(SAY[kind])).replace('{x}', x || ''), t: 2.6 }; }
function money(n) { return (n < 0 ? '-$' : '$') + Math.abs(Math.round(n)).toLocaleString(lang === 'en' ? 'en-US' : 'es-AR'); }

function newMember(goal, kind) {
  var K = KINDS[kind] || {}, goals = hood().goals.filter(function (g) { return GOALS[g].lvl <= G.level; });
  var used = {}; gym().members.forEach(function (m) { used[m.name] = 1; });
  var free = NAMES.filter(function (n) { return !used[n]; });
  var m = {
    id: G.nextId++, name: K.name || pick(free.length ? free : NAMES), goal: goal || K.goal || pick(goals.length ? goals : ['fuerza', 'salud']), happy: 62, gains: 0, visits: 0,
    look: Object.assign({ skin: rnd(5), hair: rnd(6), hairC: rnd(6), shirt: rnd(8), shorts: rnd(5), size: Math.random() }, K.look)
  };
  if (kind) m.kind = kind;
  return m;
}

function blankGym(h) { var p = h.tier ? 1 : 0; return { hood: h.id, tier: h.tier, parts: { sign: p, walls: p, lights: p, floor: p }, items: [], dirt: [], staff: {}, members: [], demand: {}, price: 1, refer: 0, coming: [], grace: 0, last: null, alarm: false, cash: 0, debt: 0, auto: true, busy: {}, log: [], fly: 0, flyDay: 0, flyAt: 0, share: null, lead: null, lost: 0 }; }
// Cada gimnasio tiene su propia caja: G.money y G.debt son siempre los del gimnasio donde estás parado
function tills(s) {
  ['money', 'debt'].forEach(function (k) { var c = k === 'money' ? 'cash' : 'debt'; delete s[k]; Object.defineProperty(s, k, { configurable: true, enumerable: false, get: function () { return s.gyms[s.cur][c]; }, set: function (v) { s.gyms[s.cur][c] = v; } }); });
  return s;
}
function newSid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
function newGame(name) {
  R = null; RS = [];
  G = {
    v: 1, sid: newSid(), name: name, level: 1, xp: 0, day: 0, nextId: 1, story: [], cur: 0, honkUntil: 0, closed: true, heat: 0, lastHeist: 0, plan: null, loot: null, cup: null, cupLast: null, trophies: [], near: {},
    gyms: [blankGym(HOODS[0])]
  };
  tills(G); G.money = 7000;
  addItem('dumbbell', 0, 3, 1); addItem('bench', 3, 0, 1);
  ['fuerza', 'salud', 'fuerza', 'salud', 'fuerza', 'salud', 'fuerza'].forEach(function (g) { gym().members.push(newMember(g)); });
  gym().members[1].name = 'Marta';
  resetRuntime();
}
function resetRuntime() {
  dayOn = false; RS = G.gyms.map(blankRuntime); R = RS[G.cur];
  eachGym(syncWorkers);
}
function blankRuntime() { return { hour: OPEN, open: false, done: false, vis: [], workers: [], arrivals: [], today: null, story: null, helpCd: 0, grid: null, dark: null, heist: null, walk: [], walkT: 1, fly: null, rival: null, papers: [] }; }

// ===== Grilla =====
function size(it) { var d = ITEMS[it.type]; return it.rot % 2 ? { w: d.h, h: d.w } : { w: d.w, h: d.h }; }
function buildGrid(items) {
  var t = tier(), g = new Uint8Array(t.W * t.H);
  items.forEach(function (it) { var s = size(it); for (var i = 0; i < s.w; i++) for (var j = 0; j < s.h; j++) g[(it.y + j) * t.W + it.x + i] = 1; });
  return g;
}
function grid() { return R.grid || (R.grid = buildGrid(gym().items)); }
function around(it) {
  var s = size(it), t = tier(), out = [], i;
  for (i = 0; i < s.w; i++) { out.push([it.x + i, it.y + s.h], [it.x + i, it.y - 1]); }
  for (i = 0; i < s.h; i++) { out.push([it.x + s.w, it.y + i], [it.x - 1, it.y + i]); }
  return out.filter(function (p) { return p[0] >= 0 && p[1] >= 0 && p[0] < t.W && p[1] < t.H; });
}
// BFS: devuelve el árbol de "vengo de" desde una baldosa
function flood(g, sx, sy) {
  var t = tier(), from = new Int16Array(t.W * t.H).fill(-1), s = sy * t.W + sx, q = [s], h = 0; from[s] = s;
  while (h < q.length) {
    var c = q[h++], x = c % t.W, y = (c - x) / t.W;
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
      var nx = x + d[0], ny = y + d[1]; if (nx < 0 || ny < 0 || nx >= t.W || ny >= t.H) return;
      var n = ny * t.W + nx; if (from[n] < 0 && !g[n]) { from[n] = c; q.push(n); }
    });
  }
  return from;
}
function pathTo(x, y, goals) {
  var t = tier(), sx = clamp(Math.floor(x), 0, t.W - 1), sy = clamp(Math.floor(y), 0, t.H - 1), from = flood(grid(), sx, sy), best = null;
  goals.forEach(function (p) {
    var c = p[1] * t.W + p[0]; if (from[c] < 0) return;
    var path = [], n = c; while (n !== from[n]) { path.unshift([n % t.W + 0.5, Math.floor(n / t.W) + 0.5]); n = from[n]; }
    if (!path.length) path = [[p[0] + 0.5, p[1] + 0.5]];
    if (!best || path.length < best.length) best = path;
  });
  return best;
}
// null si entra; si no, el motivo
function whyNot(type, x, y, rot, ignoreId) {
  var t = tier(), it = { id: -1, type: type, x: x, y: y, rot: rot }, s = size(it);
  if (x < 0 || y < 0 || x + s.w > t.W || y + s.h > t.H) return L('No entra', 'Doesn\'t fit');
  var others = gym().items.filter(function (o) { return o.id !== ignoreId; }), g = buildGrid(others);
  for (var i = 0; i < s.w; i++) for (var j = 0; j < s.h; j++) {
    if (g[(y + j) * t.W + x + i]) return L('Está ocupado', 'Something\'s there');
    if (x + i === DOOR_X && y + j === t.H - 1) return L('Tapa la puerta', 'Blocks the door');
  }
  others = others.concat([it]); g = buildGrid(others);
  var from = flood(g, DOOR_X, t.H - 1);
  var ok = others.every(function (o) { return ITEMS[o.type].comfort || around(o).some(function (p) { return from[p[1] * t.W + p[0]] >= 0; }); });
  return ok ? null : L('Deja algo sin paso', 'Cuts something off');
}

// ===== Compras =====
function addItem(type, x, y, rot) {
  var it = { id: G.nextId++, type: type, x: x, y: y, rot: rot || 0, lvl: 1, broken: false };
  gym().items.push(it); if (R) relayout(); return it;
}
function relayout() {
  R.grid = null;
  // los que caminaban recalculan; los que usaban algo que ya no está, siguen con lo próximo
  R.vis.forEach(function (v) {
    var it = v.item && itemById(v.item);
    if (v.st === 'use' && it) { var p = slotPos(it, v.slot); v.x = p[0]; v.y = p[1]; return; }
    if (v.st === 'enter' || v.st === 'out') return;
    if (v.st === 'leave') { goOut(v); return; }
    v.item = null; nextStep(v);
  });
  R.workers.forEach(function (w) { w.path = null; w.job = null; });
}
function canPay(n) { return G.money >= n; }
function spend(n, k) { G.money -= n; if (R.today) R.today[k || 'invest'] += n; }
function buyItem(type, x, y, rot) {
  var d = ITEMS[type]; if (d.lvl > G.level || !canPay(d.cost) || whyNot(type, x, y, rot)) return null;
  spend(d.cost); var it = addItem(type, x, y, rot); gym().demand[type] = 0; onEvent('built', it); save(); return it;
}
function moveItem(it, x, y, rot) { if (whyNot(it.type, x, y, rot, it.id)) return false; it.x = x; it.y = y; it.rot = rot; relayout(); onEvent('built', it); save(); return true; }
function sellValue(it) { return Math.round(ITEMS[it.type].cost * 0.5 * (1 + (it.lvl - 1) * 0.7)); }
function sellItem(it) { gym().items = gym().items.filter(function (o) { return o !== it; }); G.money += sellValue(it); relayout(); save(); }
function upgradeCost(it) { return ITEMS[it.type].comfort || it.lvl >= 3 ? null : Math.round(ITEMS[it.type].cost * ITEM_UPGRADE_MULT[it.lvl]); }
function upgradeBlock(it) { return it.lvl >= gym().tier + 2 ? L('Necesitás un local más grande', 'You need a bigger place') : null; }
function upgradeItem(it) {
  var c = upgradeCost(it); if (c === null || upgradeBlock(it) || !canPay(c)) return false;
  spend(c); it.lvl++; it.broken = false; onEvent('built', it); save(); return true;
}
function repairCost(it) { return Math.round(ITEMS[it.type].cost * 0.05); }
function repairItem(it) { var c = repairCost(it); if (!it.broken || !canPay(c)) return false; spend(c, 'fixes'); it.broken = false; addXp(1); onEvent('fixed', it); return true; }
function cleanDirt(d) { var g = gym(); g.dirt = g.dirt.filter(function (o) { return o !== d; }); addXp(0.5); onEvent('cleaned', d); }

function partCost(k) { var n = gym().parts[k]; return n >= 3 ? null : PARTS[k].cost[n]; }
function partCapped(k) { return gym().parts[k] > gym().tier; }
function buyPart(k) {
  var c = partCost(k); if (c === null || partCapped(k) || !canPay(c)) return false;
  spend(c); gym().parts[k]++; addXp(4); onEvent('part', k); save(); return true;
}
// Qué falta para agrandar el local
function expandInfo() {
  var g = gym(), n = TIERS[g.tier + 1]; if (!n) return null;
  var parts = Object.keys(PARTS).filter(function (k) { return g.parts[k] <= g.tier; });
  return { next: n, parts: parts, lvlOk: G.level >= n.lvl, moneyOk: canPay(n.cost), debtOk: !G.debt, ready: !parts.length && G.level >= n.lvl && canPay(n.cost) && !G.debt };
}
function expandGym() {
  var e = expandInfo(); if (!e || !e.ready) return false;
  spend(e.next.cost); R.vis = []; R.walk = []; R.fly = R.rival = null; gym().tier++; gym().grace = G.day; R.grid = null; syncWorkers(); save(); return true;
}

function wage(k) { return Math.round(STAFF[k].wage * tier().mult); }
function toggleStaff(k) { var s = gym().staff; if (s[k]) delete s[k]; else if (STAFF[k].lvl <= G.level) s[k] = true; else return false; syncWorkers(); save(); return true; }
function syncWorkers() {
  R.workers = Object.keys(gym().staff).map(function (k) {
    return R.workers.filter(function (w) { return w.k === k; })[0] || { k: k, x: DOOR_X + (k === 'guard' ? 1.5 : 0.5), y: tier().H + (k === 'guard' ? 0.55 : -0.5), path: null, job: null, t: 0, dir: [0, -1], ph: 0 };
  });
  R.workers.forEach(function (w) { w.path = null; w.job = null; });
}

// Quién se puede contratar ya (los otros ni aparecen en la lista)
function staffList() { return Object.keys(STAFF).filter(function (k) { return k === 'guard' ? G.heat : k === 'manager' ? G.level >= STAFF.manager.lvl || G.gyms.length > 1 : true; }); }
function alarmCost() { return Math.round(ALARM_COST * tier().mult); }
function buyAlarm() { if (gym().alarm || !G.heat || !canPay(alarmCost())) return false; spend(alarmCost()); gym().alarm = true; onEvent('alarm'); save(); return true; }

// ===== Sucursales =====
function cityOpen() { return G.gyms.length > 1 || G.level >= MAP_LVL; }
function hoodWhy(h) { return G.level < h.lvl ? L('Nivel ', 'Level ') + h.lvl : G.debt ? L('Primero pagá la deuda', 'Pay your debt first') : canPay(h.cost) ? null : L('No te alcanza', 'Not enough money'); }
function openBranch(id) {
  var h = hoodById(id); if (owned(id) >= 0 || hoodWhy(h)) return false;
  spend(h.cost); var hour = R.hour;                        // lo paga la caja del gimnasio donde estás
  G.gyms.push(blankGym(h)); RS.push(blankRuntime()); G.cur = G.gyms.length - 1; R = RS[G.cur]; G.money = seedCash(h);
  h.start.forEach(function (a) { addItem(a[0], a[1], a[2], a[3]); });
  for (var i = 0; i < 8; i++) gym().members.push(newMember());
  gym().grace = G.day; gym().refer = 4;                     // inauguración: entra gente a mirar y no se cobra alquiler
  if (dayOn) { openDay(); R.hour = hour; R.arrivals = R.arrivals.filter(function (a) { return a.h > hour + 0.2; }); gym().refer = 4; }
  addXp(15); save(); return true;
}
function switchGym(i) { if (!G.gyms[i] || i === G.cur) return false; G.cur = i; R = RS[i]; save(); return true; }
function branchValue(i) { return at(i, function () { return Math.round(hood().cost * 0.5) + gym().items.reduce(function (s, it) { return s + sellValue(it); }, 0); }); }
function seedCash(h) { return Math.round(h.cost * 0.2 / 1000) * 1000; }      // el local viene con algo en la caja
function closeBranch(i) {      // la primera no se vende; lo que queda va a la caja de donde estás, o a la primera
  if (i < 1 || !G.gyms[i]) return false;
  var b = G.gyms[i], to = G.gyms[G.cur === i ? 0 : G.cur]; to.cash += branchValue(i) + Math.max(0, b.cash - b.debt); G.gyms.splice(i, 1); RS.splice(i, 1);
  G.cur = G.cur === i ? 0 : G.cur > i ? G.cur - 1 : G.cur; R = RS[G.cur]; save(); return true;
}
// Pasar plata entre la caja de donde estás y la de otra sucursal. n negativo: la traés
function moveCash(i, n) {
  var a = gym(), b = G.gyms[i]; if (!b || a === b || !(Math.abs(n) >= 1) || (n > 0 ? a.cash < n : b.cash < -n)) return false;
  a.cash -= n; b.cash += n; save(); return true;
}
function roundDown(n) { if (n < 1000) return 0; var k = Math.pow(10, Math.floor(Math.log10(n)) - 1); return Math.floor(n / k) * k; }
function wagesToday() { return Object.keys(gym().staff).reduce(function (s, k) { return s + wage(k); }, 0); }
function reserve() { return (rentOf(tier(), hood()) + wagesToday()) * 1.3; }       // con esto se llega al cierre
function cashOffer(i) { return { send: roundDown(gym().cash * 0.25), bring: at(i, function () { return roundDown(gym().cash - reserve()); }) }; }

// ===== Encargadas: manejan las sucursales donde no estás, con la plata de esa caja =====
function delegated(g) { return !!g.staff.manager && g.auto !== false; }
function findSpot(type) {
  var t = tier(), best = null; for (var r = 0; r < 2; r++) for (var y = 0; y < t.H; y++) for (var x = 0; x < t.W; x++) {
    var s = size({ type: type, rot: r }), wall = Math.min(x, y, t.W - x - s.w, t.H - y - s.h), d = wall * 3 + y * 0.2 + Math.random(); if (Math.abs(x - DOOR_X) < 2 && y > t.H - 4) d += 6;      // contra la pared y lejos de la puerta
    if ((!best || d < best.d) && !whyNot(type, x, y, r)) best = { d: d, x: x, y: y, r: r };
  } return best;
}
// Una decisión por vez, con lo que sobra de la caja. Devuelve lo que hizo, para contártelo
function managerMove() {
  var g = gym(), free = G.money - reserve(), t = tier(), done = function (k, x, c) { var o = { d: G.day, k: k, x: x, c: c }; g.log.unshift(o); g.log.length = Math.min(g.log.length, 8); return o; };
  if (G.debt || free <= 0) return null;
  var e = expandInfo(), net = g.last ? g.last.net : 0;
  if (e && e.ready && free >= e.next.cost) { expandGym(); return done('grow', g.tier, e.next.cost); }
  var saving = e && !e.parts.length && e.lvlOk && net > 0 && e.next.cost - free < net * 6;       // ya casi se muda: junta plata
  if (streetOn() && !leads(g) && (g.fly || 0) < 25 && !flyWhy() && free >= flyCost() * 4) { startFlyers(); return done('fly', '', flyCost()); }
  // 1. lo que la gente pide y lo que tiene cola
  var has = function (k) { return g.items.filter(function (i) { return i.type === k; }).length; }, used = g.items.reduce(function (s, i) { return s + ITEMS[i.type].w * ITEMS[i.type].h; }, 0), room = t.W * t.H * 0.42;
  var today = R.today ? R.today.demand : {}, list = Object.keys(ITEMS).filter(function (k) { return ITEMS[k].lvl <= G.level && used + ITEMS[k].w * ITEMS[k].h <= room; }).map(function (k) {
    var n = has(k), d = ITEMS[k]; return { k: k, s: d.comfort ? (n ? 0 : 1.5) : n ? (g.busy[k] || 0) / n - 2 : (g.demand[k] || 0) + (today[k] || 0) + (hood().goals.some(function (q) { return GOALS[q].uses.indexOf(k) >= 0; }) ? 2 : 0) };
  }).filter(function (o) { return o.s > (saving ? 4 : 1); }).sort(function (a, b) { return b.s - a.s; });
  for (var i = 0; i < list.length; i++) if (ITEMS[list[i].k].cost <= free) { var sp = findSpot(list[i].k); if (sp && buyItem(list[i].k, sp.x, sp.y, sp.r)) { g.busy[list[i].k] = 0; return done('buy', list[i].k, ITEMS[list[i].k].cost); } }
  if (saving) return null;
  // 2. gente que ayude, si el local la puede pagar
  var hire = ['cleaner', 'fixer', 'coach', 'guard'].filter(function (k) { return !g.staff[k] && STAFF[k].lvl <= G.level && staffList().indexOf(k) >= 0 && net > wage(k) * (k === 'guard' ? 9 : 5); })[0];
  if (hire) { toggleStaff(hire); return done('staff', hire, wage(hire)); }
  if (G.heat && !g.alarm && free >= alarmCost() * 2) { buyAlarm(); return done('alarm', '', alarmCost()); }
  // 3. el local, y después máquinas mejores
  var part = Object.keys(PARTS).filter(function (k) { return partCost(k) && !partCapped(k) && partCost(k) <= free; }).sort(function (a, b) { return partCost(a) - partCost(b); })[0];
  if (part) { var pc = partCost(part); buyPart(part); return done('part', [part, g.parts[part]], pc); }
  if (e && !e.parts.length && e.lvlOk) return null;
  var up = g.items.filter(function (i) { return upgradeCost(i) && !upgradeBlock(i) && upgradeCost(i) <= free * 0.6; }).sort(function (a, b) { return a.lvl - b.lvl || upgradeCost(a) - upgradeCost(b); })[0];
  if (up) { var uc = upgradeCost(up); upgradeItem(up); return done('up', [up.type, up.lvl], uc); }
  return null;
}
function logText(o) {
  var low = function (v) { return tx(v).toLowerCase(); }, m = ' (' + money(o.c) + ')';
  return { fly: function () { return L('Mandó a repartir volantes', 'Sent out flyers') + m; }, buy: function () { return L('Compró: ', 'Bought: ') + low(ITEMS[o.x].name) + m; }, up: function () { return L('Cambió por ', 'Upgraded to ') + low(ITEM_LEVELS[o.x[1] - 1]) + ': ' + low(ITEMS[o.x[0]].name) + m; }, part: function () { return tx(PARTS[o.x[0]].name) + ': ' + low(PARTS[o.x[0]].steps[o.x[1]]) + m; },
    staff: function () { return L('Contrató: ', 'Hired: ') + low(STAFF[o.x].job); }, alarm: function () { return L('Puso reja y alarma', 'Fitted bars and an alarm') + m; }, grow: function () { return L('Se mudaron: ', 'Moved up to: ') + low(TIERS[o.x].name) + m; } }[o.k]();
}
function gymInfo(i) {
  return at(i, function () {
    var g = gym(); return { cash: g.cash, inside: R.vis.filter(function (v) { return v.st !== 'out' && v.st !== 'enter'; }).length, income: R.today ? R.today.income : 0, members: g.members.length,
      broken: g.items.filter(function (o) { return o.broken; }).length, dirt: g.dirt.length, happy: g.members.reduce(function (s, m) { return s + m.happy; }, 0) / Math.max(1, g.members.length) };
  });
}
// ¿Qué sucursal te necesita? (las que tienen encargada se arreglan solas)
function needsYou(i) { var g = G.gyms[i], f = gymInfo(i); return i !== G.cur && !g.staff.manager && ((f.broken && !g.staff.fixer) || (f.dirt >= 5 && !g.staff.cleaner)) ? f : null; }

function need(l) { return Math.round(16 * Math.pow(l, 1.3)); }
function addXp(n) {
  G.xp += n; var up = false;
  while (G.xp >= need(G.level)) { G.xp -= need(G.level); G.level++; up = true; }
  if (up) onEvent('level', G.level);
}

// ===== El día =====
function priceOf(p) { return Math.round(PRICES[p].pay * tier().mult * hood().pay / 10) * 10; }
function passPrice() { return priceOf(gym().price); }
function rentOf(t, h) { return Math.round(t.rent * h.rent / 100) * 100; }
function rentToday() { return G.day <= 1 || gym().grace === G.day ? 0 : rentOf(tier(), hood()); }   // ni el primer día ni el de la mudanza se cobra alquiler
function peakHour() {
  var r = Math.random(), n = (Math.random() + Math.random() + Math.random()) / 1.5 - 1;
  if (hood().lunch && r < 0.6) return 13 + n * 1.1;
  return clamp(r < 0.45 ? 18.6 + n * 1.8 : r < 0.75 ? 9.6 + n * 1.6 : 8.3 + Math.random() * 11.5, 8.1, 20.4);
}
function startDay() {
  if (G.plan) autoHeist();                  // robos que nadie estaba mirando
  G.day++; G.closed = false; dayOn = true; bgTime = 0; eachGym(openDay);
  storyNext = pickStory(true); var s = STORIES[storyNext];
  storyAt = G.day < 2 ? 99 : s && s.at ? s.at : 11 + Math.random() * 5;
  save();
}
function openDay() {
  var g = gym(), P = PRICES[g.price];
  Object.keys(g.busy).forEach(function (k) { g.busy[k] *= 0.5; }); R.mgr = 6 + Math.random() * 6;
  R.hour = OPEN; R.open = true; R.done = false; R.vis = []; R.story = null; R.dark = null;
  R.today = { income: 0, invest: 0, fixes: 0, visits: 0, happy: 0, joined: [], quit: [], demand: {}, rent: 0, wages: 0 };
  var list = gym().members.filter(function (m) { return cupIs(m) || Math.random() < 0.82; }).map(function (m) { return { h: peakHour(), m: m }; });
  var guests = Math.floor((1.2 + g.refer + g.parts.sign * 0.9 + g.tier * 0.8) * P.crowd * hood().crowd * crowdOf(g) + Math.random());
  g.refer = 0; g.coming.forEach(function (k) { list.push({ h: peakHour(), m: newMember(null, k), isNew: true }); }); g.coming = [];
  for (var i = 0; i < guests; i++) list.push({ h: peakHour(), m: newMember(), isNew: true });
  if (G.day === 1) list.slice(0, 5).forEach(function (a, i) { a.h = 8.05 + i * 0.55; });   // que el primer minuto ya haya gente
  R.arrivals = list.sort(function (a, b) { return a.h - b.h; }); streetOpen();
}
function closeDay() {
  dayOn = false;
  var sum = { income: 0, rent: 0, wages: 0, fixes: 0, invest: 0, visits: 0, happy: 0, joined: [], quit: [], demand: R.today.demand, debt: 0, gyms: [] };
  eachGym(function (i) {
    for (var n = 0; R.open && n < 3000; n++) stepGym(0.1);      // que terminen los que quedaban adentro
    R.open = false; var d = R.today, g = gym();
    d.rent = rentToday(); Object.keys(g.staff).forEach(function (k) { d.wages += wage(k); });
    Object.keys(d.demand).forEach(function (k) { g.demand[k] = (g.demand[k] || 0) + d.demand[k]; });
    ['income', 'rent', 'wages', 'fixes', 'invest', 'visits', 'happy'].forEach(function (k) { sum[k] += d[k]; });
    sum.joined = sum.joined.concat(d.joined); sum.quit = sum.quit.concat(d.quit);
    g.last = { net: d.income - d.rent - d.wages - d.fixes, visits: d.visits, happy: d.happy, joined: d.joined.length, quit: d.quit.length };
    var due = d.rent + d.wages + G.debt;                          // cada local paga lo suyo, con su caja
    G.debt = Math.max(0, due - G.money); G.money = Math.max(0, G.money - due); sum.debt += G.debt;
    sum.gyms.push({ i: i, street: streetClose(), debt: G.debt, did: g.log.filter(function (o) { return o.d === G.day; }), hood: g.hood, net: g.last.net, quit: d.quit.length, broken: g.items.filter(function (o) { return o.broken; }).length });
  });
  cupRefresh(); G.closed = true; G.plan = planHeist();
  save(); onEvent('close', sum);
}

function spawn(a) {
  var t = tier(), left = Math.random() < 0.5, m = a.m, uses = GOALS[m.goal].uses.filter(function (u) { return ITEMS[u].lvl <= G.level; });
  var plan = uses.sort(function () { return Math.random() - 0.5; }).slice(0, gym().tier ? 3 : 2);
  R.vis.push({
    id: m.id, m: m, isNew: !!a.isNew, x: left ? -4 : t.W + 1.3, y: left ? t.H + 1.1 : -4, st: 'enter', dir: [1, 0], ph: Math.random() * 6,
    path: left ? [[DOOR_X + 0.5, t.H + 1.1], [DOOR_X + 0.5, t.H - 0.5]] : [[t.W + 1.3, t.H + 1.1], [DOOR_X + 0.5, t.H + 1.1], [DOOR_X + 0.5, t.H - 0.5]],
    plan: plan, mood: 58 + PRICES[gym().price].mood + hood().mood + gym().parts.walls * 4 + (leads(gym()) ? 4 : 0), done: 0, t: 0, item: null, slot: 0
  });
}
function itemById(id) { return gym().items.filter(function (i) { return i.id === id; })[0]; }
function slots(it) { return it.type === 'ring' ? 2 : 1; }
function freeSlot(it) {
  for (var s = 0; s < slots(it); s++) if (!R.vis.some(function (v) { return v.st === 'use' && v.item === it.id && v.slot === s; })) return s;
  return -1;
}
// de coordenadas propias de la máquina a baldosas del local
function toWorld(it, u, v) {
  var d = ITEMS[it.type];
  switch (it.rot % 4) {
    case 1: return [it.x + v, it.y + u];
    case 2: return [it.x + d.w - u, it.y + d.h - v];
    case 3: return [it.x + d.h - v, it.y + d.w - u];
  }
  return [it.x + u, it.y + v];
}
function slotPos(it, s) { var d = ITEMS[it.type]; return it.type === 'ring' ? toWorld(it, s ? 2 : 1, 1.5) : toWorld(it, d.w / 2, d.h / 2); }

function goTo(v, it) {
  var ways = around(it), crowd = {};
  R.vis.forEach(function (o) { if (o !== v && o.item === it.id && o.st !== 'use' && o.spot) crowd[o.spot] = 1; });
  var free = ways.filter(function (p) { return !crowd[p.join()]; });
  var path = pathTo(v.x, v.y, free.length ? free : ways) || pathTo(v.x, v.y, ways);
  if (!path) return false;
  var e = path[path.length - 1]; v.spot = [Math.floor(e[0]), Math.floor(e[1])].join();
  v.item = it.id; v.path = path; v.st = 'walk'; v.t = 0; return true;
}
function load(it) { return R.vis.filter(function (o) { return o.item === it.id; }).length / slots(it) - it.lvl * 0.1; }
function nextStep(v) {
  while (v.plan.length) {
    var want = v.plan[0], all = gym().items.filter(function (i) { return i.type === want; }), ok = all.filter(function (i) { return !i.broken; });
    if (ok.length) {
      ok.sort(function (a, b) { return load(a) - load(b); });
      if (goTo(v, ok[0])) return;
    } else if (all.length) { v.mood -= 9; say(v, 'broken'); }
    else {
      v.mood -= 9; R.today.demand[want] = (R.today.demand[want] || 0) + 1; say(v, 'missing', tx(ITEMS[want].name).toLowerCase());
      if (!v.swapped) {                                     // se conforma con otra cosa, una vez
        v.swapped = true;
        var alt = gym().items.filter(function (i) { return !ITEMS[i.type].comfort && !i.broken && v.plan.indexOf(i.type) < 0; });
        if (alt.length) { v.plan.shift(); v.plan.unshift(pick(alt).type); continue; }
      }
    }
    v.plan.shift();
  }
  if (!v.done) v.mood -= 15;
  if (v.mood >= 66 && Math.random() < 0.5) say(v, 'bye'); else if (v.mood < 38) say(v, 'bad');
  goOut(v);
}
function goOut(v) { v.item = null; v.spot = null; v.st = 'leave'; v.path = pathTo(v.x, v.y, [[DOOR_X, tier().H - 1]]) || [[DOOR_X + 0.5, tier().H - 0.5]]; }

function comfortAt(x, y) {
  var best = {};
  gym().items.forEach(function (i) { var d = ITEMS[i.type]; if (d.comfort && Math.hypot(i.x + d.w / 2 - x, i.y + d.h / 2 - y) <= COMFORT_RADIUS) best[i.type] = d.comfort; });
  return Object.keys(best).reduce(function (s, k) { return s + best[k]; }, 0);
}
function dirtNear(x, y) { return gym().dirt.filter(function (d) { return Math.hypot(d.x - x, d.y - y) < 1.8; }).length; }

function finishUse(v, it) {
  var p = slotPos(it, v.slot), coach = R.workers.some(function (w) { return w.k === 'coach' && Math.hypot(w.x - p[0], w.y - p[1]) < 2.8; });
  var dirt = dirtNear(p[0], p[1]), night = R.hour > 18 ? gym().parts.lights * 2 : 0;
  v.mood += 7 + (it.lvl - 1) * 4 + Math.min(12, comfortAt(p[0], p[1])) * 0.7 + (coach ? 5 : 0) + night - Math.min(3, dirt) * 4;
  v.m.gains += 0.02 * it.lvl; v.done++; if (cupIs(v.m) && cupGame(G.cup.w).train.indexOf(it.type) >= 0) cupPrep(1); addXp(1 + (it.lvl - 1) * 0.5);
  if (dirt && Math.random() < 0.4) say(v, 'dirt'); else if (Math.random() < 0.18) say(v, 'good');
  if (Math.random() < 0.26 - gym().parts.floor * 0.06 && gym().dirt.length < 14) {
    var a = pick(around(it)); gym().dirt.push({ id: G.nextId++, x: a[0] + 0.25 + Math.random() * 0.5, y: a[1] + 0.25 + Math.random() * 0.5, k: rnd(3) });
  }
  if (Math.random() < BREAK_CHANCE[it.lvl - 1]) { it.broken = true; onEvent('broke', it); }
  var w = v.spot.split(',').map(Number); v.x = w[0] + 0.5; v.y = w[1] + 0.5;
  v.plan.shift(); v.item = null; nextStep(v);
}
function finishVisit(v) {
  var m = v.m, g = gym(), d = R.today; v.mood = clamp(v.mood, 0, 100); m.visits++; d.visits++;
  g.items.forEach(function (i) { var s = ITEMS[i.type].sells; if (s && !v.sold && v.done) { v.sold = 1; earn(Math.round(passPrice() * s), i.x + 1, i.y + 0.5); } });
  if (v.mood >= 66) { d.happy++; addXp(2); g.refer = Math.min(5, g.refer + 0.16); }
  if (v.isNew) {
    if (v.mood >= 60) { m.happy = v.mood; g.members.push(m); d.joined.push(m.name); addXp(4); onEvent('joined', v); }
  } else {
    m.happy = m.happy * 0.55 + v.mood * 0.45;
    if (m.happy < 36 && !cupIs(m)) {      // el que va a la copa no se borra antes
       g.members = g.members.filter(function (o) { return o !== m; }); d.quit.push(m.name); onEvent('quit', v); }
  }
}
function earn(n, x, y) { G.money += n; R.today.income += n; onEvent('coin', { n: n, x: x, y: y }); }

// Dar una mano: el dueño ayuda a alguien. Una vez cada tanto.
function helpVisitor(v) { if (R.helpCd > 0 || v.helped) return false; R.helpCd = 6; v.helped = true; v.mood += 14; if (cupIs(v.m)) cupPrep(1); say(v, 'help'); addXp(1); return true; }

function step(o, dt, speed) {
  if (!o.path || !o.path.length) return true;
  var p = o.path[0], dx = p[0] - o.x, dy = p[1] - o.y, d = Math.hypot(dx, dy), s = speed * dt;
  if (d > 0.01) o.dir = [dx / d, dy / d];
  o.ph += dt * 9;
  if (d <= s) { o.x = p[0]; o.y = p[1]; o.path.shift(); } else { o.x += dx / d * s; o.y += dy / d * s; }
  return !o.path.length;
}

// Un paso de todo: el gimnasio donde estás va cuadro a cuadro, los otros de a décimas de segundo
function tick(dt) {
  if (VISIT) { stepGym(dt); if (R.done || R.hour > 21) openDay(); return; }
  if (R.heist) return heistTick(dt);
  if (!dayOn || R.story) return;
  stepGym(dt);
  if (R.hour >= storyAt && R.open) { storyAt = 99; tellStory(); if (R.story) return; }
  if (G.gyms.length > 1 && (bgTime += dt) >= 0.1) { var d = bgTime; bgTime = 0; eachGym(function () { if (!BG) return; stepGym(d); if (R.open && delegated(gym()) && (R.mgr -= d) <= 0) { R.mgr = 20; managerMove(); } }); }
  if (R.done) closeDay();
}
function stepGym(dt) {
  if (!R.open) return;
  R.hour += dt / HOUR_SECS; R.helpCd = Math.max(0, R.helpCd - dt);
  while (R.arrivals.length && R.arrivals[0].h <= R.hour) spawn(R.arrivals.shift());
  stepStreet(dt);

  R.vis.slice().forEach(function (v) {
    if (v.say && (v.say.t -= dt) <= 0) v.say = null;
    var it = v.item && itemById(v.item);
    if (v.st === 'enter') {
      if (step(v, dt, WALK_SPEED)) { earn(passPrice(), v.x, v.y); nextStep(v); }
    } else if (v.st === 'walk') {
      if (step(v, dt, WALK_SPEED)) { v.st = 'queue'; v.t = 0; v.since = R.hour; v.x += (v.id % 5 - 2) * 0.09; v.y += (v.id % 3 - 1) * 0.12; }
    } else if (v.st === 'queue') {
      if (!it || it.broken) { v.item = null; nextStep(v); return; }
      var s = freeSlot(it), first = !R.vis.some(function (o) { return o !== v && o.st === 'queue' && o.item === v.item && o.since < v.since; });
      var c = [it.x + size(it).w / 2 - v.x, it.y + size(it).h / 2 - v.y], n = Math.hypot(c[0], c[1]) || 1; v.dir = [c[0] / n, c[1] / n];
      if (s >= 0 && first) { v.st = 'use'; v.slot = s; v.t = USE_SECS * (0.85 + Math.random() * 0.3); var p = slotPos(it, s); v.x = p[0]; v.y = p[1]; return; }
      v.t += dt; if (v.t > 2) v.mood -= dt * 1.3;
      if (!v.say && v.t > 3 && Math.random() < dt * 0.15) say(v, 'wait');
      if (v.t > PATIENCE) { v.mood -= 5; say(v, 'bored'); gym().busy[it.type] = (gym().busy[it.type] || 0) + 1; v.item = null; v.plan.shift(); nextStep(v); }
    } else if (v.st === 'use') {
      v.ph += dt; v.t -= dt;
      if (!it) { nextStep(v); return; }
      if (v.t <= 0) finishUse(v, it);
    } else if (v.st === 'leave') {
      if (step(v, dt, WALK_SPEED)) { finishVisit(v); v.st = 'out'; v.path = [[DOOR_X + 0.5, tier().H + 1.1], Math.random() < 0.5 ? [-4, tier().H + 1.1] : [tier().W + 5, tier().H + 1.1]]; }
    } else if (step(v, dt, WALK_SPEED)) R.vis = R.vis.filter(function (o) { return o !== v; });
  });

  R.workers.forEach(function (w) { workerTick(w, dt); });
  if (R.hour >= CLOSE && !R.arrivals.length && !R.vis.some(function (v) { return v.st !== 'out'; })) { R.open = false; R.done = true; }
}

function workerTick(w, dt) {
  var g = gym();
  if (w.k === 'guard') { w.x = DOOR_X + 1.5; w.y = tier().H + 0.55; w.dir = [0, 1]; w.path = null; return; }     // de día, en la puerta
  if (w.path) { if (step(w, dt, WALK_SPEED * 0.8)) { w.path = null; w.t = w.k === 'coach' ? 5 : w.k === 'manager' ? 3.2 : 1.8; } return; }
  if (w.t > 0) {
    w.t -= dt; w.ph += dt * (w.k === 'coach' ? 1 : 7);
    if (w.t <= 0 && w.job) {
      if (w.k === 'cleaner' && g.dirt.indexOf(w.job) >= 0) cleanDirt(w.job);
      if (w.k === 'fixer' && w.job.broken) { w.job.broken = false; onEvent('fixed', w.job); }
      if (w.k === 'manager') { if (w.job.type) repairItem(w.job); else if (g.dirt.indexOf(w.job) >= 0) cleanDirt(w.job); }
      w.job = null;
    }
    return;
  }
  if (w.k === 'manager') {
    var rot = g.items.filter(function (i) { return i.broken && canPay(repairCost(i)); })[0]; if (rot) { w.job = rot; w.path = pathTo(w.x, w.y, around(rot)); return; }
  }
  if ((w.k === 'cleaner' || w.k === 'manager') && g.dirt.length) {
    var d = g.dirt.slice().sort(function (a, b) { return Math.hypot(a.x - w.x, a.y - w.y) - Math.hypot(b.x - w.x, b.y - w.y); })[0];
    w.job = d; w.path = pathTo(w.x, w.y, [[Math.floor(d.x), Math.floor(d.y)]]);
    if (!w.path) { g.dirt = g.dirt.filter(function (o) { return o !== d; }); w.job = null; }   // quedó abajo de una máquina
  } else if (w.k === 'fixer') {
    var b = g.items.filter(function (i) { return i.broken; })[0]; if (b) { w.job = b; w.path = pathTo(w.x, w.y, around(b)); return; }
  } else if (w.k === 'coach') {
    var u = R.vis.filter(function (v) { return v.st === 'use'; }); if (u.length) { var it = itemById(pick(u).item); if (it) w.path = pathTo(w.x, w.y, around(it)); }
  }
  if (!w.path) w.t = 1;
}

// ===== Visitas del barrio =====
// Algunas visitas son de un barrio en particular, y otras pasan a cierta hora
function pickStory(any) {
  var can = STORIES.map(function (_, i) { return i; }).filter(function (i) { var s = STORIES[i]; return (!s.hood || s.hood === gym().hood) && (any || !s.at); });
  var left = can.filter(function (i) { return G.story.indexOf(i) < 0; });
  if (!left.length) { G.story = G.story.filter(function (i) { return can.indexOf(i) < 0; }); left = can; }
  return pick(left);
}
function tellStory() {
  var sp = specialStory(); if (sp) { R.story = sp; onEvent('story', sp); return; }
  var s = STORIES[storyNext]; if (!s || (s.hood && s.hood !== gym().hood)) storyNext = pickStory(false);
  G.story.push(storyNext); R.story = STORIES[storyNext]; onEvent('story', R.story);
}
function storyCost(c) { return c.abs !== undefined ? c.abs : Math.round((c.money || 0) * tier().mult); }
// Visitas que dependen de lo que pasó: el aviso de Betty y el que te quiere vender tu propia máquina
function specialStory() {
  if (!G.heat && G.level >= HEIST.lvl && gym().tier) { G.heat = G.day; return WARNING; }
  if (!G.loot || G.loot.hood !== gym().hood || G.day <= G.loot.day) return null;
  var it = G.loot.item, n = ITEMS[it.type].name, back = { es: 'Volvió a su lugar.', en: 'It\'s back where it belongs.' };
  return { who: { es: 'Un flaco con un bolso', en: 'A guy with a duffel bag' }, loot: true,
    text: { es: '«Tengo esto casi sin uso, ganga: ' + n.es.toLowerCase() + '.» Tiene pegado el banderín de tu gimnasio.', en: '"Got this, barely used, a steal: ' + n.en.toLowerCase() + '." It still has your gym\'s sticker on it.' },
    a: { t: { es: 'Se la compro de vuelta', en: 'Buy it back' }, abs: -Math.round(sellValue(it) * 0.6 / 100) * 100, give: true, r: back },
    b: { t: { es: 'Llamo a la comisaría', en: 'Call the police' }, gamble: { p: 0.55, win: { give: true, xp: 8, r: back }, lose: { r: { es: 'Cuando llegó el patrullero ya no estaba ni el bolso.', en: 'By the time the patrol car came, he and the bag were gone.' } } } } };
}
function giveBack(it) {
  var t = tier(), spot = whyNot(it.type, it.x, it.y, it.rot) ? null : [it.x, it.y, it.rot];
  for (var r = 0; r < 2 && !spot; r++) for (var x = 0; x < t.W && !spot; x++) for (var y = 0; y < t.H && !spot; y++) if (!whyNot(it.type, x, y, r)) spot = [x, y, r];
  if (!spot) { G.money += sellValue(it); return; }          // no hay lugar: se vende
  it.x = spot[0]; it.y = spot[1]; it.rot = spot[2]; gym().items.push(it); relayout(); onEvent('built', it);
}
function answerStory(k) {
  var c = R.story[k], cost = storyCost(c); if (cost < 0 && !canPay(-cost)) return null;
  if (cost < 0) spend(-cost, 'fixes'); else if (cost) { G.money += cost; R.today.income += cost; }
  var o = c.gamble ? (Math.random() < c.gamble.p ? c.gamble.win : c.gamble.lose) : c;
  if (o.mood) R.vis.forEach(function (v) { v.mood += o.mood; });
  if (o.xp) addXp(o.xp);
  if (o.guests) gym().refer += o.guests;
  if (R.story.loot) { var mine = G.loot.item; G.loot = null; if (o.give) giveBack(mine); }
  if (c.send) for (var n0 = 0; n0 < c.send[1]; n0++) gym().coming.push(c.send[0]);
  if (c.honk) { G.honkUntil = G.day + 1; onEvent('honk'); }      // dos días: más cansa
  if (c.dark) R.dark = { until: R.hour + 1.8, how: c.dark };
  if (c.yell) R.vis.forEach(function (v) { if (v.st !== 'out' && Math.random() < 0.6) say(v, c.yell); });
  var t = tier(), g = grid();
  for (var i = 0, n = 0; i < 60 && n < (o.dirt || 0); i++) { var x = rnd(t.W), y = rnd(t.H); if (!g[y * t.W + x]) { gym().dirt.push({ id: G.nextId++, x: x + 0.5, y: y + 0.5, k: o.dirtK === undefined ? rnd(3) : o.dirtK }); n++; } }
  R.story = null; save(); return tx(o.r);
}

// ===== Robos =====
function canSteal(it) { return HEIST.loot.indexOf(it.type) >= 0 && sellValue(it) <= HEIST.maxValue; }
function riskOf(g) { return (g.alarm ? HEIST.risk.alarm : 1) * (g.staff.guard ? HEIST.risk.guard : 1); }
// ¿Esta noche entran a algún lado? Prefieren los locales sin cuidar
function planHeist(chance) {
  if (chance === undefined) chance = G.lastHeist ? HEIST.chance : HEIST.first;
  if (!G.heat || G.day < G.heat + HEIST.wait || (G.lastHeist && G.day < G.lastHeist + HEIST.gap)) return null;
  var c = G.gyms.filter(function (g) { return g.tier && g.items.length >= 4 && g.items.some(canSteal); }).map(function (g) { return { g: g, w: riskOf(g) }; });
  if (!c.length) return null;
  c.sort(function (a, b) { return b.w - a.w; }); if (Math.random() > chance * c[0].w) return null;
  var r = Math.random() * c.reduce(function (s, o) { return s + o.w; }, 0), i = 0; while (i < c.length - 1 && (r -= c[i].w) > 0) i++;
  return { hood: c[i].g.hood, id: pick(c[i].g.items.filter(canSteal)).id };
}
function settleHeist(it, stolen, by) {
  G.lastHeist = G.day; G.plan = null;
  if (stolen) G.loot = { hood: gym().hood, day: G.day, item: it }; else addXp(10);
  return { hood: gym().hood, item: it, stolen: stolen, by: by };
}
// Entraron donde no estabas mirando: deciden la alarma y el de seguridad
function autoHeist() {
  var i = owned(G.plan.hood), out = null; if (i < 0) { G.plan = null; return null; }
  at(i, function () {
    var g = gym(), it = itemById(G.plan.id); if (!it) { G.plan = null; return; }
    var k = g.alarm && g.staff.guard ? 'both' : g.alarm ? 'alarm' : g.staff.guard ? 'guard' : 'none', gone = Math.random() < HEIST.away[k];
    if (gone) { g.items = g.items.filter(function (o) { return o !== it; }); R.grid = null; }
    out = settleHeist(it, gone, gone ? null : g.staff.guard ? 'guard' : g.alarm ? 'alarm' : 'noise');
  });
  if (out) onEvent('robbed', out); return out;
}
// La escena de noche: dos ladrones entran, desarman una máquina y se la llevan. Los espantás a los gritos.
function startHeist() {
  var it = G.plan && G.plan.hood === gym().hood && itemById(G.plan.id); if (!it) { G.plan = null; return false; }
  var t = tier(), ways = around(it), from = flood(grid(), DOOR_X, t.H - 1); ways = ways.filter(function (p) { return from[p[1] * t.W + p[0]] >= 0; });
  if (!ways.length) { G.plan = null; return false; }
  R.vis = []; R.hour = 23; R.dark = { until: 99, how: 'night' }; R.story = null;
  var th = [0, 1].map(function (n) {
    var o = { x: DOOR_X + 0.5, y: t.H - 0.5, dir: [1, 0], ph: n * 2, wait: n * 0.8, say: null }, p = pathTo(o.x, o.y, [ways[n % ways.length]]);
    o.path = [[DOOR_X + 0.5, t.H + 1.1], [DOOR_X + 0.5, t.H - 0.5]].concat(p); o.x = -5; o.y = t.H + 1.1; return o;
  });
  R.heist = { phase: 'in', it: it, th: th, t: 0, work: 0, nerve: HEIST.nerve, cd: 0, alarm: false, carry: null, chase: 0 };
  R.workers = R.workers.filter(function (w) { return w.k === 'guard'; });
  R.workers.forEach(function (w) { w.x = t.W - 0.5; w.y = t.H - 0.5; w.path = null; w.asleep = Math.random() < HEIST.asleep; w.dir = [-1, 0]; });
  return true;
}
function heistSay(kind) { var o = pick(R.heist.th); if (!o.say) say(o, kind); }
function shout() {
  var h = R.heist; if (!h || h.cd > 0 || h.phase === 'flee') return false;
  h.cd = HEIST.shoutCd; h.nerve--; h.th.forEach(function (o) { o.say = null; }); R.workers.forEach(function (w) { w.asleep = false; });
  onEvent('shout'); if (h.nerve <= 0) scare('vos'); else heistSay('scared'); return true;
}
function scare(by) {
  var h = R.heist, t = tier(); if (h.phase === 'flee') return; h.by = by; h.phase = 'flee';
  if (h.carry) { gym().items.push(h.carry); h.carry = null; R.grid = null; onEvent('built', h.it); }      // la largan y vuelve a su lugar
  h.th.forEach(function (o) { o.path = (o.y < t.H ? pathTo(o.x, o.y, [[DOOR_X, t.H - 1]]) || [[DOOR_X + 0.5, t.H - 0.5]] : []).concat([[DOOR_X + 0.5, t.H + 1.1], [-6, t.H + 1.1]]); o.wait = 0; o.say = null; });
  if (h.it) heistSay('run');
}
function heistTick(dt) {
  var h = R.heist, t = tier(); h.t += dt; h.cd = Math.max(0, h.cd - dt);
  h.th.concat(R.workers).forEach(function (o) { if (o.say && (o.say.t -= dt) <= 0) o.say = null; });
  var speed = { 'in': 2.2, out: 1.75, flee: 4.4, work: 0 }[h.phase], indoors = h.th.some(function (o) { return o.y < t.H && o.x > 0; });
  if (h.phase !== 'work') h.th.forEach(function (o) { if (h.t > o.wait) step(o, dt, speed); });
  if (gym().alarm && indoors && !h.alarm && h.phase === 'in' && h.th[0].path.length < 2) { h.alarm = true; h.nerve -= HEIST.alarmNerve; h.fear = Math.random() * 0.55; R.workers.forEach(function (w) { w.asleep = false; w.say = null; }); onEvent('siren'); heistSay('scared'); if (h.nerve <= 0) scare('alarm'); }
  if (h.phase === 'in' && !h.th.some(function (o) { return o.path.length; })) {
    h.phase = 'work'; h.th.forEach(function (o) { var s = size(h.it), a = h.it.x + s.w / 2 - o.x, b = h.it.y + s.h / 2 - o.y, n = Math.hypot(a, b) || 1; o.dir = [a / n, b / n]; });
  }
  if (h.phase === 'work' && (h.work += dt / HEIST.work) >= 1) {
    var g = gym(); g.items = g.items.filter(function (o) { return o !== h.it; }); R.grid = null; h.carry = h.it; h.phase = 'out';
    h.th.forEach(function (o, n) { o.wait = h.t + n * 0.45; o.path = pathTo(o.x, o.y, [[DOOR_X, t.H - 1]]).concat([[DOOR_X + 0.5, t.H + 1.1], [-6, t.H + 1.1]]); });
  }
  if (h.fear && h.phase !== 'flee' && (h.nerve -= h.fear * dt) <= 0) scare('alarm');          // con la sirena sonando, a veces se arrepienten solos
  if (h.phase !== 'flee' && indoors && Math.random() < dt * 0.35) heistSay(h.phase === 'out' ? 'haul' : 'sneak');
  R.workers.forEach(function (w) {
    if (h.phase === 'flee') { w.path = null; return; }
    if (w.asleep) { if (!w.say) say(w, 'asleep'); return; }
    if (!indoors && h.phase === 'in') return;
    if (!w.alert) { w.alert = true; w.say = null; say(w, 'guard'); h.chase = 1.2; }
    if ((h.chase -= dt) <= 0) { h.chase = 0.4; var o = h.th[0], far = o.y >= t.H; w.path = far ? (pathTo(w.x, w.y, [[DOOR_X, t.H - 1]]) || []).concat([[o.x, o.y]]) : pathTo(w.x, w.y, [[clamp(Math.floor(o.x), 0, t.W - 1), clamp(Math.floor(o.y), 0, t.H - 1)]]); }
    if (w.path) step(w, dt, 2.5);
    if (h.th.some(function (o) { return Math.hypot(o.x - w.x, o.y - w.y) < 1; })) scare('guard');
  });
  if (h.phase === 'out' && h.th[0].x < -4) return endHeist(true);
  if (h.phase === 'flee' && h.th.every(function (o) { return !o.path.length; })) return endHeist(false);
}
function endHeist(stolen) {
  var h = R.heist, out = settleHeist(h.it, stolen, h.by); R.heist = null; R.dark = null; syncWorkers(); R.workers.forEach(function (w) { w.asleep = w.alert = false; w.say = null; });
  if (!stolen) gym().members.forEach(function (m) { m.happy = Math.min(100, m.happy + 4); });      // en el barrio no se habla de otra cosa
  save(); onEvent('heist', out);
}

// ===== Lo que pasó mientras no estabas: trabajan los gimnasios con encargada =====
const AWAY = { cap: 8, min: 0.25, robHours: 6, rob: 0.2 };       // una hora real = un día de caja, hasta 8
function awayReport(now) {
  var h = G.seen ? (now - G.seen) / 3600000 : 0; if (!(h >= AWAY.min) || !G.day) return null;
  var hours = Math.min(h, AWAY.cap), rep = { hours: h, capped: h > AWAY.cap, total: 0, gyms: [], idle: [], robbed: null, debt: 0 };
  G.gyms.forEach(function (g) {
    g.fly = (g.fly || 0) * Math.pow(0.5, h / 24);      // los volantes se van despegando
    if (!g.staff.manager || !g.last) { rep.idle.push(g.hood); return; }
    var n = Math.max(0, Math.round(g.last.net * hours / 10) * 10); rep.total += n;
    var pay = Math.min(g.debt, n), i = G.gyms.indexOf(g), did = []; g.debt -= pay; g.cash += n - pay; rep.debt += pay;
    if (i !== G.cur && delegated(g)) at(i, function () { for (var k = 0, o; k < Math.ceil(hours) * 2 && (o = managerMove()); k++) did.push(o); });
    rep.gyms.push({ hood: g.hood, net: n, did: did });
  });
  if (h >= AWAY.robHours && G.closed && !G.plan && (G.plan = planHeist(AWAY.rob))) rep.robbed = autoHeist();
  save(); return rep;
}

// ===== "Lo próximo": reemplaza al tutorial. Siempre un solo consejo, según lo que está pasando =====
function nextHint() {
  if (VISIT) return { txt: L('Estás de visita. Mirá qué máquinas tiene y a cuánto cobra', 'You\'re visiting. See what machines they have and what they charge') };
  if (R.heist) return { txt: R.heist.phase === 'flee' ? L('¡Se escapan con las manos vacías!', 'They\'re running off empty-handed!') : L('¡Están robando! Tocá a los ladrones para espantarlos', 'Break-in! Tap the thieves to scare them off') };
  if (cupOn() && cupState() === 'ready') return { txt: L('Ya se jugó la copa del barrio. Mirá cómo le fue a ', 'The Neighborhood Cup is over. See how it went for ') + G.cup.who, tab: 'people' };
  var g = gym(), has = function (k) { return g.items.some(function (i) { return i.type === k; }); };
  if (R.fly && R.fly.on && R.fly.hand) return { txt: (R.fly.hand > 1 ? L('Te quedan ', 'You have ') + R.fly.hand + L(' volantes', ' flyers left') : L('Te queda 1 volante', 'You have 1 flyer left')) + L('. Tocá a la gente que pasa por la vereda', '. Tap the people walking by') };
  var broken = g.items.filter(function (i) { return i.broken; })[0];
  if (broken && !g.staff.fixer) return { txt: L('Se rompió: ', 'Broken: ') + tx(ITEMS[broken.type].name) + L('. Tocá la máquina para arreglarla', '. Tap it to fix it'), item: broken.id };
  if (g.dirt.length >= 3 && !g.staff.cleaner) return { txt: L('Hay mugre. Tocá las manchas para limpiarlas', 'It\'s getting dirty. Tap the spills to clean them') };
  if (!has('mat') && !G.cur) return { txt: L('Marta necesita una colchoneta', 'Marta needs a mat'), tab: 'shop' };
  if (streetOn() && !G.gyms.some(function (o) { return o.flyDay; }) && !flyWhy()) return { txt: L('Otros gimnasios te disputan el barrio. Salí a volantear', 'Other gyms want your neighborhood. Hand out flyers'), tab: 'map' };
  if (streetOn() && g.lost === G.day && !flyWhy()) return { txt: g.lead.name + L(' te ganó el barrio. Volanteá para recuperarlo', ' took the neighborhood. Hand out flyers to win it back'), tab: 'map' };
  if (cupOn() && !G.cup) return { txt: L('El domingo es la copa del barrio. Elegí quién va', 'The Neighborhood Cup is on Sunday. Pick who goes'), tab: 'people' };
  var d = Object.assign({}, g.demand); if (R.today && R.open) Object.keys(R.today.demand).forEach(function (k) { d[k] = (d[k] || 0) + R.today.demand[k]; });
  var top = Object.keys(d).filter(function (k) { return !has(k) && d[k] >= 2; }).sort(function (a, b) { return d[b] - d[a]; })[0];
  if (top) return { txt: L('Te pidieron ', 'People asked for ') + tx(ITEMS[top].name).toLowerCase() + ' (' + d[top] + L(' veces)', ' times)'), tab: 'shop' };
  for (var i = 0; i < G.gyms.length; i++) { var f = needsYou(i); if (f) return { txt: L('En ', 'In ') + tx(hoodById(G.gyms[i].hood).name) + (f.broken ? L(' hay algo roto. Pasá, o poné una encargada', ' something\'s broken. Drop by, or hire a manager') : L(' hay mugre. Pasá, o poné una encargada', ' it\'s filthy. Drop by, or hire a manager')), tab: 'map' }; }
  var e = expandInfo();
  if (e && e.ready) return { txt: L('¡Ya podés agrandar el local!', 'You can expand the gym!'), tab: 'place' };
  var lot = cityOpen() && HOODS.filter(function (h) { return owned(h.id) < 0 && !hoodWhy(h); })[0];
  if (lot) return { txt: L('Se alquila un local en ', 'There\'s a place for rent in ') + tx(lot.name) + L('. Mirá el mapa', '. Check the map'), tab: 'map' };
  if (e && e.parts.length) { var k = e.parts.sort(function (a, b) { return partCost(a) - partCost(b); })[0]; return { txt: L('Mejorá el local. ', 'Improve the gym. ') + tx(PARTS[k].name) + ': ' + tx(PARTS[k].steps[g.parts[k] + 1]).toLowerCase() + ' (' + money(partCost(k)) + ')', tab: 'place' }; }
  if (e) return { txt: L('Para agrandar: ', 'To expand: ') + (e.lvlOk ? '' : L('nivel ', 'level ') + e.next.lvl + (e.moneyOk ? '' : L(' y ', ' and '))) + (e.moneyOk ? '' : money(e.next.cost)), tab: 'place' };
  return { txt: L('Dejá todas las máquinas en nivel profesional', 'Take every machine to pro level') };
}

// ===== Guardado (clave propia: no toca la partida del juego actual) =====
var onSave = function () {}, baseSeen = null;
function save() { if (BG || VISIT) return; G.seen = Date.now(); try { if (typeof localStorage !== 'undefined') localStorage.setItem(SAVE_KEY, JSON.stringify(G)); } catch (e) {} onSave(); }

// ===== Gimnasios de otros jugadores =====
// Lo que ven los demás: el local y cómo le va. Nada de la cuenta ni de la plata.
function snapshot() {
  return JSON.stringify({ v: 1, day: G.day, gyms: G.gyms.map(function (g) { return { hood: g.hood, tier: g.tier, parts: g.parts, alarm: g.alarm, price: g.price, fly: Math.round(g.fly || 0), staff: Object.keys(g.staff), n: g.members.length, cups: G.trophies.filter(function (o) { return o.hood === g.hood; }).map(function (o) { return o.place; }).sort().slice(0, 7), items: g.items.map(function (i) { return [i.type, i.x, i.y, i.rot, i.lvl]; }) }; }) });
}
// Los datos los escribió otro: se acepta solo lo que el juego conoce, dentro de sus límites
function readGuest(doc) {
  try {
    var int = function (v, a, b) { return typeof v === 'number' && isFinite(v) ? clamp(Math.floor(v), a, b) : a; }, s = JSON.parse(doc.data), seen = {}; if (!s || s.v !== 1 || !Array.isArray(s.gyms)) return null;
    var gyms = s.gyms.slice(0, HOODS.length).map(function (g) {
      var h = g && HOODS.filter(function (q) { return q.id === g.hood; })[0]; if (!h || seen[h.id]) return null; seen[h.id] = 1; var o = blankGym(h); o.tier = int(g.tier, 0, 3); o.alarm = g.alarm === true; o.price = int(g.price, 0, 2); o.count = int(g.n, 0, 999); o.fly = int(g.fly, 0, 60);
      Object.keys(PARTS).forEach(function (k) { o.parts[k] = int(g.parts && g.parts[k], 0, 3); });
      (Array.isArray(g.staff) ? g.staff : []).forEach(function (k) { if (Object.prototype.hasOwnProperty.call(STAFF, k)) o.staff[k] = true; });
      o.cups = (Array.isArray(g.cups) ? g.cups : []).slice(0, 7).map(function (n) { return int(n, 1, 3); });
      o.raw = (Array.isArray(g.items) ? g.items : []).slice(0, 120).filter(function (i) { return Array.isArray(i) && Object.prototype.hasOwnProperty.call(ITEMS, i[0]); }).map(function (i) { return { type: String(i[0]), x: int(i[1], 0, 20), y: int(i[2], 0, 20), rot: int(i[3], 0, 3), lvl: int(i[4], 1, 3) }; });
      return o;
    }).filter(Boolean);
    return gyms.length ? { uid: String(doc.uid || ''), name: String(doc.name || '').slice(0, 16) || 'Gym', level: int(doc.level, 1, 99), at: +doc.at || 0, gyms: gyms } : null;
  } catch (e) { return null; }
}
var VISIT = null;
// Se entra con el mismo motor: tu partida queda en pausa y no se guarda nada de lo que pase acá
function startVisit(guest, hoodId) {
  var g = guest.gyms.filter(function (o) { return o.hood === hoodId; })[0]; if (VISIT || !g) return false;
  VISIT = { G: G, R: R, RS: RS, dayOn: dayOn, hour: R.hour }; g = JSON.parse(JSON.stringify(g)); g.items = [];
  G = tills({ v: 1, name: guest.name, level: guest.level, xp: 0, day: 2, nextId: 1, story: [], cur: 0, honkUntil: 0, cup: null, trophies: (g.cups || []).map(function (n) { return { place: n, hood: hoodId }; }), gyms: [g] }); BG = true; RS = [blankRuntime()]; R = RS[0];
  g.raw.forEach(function (i) { if (!whyNot(i.type, i.x, i.y, i.rot)) { g.items.push({ id: G.nextId++, type: i.type, x: i.x, y: i.y, rot: i.rot, lvl: i.lvl, broken: false }); R.grid = null; } });
  for (var n = 0; n < Math.min(g.count, 45); n++) g.members.push(newMember()); syncWorkers(); openDay();
  var h = clamp(VISIT.hour, 9.5, 19); R.arrivals = R.arrivals.filter(function (a) { return a.h > h - 2; }); R.hour = h - 2; while (R.hour < h) stepGym(0.1);
  return true;
}
function endVisit() { if (!VISIT) return; G = VISIT.G; R = VISIT.R; RS = VISIT.RS; dayOn = VISIT.dayOn; BG = false; VISIT = null; }
// Partidas de antes de las sucursales: había un solo gimnasio y el precio era global
function migrate(s) {
  s.gyms.forEach(function (g, i) {
    if (g.cash === undefined) { g.cash = i === (s.cur || 0) ? s.money || 0 : 0; g.debt = i === (s.cur || 0) ? s.debt || 0 : 0; }      // antes había una sola caja
    g.busy = g.busy || {}; g.log = g.log || []; if (g.auto === undefined) g.auto = true; g.hood = g.hood || 'colegiales'; if (g.price === undefined) g.price = s.price === undefined ? 1 : s.price; g.refer = g.refer || s.refer || 0; g.coming = g.coming || []; g.grace = g.grace || s.grace || 0; g.alarm = !!g.alarm; });
  s.heat = s.heat || 0; s.lastHeist = s.lastHeist || 0; s.plan = s.plan || null; s.loot = s.loot || null;
  s.cup = s.cup || null; s.cupLast = s.cupLast || null; s.trophies = s.trophies || [];
  s.near = s.near || {}; s.gyms.forEach(function (g) { g.fly = g.fly || 0; g.flyDay = g.flyDay || 0; g.lead = g.lead || null; });
  s.honkUntil = s.honkUntil || 0; delete s.honk; s.sid = s.sid || newSid(); tills(s);
  delete s.price; delete s.refer; delete s.grace; return s;
}
function loadSave() {
  try { var s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s && s.v === 1) { if (baseSeen === null) baseSeen = s.seen || 0; G = migrate(s); if (G.day > 0 && !G.closed) { G.day--; G.closed = true; } resetRuntime(); return true; } } catch (e) {}
  return false;
}
