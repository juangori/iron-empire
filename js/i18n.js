// ===== IRON EMPIRE - I18N (ES / EN LANGUAGE TOGGLE) =====
// Runtime bilingual system. NO build step.
//
// Two mechanisms:
//   1) L(es, en)  -> for inline strings in game/ui/systems/auth JS. Evaluated live at call
//                    time, so a language switch + re-render shows the right text immediately.
//   2) Auto-binder -> walks every DATA structure (EQUIPMENT, STAFF, RANDOM_EVENTS, WIKI_CONTENT, ...)
//                    once at load. Any field whose value is a { es, en } object is resolved IN PLACE
//                    to a plain string for the current language, and remembered so it can be
//                    re-resolved on toggle. This means data render sites (item.name, item.desc, ...)
//                    need NO changes — they keep reading plain strings.
//
// Language priority: localStorage('ironEmpireLang')  >  saved game (game.lang)  >  browser language.

// ----- current language + detection -----
var _langFromStorage = false;
var currentLang = (function () {
  try {
    var s = localStorage.getItem('ironEmpireLang');
    if (s === 'es' || s === 'en') { _langFromStorage = true; return s; }
  } catch (e) {}
  var n = ((typeof navigator !== 'undefined' && (navigator.language || navigator.userLanguage)) || 'en').toLowerCase();
  return n.indexOf('es') === 0 ? 'es' : 'en';
})();

function getLang() { return currentLang; }

// ----- L(): pick the active-language string for inline JS text -----
function L(es, en) {
  if (currentLang === 'en') return (en != null ? en : es);
  return (es != null ? es : en);
}

// ----- tx(): resolve a bilingual value on demand (helper; data is auto-bound so rarely needed) -----
function tx(v) {
  if (v && typeof v === 'object' && !Array.isArray(v) && ('es' in v || 'en' in v)) {
    return (v[currentLang] != null) ? v[currentLang] : (v.es != null ? v.es : v.en);
  }
  return v;
}

// ----- auto-binder for DATA structures -----
var _i18nBindings = [];       // { parent, key, val:{es,en} }
var _i18nInitialized = false;

function _isBilingual(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
  var keys = Object.keys(v);
  if (keys.length === 0) return false;
  var hasLang = false;
  for (var i = 0; i < keys.length; i++) {
    if (keys[i] !== 'es' && keys[i] !== 'en') return false;
    hasLang = true;
  }
  return hasLang; // object whose keys are ONLY es/en
}

function _resolveBilingual(v) {
  return (v[currentLang] != null) ? v[currentLang] : (v.es != null ? v.es : v.en);
}

function _bindOrRecurse(parent, key, v) {
  if (_isBilingual(v)) {
    _i18nBindings.push({ parent: parent, key: key, val: v });
    parent[key] = _resolveBilingual(v);
  } else if (v && typeof v === 'object') {
    _walkNode(v);
  }
}

function _walkNode(node) {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    for (var i = 0; i < node.length; i++) _bindOrRecurse(node, i, node[i]);
  } else {
    var keys = Object.keys(node);
    for (var j = 0; j < keys.length; j++) _bindOrRecurse(node, keys[j], node[keys[j]]);
  }
}

// Every data structure that can hold translatable strings. i18n.js loads right after data.js
// (a classic script), so these constants are in the shared global lexical scope and can be
// referenced directly. `typeof X !== 'undefined'` guards against a missing/renamed constant
// (no eval, no window — CSP-safe).
function _i18nDataRoots() {
  var r = [];
  function add(x) { if (x != null) r.push(x); }
  add(typeof EQUIPMENT !== 'undefined' ? EQUIPMENT : null);
  add(typeof STAFF !== 'undefined' ? STAFF : null);
  add(typeof COMPETITIONS !== 'undefined' ? COMPETITIONS : null);
  add(typeof ACHIEVEMENTS !== 'undefined' ? ACHIEVEMENTS : null);
  add(typeof GYM_CLASSES !== 'undefined' ? GYM_CLASSES : null);
  add(typeof CLASS_INSTRUCTORS !== 'undefined' ? CLASS_INSTRUCTORS : null);
  add(typeof MARKETING_CAMPAIGNS !== 'undefined' ? MARKETING_CAMPAIGNS : null);
  add(typeof RANDOM_EVENTS !== 'undefined' ? RANDOM_EVENTS : null);
  add(typeof DAILY_MISSIONS_POOL !== 'undefined' ? DAILY_MISSIONS_POOL : null);
  add(typeof DAILY_BONUS_REWARDS !== 'undefined' ? DAILY_BONUS_REWARDS : null);
  add(typeof SKILL_TREE !== 'undefined' ? SKILL_TREE : null);
  add(typeof GYM_ZONES !== 'undefined' ? GYM_ZONES : null);
  add(typeof NEIGHBORHOODS !== 'undefined' ? NEIGHBORHOODS : null);
  add(typeof VIP_MEMBERS !== 'undefined' ? VIP_MEMBERS : null);
  add(typeof TUTORIAL_STEPS !== 'undefined' ? TUTORIAL_STEPS : null);
  add(typeof SUPPLEMENTS !== 'undefined' ? SUPPLEMENTS : null);
  add(typeof FAME_SHOP !== 'undefined' ? FAME_SHOP : null);
  add(typeof RIVAL_GYMS !== 'undefined' ? RIVAL_GYMS : null);
  add(typeof CHAMPION_STAT_NAMES !== 'undefined' ? CHAMPION_STAT_NAMES : null);
  add(typeof CHAMPION_STAT_DESC !== 'undefined' ? CHAMPION_STAT_DESC : null);
  add(typeof CHAMPION_EQUIPMENT !== 'undefined' ? CHAMPION_EQUIPMENT : null);
  add(typeof GRAND_TOURNAMENTS !== 'undefined' ? GRAND_TOURNAMENTS : null);
  add(typeof GRAND_PREP_ITEMS !== 'undefined' ? GRAND_PREP_ITEMS : null);
  add(typeof OPP_PREP_ITEMS !== 'undefined' ? OPP_PREP_ITEMS : null);
  add(typeof OPPORTUNITIES !== 'undefined' ? OPPORTUNITIES : null);
  add(typeof PLAYER_TITLES !== 'undefined' ? PLAYER_TITLES : null);
  add(typeof GYM_THEMES !== 'undefined' ? GYM_THEMES : null);
  add(typeof GYM_DECORATIONS !== 'undefined' ? GYM_DECORATIONS : null);
  add(typeof TAB_WALKTHROUGHS !== 'undefined' ? TAB_WALKTHROUGHS : null);
  add(typeof WIKI_CONTENT !== 'undefined' ? WIKI_CONTENT : null);
  return r;
}

