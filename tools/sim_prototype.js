// Simula partidas del prototipo (prototype/) sin navegador.  node tools/sim_prototype.js
// "activo" compra, limpia y abre sucursales; "pasivo" no toca nada: sirve para ver que nadie se funda.
// "abandona" abre La Boca sin encargada y no vuelve a entrar: tiene que notarse, sin fundirte.
// "encargada" hace lo mismo pero deja encargada: tiene que sostenerse y crecer sola, con su propia caja.
const fs = require('fs'), vm = require('vm'), path = require('path');
const dir = path.join(__dirname, '..', 'prototype');
const src = ['data.js', 'game.js', 'cup.js', 'barrio.js'].map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
const bot = `
function placeAny(type) { var t = tier(); for (var r = 0; r < 2; r++) for (var y = 0; y < t.H; y++) for (var x = 0; x < t.W; x++) if (!whyNot(type, x, y, r)) return buyItem(type, x, y, r); return null; }
function act() {
  gym().items.forEach(function (i) { if (i.broken) repairItem(i); }); gym().dirt.slice().forEach(function (d) { if (Math.random() < 0.3) cleanDirt(d); });
  if (R.story) { if (answerStory(Math.random() < 0.5 ? 'a' : 'b') === null) answerStory('b'); }
  if (cityOpen() && mode === 'activo') {
    var lot = HOODS.filter(function (h) { return owned(h.id) < 0 && !hoodWhy(h) && canPay(h.cost * 1.25); })[0];
    if (lot && openBranch(lot.id)) { var bad = lot.start.length - gym().items.length; if (bad) throw new Error('faltan máquinas en ' + lot.id); marks.push(lot.id + ' min ' + (time / 60).toFixed(1) + ' nv' + G.level); return; }
    if (G.gyms.length > 1 && Math.random() < 0.12) switchGym((G.cur + 1) % G.gyms.length);
  }
  var e = expandInfo(); if (e && e.ready) { expandGym(); marks.push((G.cur ? gym().hood + ' ' : '') + 'etapa ' + (gym().tier + 1) + ' min ' + (time / 60).toFixed(1) + ' nv' + G.level); return; }
  var has = function (k) { return gym().items.filter(function (i) { return i.type === k; }).length; };
  var need = Object.keys(ITEMS).filter(function (k) { return ITEMS[k].lvl <= G.level && !has(k); }).sort(function (a, b) { return ITEMS[a].cost - ITEMS[b].cost; });
  for (var k of need) if (canPay(ITEMS[k].cost + tier().rent) && placeAny(k)) return;
  for (var p in PARTS) if (partCost(p) && !partCapped(p) && canPay(partCost(p) + tier().rent)) { buyPart(p); return; }
  Object.keys(STAFF).forEach(function (k) { if (gym().tier && !gym().staff[k] && staffList().indexOf(k) >= 0) toggleStaff(k); });
  if (e && !e.parts.length && e.lvlOk) return;   // ahorra para agrandar
  var busy = gym().items.filter(function (i) { return !ITEMS[i.type].comfort; }).sort(function (a, b) { return load(b) - load(a); })[0];
  if (busy && load(busy) >= 1 && canPay(ITEMS[busy.type].cost + tier().rent)) placeAny(busy.type);
}
var time = 0, marks = [], log = [], worst = 1e9, debts = 0;
var mode = '', perGym = {}, robos = [0, 0];
function run(m, minutes) {
  mode = m; var active = m === 'activo'; perGym = {}; robos = [0, 0];
  time = 0; marks = []; log = []; worst = 1e9; debts = 0; newGame('Sim'); startDay();
  onEvent = function (e, d) { if (e === 'robbed') robos[d.stolen ? 0 : 1]++; if (e === 'close') { if (d.debt) debts++; d.gyms.forEach(function (g) { (perGym[g.hood] = perGym[g.hood] || []).push(g.net); }); if (G.gyms[1] && !active) marks.push('d' + G.day + ' ' + G.gyms[1].members.length + 's ' + d.gyms[1].net); log.push([G.day, 'nv' + G.level, money(G.money), '+' + d.income, d.visits + 'v', d.happy + ':)', gym().members.length + 's', '-' + d.quit.length].join(' ')); } };
  while (time < minutes * 60) {
    if (!R.open) { startDay(); }
    tick(0.1); time += 0.1; if (!active && R.story) answerStory('b') === null && answerStory('a');
    if (active && Math.random() < 0.04) act();
    if ((m === 'abandona' || m === 'encargada') && !G.cur && G.gyms.length < 2 && time > 60) { G.level = 6; G.money = 70000; if (!openBranch('boca')) throw new Error('no abrió'); if (m === 'encargada') toggleStaff('manager'); switchGym(0); }
    if (!isFinite(G.money)) throw new Error('money NaN');
  }
  return { marks: marks, robos: robos, days: G.day, level: G.level, members: gym().members.length, money: G.money, debts: debts, log: log, gyms: G.gyms.map(function (g) { var more = g.items.length + ' máquinas, caja ' + Math.round(g.cash) + (g.debt ? ' DEBE ' + g.debt : '') + (g.log[0] ? ', último: ' + logText(g.log[0]) : ''); var a = perGym[g.hood] || [0], l = a.slice(-5); return g.hood + ' e' + (g.tier + 1) + ' ' + g.members.length + ' socios, neto/día ' + Math.round(l.reduce(function (s, x) { return s + x; }, 0) / l.length) + ', ' + more; }) };
}`;
const mins = +process.argv[2] || 30, runs = 4;
for (const mode of (process.argv[3] ? [process.argv[3]] : ['activo', 'pasivo', 'abandona', 'encargada'])) {
  console.log('\n### ' + mode.toUpperCase() + ' - ' + mins + ' min');
  for (let i = 0; i < runs; i++) {
    const c = vm.createContext({ console, Math, JSON }); vm.runInContext(src + bot, c);
    const r = vm.runInContext(`run('${mode}',${mins})`, c);
    console.log(`nv${r.level} ${r.members} socios $${Math.round(r.money)} días con deuda ${r.debts}/${r.days}, robos ${r.robos[0]} (frenados ${r.robos[1]}) | ${r.marks.join(' | ')}\n   ${r.gyms.join(' | ')}`);
    if (i === 0 && mode.length === 6) console.log(r.log.slice(0, 16).map(l => '   día ' + l).join('\n'));
  }
}
