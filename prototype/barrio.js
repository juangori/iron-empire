// ===== IRON EMPIRE (prototipo) - EL BARRIO SE DISPUTA =====
// En cada barrio hay cuatro gimnasios peleando por los mismos vecinos: el tuyo y otros tres (jugadores de tu nivel, y si faltan, los del barrio).
// Cada vecino elige por dos cosas: cómo es el gimnasio y cuántos volantes suyos vio. El que más eligen cuelga su pasacalle.
// No hay servidor: cada partida lee la vidriera de los demás (barrioGyms, que ya lleva sus volantes) y hace la misma cuenta.
// La primera parte es lógica pura (corre en Node); la segunda es la pantalla.

const FLY = { lvl: 6, hand: 10, max: 60, each: 1.6, keep: 0.75, last: 18, until: 20, take: 0.55, swap: 0.35, enter: 0.1, yours: 0.24, gap: 2.4, near: 5, days: 14, mate: 16, seen: 15 };
const FLY_C = ['#c8372d', '#2f7fc0', '#f2b91d', '#17b2a4'];      // el tuyo, y los otros tres
const FLYERS = { colegiales: 'Nico', boca: 'Maru', caballito: 'Lucho', palermo: 'Cami', micro: 'Fran' };

function streetOn() { return !VISIT && G.level >= FLY.lvl; }
// Cuánto tira un gimnasio por lo que es. Sirve igual para el tuyo y para la vidriera de otro
function gymPull(g) {
  var m = (g.raw || g.items).reduce(function (s, i) { return s + (ITEMS[i.type].comfort ? 0.4 : 0.9) * i.lvl; }, 0), p = Object.keys(PARTS).reduce(function (s, k) { return s + g.parts[k]; }, 0);
  return Math.round(12 + g.tier * 9 + p * 1.6 + Math.min(24, m) + [10, 0, -8][g.price]);
}
// Lo último que se supo de los otros jugadores queda guardado: sin internet la pelea sigue igual
function nearSet(list) {
  var g = VISIT ? VISIT.G : G, o = {}; g.near = o;
  list.forEach(function (v) { if (v.uid === cloud.uid) return; v.gyms.forEach(function (q) { (o[q.hood] = o[q.hood] || []).push({ uid: v.uid, name: v.name, level: v.level, q: gymPull(q), fly: q.fly || 0, at: v.at || 0 }); }); });
}
function nearReal(id) {
  if (typeof cloud === 'undefined' || !cloud.on || cloud.state === 'out') return []; var now = Date.now();
  return ((G.near || {})[id] || []).filter(function (o) { return o.uid !== cloud.uid && Math.abs(o.level - G.level) <= FLY.near && now - o.at < FLY.days * 864e5; })
    .sort(function (a, b) { return Math.abs(a.level - G.level) - Math.abs(b.level - G.level) || (a.uid < b.uid ? -1 : 1); }).slice(0, 3)
    .map(function (o) { return { uid: o.uid, name: o.name, q: o.q, fly: o.fly * Math.pow(0.5, Math.max(0, now - o.at) / 864e5) }; });      // el papel dura: la mitad por día real
}
// Los del barrio no son jugadores: mejoran con vos y cada tres días cambia quién sale a volantear
function nearLocal(h, k) {
  var r = cupRng('vecinos' + h.id), n = (Math.floor(r() * LOCALS.length) + k * 3) % LOCALS.length, mine = cupRng(h.id + n), f = cupRng([h.id, n, Math.floor(G.day / 3)].join('|'));
  return { uid: 'barrio' + n, local: true, name: LOCALS[n][0], q: Math.round(28 + h.tier * 6 + Math.min(40, Math.max(0, G.level - FLY.lvl) * 3.5) + mine() * 14 - 7), fly: f() < 0.45 ? 20 + f() * 35 : f() * 8 };
}
function hoodRivals() { var h = hood(), l = nearReal(h.id); for (var k = 0; l.length < 3; k++) l.push(nearLocal(h, k)); l.forEach(function (o, i) { o.c = FLY_C[i + 1]; }); return l; }
// Quién manda en el barrio donde estás parado, de más a menos elegido
function hoodRank() {
  var l = [{ uid: 'yo', name: G.name, q: gymPull(gym()), fly: gym().fly || 0, c: FLY_C[0] }].concat(hoodRivals()), sum = l.reduce(function (s, o) { return s + o.q + o.fly; }, 0);
  l.forEach(function (o) { o.w = o.q + o.fly; o.share = o.w / sum; }); return l.sort(function (a, b) { return b.w - a.w || (a.uid === 'yo' ? -1 : 1); });
}
function shareOf(l) { return l.filter(function (o) { return o.uid === 'yo'; })[0].share; }
function crowdOf(g) { return !streetOn() || typeof g.share !== 'number' ? 1 : clamp(0.7 + 1.2 * g.share, 0.7, 1.5); }      // uno de cada cuatro es lo parejo: ni suma ni resta
function leads(g) { return streetOn() && !!g.lead && g.lead.uid === 'yo'; }

