// ===== IRON EMPIRE (prototipo) - LA COPA DEL BARRIO =====
// Un torneo por semana real, de domingo 20 h a domingo 20 h (Buenos Aires). Mandás a un socio y ves sus duelos.
// No hay servidor: las reglas de Firestore cierran la inscripción con la hora de Google y después nadie puede cambiar nada.
// Con los mismos anotados y la misma semilla, a todos los jugadores les da el mismo resultado.
// La primera parte es lógica pura (corre en Node); la segunda es la pantalla.

const CUP = { lvl: 4, week: 604800000, start: 342000000, grace: 120000, size: 8, prep: 20, passes: [0, 50, 25, 12, 5], xp: [0, 40, 20, 10, 5] };      // start: primer domingo 20 h de Buenos Aires, en ms desde 1970
const CUP_GAMES = [
  { goal: 'fuerza',  item: 'bench', train: ['bench'],            mult: 3.2, name: { es: 'Press de banca', en: 'Bench press' },     unit: { es: 'repeticiones', en: 'reps' } },
  { goal: 'cardio',  item: 'bike',  train: ['bike', 'treadmill'], mult: 8.4, name: { es: 'Bici fija', en: 'Exercise bike' },        unit: { es: 'vueltas', en: 'laps' } },
  { goal: 'pelea',   item: 'ring',  train: ['bag', 'ring'],      mult: 6.4, name: { es: 'Guantes', en: 'Boxing' },                unit: { es: 'golpes', en: 'punches' } },
  { goal: 'piernas', item: 'rack',  train: ['rack', 'legpress'], mult: 3.2, name: { es: 'Sentadillas', en: 'Squats' },            unit: { es: 'repeticiones', en: 'reps' } },
  { goal: 'salud',   item: 'mat',   train: ['mat'],              mult: 3,   name: { es: 'Abdominales', en: 'Sit-ups' },           unit: { es: 'repeticiones', en: 'reps' } }
];
const LOCALS = [['Lo de Cacho', 'Cacho'], ['Club El Trébol', 'Norma'], ['La Cueva', 'Rulo'], ['Gimnasio Tokio', 'Tincho'], ['Soc. de Fomento', 'Don Luis'], ['Fierros Flores', 'Vane'], ['El Sótano', 'Walter'], ['Unión Vecinal', 'Pocha'], ['Galpón 9', 'Dai'], ['La Academia', 'Quique']];

function cupWeek(t) { return Math.floor((t - CUP.start) / CUP.week); }
function cupClose(w) { return (w + 1) * CUP.week + CUP.start; }
function cupGame(w) { return CUP_GAMES[((w % 5) + 5) % 5]; }
function cupOn() { return !VISIT && G.level >= CUP.lvl; }
function cupState() { if (!G.cup) return 'free'; var t = Date.now(), c = cupClose(G.cup.w); return t < c ? 'in' : t < c + CUP.grace ? 'wait' : 'ready'; }

