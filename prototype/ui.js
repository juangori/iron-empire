// ===== IRON EMPIRE (prototipo) - INTERFAZ =====
var speed = 1, paused = false, tab = null, muted = false, sig = '', lastHint = '', busy = true;
function $(id) { return document.getElementById(id); }
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
try { muted = localStorage.getItem('ironEmpireMuted') === '1'; } catch (e) {}

// ===== Sonido: todo sintetizado, sin archivos =====
var ac = null;
function tone(f, d, type, vol, to, delay) {
  if (muted || !ac) return; var t = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(vol || 0.06, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d);
}
const SND = {
  coin: function () { tone(880, 0.09, 'triangle', 0.035); tone(1320, 0.14, 'triangle', 0.03, 0, 0.06); },
  put: function () { tone(150, 0.16, 'square', 0.05, 60); tone(1900, 0.2, 'triangle', 0.02, 1500, 0.02); },
  level: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.28, 'triangle', 0.06, 0, i * 0.09); }); },
  shutter: function () { for (var i = 0; i < 16; i++) tone(90 + Math.random() * 90, 0.05, 'sawtooth', 0.03, 60, i * 0.055); },
  hammer: function () { for (var i = 0; i < 7; i++) { tone(240, 0.07, 'square', 0.05, 120, i * 0.3); tone(2300, 0.05, 'triangle', 0.02, 1700, i * 0.3); } },
  clean: function () { tone(600, 0.12, 'sine', 0.05, 1200); }, bad: function () { tone(200, 0.25, 'sawtooth', 0.04, 90); }
};
document.addEventListener('pointerdown', function () { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) {} });

// bocina de colectivo: dos notas a la vez, sostenidas
function horn(len, delay) {
  if (muted || !ac) return; var t = ac.currentTime + (delay || 0), g = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1500;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.055, t + 0.025); g.gain.setValueAtTime(0.055, t + len); g.gain.linearRampToValueAtTime(0.0001, t + len + 0.07); f.connect(g).connect(ac.destination);
  [349, 440].forEach(function (n) { var o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(n * 0.97, t); o.frequency.linearRampToValueAtTime(n, t + 0.05); o.connect(f); o.start(t); o.stop(t + len + 0.1); });
}
SND.horn = function () { pick([[[0.12, 0], [0.42, 0.24]], [[0.13, 0], [0.13, 0.24]], [[0.1, 0], [0.1, 0.19], [0.4, 0.38]]]).forEach(function (n) { horn(n[0], n[1]); }); };
SND.shout = function () { tone(520, 0.16, 'sawtooth', 0.07, 760); tone(500, 0.22, 'sawtooth', 0.07, 380, 0.14); };
SND.siren = function () { for (var i = 0; i < 5; i++) { tone(700, 0.34, 'square', 0.035, 1050, i * 0.7); tone(1050, 0.34, 'square', 0.035, 700, i * 0.7 + 0.35); } };
SND.sneak = function () { [220, 233, 220, 175].forEach(function (f, i) { tone(f, 0.3, 'triangle', 0.06, 0, 0.5 + i * 0.34); }); };
function onHonk() {
  if (busy || city.on || !R.open) return; ride.honk = 0; SND.horn();
  var v = pick(R.vis.filter(function (v) { return !v.say; })); if (v) say(v, 'bus');
}

// ===== Carteles =====
function toast(html, cls, ms) {
  var d = document.createElement('div'); d.className = 'toast ' + (cls || ''); d.innerHTML = html; $('toasts').appendChild(d);
  while ($('toasts').children.length > 3) $('toasts').firstChild.remove();
  setTimeout(function () { d.classList.add('out'); setTimeout(function () { d.remove(); }, 400); }, ms || 2600); return d;
}
function bigTitle(t) { var e = $('title'); e.textContent = t; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); }

onEvent = function (e, d) {
  if (BG && (e !== 'level' || VISIT)) return;       // lo que pasa en otra sucursal se ve en el mapa, no salta en pantalla
  if (e === 'robbed') robNews = d;
  if (e === 'shout') { SND.shout(); var o0 = R.heist.th[0]; floatText(L('¡EY!', 'HEY!'), o0.x, o0.y, '#ffb3a8'); }
  if (e === 'siren') { SND.siren(); toast(L('¡Sonó la alarma!', 'The alarm went off!')); }
  if (e === 'alarm') { SND.level(); bigTitle(L('Reja y alarma', 'Bars and alarm')); }
  if (e === 'heist') { if (d.stolen) SND.bad(); else { SND.level(); confetti(); } setTimeout(function () { notice(robTitle(d), robText(d), L('Abrir el día ', 'Open day ') + (G.day + 1), function () { document.body.classList.remove('night'); begin(); }); }, d.stolen ? 500 : 1100); }
  if (e === 'flyers' && !busy) toast(FLYERS[gym().hood] + L(' sale a repartir. Vos también podés: tocá a los que pasan', ' is handing out flyers. You can too: tap people walking by'), '', 5500);
  if (e === 'flyer') { d.came ? SND.coin() : SND.put(); if (d.came) floatText(L('¡Entra!', 'Coming in!'), d.x, d.y); }
  if (e === 'mate') { SND.clean(); toast(L('Le convidaste un mate. Por un rato no reparte', 'You shared some mate. No flyers from them for a while')); }
  if (e === 'honk') ride.x = -7;         // que el 60 pase enseguida y se note
  if (e === 'coin') { floatText('+' + money(d.n), d.x, d.y); SND.coin(); }
  if (e === 'built') { drops[d.id] = 0; SND.put(); }
  if (e === 'fixed') { SND.put(); floatText(L('¡Lista!', 'Fixed!'), d.x + 0.5, d.y + 0.5); }
  if (e === 'cleaned') { SND.clean(); floatText(L('Limpio', 'Clean'), d.x, d.y); }
  if (e === 'broke') { SND.bad(); toast(L('Se rompió: ', 'Broken: ') + tx(ITEMS[d.type].name)); }
  if (e === 'joined') toast(esc(d.m.name) + L(' se hizo socio del gimnasio', ' became a member'));
  if (e === 'quit') { SND.bad(); toast(esc(d.m.name) + L(' no viene más', ' quit the gym')); }
  if (e === 'part') { SND.level(); confetti(); bigTitle(tx(PARTS[d].steps[gym().parts[d]])); }
  if (e === 'level') {
    SND.level(); var news = Object.keys(ITEMS).filter(function (k) { return ITEMS[k].lvl === d; }), staff = Object.keys(STAFF).filter(function (k) { return STAFF[k].lvl === d && k !== 'guard'; }), lots = HOODS.filter(function (h) { return h.lvl === d && owned(h.id) < 0; });
    chrome(); if (city.on) drawCityUI();
    var t = toast(L('¡Nivel ', 'Level ') + d + '!' + (staff.length ? '<br>' + L('Podés contratar: ', 'You can hire: ') + staff.map(function (k) { return hood().crew[k] + ' (' + tx(STAFF[k].job).toLowerCase() + ')'; }).join() : '') + (lots.length ? '<br>' + L('Se alquila un local en ', 'There\'s a place for rent in ') + tx(lots[0].name) : '') + (news.length ? '<div class="new">' + news.map(function (k) { return '<div>' + tx(ITEMS[k].name) + '<canvas data-i="' + k + '"></canvas></div>'; }).join('') + '</div>' : ''), 'level', 4600);
    t.querySelectorAll('canvas').forEach(function (c) { thumb(c, c.dataset.i, 2); });
  }
  if (e === 'story') showStory(d);
  if (e === 'close') { closeAll(); setTimeout(function () { summary(d); }, 700); }
};