function initLocalization() {
  if (_i18nInitialized) return;
  _i18nInitialized = true;
  var roots = _i18nDataRoots();
  for (var i = 0; i < roots.length; i++) _walkNode(roots[i]);
}

// Re-resolve every bound data field to the current language (called on toggle).
function applyDataLang() {
  for (var i = 0; i < _i18nBindings.length; i++) {
    var b = _i18nBindings[i];
    b.parent[b.key] = _resolveBilingual(b.val);
  }
}

// ----- static HTML (index.html) -----
function applyStaticI18n() {
  var els = document.querySelectorAll('[data-i18n-es],[data-i18n-en]');
  for (var i = 0; i < els.length; i++) {
    var v = els[i].getAttribute('data-i18n-' + currentLang);
    if (v != null) els[i].textContent = v;
  }
  var ph = document.querySelectorAll('[data-i18n-ph-es],[data-i18n-ph-en]');
  for (var j = 0; j < ph.length; j++) {
    var pv = ph[j].getAttribute('data-i18n-ph-' + currentLang);
    if (pv != null) ph[j].setAttribute('placeholder', pv);
  }
  var tt = document.querySelectorAll('[data-i18n-title-es],[data-i18n-title-en]');
  for (var k = 0; k < tt.length; k++) {
    var tv = tt[k].getAttribute('data-i18n-title-' + currentLang);
    if (tv != null) tt[k].setAttribute('title', tv);
  }
  try { document.documentElement.setAttribute('lang', currentLang); } catch (e) {}
  updateLangToggleUI();
}

// ----- toggle button UI -----
function updateLangToggleUI() {
  var btns = document.querySelectorAll('.lang-toggle');
  for (var i = 0; i < btns.length; i++) {
    btns[i].textContent = '🌐 ' + currentLang.toUpperCase();
    btns[i].setAttribute('aria-label', currentLang === 'en' ? 'Switch language to Spanish' : 'Cambiar idioma a inglés');
    btns[i].setAttribute('title', currentLang === 'en' ? 'Language: English (click for Spanish)' : 'Idioma: Español (clic para inglés)');
  }
}

// ----- switch language -----
function setLanguage(lang) {
  if (lang !== 'es' && lang !== 'en') return;
  currentLang = lang;
  _langFromStorage = true;
  try { localStorage.setItem('ironEmpireLang', lang); } catch (e) {}
  if (typeof game !== 'undefined' && game) game.lang = lang;
  applyDataLang();
  if (typeof document !== 'undefined') applyStaticI18n();
  if (typeof game !== 'undefined' && game && game.started && typeof renderAll === 'function') {
    renderAll();
    if (typeof saveGame === 'function') saveGame();
  }
}

function toggleLanguage() { setLanguage(currentLang === 'en' ? 'es' : 'en'); }

// Adopt a language stored in a loaded save, but only if the browser hasn't already set a
// preference (localStorage wins). Call this from the load flow.
function applySavedLang() {
  if (_langFromStorage) return;
  if (typeof game !== 'undefined' && game && (game.lang === 'es' || game.lang === 'en') && game.lang !== currentLang) {
    currentLang = game.lang;
    applyDataLang();
    if (typeof document !== 'undefined') applyStaticI18n();
  }
}

// ----- boot -----
// i18n.js loads immediately after data.js, so the DATA constants already exist here.
initLocalization();

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyStaticI18n);
  } else {
    applyStaticI18n();
  }
}

// Node/tools export (harmless in browser)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { L: L, tx: tx, setLanguage: setLanguage, initLocalization: initLocalization, applyDataLang: applyDataLang, getLang: getLang };
}