// Azar repetible: la misma semilla da lo mismo en cualquier aparato
function cupRng(str) {
  var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return function () { h = (h + 0x6D2B79F5) | 0; var t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// Qué tan bien llega un socio, de 10 a 100. Todo sale de cómo tenés el gimnasio
function cupParts(g, m, game, prep) {
  var best = g.items.reduce(function (s, i) { return game.train.indexOf(i.type) >= 0 && !i.broken ? Math.max(s, i.lvl) : s; }, 0);
  return { gains: Math.round(25 * Math.min(1, m.gains || 0)), happy: Math.round(15 * clamp(m.happy, 0, 100) / 100), goal: m.goal === game.goal ? 15 : 0, item: best * 5, prep: Math.min(CUP.prep, prep) };
}
function cupPower(g, m, game, prep) { var p = cupParts(g, m, game, prep); return 10 + p.gains + p.happy + p.goal + p.item + p.prep; }
function cupMember() { var i = G.cup ? owned(G.cup.hood) : -1; return i < 0 ? null : G.gyms[i].members.filter(function (m) { return m.id === G.cup.id; })[0] || null; }
function cupIs(m) { return !!(G.cup && !VISIT && m.id === G.cup.id); }
function cupLook(m) { var l = m.look; return [l.skin, l.hair, l.hairC, l.shirt, l.shorts, Math.round(l.size * 100), Math.round(Math.min(1, m.gains || 0) * 100)]; }
function cupRefresh() {        // cuánto vale hoy; si el socio ya no está, vale lo último que se supo
  var m = cupMember(); if (!m || cupState() !== 'in') return; G.cup.power = cupPower(G.gyms[owned(G.cup.hood)], m, cupGame(G.cup.w), G.cup.prep); G.cup.look = cupLook(m);
}
function cupJoin(id) {
  var m = gym().members.filter(function (o) { return o.id === id; })[0], st = cupState(); if (!m || !cupOn() || (st !== 'free' && st !== 'in')) return false;
  G.cup = { w: cupWeek(Date.now()), hood: gym().hood, div: gym().tier, id: m.id, who: m.name.slice(0, 16), look: [], prep: 0, power: 10, sent: !!(G.cup && G.cup.sent), day: 0, seed: newSid() }; cupRefresh(); save(); return true;
}
function cupPrep(n) { if (G.cup && cupState() === 'in' && G.cup.prep < CUP.prep) G.cup.prep = Math.min(CUP.prep, G.cup.prep + n); }

// Los del barrio completan la llave: no son jugadores y se aclara
function cupLocal(n, div, rnd01) {
  var l = LOCALS[n % LOCALS.length], r = function (k) { return Math.floor(rnd01() * k); };
  return { uid: 'barrio' + n, local: true, gym: l[0], who: l[1], hood: HOODS[r(HOODS.length)].id, div: div, power: 28 + div * 5 + r(38), look: [r(5), r(6), r(6), r(8), r(5), r(100), 10 + r(60)], at: 0 };
}
// Grupos parejos: si hay 9 anotados son dos grupos, uno de 5 y otro de 4, y no uno de 8 y otro solo
function cupGroup(list, w, div, uid) {
  var key = {}; list = list.slice(); list.forEach(function (e) { key[e.uid] = cupRng(w + '|' + e.uid)(); }); list.sort(function (a, b) { return key[a.uid] - key[b.uid] || (a.uid < b.uid ? -1 : 1); });
  var n = Math.max(1, Math.ceil(list.length / CUP.size)), at = list.map(function (e) { return e.uid; }).indexOf(uid) % n, g = list.filter(function (_, i) { return i % n === at; });
  var seed = w + '|' + div + '|' + g.map(function (e) { return e.uid + ':' + e.at; }).join(), rng = cupRng(seed), off = Math.floor(rng() * LOCALS.length);
  for (var k = 0; g.length < CUP.size; k++) g.push(cupLocal(off + k, div, rng));
  return { seed: seed, list: g };
}
function cupOdds(a, b) { return 1 / (1 + Math.exp(-(a.power - b.power) / 18)); }
function cupPlay(group) {
  var rng = cupRng('llave' + group.seed), left = group.list.map(function (e) { return { e: e, k: rng() }; }).sort(function (a, b) { return a.k - b.k; }).map(function (o) { return o.e; }), games = [], r = 0;
  while (left.length > 1) { var next = []; for (var i = 0; i < left.length; i += 2) { var a = left[i], b = left[i + 1], win = rng() < cupOdds(a, b); games.push({ r: r, a: a, b: b, win: win ? a : b, k: rng() }); next.push(win ? a : b); } left = next; r++; }
  return { games: games, champ: left[0] };
}
// Cierra la copa: reparte el premio y guarda todo antes de mostrarlo, así recargar no cambia nada
function cupSettle(list, uid) {
  var c = G.cup, mine = list.filter(function (e) { return e.uid === uid; })[0]; if (!mine) { mine = { uid: uid, gym: G.name.slice(0, 16), who: c.who, hood: c.hood, div: c.div, power: c.power, look: c.look, at: c.seed }; list = list.concat([mine]); }
  var play = cupPlay(cupGroup(list, c.w, c.div, uid)), my = play.games.filter(function (g) { return g.a === mine || g.b === mine; }), lost = my.filter(function (g) { return g.win !== mine; })[0], place = !lost ? 1 : lost.r === 2 ? 2 : lost.r === 1 ? 3 : 4;
  var i = Math.max(0, owned(c.hood)), prize = at(i, function () { return Math.round(priceOf(1) * CUP.passes[place] / 100) * 100; });
  G.gyms[i].cash += prize; if (place < 4) G.trophies.push({ w: c.w, place: place, hood: G.gyms[i].hood }); if (place === 1) G.gyms[i].members.forEach(function (m) { m.happy = Math.min(100, m.happy + 8); });
  G.cupLast = { w: c.w, place: place, who: c.who, prize: prize, champ: [play.champ.who, play.champ.gym] }; G.cup = null; addXp(CUP.xp[place]); save();
  return { w: G.cupLast.w, mine: mine, my: my, games: play.games, champ: play.champ, place: place, prize: prize, hood: G.gyms[i].hood };
}
// Amistoso: uno por día de juego, contra alguien del barrio. Sirve para llegar mejor preparado
function cupFriendly() {
  if (!G.cup || cupState() !== 'in' || G.cup.day === G.day) return null; cupRefresh(); G.cup.day = G.day;
  var rng = cupRng(newSid()), a = { uid: 'yo', gym: G.name, who: G.cup.who, hood: G.cup.hood, look: G.cup.look, power: G.cup.power }, b = cupLocal(Math.floor(rng() * 10), G.cup.div, rng), won = rng() < cupOdds(a, b), was = G.cup.prep;
  cupPrep(won ? 3 : 2); addXp(won ? 4 : 2); cupRefresh(); save(); return { friendly: true, w: G.cup.w, mine: a, my: [{ r: -1, a: a, b: b, win: won ? a : b, k: rng() }], got: G.cup.prep - was };
}
// Lo que escribió otro jugador: solo lo conocido, dentro de los límites
function readEntry(uid, v) {
  try {
    var int = function (n, a, b) { return typeof n === 'number' && isFinite(n) ? clamp(Math.floor(n), a, b) : a; }, l = JSON.parse(v.look), max = [4, 5, 5, 7, 4, 100, 100]; if (!Array.isArray(l)) return null;
    return { uid: String(uid), gym: String(v.gym || '').slice(0, 16) || 'Gym', who: String(v.who || '').slice(0, 16) || '?', hood: HOODS.some(function (h) { return h.id === v.hood; }) ? v.hood : HOODS[0].id, div: int(v.div, 0, 3), power: int(v.power, 1, 100), look: max.map(function (m, i) { return int(l[i], 0, m); }), at: v.at && v.at.toMillis ? v.at.toMillis() : +v.at || 0 };
  } catch (e) { return null; }
}
function cupText(place) { return [null, L('¡Campeones!', 'Champions!'), L('Subcampeones', 'Runners-up'), L('Semifinalistas', 'Semifinalists'), L('Afuera en cuartos', 'Out in the quarterfinals')][place]; }

// ===== Nube =====
var cupNet = { err: false, busy: false, last: 0, sent: '', n: null, nAt: 0 };
function cupDocs(w) { return firebase.firestore().collection('barrioTorneo').doc(String(w)).collection('anotados'); }
function cupSend(force) {      // tu anotado, para que lo encuentren los demás. Si falla, jugás contra los del barrio
  if (!G.cup || VISIT || cloud.state !== 'in' || !cloud.ready || cupNet.busy || cupState() !== 'in' || (!force && Date.now() - cupNet.last < 600000)) return;
  var c = G.cup, d = { gym: G.name.slice(0, 16), who: c.who, hood: c.hood, div: c.div, power: c.power, look: JSON.stringify(c.look) }, k = c.w + JSON.stringify(d) + cloud.uid; if (cupNet.sent === k) return;
  cupNet.busy = true; cupNet.last = Date.now(); d.at = firebase.firestore.FieldValue.serverTimestamp();
  cupDocs(c.w).doc(cloud.uid).set(d).then(function () { cupNet.busy = false; cupNet.err = false; cupNet.sent = k; if (G.cup && G.cup.w === c.w && !G.cup.sent) { G.cup.sent = true; save(); } cupCount(true); }, function () { cupNet.busy = false; cupNet.err = true; if (tab === 'people') drawPanel(); });
}
function cupList(w, div) { return cupDocs(w).where('div', '==', div).limit(200).get().then(function (q) { var l = []; q.forEach(function (d) { var e = readEntry(d.id, d.data()); if (e && e.div === div) l.push(e); }); return l; }); }
function cupCount(force) {      // cuántos jugadores van en tu categoría
  if (!G.cup || cloud.state !== 'in' || cupNet.err || (!force && Date.now() - cupNet.nAt < 300000)) return; cupNet.nAt = Date.now();
  cupList(G.cup.w, G.cup.div).then(function (l) { cupNet.n = l.length; if (tab === 'people') drawPanel(); }, function () {});
}

// ===== En el panel de Gente =====
function cupWhen() { var ms = cupClose(cupWeek(Date.now())) - Date.now(), h = Math.ceil(ms / 3600000); return L('Se juega el domingo a las 20', 'Played on Sunday, 8 pm Buenos Aires time') + (h > 48 ? L('. Faltan ', '. ') + Math.floor(h / 24) + L(' días', ' days left') : h > 1 ? L('. Faltan ', '. ') + h + L(' horas', ' hours left') : L('. Falta menos de una hora', '. Less than an hour left')); }
function cupSig() { return cupOn() ? [cupState(), G.cup && [G.cup.id, G.cup.power, G.cup.day === G.day], cupNet.n, cupNet.err, cloud.state].join() : ''; }
function cupHtml() {
  if (!cupOn()) return ''; var st = cupState(), g = cupGame(G.cup ? G.cup.w : cupWeek(Date.now())), head = '<div class="grow cup"><small>' + L('Copa del barrio', 'Neighborhood Cup') + '</small><h3>' + tx(g.name) + '</h3>', last = G.cupLast ? '<small>' + L('La última: ', 'Last one: ') + (G.cupLast.place === 1 ? L('la ganó ', 'won by ') + esc(G.cupLast.who) + L(', de tu gimnasio', ', from your gym') : cupText(G.cupLast.place).toLowerCase() + L('. Ganó ', '. Won by ') + esc(G.cupLast.champ[0]) + L(', de ', ', from ') + esc(G.cupLast.champ[1])) + '</small>' : '';
  if (st === 'wait') return head + '<p>' + L('Se está jugando. En dos minutos se sabe.', 'It\'s being played. Results in two minutes.') + '</p></div>';
  if (st === 'ready') return head + '<p>' + L('Ya se jugó. ¿Cómo le fue a ', 'It\'s over. How did ') + esc(G.cup.who) + L('?', ' do?') + '</p><button class="btn" data-cup="see">' + L('Mirar la copa', 'Watch the cup') + '</button></div>';
  if (st === 'free' || cup.pick) {
    var top = gym().members.slice().map(function (m) { return { m: m, p: cupPower(gym(), m, g, 0) }; }).sort(function (a, b) { return b.p - a.p; }).slice(0, 4);
    return head + '<small>' + cupWhen() + '</small><p>' + L('¿Quién va por ', 'Who represents ') + esc(G.name) + '?</p>' + (cup.pick ? '<button class="btn" data-cup="keep">' + L('Sigue yendo ', 'Keep ') + esc(G.cup.who) + '</button>' : last) + '</div>' + top.map(function (o) { return '<div class="row"><canvas data-m="' + o.m.id + '"></canvas><div><b>' + esc(o.m.name) + '</b><small>' + (o.m.goal === g.goal ? L('Es lo suyo', 'This is their thing') : who(o.m)) + '</small>' + bar(o.p) + '</div><button class="btn" data-cup="' + o.m.id + '">' + L('Que vaya', 'Send') + '</button></div>'; }).join('');
  }
  cupRefresh(); cupCount(); var m = cupMember(), p = m ? cupParts(G.gyms[owned(G.cup.hood)], m, g, G.cup.prep) : null, li = function (ok, t) { return '<li class="' + (ok ? 'ok' : '') + '">' + t + '</li>'; }, it = tx(ITEMS[g.train[0]].name).toLowerCase();
  var others = cloud.state !== 'in' || cupNet.err || !G.cup.sent ? L('Juega contra los del barrio.', 'Up against the locals.') + (cloud.state === 'out' ? L(' Con tu cuenta, también contra otros jugadores.', ' Sign in to face other players too.') : '') : cupNet.n > 1 ? L('Se anotaron ', '') + cupNet.n + L(' jugadores en tu categoría.', ' players signed up in your division.') : L('Por ahora sos el único jugador en tu categoría. Los demás son del barrio.', 'You\'re the only player in your division so far. The rest are locals.');
  return head + '<small>' + cupWhen() + '</small></div><div class="row"><canvas data-cupface></canvas><div><b>' + esc(G.cup.who) + '</b><small>' + L('Llega con ', 'Form: ') + G.cup.power + L(' de 100', ' out of 100') + '</small>' + bar(G.cup.power) + '</div></div>' +
    (p ? '<ul class="cuplist">' + li(p.gains >= 13, L('Viene entrenando hace rato', 'Has been training for a while')) + li(p.happy >= 10, L('Está de buen humor', 'In a good mood')) + li(p.item >= 10, L('Practica con buena máquina: ', 'Trains on good gear: ') + it) + li(p.prep >= CUP.prep, L('Preparación ', 'Preparation ') + p.prep + '/' + CUP.prep + L(': sube cuando usa ', ': grows as they use the ') + it + L(', cuando le das una mano y en los amistosos', ', when you give a hand, and in friendlies')) + '</ul>' : '') +
    '<div class="two"><button class="btn" data-cup="play"' + (G.cup.day === G.day ? ' disabled' : '') + '>' + (G.cup.day === G.day ? L('Mañana, otro amistoso', 'Next friendly tomorrow') : L('Jugar un amistoso', 'Play a friendly')) + '</button><button class="btn alt" data-cup="change">' + L('Mandar a otro', 'Send someone else') + '</button></div><small>' + others + '</small>' + last;
}
function cupClick(k) {
  if (k === 'see') return cupOpen(); if (k === 'play') { var f = cupFriendly(); if (f) cupShow(f); return; }
  if (k === 'change' || k === 'keep') { cup.pick = k === 'change'; return drawPanel(true); }
  cup.pick = false; if (!(G.cup && G.cup.id === +k && G.cup.hood === gym().hood) && cupJoin(+k)) { SND.level(); toast(esc(G.cup.who) + L(' va a la copa. Ya tiene puesto el número.', ' is going to the cup, number already on.'), '', 4500); cupSend(true); } drawPanel(true); refresh(true);
}
function cupFace(el) { var l = G.cup.look; face(el, { look: { skin: l[0], hair: l[1], hairC: l[2], shirt: l[3], shorts: l[4], size: l[5] / 100 }, gains: l[6] / 100 }); }
// El afiche de la pared también se toca
function posterAt(x, y) { if (!cupOn()) return false; var t = tier(), p = toScreen(0, t.H - 0.3, t.wall * 0.82 - 0.33); return Math.hypot(p[0] - x, p[1] - y) < 24 * Math.max(0.8, view.s); }

// ===== La noche de la copa =====
var cup = { on: false, d: null, i: 0, duel: null, pick: false, crowd: [], dpr: 1, w: 0, h: 0, fx: [] };
function cupOpen() {
  if (busy || cup.on || cupState() !== 'ready') return; var c = G.cup;
  if (!c.sent) return cupShow(cupSettle([], cloud.uid || 'yo'));
  cupShell(); cupPaper('<h2>' + L('Copa del barrio', 'Neighborhood Cup') + '</h2><p>' + L('Buscando la llave…', 'Getting the bracket…') + '</p>');
  var fail = function () { cupPaper('<h2>' + L('Copa del barrio', 'Neighborhood Cup') + '</h2><p>' + (cloud.state === 'out' ? L('Entrá con tu cuenta para ver cómo salió: jugaste contra otros jugadores.', 'Sign in to see the result: you were up against other players.') : L('No hay conexión. La copa te espera, probá en un rato.', 'No connection. The cup will wait, try again later.')) + '</p>', L('Volver', 'Go back'), cupEnd); };
  var go = function (n) {
    if (cloud.state === 'loading' && n < 20) return setTimeout(function () { go(n + 1); }, 400); if (cloud.state !== 'in') return fail();
    cupList(c.w, c.div).then(function (l) { if (G.cup === c) cupShow(cupSettle(l, cloud.uid)); else cupEnd(); }, fail);
  }; go(0);
}
function cupShell() { closeAll(); busy = true; cup.on = true; cup.duel = null; $('cup').hidden = false; $('cupTop').innerHTML = ''; $('cupBox').innerHTML = ''; cupSize(); }
function cupSize() { cup.dpr = Math.min(2, window.devicePixelRatio || 1); var c = $('cupScene'); cup.w = c.clientWidth; cup.h = c.clientHeight; c.width = cup.w * cup.dpr; c.height = cup.h * cup.dpr; }
function cupPaper(html, btn, done) { $('cupBox').innerHTML = '<div class="paper" role="dialog" aria-modal="true">' + html + (btn ? '<div class="acts"><button class="btn big">' + btn + '</button></div>' : '') + '</div>'; var b = $('cupBox').querySelector('button'); if (b) { b.onclick = done; b.focus({ preventScroll: true }); } }
function cupEnd() { cup.on = false; cup.duel = null; $('cup').hidden = true; busy = false; shown = G.money; cache = {}; chrome(); refresh(true); }
function cupShow(d) {
  if (!cup.on) cupShell(); $('cupBox').innerHTML = ''; cup.d = d; cup.i = 0; cup.fx = []; var rng = cupRng('gente' + d.w + d.mine.who);
  cup.crowd = []; for (var i = 0; i < 22; i++) { var l = cupLocal(i, 0, rng), back = i < 14, k = back ? i / 13 : (i - 14) / 7; cup.crowd.push({ look: l.look, x: back ? (k < 0.5 ? 0.55 : (k - 0.5) * 2 * 8 + 0.6) : k < 0.5 ? 8.6 : 7.6 - (k - 0.5) * 12, y: back ? (k < 0.5 ? (0.5 - k) * 2 * 6 + 0.7 : 0.55) : k < 0.5 ? 0.9 + k * 9 : 6.7, ph: rng() * 6, side: rng() < 0.5 }); }
  cup.crowd = cup.crowd.filter(function (o) { return o.y < 6.5 || o.x > 5.6 || o.x < 1.8; });      // que nadie tape a los que compiten
  cupDuel();
}
function cupName(r) { return r < 0 ? L('Amistoso', 'Friendly') : [L('Cuartos de final', 'Quarterfinal'), L('Semifinal', 'Semifinal'), L('La final', 'The final')][r]; }
function cupDuel() {
  var g = cup.d.my[cup.i], left = cup.d.mine, right = g.a === left ? g.b : g.a, stop = 4.6 + g.k * 2.6; cup.duel = { g: g, p: [left, right], won: g.win === left ? 0 : 1, t: -1.2, stop: stop, end: stop + 1.7, ph: [0, 0], n: [0, 0], over: false };
  $('cupBox').innerHTML = '<button class="btn alt skip">' + L('Saltear', 'Skip') + '</button>'; $('cupBox').querySelector('button').onclick = cupSkip;
  $('cupTop').innerHTML = '<div class="side"><b></b><small></small><i data-n="0">0</i></div><div class="mid"><b>' + cupName(g.r) + '</b><small>' + tx(cupGame(cup.d.w).name) + ', ' + tx(cupGame(cup.d.w).unit) + '</small></div><div class="side"><b></b><small></small><i data-n="1">0</i></div>';
  $('cupTop').querySelectorAll('.side').forEach(function (e, i) { var p = cup.duel.p[i]; e.querySelector('b').textContent = p.who; e.querySelector('small').textContent = p.gym + (p.local && !cup.d.friendly ? L(' (del barrio)', ' (local)') : ''); }); tone(1250, 0.5, 'triangle', 0.05, 1200, 0.9);
}
function cupSkip() { var d = cup.duel; while (!d.over) cupStep(0.05, true); }
// Lo que se cuenta es lo que se ve: cada número es una vuelta completa del movimiento
function cupStep(dt, quiet) {
  var d = cup.duel; if (!d || d.over) return; d.t += dt; if (d.t < 0) return; var k = d.t / d.stop, fast = cupGame(cup.d.w).mult > 5 ? 1.25 : 2.3;
  [0, 1].forEach(function (i) { var w = i === d.won; if (d.t < (w ? d.end : d.stop)) d.ph[i] += dt * fast * (w ? 1.1 : k < 0.5 ? 1.25 : 0.8); d.n[i] = Math.floor(d.ph[i] * cupGame(cup.d.w).mult / (Math.PI * 2)); });
  if (d.t >= d.end) { if (d.n[d.won] <= d.n[1 - d.won]) { d.end += 0.2; return; } d.over = true; cupOver(quiet); }
}
function cupOver() {
  var d = cup.duel, win = !d.won, last = cup.i === cup.d.my.length - 1, x = d.won ? 6.6 : 3.6, y = d.won ? 2.6 : 5.4; for (var i = 0; i < 90; i++) cup.fx.push({ x: x + (Math.random() - 0.5) * 4, y: y + (Math.random() - 0.5) * 4, z: 2.5 + Math.random() * 2.5, t: -Math.random() * 0.4, r: Math.random() * 6, c: ['#c8372d', '#f2b91d', '#3f7fc4', '#17b2a4', '#f7f7f5'][i % 5] });
  win ? SND.level() : SND.bad(); var n = esc(d.p[0].who), o = esc(d.p[1].who), g = d.g;
  if (cup.d.friendly) return cupPaper('<h2>' + (win ? L('Ganó ', '') + n + L('', ' won') : L('Esta vez perdió', 'Lost this one')) + '</h2><p>' + d.n[0] + L(' a ', ' to ') + d.n[1] + L(' contra ', ' against ') + o + '. ' + (cup.d.got ? L('Preparación: +', 'Preparation: +') + cup.d.got : L('Ya no le queda nada por practicar.', 'Nothing left to practice.')) + '</p>', L('Volver al gimnasio', 'Back to the gym'), cupEnd);
  if (!last) return cupPaper('<h2>' + (g.r === 0 ? L('A la semifinal', 'On to the semifinal') : L('¡A la final!', 'On to the final!')) + '</h2><p>' + n + ' ' + d.n[0] + ', ' + o + ' ' + d.n[1] + '</p>', L('Seguir', 'Next'), function () { cup.i++; cupDuel(); });
  var c = cup.d, row = function (q) { var s = function (e) { return '<span class="' + (e === q.win ? 'won' : '') + (e === c.mine ? ' me' : '') + '">' + esc(e.who) + '<small>' + esc(e.gym) + '</small></span>'; }; return '<li>' + s(q.a) + s(q.b) + '</li>'; };
  cupPaper('<h2>' + cupText(c.place) + '</h2><p>' + (c.place === 1 ? n + L(' ganó la copa del barrio. ', ' won the Neighborhood Cup. ') : L('Ganó ', 'Won by ') + esc(c.champ.who) + L(', de ', ', from ') + esc(c.champ.gym) + '. ') + L('Premio: ', 'Prize: ') + money(c.prize) + (G.gyms.length > 1 ? L(' para la caja de ', ' to the till in ') + tx(hoodById(c.hood).name) : '') + '.' + (c.place < 4 ? L(' La copa quedó en la repisa del gimnasio.', ' The trophy is on the gym\'s shelf.') : '') + '</p><div class="llave">' + [0, 1, 2].map(function (r) { return '<div><b>' + cupName(r) + '</b><ul>' + c.games.filter(function (q) { return q.r === r; }).map(row).join('') + '</ul></div>'; }).join('') + '</div>', L('Volver al gimnasio', 'Back to the gym'), function () { cupEnd(); });
}
function cupKit(e) { var l = e.look; return { skin: l[0], hair: l[1], hairC: l[2], cloth: SHIRT[l[3]], pants: SHORT[l[4]], size: l[5] / 100, gains: l[6] / 100 }; }
function drawCup(dt) {
  clock += dt; cupStep(dt); var c = $('cupScene').getContext('2d'), W = 9, H = 7, h = 3.1, small = cup.w < 721, s = Math.min(cup.w / (small ? 420 : 600), cup.h / (small ? 620 : 445)), d = cup.duel, i;
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#12273a'; c.fillRect(0, 0, cup.w * cup.dpr, cup.h * cup.dpr); s *= cup.dpr; var m = P(W / 2, H / 2, 0.6); c.setTransform(s, 0, 0, s, cup.w * cup.dpr / 2 - m[0] * s, cup.h * cup.dpr * (small ? 0.45 : 0.54) - m[1] * s);
  var t = { W: W, H: H, wall: h }, g = { parts: { floor: 2, walls: 2 }, tier: 0 }; drawFloor(c, t, g); box(c, -0.22, -0.22, 0, W, 0, h, '#17507f'); box(c, -0.22, 0, 0, 0, H, h, '#17507f');
  wallPlane(c, 'left', H, h, function (c, w, z) { rect(c, 0, 0, w, z, '#e8e4d6'); rect(c, 0, z * 0.44, w, z * 0.16, '#b02f27'); rect(c, 0, z * 0.62, w, z * 0.38, '#13446d'); });
  wallPlane(c, 'back', W, h, function (c, w, z) { rect(c, 0, 0, w, z, '#f7f4ea'); rect(c, 0, z * 0.62, w, z * 0.38, '#17507f'); rect(c, w / 2 - 330, 34, 660, 118, '#c8372d'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '104px Bahiana, sans-serif'; c.fillStyle = '#7d1f2b'; c.fillText(L('COPA DEL BARRIO', 'NEIGHBORHOOD CUP'), w / 2, 101, 620); c.fillStyle = '#ffe9a8'; c.fillText(L('COPA DEL BARRIO', 'NEIGHBORHOOD CUP'), w / 2, 95, 620); for (var k = 0; k < w / 34; k++) { c.fillStyle = ['#c8372d', '#f2b91d', '#3f7fc4', '#17b2a4'][k % 4]; c.beginPath(); c.moveTo(4 + k * 34, 0); c.lineTo(30 + k * 34, 0); c.lineTo(17 + k * 34, 24); c.fill(); } });
  if (!d) return; var type = cupGame(cup.d.w).item, sz = ITEMS[type], one = type === 'ring', all = [], spots = one ? [[3, 2]] : [[3.4 - sz.w / 2, 5.0 - sz.h / 2], [6.4 - sz.w / 2, 2.0 - sz.h / 2]];
  var man = function (e, i) { var w = i === d.won, on = d.t >= 0 && d.t < (w ? d.end : d.stop) && !d.over; return { on: on || (d.t < 0), m: { look: { skin: e.look[0], hair: e.look[1], hairC: e.look[2], shirt: e.look[3], shorts: e.look[4], size: e.look[5] / 100 }, gains: e.look[6] / 100, bib: i ? 2 : 1 }, slot: one ? 1 - i : 0, ph: d.ph[i] }; }, men = d.p.map(man);
  spots.forEach(function (q, n) { var it = { id: n, type: type, x: q[0], y: q[1], rot: 0, lvl: 3 }, us = men.filter(function (u, i) { return (one || i === n) && (u.on || (one && !d.over)); }); shadowOf(c, it); all.push({ b: [q[0] + 0.05, q[1] + 0.05, 0, q[0] + sz.w - 0.05, q[1] + sz.h - 0.05, 2], f: function () { drawItem(c, it, us, clock); } }); });
  var add = function (x, y, k, pose, dir, sp) { blob(c, x, y, 0.2); all.push({ b: [x - 0.12, y - 0.12, 0, x + 0.12, y + 0.12, 1.3], f: function () { drawPerson(c, skeleton(pose, [x, y], dir, sp), k); } }); };
  men.forEach(function (u, i) { if (u.on || (one && !d.over)) return; var x = one ? (i ? 6.6 : 3.2) : spots[i][0] + sz.w / 2 + 0.55, y = one ? (i ? 3.2 : 5.5) : spots[i][1] + sz.h + 0.55; add(x, y, kit(u.m), d.over && i === d.won ? 'jump' : 'tired', [0.707, 0.707], clock * 7 + i); });
  cup.crowd.forEach(function (o) { var dx = 4.5 - o.x, dy = 3.5 - o.y, n = Math.hypot(dx, dy), hot = d.over || (d.t > d.stop * 0.6 && o.ph > 2.6); add(o.x, o.y, cupKit(o), hot ? 'cheer' : 'wait', [dx / n, dy / n], clock * (hot ? 9 : 2) + o.ph); });
  paintSort(all).forEach(function (e) { e.f(); });
  cup.fx = cup.fx.filter(function (f) { f.t += dt; if (f.t < 0) return true; if (f.t > 3) return false; var p = P(f.x, f.y, Math.max(0.02, f.z - f.t * 1.6)); c.save(); c.translate(p[0], p[1]); c.rotate(f.t * 4 + f.r); c.globalAlpha = f.t > 2.4 ? (3 - f.t) / 0.6 : 1; c.fillStyle = f.c; c.fillRect(-3.5, -2, 7, 4); c.restore(); return true; });
  $('cupTop').querySelectorAll('[data-n]').forEach(function (e) { var v = String(d.n[+e.dataset.n]); if (e.textContent !== v) e.textContent = v; e.className = d.over && +e.dataset.n === d.won ? 'won' : ''; });
}

// ===== Lo que se ve en el gimnasio: el afiche y las copas en la repisa =====
function cupsHere() { return (G.trophies || []).filter(function (o) { return o.hood === gym().hood; }).sort(function (a, b) { return a.place - b.place; }).slice(0, 5); }
function cupWallKey() { return cupsHere().map(function (o) { return o.place; }).join('') + (cupOn() ? lang + cupWeek(Date.now()) : ''); }
function cupWall(c, t) {
  var list = cupsHere(), h = t.wall;
  if (list.length) wallPlane(c, 'left', t.H, h, function (c, w, z) {      // después de la última ventana, a la altura de los ojos
    c.translate(60 + gym().tier * 210 + 158, z * 0.5); c.scale(1.15, 1.15); var y = 0, x0 = 0; rect(c, x0 - 8, y, list.length * 38 + 8, 7, '#6d4a2c'); rect(c, x0 - 8, y + 7, list.length * 38 + 8, 3, 'rgba(20,24,40,.3)');
    list.forEach(function (o, i) { var x = x0 + 15 + i * 38, col = ['', '#f2b91d', '#cfd8dc', '#c98548'][o.place]; rect(c, x - 9, y - 7, 18, 7, '#3a2a20'); rect(c, x - 2.5, y - 17, 5, 10, col); c.fillStyle = col; c.beginPath(); c.moveTo(x - 12, y - 42); c.lineTo(x + 12, y - 42); c.quadraticCurveTo(x + 11, y - 18, x, y - 16); c.quadraticCurveTo(x - 11, y - 18, x - 12, y - 42); c.fill(); c.strokeStyle = col; c.lineWidth = 3; [-1, 1].forEach(function (d) { c.beginPath(); c.arc(x + d * 12, y - 34, 5.5, 0, 7); c.stroke(); }); rect(c, x - 7, y - 39, 3, 14, 'rgba(255,255,255,.55)'); });
  });
  if (cupOn()) wallPlane(c, 'left', t.H, h, function (c, w, z) {
    var x = 8, y = z * 0.18; rect(c, x + 3, y + 3, 44, 66, 'rgba(20,24,40,.25)'); rect(c, x, y, 44, 66, '#fff6dc'); rect(c, x, y, 44, 24, '#c8372d'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff6dc'; c.font = '24px Bahiana, sans-serif'; c.fillText(L('COPA', 'CUP'), x + 22, y + 13, 38);
    c.fillStyle = '#17507f'; c.font = '17px Bahiana, sans-serif'; c.fillText(tx(cupGame(cupWeek(Date.now())).name).toUpperCase(), x + 22, y + 37, 38); c.fillText(L('DOM 20 H', 'SUN 8 PM'), x + 22, y + 54, 38);
  });
}