// ===== Persiana =====
function shutter(html, done) { $('shutterBody').innerHTML = html; busy = true; if ($('shutter').classList.contains('up')) SND.shutter(); $('shutter').classList.remove('up'); $('shutterBody').scrollTop = 0; if (done) setTimeout(done, 1000); }
function lift() { SND.shutter(); $('shutter').classList.add('up'); busy = false; if (document.activeElement) document.activeElement.blur(); }
// ===== Robos y vuelta al juego =====
var robNews = null, awayRep = null, playing = false;
function robTitle(d) {
  if (d.stolen) return L('Anoche entraron a robar', 'You were robbed last night');
  if (d.by === 'vos') return L('¡Los corriste!', 'You chased them off!');
  return d.by === 'guard' ? L('¡Los corrió ', '') + hoodById(d.hood).crew.guard + L('!', ' chased them off!') : L('Anoche quisieron robar', 'Attempted break-in last night');
}
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function robText(d) {
  var h = hoodById(d.hood), g = G.gyms[owned(d.hood)], n = tx(ITEMS[d.item.type].name).toLowerCase(), many = G.gyms.length > 1 ? L('En ', 'In ') + tx(h.name) + ': ' : '';
  if (!d.stolen) return cap(many + ({ alarm: L('sonó la alarma y salieron corriendo.', 'the alarm went off and they ran.'), guard: L('no se llevaron nada.', 'nothing was taken.'), vos: L('no se llevaron nada. Tus socios no hablan de otra cosa.', 'nothing was taken. Your members can\'t stop talking about it.') }[d.by] || L('algo los asustó y se fueron con las manos vacías.', 'something spooked them and they left empty-handed.')));
  return many + (many ? L('se llevaron esto: ', 'they took this: ') : L('Se llevaron esto: ', 'They took this: ')) + n + '. ' + (!g.staff.guard && !g.alarm ? L('Un local sin seguridad ni alarma es fácil. ', 'No security and no alarm makes it easy. ') : '') + L('Estas cosas suelen volver a aparecer por el barrio.', 'These things tend to turn up around the neighborhood.');
}
function notice(title, text, btn, done) {
  busy = true; $('hint').hidden = true; $('story').innerHTML = '<div class="paper" role="dialog" aria-modal="true"><h2>' + title + '</h2><p>' + text + '</p><div class="acts"><button class="btn">' + btn + '</button></div></div>'; $('story').hidden = false;
  var b = $('story').querySelector('button'); b.focus({ preventScroll: true }); b.onclick = function () { $('story').hidden = $('hint').hidden = false; $('story').hidden = true; busy = false; done && done(); };
}
function night() {      // hay ladrones en el local que estás mirando
  closeAll(); document.body.classList.add('night'); sceneChanged(); refresh(true); lift(); SND.sneak(); setTimeout(function () { bigTitle(L('3 de la mañana', '3 in the morning')); }, 500);
}
function awayHtml(r) {
  if (!r) return ''; var h = Math.floor(r.hours), t = h ? h + (h > 1 ? L(' horas', ' hours') : L(' hora', ' hour')) : Math.round(r.hours * 60) + L(' minutos', ' minutes'), li = [];
  r.gyms.forEach(function (g) { if (g.did && g.did.length) li.push('<b>' + hoodById(g.hood).crew.manager + ':</b> ' + g.did.slice(0, 3).map(logText).join('. ') + (g.did.length > 3 ? L(' y más', ' and more') : '')); });
  if (r.debt) li.push(L('Se pagaron ', 'Paid off ') + money(r.debt) + L(' de deuda', ' of debt'));
  if (r.capped) li.push(L('La encargada trabaja hasta 8 horas sin vos', 'The manager works up to 8 hours without you'));
  if (r.robbed) li.push('<b>' + robTitle(r.robbed) + '.</b> ' + robText(r.robbed));
  if (r.idle.length && G.level >= STAFF.manager.lvl) li.push(L('Cerrado porque no hay encargada: ', 'Closed, no manager: ') + r.idle.map(function (k) { return tx(hoodById(k).name); }).join(', '));
  if (!r.gyms.length && !li.length) return '';
  return '<div class="ticket"><dl><dt>' + L('No estuviste por ', 'You were away for ') + t + '</dt><dd></dd>' + r.gyms.map(function (g) { return '<dt>' + tx(hoodById(g.hood).name) + '</dt><dd>+' + money(g.net) + '</dd>'; }).join('') + (r.gyms.length ? '<dt class="tot">' + L('Entró', 'Earned') + '</dt><dd class="tot pos">+' + money(r.total) + '</dd>' : '') + '</dl>' + (li.length ? '<ul>' + li.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' : '') + '</div>';
}
document.addEventListener('visibilitychange', function () {
  if (!playing || VISIT) return; if (document.hidden) { save(); return cloudPush(true); }
  var was = G.seen, r = awayReport(Date.now()); if (r && r.total) toast(L('Mientras no estabas entró ', 'While you were away you earned ') + money(r.total), '', 6000);
  cloudBack(was);
});
function intro() {
  var has = loadSave(); if (!has) newGame('Iron Empire'); else awayRep = awayReport(Date.now()) || awayRep; robNews = null;
  resize();
  $('shutterBody').innerHTML = '<h1>Iron Empire</h1><p>' + L('Tenés un garage, un banco oxidado y siete vecinos con ganas de entrenar.', 'You\'ve got a garage, a rusty bench and seven neighbors who want to train.') + '</p>' + (has ? awayHtml(awayRep) : '') +
    (has ? '<button class="btn big" id="go">' + L('Volver a ', 'Back to ') + esc(G.name) + '</button><div class="mini"><button id="fresh">' + L('Empezar de cero', 'Start over') + '</button>' : '<form class="start" id="form"><label for="name">' + L('Nombre del gimnasio', 'Gym name') + '<input id="name" maxlength="16" autocomplete="off" value="' + L('El Fierro', 'The Corner Gym') + '"></label><button class="btn big">' + L('Levantar la persiana', 'Open up') + '</button></form><div class="mini">') +
    '<button id="lang">' + L('In English', 'En español') + '</button>' + (cloud.on ? '<button id="acct">' + (cloud.state === 'in' ? L('Mi cuenta', 'My account') : L('Entrar con mi cuenta', 'Sign in')) + '</button>' : '') + '</div>'; if ($('acct')) $('acct').onclick = openAccount;
  $('lang').onclick = function () { lang = lang === 'es' ? 'en' : 'es'; try { localStorage.setItem('ironEmpireLang', lang); } catch (e) {} document.documentElement.lang = lang; cache = {}; intro(); chrome(); };
  if (has) { $('go').onclick = begin; $('fresh').onclick = function () { if (this.dataset.ok) { wipe(); intro(); chrome(); } else { this.dataset.ok = 1; this.textContent = L('¿Seguro? Se borra todo', 'Sure? This erases everything'); } }; }
  else $('form').onsubmit = function (e) { e.preventDefault(); G.name = $('name').value.trim() || 'Iron Empire'; begin(); };
}
function wipe() { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} }
function begin() {
  playing = true; awayRep = null; cloudFetch(900000); var won = streetOn() && gym().won; gym().won = false; if (G.plan && G.plan.hood === hood().id && startHeist()) return night();
  startDay(); chrome(); resize(); refresh(true); lift(); if (won) setTimeout(function () { if (busy || city.on) return; confetti(); SND.level(); bigTitle(L('El barrio es tuyo', 'The neighborhood is yours')); }, 900); if (!robNews && cupOn() && cupState() === 'ready') setTimeout(cupOpen, 1300); if (robNews) { var rn = robNews; robNews = null; busy = true; setTimeout(function () { notice(robTitle(rn), robText(rn), rn.stolen ? L('Qué bronca', 'Damn') : L('¡Bien ahí!', 'Nice!')); refresh(true); }, 1000); }
  if (G.day === 1) setTimeout(function () { bigTitle(G.name); }, 600); }