// ===== La volanteada =====
function flyCost() { return priceOf(1) * 3; }
function flyWhy() {
  return !R.open ? L('Con el gimnasio abierto', 'While the gym is open') : R.fly && R.fly.on ? L('Ya está repartiendo', 'Already handing them out') : gym().flyDay === G.day ? L('Mañana, otra vez', 'Again tomorrow') : R.hour >= FLY.last ? L('Ya es tarde. Mañana', 'Too late today') : canPay(flyCost()) ? null : L('No te alcanza', 'Not enough money');
}
function flySpot() { return [tier().W - 1.4, tier().H + 0.45]; }
function startFlyers(paid) {
  if (!paid) { if (!streetOn() || flyWhy()) return false; spend(flyCost()); gym().flyDay = G.day; }
  var t = tier(), s = flySpot(); R.today.fly = R.today.fly || { n: 0, came: 0 };
  R.fly = { on: true, hand: FLY.hand, cd: 0, w: { x: DOOR_X + 0.5, y: t.H - 0.5, dir: [0, 1], ph: 0, path: [[DOOR_X + 0.5, t.H + 0.6], [s[0], t.H + 0.6], s] } };
  onEvent('flyers'); if (!paid) save(); return true;
}
// Al abrir: se despega parte de lo de ayer, y si otro está volanteando fuerte te planta uno en la puerta
function streetOpen() {
  var g = gym(), t = tier(); R.walk = []; R.walkT = 0.5; R.fly = null; R.rival = null; R.papers = []; if (!streetOn()) return;
  if (g.flyAt !== G.day) { g.flyAt = G.day; g.fly = (g.fly || 0) * FLY.keep; }
  R.papers = hoodRivals(); var top = R.papers.slice().sort(function (a, b) { return b.fly - a.fly; })[0];
  if (top.fly >= FLY.seen) R.rival = { name: top.name, c: top.c, x: 0.4, y: t.H + 0.45, dir: [0, 1], ph: 0, path: null, rest: 0, mate: false, say: null };
  if (g.flyDay === G.day) startFlyers(true);      // se recargó la página a mitad del día: ya estaba paga
}
// Al cerrar se cuenta a quién eligió el barrio. Devuelve la noticia si cambió de manos
function streetClose() {
  if (!streetOn()) return null; var g = gym(), l = hoodRank(), was = g.lead, now = l[0], out = { share: shareOf(l), was: g.share, name: now.name, mine: now.uid === 'yo', fly: R.today.fly || null };
  g.share = out.share; g.lead = { uid: now.uid, name: now.name, c: now.c };
  out.won = out.mine && (!was || was.uid !== 'yo'); out.lost = !out.mine && !!was && was.uid === 'yo';
  if (out.won) addXp(10); g.lost = out.lost ? G.day + 1 : 0; return out;
}
// Vecinos que pasan caminando. El papel que llevan en la mano es de quién los convenció
function addWalker() {
  var t = tier(), y = t.H + 0.75 + Math.random() * 0.45, x = t.W + 0.6 + Math.random() * 0.5, far = t.H + 7.05, way = Math.random() < 0.5 ? [[-9, y], [x, y], [x, -7]] : [[-9, y], [t.W + 1.25, y], [t.W + 1.25, far], [-9, far]]; if (Math.random() < 0.5) way.reverse();
  var v = { m: newMember(), x: way[0][0], y: way[0][1], dir: [1, 0], ph: Math.random() * 6, path: way.slice(1), paper: null, stop: 0, say: null }; R.papers.some(function (o) { if (Math.random() < o.fly / 160) { v.paper = o.c; return true; } }); R.walk.push(v);
}
function comeIn(v) {
  spawn({ m: v.m, isNew: true }); var o = R.vis[R.vis.length - 1], t = tier(); o.x = v.x; o.y = v.y; o.paper = v.paper; o.dir = v.dir; o.path = [[DOOR_X + 0.5, clamp(v.y, t.H + 0.6, t.H + 1.4)], [DOOR_X + 0.5, t.H - 0.5]];
  if (v.x > t.W || v.y > t.H + 1.5) o.path.unshift([Math.min(v.x, t.W + 0.9), t.H + 1.1]); if (R.today.fly) R.today.fly.came++; say(o, 'flyer');
}
// Le dan tu volante. true si además entra a conocer
function giveFlyer(v, yours) {
  var g = gym(); v.paper = FLY_C[0]; v.mine = true; v.stop = 0.4; g.fly = Math.min(FLY.max, (g.fly || 0) + FLY.each); R.today.fly.n++;
  if (R.hour < FLY.until && Math.random() < (yours ? FLY.yours : FLY.enter)) { comeIn(v); return true; } return false;
}
function canHand(v) { return !!(R.fly && R.fly.on && R.fly.hand > 0 && !v.mine); }
function handFlyer(v) {      // lo repartís vos: convence más que el volantero
  if (!canHand(v) || R.fly.cd > 0 || R.walk.indexOf(v) < 0) return false; R.fly.hand--; R.fly.cd = 0.5; addXp(0.5); var in_ = giveFlyer(v, true); if (in_) R.walk.splice(R.walk.indexOf(v), 1); else say(v, 'took'); onEvent('flyer', { x: v.x, y: v.y, came: in_ }); return true;
}
function mateRival() { var r = R.rival; if (!r || r.mate || r.path) return false; r.mate = true; r.rest = FLY.mate; r.say = null; say(r, 'mate'); onEvent('mate', r); return true; }
function stepStreet(dt) {
  if (!streetOn() || !R.walk) return; var t = tier(), f = R.fly, r = R.rival, close = function (v, w) { return Math.abs(v.x - w.x) < 0.35 && v.y > t.H && v.y < t.H + 1.6; };
  if (R.hour < 21 && (R.walkT -= dt) <= 0) { R.walkT = FLY.gap / hood().crowd * (0.6 + Math.random() * 0.8); addWalker(); }
  [f && f.w, r].forEach(function (w) { if (!w) return; if (w.say && (w.say.t -= dt) <= 0) w.say = null; if (w.path && step(w, dt, 1.9)) { w.path = null; w.dir = [0, 1]; if (R.hour >= FLY.until) w.gone = true; } });
  if (f) f.cd = Math.max(0, f.cd - dt);
  if (R.hour >= FLY.until) {
    if (f && f.on) { f.on = false; f.w.path = [[f.w.x, t.H + 0.9], [t.W + 1, t.H + 0.9], [t.W + 1, -7]]; } if (r && !r.home) { r.home = true; r.rest = 0; r.path = [[r.x, t.H + 0.9], [-9, t.H + 0.9]]; }
    if (f && f.w.gone) R.fly = f = null; if (r && r.gone) R.rival = r = null;
  }
  if (r && r.rest > 0) r.rest = Math.max(0, r.rest - dt); else if (r && !r.path && !r.say && Math.random() < dt * 0.09) say(r, 'rival', r.name);
  R.walk = R.walk.filter(function (v) {
    if (v.say && (v.say.t -= dt) <= 0) v.say = null; if (v.stop > 0) { v.stop -= dt; return true; }
    if (f && f.on && !f.w.path && !v.mine && !v.asked && close(v, f.w)) { v.asked = true; if (Math.random() < (v.paper ? FLY.swap : FLY.take) && giveFlyer(v, false)) return false; }
    if (r && !r.path && !(r.rest > 0) && !v.saw && close(v, r)) { v.saw = true; if (!v.mine && Math.random() < FLY.take) { v.paper = r.c; v.stop = 0.4; } }
    return !step(v, dt, 1.7);
  });
}

