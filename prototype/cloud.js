// ===== IRON EMPIRE (prototipo) - CUENTA, NUBE Y OTROS JUGADORES =====
// Mismas cuentas que el juego de siempre, colecciones aparte (no toca "saves"):
//   barrioSaves/{uid}  tu partida, solo la leés vos
//   barrioGyms/{uid}   lo que ven los demás: nombre, nivel y locales (snapshot() en game.js)
// Si no hay conexión, permisos o cuenta, el juego sigue igual y guarda en el dispositivo.

const FB = { apiKey: 'AIzaSyCghDMch1X1U989kzLXN1POnYWtph15R4o', authDomain: 'iron-empire-fac57.firebaseapp.com', projectId: 'iron-empire-fac57', storageBucket: 'iron-empire-fac57.firebasestorage.app', messagingSenderId: '1039622184703', appId: '1:1039622184703:web:ff914b0ccc8f2b526576ca' };
const FB_SDK = 'https://www.gstatic.com/firebasejs/10.12.0/firebase-';
// state: loading, out (sin entrar), in, error. ready: ya se comparó la partida de la nube con la de acá
var cloud = { on: /(^|\.)ironempiregame\.com$|^localhost$/.test(location.hostname), state: 'loading', uid: '', email: '', others: [], ready: false, err: '', last: 0, fetched: 0, user: null, choosing: false, sending: false, shop: '' };

function cloudError() { return cloud.err === 'permission-denied' ? L('La parte online todavía no está habilitada. Tu partida se guarda en este dispositivo.', 'Online play isn\'t enabled yet. Your game is saved on this device.') : L('No hay conexión con la nube. Tu partida se guarda en este dispositivo.', 'Can\'t reach the cloud. Your game is saved on this device.'); }
function cloudFail(e) { cloud.err = (e && e.code) || 'red'; cloud.state = 'error'; cloudChanged(); }
function cloudChanged() { if (!playing && $('shutterBody').querySelector('#lang') && !typing()) intro(); if (city.on) drawCityUI(); if (!$('account').hidden && !cloud.choosing) openAccount(); }
function typing() { var a = document.activeElement; return a && a.tagName === 'INPUT'; }
function joined(uid, v) { var k = 'ironEmpireBarrioOnline'; try { if (v !== undefined) localStorage.setItem(k, v ? uid : ''); return localStorage.getItem(k) === uid; } catch (e) { return !!v; } }

// Qué versión de la nube conoce este dispositivo (la última que subió o bajó, y la que está subiendo).
// Si en la nube hay otra, jugaste en otro lado: no se pisa sin mirar.
function marks(v) { var k = 'ironEmpireBarrioMarks', a = []; try { var o = JSON.parse(localStorage.getItem(k)) || {}; a = o.uid === cloud.uid && Array.isArray(o.m) ? o.m : []; if (v) { a = v; localStorage.setItem(k, JSON.stringify({ uid: cloud.uid, m: v })); } } catch (e) {} return a; }
function cloudRetry() { if (!cloud.on || cloud.state !== 'error') return; cloud.state = 'loading'; if (cloud.user && joined(cloud.user.uid)) enter(cloud.user); else cloudStart(); cloudChanged(); }
// Volviste a la pestaña: capaz jugaste en otro dispositivo mientras tanto
function cloudBack(was) { if (cloud.state === 'error') cloudRetry(); else cloudPush(true, was); }