function summary(d) {
  var many = d.gyms.length > 1, net = d.income - d.rent - d.wages - d.fixes, li = [], top = Object.keys(d.demand).sort(function (a, b) { return d.demand[b] - d.demand[a]; })[0];
  li.push(d.visits + L(' visitas, ', ' visits, ') + d.happy + L(' se fueron contentos', ' left happy'));
  var names = function (a) { return a.length > 7 ? a.length : a.map(esc).join(', '); };
  if (d.joined.length) li.push(L('Se anotaron: ', 'Joined: ') + names(d.joined));
  if (d.quit.length && !many) li.push(L('No vuelven: ', 'Not coming back: ') + names(d.quit));
  if (many) d.gyms.forEach(function (g) { var w = []; if (g.did.length && g.i !== G.cur) w.push(g.did.slice(0, 2).map(function (o) { return logText(o).toLowerCase(); }).join(', ')); if (g.debt) w.push(L('debe ', 'owes ') + money(g.debt)); if (g.quit) w.push(g.quit > 1 ? L('se fueron ', '') + g.quit + L(' socios', ' members left') : L('se fue 1 socio', '1 member left')); if (g.broken) w.push(g.broken > 1 ? g.broken + L(' máquinas rotas', ' broken machines') : L('1 máquina rota', '1 broken machine')); if (w.length) li.push('<b>' + tx(hoodById(g.hood).name) + ':</b> ' + w.join(', ')); });
  d.gyms.forEach(function (g) { if (g.street) { if (g.street.won) G.gyms[g.i].won = true; if (!many || g.i === G.cur || g.street.won || g.street.lost) li = li.concat(streetNews(g.street, hoodById(g.hood), many)); } });
  if (top) li.push(L('Lo más pedido: ', 'Most requested: ') + tx(ITEMS[top].name).toLowerCase());
  if (d.debt && !many) li.push('<span class="neg">' + L('Le debés al dueño ', 'You owe the landlord ') + money(d.debt) + L('. Se descuenta mañana.', '. It comes out of tomorrow.') + '</span>');
  if (!d.rent) li.push(G.day === 1 ? L('Hoy el dueño no te cobró. Mañana sí.', 'No rent today. Tomorrow there is.') : L('Por la mudanza, hoy no pagaste alquiler.', 'No rent on moving day.'));
  var r = function (a, b, c) { return b || c ? '<dt>' + a + '</dt><dd>' + (b < 0 ? '' : '+') + money(b) + '</dd>' : ''; };
  shutter('<h1 class="mid">' + L('Cerramos el día ', 'Day ') + G.day + L('', ' is done') + '</h1><div class="ticket"><dl>' + (many ? d.gyms.map(function (g) { return '<dt>' + tx(hoodById(g.hood).name) + '</dt><dd>' + (g.net < 0 ? '' : '+') + money(g.net) + '</dd>'; }).join('') + '<dt><small>' + L('Ya con alquiler, sueldos y arreglos', 'After rent, wages and repairs') + '</small></dt><dd></dd>' : r(L('Pases', 'Passes'), d.income, 1) + r(L('Alquiler', 'Rent'), -d.rent) + r(L('Sueldos', 'Wages'), -d.wages) + r(L('Arreglos y gastos', 'Repairs and expenses'), -d.fixes)) +
    '<dt class="tot">' + L('Quedó', 'Net') + '</dt><dd class="tot ' + (net < 0 ? 'neg' : 'pos') + '">' + (net < 0 ? '' : '+') + money(net) + '</dd>' + (d.invest ? '<dt><small>' + L('Invertiste además', 'You also invested') + '</small></dt><dd><small>' + money(d.invest) + '</small></dd>' : '') + '</dl><ul>' + li.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div><button class="btn big" id="next">' + L('Abrir el día ', 'Open day ') + (G.day + 1) + '</button>');
  setTimeout(function () { if ($('next')) $('next').focus({ preventScroll: true }); }, 1000); $('next').onclick = function () { begin(); };
}
function doExpand() {
  if (busy || !expandInfo().ready) return; closeAll();
  shutter('<h1 class="mid">' + L('Cerrado por obras', 'Closed for renovation') + '</h1><p>' + L('Tiramos una pared. O dos.', 'Knocking down a wall. Maybe two.') + '</p>', function () {
    SND.hammer(); expandGym(); view.zoom = 1; view.px = view.py = 0; resize(); refresh(true);
    setTimeout(function () { lift(); setTimeout(function () { confetti(); SND.level(); bigTitle(tx(tier().name)); }, 650); }, 2300);
  });
}

// ===== Visitas del barrio =====
function showStory(s) {
  cancelPlace(); closeCard(); var b = function (k) { var c = s[k], n = storyCost(c); return '<button class="btn ' + (k === 'b' ? 'alt' : '') + '" data-k="' + k + '"' + (n < 0 && !canPay(-n) ? ' disabled' : '') + '>' + tx(c.t) + (n ? '<small>' + (n > 0 ? '+' : '') + money(n) + '</small>' : '') + '</button>'; };
  $('story').innerHTML = '<div class="paper" role="dialog" aria-modal="true"><h2>' + tx(s.who) + '</h2><p>' + tx(s.text) + '</p><div class="acts">' + b('a') + b('b') + '</div></div>'; $('story').hidden = false;
  $('story').querySelectorAll('button').forEach(function (e) { e.onclick = function () { var r = answerStory(e.dataset.k); if (r === null) return; $('story').hidden = true; toast(r, '', 4500); SND.put(); refresh(true); }; });
}

// ===== Paneles =====
const ICON = {
  shop: '<path d="M3 13v6M7 9v14M25 9v14M29 13v6M7 16h18"/>', place: '<path d="M4 15 16 5l12 10M8 13v14h16V13M13 27v-8h6v8"/>',
  people: '<circle cx="11" cy="10" r="5"/><path d="M2 27c0-6 4-9 9-9s9 3 9 9M21 5.500a5 5 0 0 1 0 9M24 18.500c4 1 6 4 6 8.500"/>', cash: '<rect x="3" y="8" width="26" height="17" rx="2"/><circle cx="16" cy="16.500" r="4.500"/><path d="M8 13v0M24 20v0"/>'
};
function tabs() { return { shop: L('Máquinas', 'Machines'), place: L('El local', 'The gym'), people: L('Gente', 'People'), cash: L('Caja', 'Money') }; }
ICON.map = '<path d="M3 8l8-3 10 4 8-3v18l-8 3-10-4-8 3zM11 5v18M21 9v18"/>';
function chrome() {
  var t = tabs(); if (cityOpen()) t.map = L('Ciudad', 'City'); $('dock').className = t.map ? 'five' : ''; $('dock').innerHTML = Object.keys(t).map(function (k) { return '<button data-t="' + k + '" class="' + (tab === k ? 'on' : '') + '"><svg viewBox="0 0 32 32">' + ICON[k] + '</svg>' + t[k] + '</button>'; }).join('');
  $('dock').querySelectorAll('button').forEach(function (b) { b.onclick = function () { openTab(tab === b.dataset.t ? null : b.dataset.t); }; });
  $('speed').setAttribute('aria-label', L('Velocidad', 'Speed'));
  $('speed').innerHTML = [0, 1, 2, 3].map(function (n) { return '<button data-s="' + n + '" aria-label="' + (n ? L('Velocidad ', 'Speed ') + n : L('Pausa', 'Pause')) + '" class="' + ((paused ? 0 : speed) === n ? 'on' : '') + '">' + (n ? n + 'x' : '<svg viewBox="0 0 18 18"><path d="M4 3h3.500v12H4zM10.500 3H14v12h-3.500z"/></svg>') + '</button>'; }).join('') +
    '<button id="snd" aria-label="' + L('Sonido', 'Sound') + '"><svg viewBox="0 0 18 18"><path d="M2 6.500h3L9.500 3v12L5 11.500H2z"/>' + (muted ? '<path d="m11.500 6.500 5 5m0-5-5 5" stroke="currentColor" stroke-width="1.800"/>' : '<path d="M12 6c1.800 1.800 1.800 4.200 0 6M14 4c3 3 3 7 0 10" fill="none" stroke="currentColor" stroke-width="1.600"/>') + '</svg></button>';
  $('speed').querySelectorAll('[data-s]').forEach(function (b) { b.onclick = function () { setSpeed(+b.dataset.s); }; });
  $('snd').onclick = function () { muted = !muted; try { localStorage.setItem('ironEmpireMuted', muted ? '1' : '0'); } catch (e) {} chrome(); };
}
function setSpeed(n) { paused = !n; if (n) speed = n; chrome(); }
function openTab(t) { if (t === 'map') return openMap(); tab = t; cup.pick = false; closeCard(); cancelPlace(); chrome(); $('panel').hidden = !t; $('hint').style.visibility = t && view.w < 721 ? 'hidden' : ''; if (t) drawPanel(true); }
function closeAll() { closeMap(); openTab(null); $('story').hidden = true; }

function drawPanel(top) {
  var g = gym(), h = '', old = $('panel').querySelector('.body'), y = old && !top ? old.scrollTop : 0;
  if (tab === 'shop') {
    var card = function (k) {
      var d = ITEMS[k], lock = d.lvl > G.level, ask = (g.demand[k] || 0) + ((R.today && R.open && R.today.demand[k]) || 0), own = g.items.filter(function (i) { return i.type === k; }).length;
      return '<button class="good' + (lock ? ' locked' : ask ? ' asked' : '') + '" data-buy="' + k + '"' + (lock || !canPay(d.cost) ? ' disabled' : '') + '><canvas data-i="' + k + '"></canvas><b>' + tx(d.name) + '</b><span class="price">' + (lock ? L('Nivel ', 'Level ') + d.lvl : money(d.cost)) + '</span>' + (ask && !lock ? '<span class="tag">' + (own ? '' : L('La pidieron ', 'Asked for ') + ask + (ask > 1 ? L(' veces', ' times') : L(' vez', ' time'))) + '</span>' : own ? '<small>' + L('Tenés ', 'You own ') + own + '</small>' : '') + '</button>';
    }, k = Object.keys(ITEMS);
    h = '<div class="shop">' + k.filter(function (i) { return !ITEMS[i].comfort; }).map(card).join('') + '</div><h3>' + L('Comodidades: mejoran el humor de quien entrena cerca', 'Comforts: people training nearby feel better') + '</h3><div class="shop">' + k.filter(function (i) { return ITEMS[i].comfort; }).map(card).join('') + '</div>';
  }
  if (tab === 'place') {
    h = Object.keys(PARTS).map(function (k) {
      var p = PARTS[k], n = g.parts[k], c = partCost(k), cap = partCapped(k);
      return '<div class="row"><div><b>' + tx(p.name) + ': ' + tx(p.steps[n]).toLowerCase() + '</b><small>' + (c === null ? tx(p.why) : cap ? L('Para seguir, agrandá el local', 'Expand the gym to go further') : L('Sigue: ', 'Next: ') + tx(p.steps[n + 1]).toLowerCase() + '. ' + tx(p.why)) + '</small><span class="dots">' + [1, 2, 3].map(function (i) { return '<i class="' + (i <= n ? 'on' : '') + '"></i>'; }).join('') + '</span></div>' + (c === null || cap ? '' : '<button class="btn" data-part="' + k + '"' + (canPay(c) ? '' : ' disabled') + '>' + money(c) + '</button>') + '</div>';
    }).join('');
    if (G.heat) h += '<div class="row"><div><b>' + L('Seguridad: ', 'Security: ') + (g.alarm ? L('reja y alarma', 'bars and alarm') : L('ninguna', 'none')) + '</b><small>' + L('Reja en las ventanas y una sirena que espanta a los ladrones', 'Bars on the windows and a siren that scares thieves off') + '</small></div>' + (g.alarm ? '' : '<button class="btn" data-alarm="1"' + (canPay(alarmCost()) ? '' : ' disabled') + '>' + money(alarmCost()) + '</button>') + '</div>';
    var e = expandInfo();
    if (e) h += '<div class="grow"><small>' + L('Próxima etapa', 'Next stage') + '</small><h3>' + tx(e.next.name) + '</h3><small>' + L('De ', 'From ') + tier().W + '×' + tier().H + L(' a ', ' to ') + e.next.W + '×' + e.next.H + L(' baldosas. Alquiler: ', ' tiles. Rent: ') + money(rentOf(e.next, hood())) + L(' por día. El pase sube de precio.', ' a day. Passes cost more.') + '</small><ul><li class="' + (e.parts.length ? '' : 'ok') + '">' + L('Las 4 mejoras de esta etapa', 'All 4 upgrades of this stage') + ' (' + (4 - e.parts.length) + '/4)</li><li class="' + (e.lvlOk ? 'ok' : '') + '">' + L('Nivel ', 'Level ') + e.next.lvl + '</li><li class="' + (e.moneyOk ? 'ok' : '') + '">' + money(e.next.cost) + '</li>' + (e.debtOk ? '' : '<li>' + L('Saldar la deuda con el dueño', 'Pay off the landlord') + '</li>') + '</ul><button class="btn" data-expand' + (e.ready ? '' : ' disabled') + '>' + L('Agrandar el local', 'Expand the gym') + '</button></div>';
  }
  if (tab === 'people') {
    h = cupHtml() + staffList().map(function (k) { var s = STAFF[k], on = g.staff[k], lock = s.lvl > G.level; return '<div class="row"><canvas data-crew="' + k + '"></canvas><div><b>' + hood().crew[k] + ', ' + tx(s.job).toLowerCase() + '</b><small>' + tx(s.why) + '. ' + money(wage(k)) + L(' por día', ' a day') + '</small></div><button class="btn ' + (on ? 'alt' : '') + '" data-staff="' + k + '"' + (lock ? ' disabled' : '') + '>' + (lock ? L('Nivel ', 'Level ') + s.lvl : on ? L('Despedir', 'Let go') : L('Contratar', 'Hire')) + '</button></div>'; }).join('') +
      '<h3>' + L('Socios: ', 'Members: ') + g.members.length + '</h3>' + g.members.slice().sort(function (a, b) { return a.happy - b.happy; }).slice(0, 40).map(function (m) { return '<div class="row"><canvas data-m="' + m.id + '"></canvas><div><b>' + esc(m.name) + '</b><small>' + who(m) + '. ' + m.visits + L(' visitas', ' visits') + '</small>' + bar(m.happy) + '</div></div>'; }).join('');
  }
  if (tab === 'cash') {
    var w = Object.keys(g.staff).reduce(function (s, k) { return s + wage(k); }, 0);
    h = '<h3>' + L('Precio del pase', 'Pass price') + '</h3><div class="pick">' + PRICES.map(function (p, i) { return '<button data-price="' + i + '" class="' + (g.price === i ? 'on' : '') + '">' + tx(p.name) + '<small>' + money(priceOf(i)) + '</small></button>'; }).join('') + '</div><small>' + L('Barato trae más gente nueva y de mejor humor. Caro deja más por visita, pero exigen más.', 'Cheap brings in more new, happier people. Pricey earns more per visit, but they expect more.') + '</small><h3>' + L('Hoy', 'Today') + '</h3><div class="sum"><span>' + L('Pases', 'Passes') + '</span><b>' + money(R.today ? R.today.income : 0) + '</b><span>' + L('Alquiler, al cerrar', 'Rent, at closing') + '</span><b>' + money(-rentToday()) + '</b><span>' + L('Sueldos, al cerrar', 'Wages, at closing') + '</span><b>' + money(-w) + '</b>' + (G.debt ? '<span>' + L('Deuda', 'Debt') + '</span><b>' + money(-G.debt) + '</b>' : '') + '</div>' +
      (G.gyms.length > 1 ? '<h3>' + L('Las cajas', 'The tills') + '</h3><div class="sum">' + G.gyms.map(function (o) { return '<span>' + tx(hoodById(o.hood).name) + '</span><b>' + money(o.cash) + '</b>'; }).join('') + '</div><small>' + L('Cada gimnasio paga lo suyo. Desde el mapa pasás plata de una caja a otra.', 'Each gym pays its own way. Move money between tills from the map.') + '</small>' : '');
  }
  $('panel').innerHTML = '<header><h2>' + tabs()[tab] + '</h2><button class="x" aria-label="' + L('Cerrar', 'Close') + '">×</button></header><div class="body">' + h + '</div>';
  var P0 = $('panel'), on = function (s, f) { P0.querySelectorAll('[data-' + s + ']').forEach(function (b) { b.onclick = function () { f(b.dataset[s]); }; }); };
  P0.querySelector('.x').onclick = function () { openTab(null); }; P0.querySelector('.body').scrollTop = y;
  P0.querySelectorAll('canvas').forEach(function (c) { if (c.dataset.cupface !== undefined) cupFace(c); else if (c.dataset.i) thumb(c, c.dataset.i, Math.min(3, g.tier + 1)); else if (c.dataset.crew) face(c, c.dataset.crew, true); else { var m = g.members.filter(function (x) { return x.id === +c.dataset.m; })[0]; if (m) face(c, m); } });
  on('buy', function (k) { place({ type: k }); }); on('part', function (k) { if (buyPart(k)) { if (view.w < 721) openTab(null); refresh(true); } }); on('alarm', function () { if (buyAlarm()) { if (view.w < 721) openTab(null); refresh(true); } }); on('staff', function (k) { toggleStaff(k); SND.put(); drawPanel(); }); on('price', function (i) { gym().price = +i; save(); SND.put(); drawPanel(); }); on('expand', doExpand); on('cup', cupClick);
  sig = panelSig();
}
function who(m) { return tx(m.kind ? KINDS[m.kind].tag : GOALS[m.goal].name); }
function bar(v) { return '<i class="bar ' + (v >= 62 ? 'good' : v < 42 ? 'bad' : '') + '"><i style="width:' + Math.round(clamp(v, 0, 100)) + '%"></i></i>'; }
function panelSig() {
  var g = gym(), m = G.money; if (tab === 'shop') return G.level + Object.keys(ITEMS).map(function (k) { return +(m >= ITEMS[k].cost); }).join('') + g.items.length;
  if (tab === 'place') return G.level + Object.keys(PARTS).map(function (k) { return g.parts[k] + '' + +(m >= (partCost(k) || 0)); }).join('') + JSON.stringify(expandInfo()) + G.heat + g.alarm + (m >= alarmCost());
  if (tab === 'people') return G.level + '|' + g.members.length + '|' + G.heat + cupSig(); return tab + m;
}

// ===== Tarjeta de lo que tocás =====
function closeCard() { selected = null; $('card').hidden = true; }
function openCard(sel, x, y) {
  selected = sel; var c = $('card'), h = '';
  if (sel.item) {
    var it = sel.item, up = upgradeCost(it), blk = up !== null && upgradeBlock(it), com = ITEMS[it.type].comfort;
    h = '<div class="top"><canvas></canvas><div><b>' + tx(ITEMS[it.type].name) + '</b><small>' + (it.broken ? L('Rota', 'Broken') : com ? L('Mejora el humor alrededor', 'Lifts the mood nearby') : tx(ITEM_LEVELS[it.lvl - 1])) + '</small></div></div><div class="acts">' +
      (it.broken ? '<button class="btn wide" data-a="fix"' + (canPay(repairCost(it)) ? '' : ' disabled') + '>' + L('Arreglar ', 'Repair ') + money(repairCost(it)) + '</button>' : up !== null ? '<button class="btn wide" data-a="up"' + (blk || !canPay(up) ? ' disabled' : '') + '>' + (blk || L('Cambiar por ', 'Upgrade to ') + tx(ITEM_LEVELS[it.lvl]).toLowerCase() + ' ' + money(up)) + '</button>' : '') +
      '<button class="btn alt" data-a="move">' + L('Mover', 'Move') + '</button><button class="btn alt" data-a="sell">' + L('Vender ', 'Sell ') + money(sellValue(it)) + '</button></div>';
  } else {
    var v = sel.v, m = v.m, mood = v.mood >= 66 ? L('Contento con el gimnasio', 'Happy with the gym') : v.mood < 42 ? L('A punto de irse', 'About to walk out') : L('Más o menos', 'So-so');
    h = '<div class="top"><canvas></canvas><div><b>' + esc(m.name) + '</b><small>' + who(m) + '. ' + (v.isNew ? L('Primera vez', 'First visit') : m.visits + L(' visitas', ' visits')) + '</small></div></div><div><small>' + mood + '</small>' + bar(v.mood) + '</div><button class="btn" data-a="help"' + (v.helped || R.helpCd > 0 ? ' disabled' : '') + '>' + (v.helped ? L('Ya lo ayudaste hoy', 'Already helped today') : R.helpCd > 0 ? L('Recuperando el aire…', 'Catching your breath…') : L('Dar una mano', 'Give a hand')) + '</button>';
  }
  c.innerHTML = h; c.hidden = false; c.style.left = clamp(x + 18, 10, view.w - 274) + 'px'; c.style.top = clamp(y - 60, 92, view.h - c.offsetHeight - 120) + 'px';
  sel.item ? thumb(c.querySelector('canvas'), sel.item.type, sel.item.lvl) : face(c.querySelector('canvas'), sel.v.m);
  c.querySelectorAll('[data-a]').forEach(function (b) { b.onclick = function () {
    var a = b.dataset.a; if (a === 'move') { var i = sel.item; closeCard(); place(i); return; }
    if (a === 'sell') { sellItem(sel.item); SND.coin(); } if (a === 'fix') repairItem(sel.item); if (a === 'up' && upgradeItem(sel.item)) { openCard(sel, x, y); refresh(true); return; } if (a === 'help') { helpVisitor(sel.v); SND.clean(); }
    closeCard(); refresh(true); }; });
}

// ===== Colocar =====
function place(o) {
  var move = o.id ? o : null, t = tier(), best = null; openTab(null);
  ghost = { move: move, it: { id: -1, type: o.type, x: o.x || 0, y: o.y || 0, rot: o.rot || 0, lvl: o.lvl || 1 }, why: null };
  if (!move) for (var r = 0; r < 2 && !best; r++) for (var x = 0; x < t.W; x++) for (var y = 0; y < t.H; y++) if (!whyNot(o.type, x, y, r)) { var d = Math.hypot(x - t.W / 2, y - t.H / 2); if (!best || d < best.d) best = { d: d, x: x, y: y, r: r }; }
  if (best) { ghost.it.x = best.x; ghost.it.y = best.y; ghost.it.rot = best.r; }
  $('dock').hidden = $('hint').hidden = true; $('placebar').hidden = false; check();
}
function check() {
  var i = ghost.it; ghost.why = whyNot(i.type, i.x, i.y, i.rot, ghost.move ? ghost.move.id : undefined);
  $('placebar').innerHTML = '<span class="' + (ghost.why ? 'no' : '') + '">' + (ghost.why || tx(ITEMS[i.type].name)) + '</span><button class="btn alt" id="pr">' + L('Girar', 'Rotate') + '</button><button class="btn alt" id="pc">' + L('Cancelar', 'Cancel') + '</button><button class="btn" id="pk"' + (ghost.why ? ' disabled' : '') + '>' + L('Poner acá', 'Place here') + '</button>';
  $('pr').onclick = turn; $('pc').onclick = cancelPlace; $('pk').onclick = confirmPlace;
}
function turn() { ghost.it.rot = (ghost.it.rot + 1) % 4; keepIn(); check(); }
function keepIn() { var s = size(ghost.it), t = tier(); ghost.it.x = clamp(ghost.it.x, 0, t.W - s.w); ghost.it.y = clamp(ghost.it.y, 0, t.H - s.h); }
function cancelPlace() { if (!ghost) return; ghost = null; $('dock').hidden = $('hint').hidden = false; $('placebar').hidden = true; }
function confirmPlace() { if (!ghost || ghost.why) return; var i = ghost.it, m = ghost.move; cancelPlace(); m ? moveItem(m, i.x, i.y, i.rot) : buyItem(i.type, i.x, i.y, i.rot); refresh(true); }
function aim(x, y) { var p = toTile(x, y), s = size(ghost.it), nx = Math.round(p[0] - s.w / 2), ny = Math.round(p[1] - s.h / 2), ox = ghost.it.x, oy = ghost.it.y; ghost.it.x = nx; ghost.it.y = ny; keepIn(); if (ox !== ghost.it.x || oy !== ghost.it.y) check(); }

// ===== Mouse, dedo y teclado =====
function thiefAt(x, y) { return R.heist.th.some(function (o) { var p = toScreen(o.x, o.y, 0.8); return Math.hypot(p[0] - x, (p[1] - y) * 0.75) < 46; }); }
function pickAt(x, y) {
  if (VISIT) return null;
  if (R.heist) return thiefAt(x, y);
  var st = streetAt(x, y); if (st) return st;
  var best = null, bd = 26, g = gym();
  R.vis.forEach(function (v) { if (v.st === 'out') return; var p = toScreen(v.x, v.y, 0.75), d = Math.hypot(p[0] - x, (p[1] - y) * 0.7); if (d < bd) { bd = d; best = { v: v }; } });
  var br = g.items.filter(function (i) { if (!i.broken) return false; var s = size(i), p = toScreen(i.x + s.w / 2, i.y + s.h / 2, 1.9); return Math.hypot(p[0] - x, p[1] - y) < 26; })[0]; if (br) return { item: br };
  var dd = g.dirt.map(function (d) { var p = toScreen(d.x, d.y, 0); return { d: d, r: Math.hypot(p[0] - x, p[1] - y) }; }).sort(function (a, b) { return a.r - b.r; })[0]; if (dd && dd.r < 24 && (!best || dd.r < bd)) return { dirt: dd.d };
  if (best) return best;
  for (var z = 0.9; z >= 0; z -= 0.3) { var p = toTile(x, y, z), it = g.items.filter(function (i) { var s = size(i); return p[0] >= i.x && p[1] >= i.y && p[0] < i.x + s.w && p[1] < i.y + s.h; })[0]; if (it) return { item: it }; }
  return null;
}
var down = null, touches = {};
function wire() {
  var s = $('scene');
  s.addEventListener('pointerdown', function (e) { s.setPointerCapture(e.pointerId); touches[e.pointerId] = [e.clientX, e.clientY]; down = { x: e.clientX, y: e.clientY, px: view.px, py: view.py, moved: false, touch: e.pointerType !== 'mouse' }; if (ghost && down.touch) aim(e.clientX, e.clientY); });
  s.addEventListener('pointermove', function (e) {
    var ids = Object.keys(touches);
    if (touches[e.pointerId] && ids.length === 2) { var o = touches[ids[0] == e.pointerId ? ids[1] : ids[0]], was = touches[e.pointerId], a = Math.hypot(was[0] - o[0], was[1] - o[1]), b = Math.hypot(e.clientX - o[0], e.clientY - o[1]); touches[e.pointerId] = [e.clientX, e.clientY]; if (a) zoom(b / a); if (down) down.moved = true; return; }
    if (touches[e.pointerId]) touches[e.pointerId] = [e.clientX, e.clientY];
    if (ghost && (!down || down.touch)) { aim(e.clientX, e.clientY); return; }
    if (!down) { var h = pickAt(e.clientX, e.clientY) || (!R.heist && (posterAt(e.clientX, e.clientY) || bannerAt(e.clientX, e.clientY))); s.style.cursor = h ? 'pointer' : ''; return; }
    if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 7) down.moved = true;
    if (down.moved) { view.px = clamp(down.px + e.clientX - down.x, -view.w * 0.6, view.w * 0.6); view.py = clamp(down.py + e.clientY - down.y, -view.h * 0.6, view.h * 0.6); fit(); closeCard(); }
  });
  var end = function (e) {
    delete touches[e.pointerId]; var d = down; down = null; if (!d || d.moved || busy || e.type === 'pointercancel') return;
    if (R.heist) { if (thiefAt(e.clientX, e.clientY)) shout(); return; }
    if (ghost) { if (!d.touch) { aim(e.clientX, e.clientY); confirmPlace(); } return; }
    if (tab && view.w < 721) { openTab(null); return; }
    var p = pickAt(e.clientX, e.clientY); if (!p && posterAt(e.clientX, e.clientY)) return openTab('people'); if (!p && bannerAt(e.clientX, e.clientY)) return openTab('map'); if (!p) return closeCard(); if (p.walk || p.rival) { closeCard(); p.walk ? handFlyer(p.walk) : mateRival(); return refresh(true); } if (p.dirt) { closeCard(); cleanDirt(p.dirt); return refresh(true); }
    if (p.item && p.item.broken && repairItem(p.item)) { closeCard(); floatText(money(-repairCost(p.item)), p.item.x + 2, p.item.y + 1.6, '#ffb3a8'); return refresh(true); }
    openCard(p, e.clientX, e.clientY);
  };
  s.addEventListener('pointerup', end); s.addEventListener('pointercancel', end);
  s.addEventListener('wheel', function (e) { e.preventDefault(); zoom(e.deltaY < 0 ? 1.1 : 0.91); }, { passive: false });
  addEventListener('keydown', function (e) {
    if (e.target.tagName === 'INPUT' || busy || !$('account').hidden) return; var k = e.key.toLowerCase();
    if (R.heist && k !== ' ') return;
    if (VISIT) { if (k === 'escape') leaveVisit(); return; }
    if (city.on) { if (k === 'escape') closeMap(); if (k !== ' ' && '123'.indexOf(k) < 0) return; }
    if (k === 'escape') { ghost ? cancelPlace() : selected ? closeCard() : openTab(null); } if (k === 'r' && ghost) turn();
    if (k === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); setSpeed(paused ? speed : 0); } if ('123'.indexOf(k) >= 0) setSpeed(+k);
  });
  $('hint').onclick = function () { if (VISIT) return; var h = nextHint(); if (h.tab) openTab(h.tab); };
  addEventListener('resize', function () { closeCard(); resize(); if (city.on) sizeMap(); if (cup.on) cupSize(); });
}
function zoom(f) { view.zoom = clamp(view.zoom * f, 0.7, 2.6); fit(); closeCard(); }