// ===== En la calle =====
function drawWalkers(addP) {
  if (!streetOn()) return; var f = R.fly, r = R.rival;
  R.walk.forEach(function (v) { if (canHand(v) && v.x > -4) { var p = P(v.x, v.y); cx.strokeStyle = '#f2b91d'; cx.lineWidth = 2.6; cx.beginPath(); cx.ellipse(p[0], p[1], 15 + Math.sin(clock * 5) * 1.5, 7.5, 0, 0, 7); cx.stroke(); } addP(v, paperKit(kit(v.m), v.paper), v.stop > 0 ? 'stand' : 'walk', v.ph); });
  if (f) addP(f.w, paperKit(flyKit(), FLY_C[0]), f.w.path ? 'walk' : 'offer', f.w.path ? f.w.ph : clock * 4);
  if (r) addP(r, paperKit({ skin: 1, hair: 4, hairC: 1, size: 0.5, cloth: r.c, pants: '#22303c' }, r.rest > 0 ? null : r.c), r.path ? 'walk' : r.rest > 0 ? 'mate' : 'offer', r.path ? r.ph : clock * 4 + 2);
}
function paperKit(k, c) { k.paper = c; return k; }
function flyKit() { var n = HOODS.indexOf(hood()); return { skin: (n * 2 + 1) % 5, hair: [5, 2, 0, 3, 1][n], hairC: (n + 1) % 4, size: 0.35, cloth: FLY_C[0], pants: '#22303c' }; }
// papeles tirados: a simple vista, quién volanteó más
function drawLitter(t) {
  if (!streetOn() || !R.papers) return; var n = 0; [{ c: FLY_C[0], fly: gym().fly || 0 }].concat(R.papers).forEach(function (o, k) {
    for (var i = 0; i < Math.floor(o.fly / 7); i++, n++) { var a = (n * 0.618 + k * 0.21) % 1, b = (n * 0.387 + 0.1) % 1, x = -4 + a * (t.W + 5.6), y = t.H + 0.4 + b * 1.35, w = 0.13, h = 0.18; flat(cx, x, y, x + (n % 2 ? w : h), y + (n % 2 ? h : w), shade(o.c, n % 3 ? 1 : 1.25)); }
  });
}
// El pasacalle: una tela de vereda a vereda con el nombre del que manda
function bannerBox(t) { var x1 = t.W + 1.2, y = t.H + 6.6; return { x0: x1 - 4.1, x1: x1, y: y, top: 3.1, bot: 2.05 }; }
function drawBanner(c, t, lead) {
  var b = bannerBox(t), sw = still ? 0 : Math.sin(clock * 1.3) * 0.03; [b.x0, b.x1].forEach(function (x) { rod(c, [x, b.y, 0], [x, b.y, 3.25], 4, '#6b7280'); });
  facade(c, 'y', b.y, b.x0 + 0.08, b.x1 - 0.08, b.top + sw, function (c, w) {
    var h = (b.top - b.bot) * 100, name = lead.name.toUpperCase(), i; c.fillStyle = '#fffdf6'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(w / 2, 9, w, 0); c.lineTo(w, h); c.quadraticCurveTo(w / 2, h + 11, 0, h); c.fill();
    c.strokeStyle = 'rgba(40,50,60,.35)'; c.lineWidth = 2; for (i = 1; i < 6; i++) { c.beginPath(); c.arc(i * w / 6, h - 9, 6, 0, Math.PI); c.stroke(); }      // los cortes para que no se vuele
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '68px Bahiana, sans-serif'; c.fillStyle = shade(lead.c, 0.88); c.fillText(name, w / 2, 42, w - 30); c.font = '31px Bahiana, sans-serif'; c.fillStyle = '#1d2733'; c.fillText(L('EL GIMNASIO DEL BARRIO', 'THE NEIGHBORHOOD\'S GYM'), w / 2, 83, w - 30);
  });
}
function addBanner(out, t) { var l = streetOn() && gym().lead, b = bannerBox(t); if (l) out.push({ b: [b.x0, b.y - 0.03, 0, b.x1, b.y + 0.03, 3.2], f: function () { drawBanner(cx, t, l); } }); }
function bannerAt(x, y) { if (!streetOn() || !gym().lead || !cityOpen()) return false; var b = bannerBox(tier()), p = toScreen(b.x0, b.y, 2.5), q = toScreen(b.x1, b.y, 2.5), k = (x - p[0]) / (q[0] - p[0]); return k >= 0 && k <= 1 && Math.abs(y - p[1] - (q[1] - p[1]) * k) < 20 * view.s; }
function streetBubbles() { if (!streetOn()) return; R.walk.concat(R.rival || [], R.fly ? R.fly.w : []).forEach(function (v) { if (v.say) bubble(v); }); }
// A quién tocaste en la vereda
function streetAt(x, y) {
  if (!streetOn()) return null; var best = null, bd = 30, near = function (v) { var p = toScreen(v.x, v.y, 0.75); return Math.hypot(p[0] - x, (p[1] - y) * 0.7); };
  R.walk.forEach(function (v) { var d = canHand(v) ? near(v) : 99; if (d < bd) { bd = d; best = { walk: v }; } }); if (R.rival && !R.rival.path && !R.rival.mate && near(R.rival) < bd) best = { rival: R.rival }; return best;
}