function cloudStart() {
  if (!cloud.on) return; var left = ['app-compat.js', 'auth-compat.js', 'firestore-compat.js'];
  (function next() {
    if (!left.length) return boot(); var s = document.createElement('script'); s.src = FB_SDK + left.shift(); s.onload = next; s.onerror = function () { cloudFail(); }; document.head.appendChild(s);
  })();
  function boot() {
    try { if (!firebase.apps.length) firebase.initializeApp(FB); firebase.auth().onAuthStateChanged(function (u) { cloud.user = u; if (u && joined(u.uid)) enter(u); else { cloud.uid = ''; cloud.ready = false; cloud.others = []; cloud.state = 'out'; cloudChanged(); } }); } catch (e) { cloudFail(e); }
  }
}
function enter(u) {
  cloud.uid = u.uid; cloud.email = u.email || u.displayName || ''; cloud.state = 'loading'; cloud.err = '';
  return firebase.firestore().collection('barrioSaves').doc(u.uid).get().then(function (d) { cloud.state = 'in'; compare(d.exists ? d.data() : null, playing ? 0 : baseSeen); cloudChanged(); cloudFetch(); }).catch(cloudFail);
}
// ¿Con qué partida se sigue? Solo pregunta si de verdad hay dos distintas con algo jugado
// seen: cuándo se tocó por última vez la de este dispositivo (0: se está jugando ahora)
function compare(c, seen) {
  var s = null; try { s = c && JSON.parse(c.data); if (!s || s.v !== 1 || !Array.isArray(s.gyms) || !s.gyms.length) s = null; } catch (e) { s = null; }
  var done = function () { cloud.ready = true; if (s) marks([s.seen]); cloudPush(true); }; if (!s) return done();
  var real = VISIT ? VISIT.G : G, same = s.sid === real.sid, m = marks();
  if (same && (m.indexOf(s.seen) >= 0 || s.seen === seen)) return done();      // nadie tocó la de la nube
  if (same ? seen && m.indexOf(seen) >= 0 : real.day <= 1 && !playing) return adopt(s);      // acá no hay nada que perder
  cloud.ready = false;
  cloud.choosing = true; var side = function (o, t) { return '<b>' + esc(String(o.name).slice(0, 16)) + '</b><small>' + t + '. ' + L('Nivel ', 'Level ') + (o.level | 0) + L(', día ', ', day ') + (o.day | 0) + '</small>'; };
  account('<h2>' + L('Hay dos partidas', 'Two saved games') + '</h2><p>' + L('¿Con cuál seguís? La otra se pierde.', 'Which one do you keep? The other one is lost.') + '</p><div class="acts"><button class="btn alt" data-k="cloud">' + side(s, L('En tu cuenta', 'In your account')) + '</button><button class="btn alt" data-k="here">' + side(real, L('En este dispositivo', 'On this device')) + '</button></div>', true);
  $('account').querySelectorAll('[data-k]').forEach(function (b) { b.onclick = function () { cloud.choosing = false; closeAccount(); b.dataset.k === 'cloud' ? adopt(s) : done(); }; });
}
function adopt(s) {
  marks([s.seen]); try { var old = localStorage.getItem(SAVE_KEY); if (old) localStorage.setItem(SAVE_KEY + '_backup', old); localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch (e) { return cloudFail(e); }
  if (playing) { playing = false; onSave = function () {}; save = function () {}; return location.reload(); }
  awayRep = null; baseSeen = null; cloud.ready = true; if (VISIT) leaveVisit(); intro(); chrome(); refresh(true); cloudPush(true);
}
// Sube la partida y la vidriera. force: al cerrar el día, al salir de la página
function cloudPush(force, was) {
  if (cloud.state !== 'in' || !cloud.ready || cloud.sending || VISIT || !G.day || !G.seen || (!force && Date.now() - cloud.last < 180000)) return;
  cloud.last = Date.now(); cloud.sending = true; var db = firebase.firestore(), mine = db.collection('barrioSaves').doc(cloud.uid), uid = cloud.uid;
  mine.get().then(function (d) {
    var c = d.exists ? d.data() : null; if (cloud.uid !== uid || VISIT) return; if (c && marks().indexOf(c.seen) < 0) { cloud.sending = false; return compare(c, was || 0); }
    var b = db.batch(), at = firebase.firestore.FieldValue.serverTimestamp(), shop = G.name + G.level + snapshot(), seen = G.seen; marks((c ? [c.seen] : []).concat(seen));
    b.set(mine, { data: JSON.stringify(G), seen: seen, updatedAt: at });
    if (shop !== cloud.shop) b.set(db.collection('barrioGyms').doc(uid), { name: G.name.slice(0, 16), level: G.level, data: snapshot(), updatedAt: at });
    return b.commit().then(function () { cloud.shop = shop; if (cloud.uid === uid) marks([seen]); cupSend(false); });
  }).then(function () { cloud.sending = false; }, function (e) { cloud.sending = false; if (e && e.code === 'permission-denied') cloudFail(e); });      // sin internet: se intenta en la próxima
}
onSave = function () { if (playing) cloudPush(false); };
function cloudFetch(gap) {      // gap: cada cuánto como mucho
  if (cloud.state !== 'in' || Date.now() - cloud.fetched < (gap || 180000)) return; cloud.fetched = Date.now();
  firebase.firestore().collection('barrioGyms').orderBy('updatedAt', 'desc').limit(40).get().then(function (q) {
    var l = []; q.forEach(function (d) { var v = d.data(), o = readGuest({ uid: d.id, name: v.name, level: v.level, data: v.data, at: v.updatedAt && v.updatedAt.toMillis ? v.updatedAt.toMillis() : v.updatedAt }); if (o) l.push(o); }); cloud.others = l; nearSet(l); if (city.on) drawCityUI();
  }).catch(cloudFail);
}

// ===== Ventana de la cuenta =====
const AUTH_MSG = {
  'auth/email-already-in-use': ['Ese email ya tiene cuenta. Tocá Entrar.', 'That email already has an account. Tap Sign in.'], 'auth/invalid-email': ['Revisá el email.', 'Check the email.'], 'auth/missing-email': ['Escribí tu email.', 'Type your email.'], 'auth/missing-password': ['Escribí tu contraseña.', 'Type your password.'], 'auth/weak-password': ['La contraseña necesita 6 caracteres o más.', 'The password needs 6 characters or more.'],
  'auth/user-not-found': ['No hay una cuenta con ese email.', 'No account with that email.'], 'auth/wrong-password': ['La contraseña no es esa.', 'Wrong password.'], 'auth/invalid-credential': ['El email o la contraseña no coinciden.', 'Email and password don\'t match.'], 'auth/too-many-requests': ['Demasiados intentos. Esperá un rato.', 'Too many tries. Wait a bit.'],
  'auth/network-request-failed': ['No hay internet.', 'No internet.'], 'auth/popup-blocked': ['El navegador bloqueó la ventana. Permitila y probá de nuevo.', 'Your browser blocked the window. Allow it and try again.'], 'auth/account-exists-with-different-credential': ['Ese email ya entró de otra forma. Probá con la otra opción.', 'That email signed up another way. Try the other option.']
};
function account(html, locked) { $('account').innerHTML = '<div class="paper" role="dialog" aria-modal="true">' + (locked ? '' : '<button class="x" aria-label="' + L('Cerrar', 'Close') + '">×</button>') + html + '</div>'; $('account').hidden = false; var x = $('account').querySelector('.x'); if (x) x.onclick = closeAccount; }
function closeAccount() { $('account').hidden = true; }
function openAccount() {
  if (cloud.choosing) return; var note = '<p>' + L('Tu partida queda guardada y la seguís en cualquier dispositivo. <b>Otros jugadores van a poder visitar tus gimnasios y ver el nombre, el nivel, las máquinas y el precio.</b> Tu email no se muestra.', 'Your game is saved and you can continue on any device. <b>Other players will be able to visit your gyms and see the name, level, machines and price.</b> Your email isn\'t shown.') + '</p>';
  if (cloud.state === 'in') { account('<h2>' + L('Tu cuenta', 'Your account') + '</h2><p>' + esc(cloud.email) + '</p>' + note + '<div class="acts"><button class="btn alt" data-a="out">' + L('Salir de la cuenta', 'Sign out') + '</button></div>'); }
  else if (cloud.state === 'loading') account('<h2>' + L('Tu cuenta', 'Your account') + '</h2><p>' + L('Conectando…', 'Connecting…') + '</p>');
  else if (cloud.state === 'error') account('<h2>' + L('Tu cuenta', 'Your account') + '</h2><p>' + cloudError() + '</p><div class="acts"><button class="btn" data-a="retry">' + L('Probar de nuevo', 'Try again') + '</button></div>');
  else if (cloud.user) account('<h2>' + L('Tu cuenta', 'Your account') + '</h2><p>' + esc(cloud.user.email || cloud.user.displayName || '') + '</p>' + note + '<div class="acts"><button class="btn" data-a="join">' + L('Seguir con esta cuenta', 'Continue with this account') + '</button><button class="btn alt" data-a="out">' + L('Usar otra', 'Use another one') + '</button></div>');
  else account('<h2>' + L('Entrar', 'Sign in') + '</h2>' + note + '<p>' + L('Sirve la misma cuenta del Iron Empire de siempre.', 'Your existing Iron Empire account works.') + '</p><div class="acts"><button class="btn" data-a="google">' + L('Entrar con Google', 'Continue with Google') + '</button><button class="btn alt" data-a="facebook">' + L('Entrar con Facebook', 'Continue with Facebook') + '</button></div><form><label>Email<input id="acMail" type="email" autocomplete="email"></label><label>' + L('Contraseña', 'Password') + '<input id="acPass" type="password" autocomplete="current-password"></label><div class="two"><button class="btn" type="submit">' + L('Entrar', 'Sign in') + '</button><button class="btn alt" type="button" data-a="new">' + L('Crear cuenta', 'Create account') + '</button></div></form><button class="link" data-a="reset">' + L('Me olvidé la contraseña', 'I forgot my password') + '</button><p class="err" role="alert"></p>');
  var box = $('account'), msg = function (t) { var e = box.querySelector('.err'); if (e) e.textContent = t; }, f = box.querySelector('form');
  var go = function (what) {
    var a = firebase.auth(), m = $('acMail') && $('acMail').value.trim(), w = $('acPass') && $('acPass').value, was;
    var P0 = { google: function () { return a.signInWithPopup(new firebase.auth.GoogleAuthProvider()); }, facebook: function () { return a.signInWithPopup(new firebase.auth.FacebookAuthProvider()); }, login: function () { return a.signInWithEmailAndPassword(m, w); }, 'new': function () { return a.createUserWithEmailAndPassword(m, w); } }[what];
    msg(''); if (document.activeElement) document.activeElement.blur();
    P0().then(function (c) {
      var u = c.user, first = what === 'new' || (c.additionalUserInfo && c.additionalUserInfo.isNewUser); joined(u.uid, true); cloud.user = u;
      if (first) firebase.firestore().collection('users').doc(u.uid).set({ username: u.displayName || L('Jugador', 'Player'), email: u.email || '', createdAt: firebase.firestore.FieldValue.serverTimestamp(), lastLogin: firebase.firestore.FieldValue.serverTimestamp() }).catch(function () {});      // igual que el juego de siempre
      closeAccount(); return enter(u);
    }).catch(function (e) { if (e.code === 'auth/popup-closed-by-user' || e.code === 'auth/cancelled-popup-request') return; msg(AUTH_MSG[e.code] ? L(AUTH_MSG[e.code][0], AUTH_MSG[e.code][1]) : L('No se pudo entrar. Probá de nuevo.', 'Couldn\'t sign in. Try again.')); });
  };
  if (f) f.onsubmit = function (e) { e.preventDefault(); go('login'); };
  box.querySelectorAll('[data-a]').forEach(function (b) { b.onclick = function () {
    var a = b.dataset.a;
    if (a === 'join') { joined(cloud.user.uid, true); closeAccount(); enter(cloud.user); }
    else if (a === 'retry') cloudRetry();
    else if (a === 'out') { joined('', false); firebase.auth().signOut().then(closeAccount, closeAccount); }
    else if (a === 'reset') { var m = $('acMail').value.trim(); firebase.auth().sendPasswordResetEmail(m).then(function () { msg(L('Si hay una cuenta con ese email, te llega un link.', 'If that email has an account, a link is on its way.')); }, function (e) { msg(AUTH_MSG[e.code] ? L(AUTH_MSG[e.code][0], AUTH_MSG[e.code][1]) : L('No se pudo mandar.', 'Couldn\'t send it.')); }); }
    else go(a);
  }; });
}