// ===== Marcador =====
var shown = 0;
function refresh(force) {
  $('lvl').textContent = G.level; $('gymName').textContent = G.name; $('stageName').textContent = (G.gyms.length > 1 ? tx(hood().name) : tx(tier().name)) + ' · ' + gym().members.length + L(' socios', ' members'); $('xp').style.width = Math.min(100, G.xp / need(G.level) * 100) + '%';
  var hr = Math.min(R.hour, 23), mm = Math.floor((hr % 1) * 6) * 10; $('when').textContent = L('Día ', 'Day ') + G.day + ', ' + Math.floor(hr) + ':' + (mm < 10 ? '0' : '') + mm; if (R.heist) $('when').textContent = L('Noche, 3:12', 'Night, 3:12'); if (VISIT) $('when').textContent = L('cobra el pase', 'per pass');
  var h = nextHint().txt; if (h !== lastHint) { lastHint = h; $('hint').textContent = h; $('hint').classList.remove('new'); void $('hint').offsetWidth; $('hint').classList.add('new'); }
  if (tab && (force || panelSig() !== sig)) drawPanel();
  var e = expandInfo(), b = $('dock').querySelector('[data-t=place]'); if (b) { var dot = b.querySelector('.dot'), want = e && e.ready; if (want && !dot) b.insertAdjacentHTML('beforeend', '<i class="dot"></i>'); if (!want && dot) dot.remove(); }
  b = $('dock').querySelector('[data-t=people]'); if (b) { dot = b.querySelector('.dot'); want = cupOn() && cupState() === 'ready'; if (want && !dot) b.insertAdjacentHTML('beforeend', '<i class="dot"></i>'); if (!want && dot) dot.remove(); }
  b = $('dock').querySelector('[data-t=map]'); if (b) { dot = b.querySelector('.dot'); want = G.gyms.some(function (_, i) { return needsYou(i); }); if (want && !dot) b.insertAdjacentHTML('beforeend', '<i class="dot"></i>'); if (!want && dot) dot.remove(); }
  if (city.on) drawCityUI();
}
var last = 0, acc = 0;
function frame(now) {
  requestAnimationFrame(frame); var dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
  if ($('shutter').classList.contains('up') || $('shutterBody').dataset.live !== '0') {
    if (!busy && !paused && !ghost) for (var i = 0; i < (R.heist ? 1 : speed); i++) tick(dt);
    if (VISIT) { $('money').textContent = money(passPrice()); $('money').className = ''; } else shown += (G.money - shown) * Math.min(1, dt * 9); if (Math.abs(G.money - shown) < 1) shown = G.money; if (!VISIT) { $('money').textContent = money(shown); $('money').className = G.money < 1500 ? 'low' : ''; }
    if ((acc += dt) > 0.4) { acc = 0; refresh(); }
    if (cup.on) drawCup(dt); else if (city.on) drawMap(dt); else render(paused ? 0 : dt);
  }
}

cv = $('scene'); cx = cv.getContext('2d'); document.documentElement.lang = lang;
intro(); chrome(); wire(); shown = G.money; refresh(true); requestAnimationFrame(frame);
if (document.fonts && document.fonts.load) Promise.all(['46px Bahiana', '800 20px Chivo', '900 20px Chivo'].map(function (f) { return document.fonts.load(f); })).then(function () { cache = {}; }, function () {});
cloudStart();