// ===== En el mapa =====
function pct(n) { return Math.round(n * 100) + '%'; }
function shareStrip(l) { return l.map(function (o) { return '<i style="flex:' + o.w.toFixed(1) + ';background:' + o.c + '"></i>'; }).join(''); }
function rankHtml(l) { return l.map(function (o) { return '<li' + (o.uid === 'yo' ? ' class="me"' : '') + '><span>' + esc(o.name) + (o.local ? '<small>' + L('del barrio', 'local') + '</small>' : o.uid === 'yo' ? '' : '<small>' + L('jugador', 'player') + '</small>') + '</span><b>' + pct(o.share) + '</b><i><i style="width:' + pct(o.share / l[0].share) + ';background:' + o.c + '"></i></i></li>'; }).join(''); }
function barrioKey(i) { return i < 0 || !streetOn() ? '' : at(i, function () { return [flyWhy(), leads(gym()), !!R.fly].join(); }); }
function barrioHtml(i) {
  if (!streetOn()) return ''; return at(i, function () {
    var why = flyWhy(); return '<div class="fight"><h3>' + L('A quién elige el barrio', 'Who the neighborhood picks') + '</h3><ul data-rank></ul><button class="btn" data-fly' + (why ? ' disabled' : '') + '>' + (why || L('Repartir volantes ', 'Hand out flyers ') + money(flyCost())) + '</button><small>' + (leads(gym()) ? L('Mandás vos: tu pasacalle cruza la calle y tus socios llegan de mejor humor.', 'You\'re on top: your banner hangs over the street and members arrive in a better mood.') : L('Eligen por el local, las máquinas, el precio y los volantes que vieron. Cuantos más te eligen, más gente nueva entra.', 'They pick by the place, the machines, the price and the flyers they\'ve seen. The more pick you, the more new people come in.')) + '</small></div>';
  });
}
function barrioLive(S, i) { var e = S.querySelector('[data-rank]'), h; if (!e) return; h = at(i, function () { return rankHtml(hoodRank()); }); if (e.dataset.h !== h) { e.dataset.h = h; e.innerHTML = h; } }
function barrioClick(i) {
  if (!at(i, function () { return startFlyers(); })) return; SND.put(); refresh(true); if (i === G.cur) closeMap(); else toast(FLYERS[G.gyms[i].hood] + L(' salió a la vereda con los volantes', ' is out on the sidewalk with the flyers')); drawCityUI();
}
function mapBanner(c, i, x, y) {      // una telita arriba de tu gimnasio con el que manda ahí
  var l = G.gyms[i].lead; if (!streetOn() || !l) return; c.save(); c.font = '17px Bahiana, sans-serif'; var t = l.name.toUpperCase(), w = Math.min(118, c.measureText(t).width + 18); c.translate(x, y); c.rotate(-0.04);
  c.strokeStyle = '#6b7280'; c.lineWidth = 2; c.beginPath(); c.moveTo(-w / 2, -11); c.lineTo(-w / 2, 22); c.moveTo(w / 2, -11); c.lineTo(w / 2, 22); c.stroke(); c.fillStyle = l.c; c.fillRect(-w / 2, -11, w, 20); c.fillStyle = l.c === '#f2b91d' ? '#1d2733' : '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, 0, 0, w - 10); c.restore();
}
// ===== Avisos =====
function streetNews(o, h, many) {      // renglones para el cierre del día
  if (!o) return []; var li = [], n = many ? '<b>' + tx(h.name) + ':</b> ' : '';
  if (o.fly && o.fly.n) li.push(n + L('Se repartieron ', '') + o.fly.n + L(' volantes', ' flyers handed out') + (o.fly.came > 1 ? L(' y entraron ', ', ') + o.fly.came + L(' vecinos', ' neighbors came in') : o.fly.came ? L(' y entró 1 vecino', ', 1 neighbor came in') : ''));
  if (o.won) li.push(n + L('Sos el más elegido del barrio. Esta noche cuelgan tu pasacalle', 'You\'re the neighborhood\'s favorite. Your banner goes up tonight')); else if (o.lost) li.push(n + esc(o.name) + L(' te ganó el barrio. Mañana vas a ver su pasacalle', ' took the neighborhood. Tomorrow you\'ll see their banner'));
  else if (!many || (o.fly && o.fly.n)) li.push(n + L('Te elige el ', '') + pct(o.share) + L(' del barrio', ' of the neighborhood picks you') + (typeof o.was === 'number' && pct(o.was) !== pct(o.share) ? L(' (ayer ', ' (yesterday ') + pct(o.was) + ')' : '')); return li;
}
