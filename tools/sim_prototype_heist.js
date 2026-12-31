// Robos del prototipo: qué tan seguido pasan y cuánto cuesta frenarlos.  node tools/sim_prototype_heist.js
const fs = require('fs'), vm = require('vm'), path = require('path'), dir = path.join(__dirname, '..', 'prototype');
const c = vm.createContext({ console, Math, JSON });
vm.runInContext(['data.js', 'game.js', 'cup.js', 'barrio.js'].map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n') + `
function setup(tier, alarm, guard) {
  newGame('T'); G.level = 9; G.money = 1e6; G.day = 10; G.heat = 2; gym().tier = tier; R.grid = null; gym().alarm = alarm; if (guard) toggleStaff('guard');
  [['bag', 4, 3, 0], ['bike', 6, 0, 0], ['bike', 6, 2, 0], ['mat', 4, 5, 0]].forEach(function (a) { addItem(a[0], a[1], a[2], a[3]); });
}
// react: segundos que tarda el jugador en darse cuenta (99 = no hace nada); every: cada cuánto acierta un toque
function live(tier, alarm, guard, react, every) {
  setup(tier, alarm, guard); var n = gym().items.length, res = null, t = 0, next = react; G.plan = { hood: 'colegiales', id: pick(gym().items.filter(canSteal)).id };
  onEvent = function (e, d) { if (e === 'heist') res = d; };
  if (!startHeist()) throw new Error('no arrancó');
  while (!res && t < 90) { tick(0.05); t += 0.05; if (R.heist && t >= next) { shout(); next = t + every; } }
  if (!res) throw new Error('no terminó');
  if (gym().items.length !== n - (res.stolen ? 1 : 0)) throw new Error('se perdió o duplicó una máquina');
  if (R.workers.length !== Object.keys(gym().staff).length || R.heist || R.dark) throw new Error('quedó sucio');
  return { stolen: res.stolen, t: t };
}
function rate(tier, a, g, react, every) { var n = 300, s = 0, t = 0; for (var i = 0; i < n; i++) { var r = live(tier, a, g, react, every); s += r.stolen; t += r.t; } return Math.round(s / n * 100) + '% (' + (t / n).toFixed(0) + 's)'; }
function often(alarm, guard) {
  var nights = 0, robs = 0, stolen = 0, minGap = 99; for (var r = 0; r < 60; r++) { setup(1, alarm, guard); G.heat = 10; for (var d = 0; d < 60; d++) { nights++; var was = G.lastHeist; G.plan = planHeist(); if (G.plan) { var o = autoHeist(); robs++; if (was) minGap = Math.min(minGap, G.day - was); if (o.stolen) { stolen++; giveBack(o.item); G.loot = null; } } G.day++; } }
  return 'un intento cada ' + (nights / robs).toFixed(0) + ' días, un robo cada ' + (stolen ? (nights / stolen).toFixed(0) : '∞') + ' días, mínimo ' + minGap;
}
function loot(k) { var back = 0, n = 400; for (var i = 0; i < n; i++) { setup(1, false, false); startDay(); var it = gym().items[2], c0 = gym().items.length; gym().items.splice(2, 1); R.grid = null; G.loot = { hood: 'colegiales', day: G.day - 1, item: it }; storyAt = 8; tick(0.05); if (!R.story || !R.story.loot) throw new Error('no vino a venderla'); var m = G.money; answerStory(k); if (gym().items.length === c0) back++; if (k === 'a' && G.money >= m) throw new Error('no cobró'); } return Math.round(back / n * 100) + '%'; }
`, c);
const run = s => vm.runInContext(s, c);
console.log('Se llevan la máquina, mirando la escena (duración):');
for (const [n, a, g] of [['sin nada', false, false], ['alarma', true, false], ['seguridad', false, true], ['las dos', true, true]])
  console.log(`  ${n.padEnd(10)} no hacés nada ${run(`rate(1,${a},${g},99,1.5)`)} | reaccionás a los 4 s ${run(`rate(1,${a},${g},4,1.6)`)} | 8 s ${run(`rate(1,${a},${g},8,1.6)`)} | 8 s y torpe ${run(`rate(1,${a},${g},8,2.6)`)} | local grande, 6 s ${run(`rate(3,${a},${g},6,1.6)`)}`);
console.log('Frecuencia:'); for (const [n, a, g] of [['sin nada', false, false], ['las dos', true, true]]) console.log(`  ${n}: ${run(`often(${a},${g})`)}`);
console.log('Recuperarla: comprándola ' + run(`loot('a')`) + ', llamando a la policía ' + run(`loot('b')`));
