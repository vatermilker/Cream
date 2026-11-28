/* ===== v3 ===== */
/* ===================== v3 shell: logo, header, dock, inbox ===================== */
var V3 = {ic: {
  home: '<path d="M3 11 12 4l9 7v9h-6v-6H9v6H3z"/>',
  friends: '<circle cx="9" cy="8" r="3.5"/><circle cx="17" cy="9" r="2.5"/><path d="M2 20c0-4 3-6 7-6s7 2 7 6M16 14c3 0 6 1.5 6 5"/>',
  rewards: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM12 14v4M8 20h8M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3"/>',
  profile: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.5 3.5-7 8-7s8 2.5 8 7"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  chev: '<path d="M9 5l7 7-7 7"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.5 3.5-7 8-7s8 2.5 8 7"/>',
  swords: '<path d="M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2M9.5 17.5 21 6V3h-3L6.5 14.5M11 19l-6-6M8 16l-4 4M5 21l-2-2"/>',
  tank: '<rect x="7" y="3" width="10" height="18" rx="4"/><path d="M7 14h10"/>',
  award: '<circle cx="12" cy="9" r="6"/><path d="M8.5 13.5 7 22l5-3 5 3-1.5-8.5"/>',
  drop: '<path d="M12 3c3 4 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 3-7 6-11z"/>',
  flame: '<path d="M12 22c4 0 7-3 7-7 0-4-3-6-4-10-2 2-3 4-3 6-1-1-2-2-2-4-2 2-4 5-4 8 0 4 3 7 6 7z"/>',
  star: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',
  locker: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M12 3v18M9 11v2M15 11v2"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/>'
}};
function v3i(k, s) { return '<svg viewBox="0 0 24 24" width="' + (s || 20) + '" height="' + (s || 20) + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (V3.ic[k] || '') + '</svg>'; }
var V3N = 0;
function v3grad(p) {
  return '<defs><linearGradient id="' + p + 'c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".32" stop-color="#c3c7cf"/><stop offset=".5" stop-color="#3b3e45"/><stop offset=".68" stop-color="#dfe2e7"/><stop offset="1" stop-color="#8a8f98"/></linearGradient>' +
    '<linearGradient id="' + p + 'v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#b9bdc5"/><stop offset=".55" stop-color="#4a4d55"/><stop offset="1" stop-color="#e6e8ec"/></linearGradient>' +
    '<linearGradient id="' + p + 'r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd0da"/><stop offset=".28" stop-color="#ff4d73"/><stop offset=".55" stop-color="#a50e33"/><stop offset=".74" stop-color="#ff6b88"/><stop offset="1" stop-color="#6a0a1f"/></linearGradient>' +
    '<radialGradient id="' + p + 'g" cx=".25" cy=".15" r="1.1"><stop offset="0" stop-color="#4a0c1e"/><stop offset=".5" stop-color="#14060a"/><stop offset="1" stop-color="#050507"/></radialGradient></defs>';
}
var V3DROP = 'M80 22 C80 22 38 66 38 99 A42 42 0 0 0 122 99 C122 66 80 22 80 22 Z';
/* mark 1a: chrome drop-C on card red */
function v3mark(sz) {
  var p = 'vm' + (++V3N);
  return '<svg viewBox="0 0 160 160" width="' + sz + '" height="' + sz + '" aria-hidden="true">' + v3grad(p) + '<rect width="160" height="160" rx="36" fill="url(#' + p + 'g)"/><rect x="1.5" y="1.5" width="157" height="157" rx="35" fill="none" stroke="url(#' + p + 'c)" stroke-width="3" opacity=".85"/><path d="' + V3DROP + '" fill="none" stroke="url(#' + p + 'c)" stroke-width="17" stroke-linecap="round" stroke-linejoin="round" pathLength="100" stroke-dasharray="71 21 8"/></svg>';
}
/* plate Ea: chrome rim, card red inside, metal red drop-C close to the letters */
function v3plate(cls) {
  var p = 'vp' + (++V3N);
  return '<svg class="' + (cls || 'v3plate') + '" viewBox="0 0 420 106" role="img" aria-label="Creamer">' + v3grad(p) +
    '<rect x="2" y="2" width="416" height="102" rx="51" fill="url(#' + p + 'c)"/><rect x="8" y="8" width="404" height="90" rx="45" fill="url(#' + p + 'g)"/><rect x="8" y="8" width="404" height="40" rx="20" fill="#fff" opacity=".05"/>' +
    '<g transform="translate(30 10) scale(.54)"><path d="' + V3DROP + '" fill="none" stroke="#000" stroke-width="22" stroke-linecap="round" stroke-linejoin="round" pathLength="100" stroke-dasharray="71 21 8" transform="translate(0 4)" opacity=".55"/><path d="' + V3DROP + '" fill="none" stroke="url(#' + p + 'c)" stroke-width="22" stroke-linecap="round" stroke-linejoin="round" pathLength="100" stroke-dasharray="71 21 8"/></g>' +
    '<text x="104" y="84" textLength="282" lengthAdjust="spacingAndGlyphs" style="font-family:\'Bebas Neue\',sans-serif;font-size:82px" fill="url(#' + p + 'v)">REAMER</text></svg>';
}
function v3av(n, s) { var d = String((n && (nickOf(n) || dispOf(n))) || n || '?'); return '<span class="v3av" style="width:' + s + 'px;height:' + s + 'px;font-size:' + Math.round(s * .48) + 'px"><i>' + esc(d.charAt(0).toUpperCase()) + '</i></span>'; }
function v3avL(L, s) { return '<span class="v3av" style="width:' + s + 'px;height:' + s + 'px;font-size:' + Math.round(s * .48) + 'px"><i>' + esc(String(L || '?').charAt(0).toUpperCase()) + '</i></span>'; }
function v3tank(lv, w, h, big, small) { return '<div class="v3tk">' + frTank(lv, true, w, h) + '<div class="v3tkl"><b>' + big + '</b>' + (small ? '<span>' + small + '</span>' : '') + '</div></div>'; }
function v3since(t, secs) {
  if (!t) return '–';
  var s = Math.max(0, Math.floor((Date.now() - t) / 1000)), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
  var main = d ? d + 'D ' + h + 'H ' + m + 'M' : h ? h + 'H ' + m + 'M' : m + 'M';
  return main + (secs ? '<small>' + pad(x) + '</small>' : '');
}
function v3ago(t) { var m = Math.max(0, Math.floor((Date.now() - t) / 60000)); return m < 1 ? 'now' : m < 60 ? m + 'm' : m < 1440 ? Math.floor(m / 60) + 'h' : m < 10080 ? Math.floor(m / 1440) + 'd' : fmtDate(t); }

/* ---------- logo symbol (#lg) used on landing, boot and more ---------- */
(function () {
  var sym = document.getElementById('lg'); if (!sym) return;
  var p = 'vls';
  sym.innerHTML = v3grad(p) + '<rect width="160" height="160" rx="36" fill="url(#' + p + 'g)"/><rect x="1.5" y="1.5" width="157" height="157" rx="35" fill="none" stroke="url(#' + p + 'c)" stroke-width="3" opacity=".85"/><path d="' + V3DROP + '" fill="none" stroke="url(#' + p + 'c)" stroke-width="17" stroke-linecap="round" stroke-linejoin="round" pathLength="100" stroke-dasharray="71 21 8"/>';
})();

/* ---------- header ---------- */
(function () {
  var hd = document.querySelector('.wrap>header'); if (!hd) return;
  hd.classList.add('v3h');
  hd.querySelector('h1').innerHTML = v3plate();
  var bell = document.createElement('button'); bell.type = 'button'; bell.id = 'bell'; bell.className = 'gear'; bell.setAttribute('aria-label', 'Inbox');
  bell.innerHTML = v3i('bell', 21) + '<b class="bdg" hidden></b>';
  var gear = $('gear'); gear.parentNode.insertBefore(bell, gear);
  gear.innerHTML = v3i('gear', 21);
  bell.addEventListener('click', ibOpen);
})();

/* ---------- dock ---------- */
(function () {
  var nav = document.querySelector('nav.tabs'); if (!nav) return;
  nav.classList.add('v3dock');
  var dk = document.createElement('div'); dk.className = 'dk';
  var pill = document.createElement('span'); pill.className = 'dkp'; dk.appendChild(pill);
  [['tHome', 'home', 'Home'], ['tFriends', 'friends', 'Friends'], ['tRewards', 'rewards', 'Rewards'], ['tProfile', 'profile', 'Profile']].forEach(function (x) {
    var b = $(x[0]); if (!b) return;
    var nb = b.querySelector('.nb');
    b.innerHTML = v3i(x[1], 21) + '<span class="dkl">' + x[2] + '</span>'; if (nb) b.appendChild(nb);
    b.setAttribute('aria-label', x[2]);
    dk.appendChild(b);
  });
  var st = $('tStats'); if (st) { st.hidden = true; dk.appendChild(st); }
  nav.innerHTML = ''; nav.appendChild(dk);
  window.addEventListener('resize', dockSync);
})();
function dockSync() {
  var dk = document.querySelector('nav.v3dock .dk'); if (!dk) return;
  var pill = dk.querySelector('.dkp'), on = dk.querySelector('button[aria-pressed="true"]:not([hidden])');
  if (!on || !dk.offsetWidth) { pill.style.opacity = '0'; return; }
  pill.style.opacity = '1'; pill.style.width = on.offsetWidth + 'px'; pill.style.transform = 'translateX(' + on.offsetLeft + 'px)';
}
tab = function (v) {
  if (GUEST && (v === 'friends' || v === 'rewards')) { openJoin(); return; }
  try { localStorage.setItem('creamer:tab', v === 'stats' || v === 'entries' ? 'profile' : v); } catch (e) {}
  ['home', 'entries', 'stats', 'friends', 'rewards', 'profile'].forEach(function (k) { $(k + 'View').hidden = k !== v; });
  var nk = v === 'entries' || v === 'stats' ? 'profile' : v;
  [['tHome', 'home'], ['tFriends', 'friends'], ['tRewards', 'rewards'], ['tProfile', 'profile']].forEach(function (x) { var b = $(x[0]); if (b) b.setAttribute('aria-pressed', x[1] === nk ? 'true' : 'false'); });
  if (v === 'entries') renderEntries();
  if (v === 'stats') { try { v3Stats(); } catch (e) { console.warn(e); } }
  if (v === 'rewards') { try { renderRewards(); } catch (e) { console.warn(e); } }
  window.scrollTo(0, 0);
  requestAnimationFrame(dockSync);
};
$('enBack').addEventListener('click', function (e) { e.stopImmediatePropagation(); tab('stats'); }, true);
(function () { var o = appShow; appShow = function (on) { var r = o.apply(this, arguments); requestAnimationFrame(dockSync); return r; }; })();

/* ---------- no more pop-ups: notifications go to the inbox ---------- */
var INB = [], INBU = '', INBGO = {};
function inbKey() { return ukey('inbox'); }
function inbLoad() { if (INBU === uid) return; INBU = uid; INBGO = {}; try { INB = JSON.parse(localStorage.getItem(inbKey()) || '[]') || []; } catch (e) { INB = []; } }
function inbSave() { try { localStorage.setItem(inbKey(), JSON.stringify(INB.slice(0, 80))); } catch (e) {} }
function inbKind(id, title) {
  id = String(id || ''); title = String(title || '');
  if (/^(bd|aw)[:]|award/i.test(id + ' ' + title)) return 'award';
  if (/^(du|da)[:]|duel/i.test(id + ' ' + title)) return 'duel';
  if (/^crew|tank/i.test(id + ' ' + title)) return 'tank';
  if (/^(rq|fa|fr)[:]|friend/i.test(id + ' ' + title)) return 'friend';
  if (/^(st|sk)$|streak/i.test(id + ' ' + title)) return 'streak';
  return 'star';
}
function inbClean(s) { return String(s || '').replace(/\s*\+?\d+\s*LDs?\b[^.]*\.?/gi, '').replace(/\bLDs?\b/g, '').replace(/\s{2,}/g, ' ').trim(); }
notify = function (o) {
  if (!uid || !o || !o.title) return;
  inbLoad();
  var id = o.id ? String(o.id) : 'n' + Date.now() + Math.random().toString(36).slice(2, 5);
  if (id === 'cl' || id === 'wk' || id === 'dd' || id === 'lv' || id === 'lg') return;
  var title = inbClean(o.title), text = inbClean(o.text).replace(/\s*Tap to (see|review) it\.?/i, '');
  if (!title) return;
  var ex = INB.filter(function (x) { return x.id === id; })[0];
  if (ex && ex.title === title && Date.now() - ex.t < 6 * 3600000) { if (o.go) INBGO[id] = o.go; return; }
  INB = INB.filter(function (x) { return x.id !== id; });
  INB.unshift({id: id, t: Date.now(), title: title, text: text, k: inbKind(id, o.title), rd: false});
  if (o.go) INBGO[id] = o.go;
  inbSave(); bellSync();
  if (!$('ibx').hidden) ibRender();
};
clearN = function () {};
fxQueue = function () {};
(function () {
  var o = toast; toast = function (m) {
    m = String(m || '').replace(/(^|\s·\s)?\+?\d+ LDs/g, '').replace(/Daily LD limit reached/g, '').replace(/^\s*·\s*|\s*·\s*$/g, '').replace(/\s·\s\s·\s/g, ' · ').trim();
    if (!m || /LD/.test(m) || /^Started\. It counts live/.test(m)) return;
    o(m);
  };
})();
function ibNeeds() {
  var out = [];
  if (!uid || GUEST) return out;
  (CLOUD ? SOC.inc : []).forEach(function (r) { out.push({k: 'friend', t: (r.display_name || '@' + r.username) + ' wants to be friends', s: '@' + r.username, bt: '<button type="button" class="go" data-ib="fra" data-v="' + esc(String(r.id)) + '">Accept</button><button type="button" data-ib="frd" data-v="' + esc(String(r.id)) + '">Decline</button>'}); });
  (G.du || []).filter(function (d) { return !d.done && d.pend === 'in'; }).forEach(function (d) { out.push({k: 'duel', t: fn(d.f) + ' challenges you', s: DS[d.st][0] + ' · ' + durTxt(d), bt: CLOUD ? '<button type="button" class="go" data-ib="dua" data-v="' + d.cid + '">Accept</button><button type="button" data-ib="dud" data-v="' + d.cid + '">Decline</button>' : ''}); });
  ((typeof CREWS !== 'undefined' && CREWS.inv) || []).forEach(function (x) { out.push({k: 'tank', t: 'Join the tank ' + x.name, s: (x.from ? fn(x.from) + ' invited you · ' : '') + x.cnt + (x.cnt === 1 ? ' member' : ' members'), bt: '<button type="button" class="go" data-ib="cra" data-v="' + x.id + '">Join</button><button type="button" data-ib="crd" data-v="' + x.id + '">Decline</button>'}); });
  return out;
}
function ibWaiting() {
  var out = [];
  if (!uid || GUEST) return out;
  (CLOUD ? SOC.out : []).forEach(function (r) { out.push({k: 'friend', t: 'Friend request to @' + r.username, s: 'Waiting for them to accept', bt: '<button type="button" data-ib="frc" data-v="' + esc(String(r.id)) + '">Cancel</button>'}); });
  (G.du || []).filter(function (d) { return !d.done && d.pend === 'out'; }).forEach(function (d) { out.push({k: 'duel', t: 'Duel with ' + fn(d.f), s: DS[d.st][0] + ' · ' + durTxt(d) + ' · waiting', bt: CLOUD ? '<button type="button" data-ib="duc" data-v="' + d.cid + '">Cancel</button>' : ''}); });
  return out;
}
function bellSync() {
  var b = $('bell'); if (!b) return;
  inbLoad();
  var n = ibNeeds().length + INB.filter(function (x) { return !x.rd; }).length, bd = b.querySelector('.bdg');
  bd.hidden = !n; bd.textContent = n > 9 ? '9+' : n;
  b.setAttribute('aria-label', n ? 'Inbox, ' + n + ' new' : 'Inbox');
  b.hidden = !uid || GUEST;
}
function ibRow(x, st) {
  return '<div class="ibi"><span class="ibic"><span>' + v3i(x.k === 'friend' ? 'user' : x.k === 'duel' ? 'swords' : x.k === 'tank' ? 'tank' : x.k === 'award' ? 'award' : x.k === 'streak' ? 'flame' : 'star', 20) + '</span></span><span class="ibt"><b>' + esc(x.t) + '</b>' + (x.s ? '<small>' + esc(x.s) + '</small>' : '') + '</span>' + (x.bt ? '<span class="ibbt">' + x.bt + '</span>' : '<span class="ibst ' + st + '">' + (st === 'p' ? 'Pending' : 'Done') + '</span>') + '</div>';
}
function ibRender() {
  inbLoad();
  var nd = ibNeeds(), wt = ibWaiting(), h = '';
  h += '<div class="v3sec"><span class="v3k">Needs you</span><small>' + nd.length + '</small></div>';
  h += '<div class="v3card ibl">' + (nd.length ? nd.map(function (x) { return ibRow(x, 'p'); }).join('') : '<div class="ibempty">Nothing to answer. You are all caught up.</div>') + '</div>';
  if (wt.length) h += '<div class="v3sec"><span class="v3k">Waiting on them</span><small>' + wt.length + '</small></div><div class="v3card ibl">' + wt.map(function (x) { return ibRow(x, 'p'); }).join('') + '</div>';
  h += '<div class="v3sec"><span class="v3k">Updates</span><small>' + (INB.length ? 'tap one to open it' : '') + '</small></div>';
  h += '<div class="v3card ibl">' + (INB.length ? INB.slice(0, 50).map(function (x) {
    return '<button type="button" class="ibi' + (x.rd ? ' rd' : '') + '" data-ibgo="' + esc(x.id) + '"><span class="ibic"><span>' + v3i(x.k === 'friend' ? 'user' : x.k === 'duel' ? 'swords' : x.k === 'tank' ? 'tank' : x.k === 'award' ? 'award' : x.k === 'streak' ? 'flame' : 'star', 20) + '</span></span><span class="ibt"><b>' + esc(x.title) + '</b>' + (x.text ? '<small>' + esc(x.text) + '</small>' : '') + '</span><span class="ibtm">' + v3ago(x.t) + (x.rd ? '' : '<i class="ibdot"></i>') + '</span></button>';
  }).join('') : '<div class="ibempty">New awards, finished duels, filled tanks and friend news show up here.</div>') + '</div>';
  $('ibBody').innerHTML = h;
}
function ibOpen() { if (!uid) return; ibRender(); $('ibx').hidden = false; document.documentElement.classList.add('awlock'); setTimeout(function () { INB.forEach(function (x) { x.rd = true; }); inbSave(); bellSync(); }, 1200); }
function ibClose() { $('ibx').hidden = true; document.documentElement.classList.remove('awlock'); INB.forEach(function (x) { x.rd = true; }); inbSave(); bellSync(); }
(function () {
  var d = document.createElement('div'); d.id = 'ibx'; d.hidden = true; d.className = 'v3'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Inbox');
  d.innerHTML = '<div class="ibs"><div class="ibg"></div><div class="ibhd"><span class="v3big">INBOX</span><button type="button" class="ibx" id="ibX" aria-label="Close">' + v3i('x', 18) + '</button></div><div id="ibBody" style="display:flex;flex-direction:column;gap:10px"></div></div>';
  document.body.appendChild(d);
  d.addEventListener('click', function (e) {
    if (e.target === d) { ibClose(); return; }
    var b = e.target.closest ? e.target.closest('button') : null; if (!b) return;
    if (b.id === 'ibX') { ibClose(); return; }
    var go = b.getAttribute('data-ibgo');
    if (go) { var f = INBGO[go], it = INB.filter(function (x) { return x.id === go; })[0]; ibClose(); if (f) { try { f(); } catch (er) {} } else if (it) { if (it.k === 'award') goTab('rewards'); else if (it.k === 'duel' || it.k === 'tank' || it.k === 'friend') goTab('friends'); } return; }
    var a = b.getAttribute('data-ib'), v = b.getAttribute('data-v'), done = function () { return refreshSocial().then(function () { render(); ibRender(); bellSync(); }); };
    if (!a) return;
    b.disabled = true;
    if (a === 'fra') { var rr = SOC.inc.filter(function (x) { return String(x.id) === v; })[0]; if (rr) MINE[rr.username] = 1; sb.rpc('respond_friend', {from_id: v, accept: true}).then(done); }
    else if (a === 'frd') sb.rpc('respond_friend', {from_id: v, accept: false}).then(done);
    else if (a === 'frc') sb.rpc('remove_friend', {other: v}).then(done);
    else if (a === 'dua') sb.rpc('respond_duel', {duel_id: +v, accept: true}).then(done);
    else if (a === 'dud') sb.rpc('respond_duel', {duel_id: +v, accept: false}).then(done);
    else if (a === 'duc') { MINEC[v] = 1; sb.rpc('cancel_duel', {duel_id: +v}).then(done); }
    else if (a === 'cra' || a === 'crd') { cxRespond(v, a === 'cra'); setTimeout(function () { ibRender(); bellSync(); }, 900); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !d.hidden) ibClose(); });
})();
updateBadge = function () { bellSync(); };
(function () { var o = render; render = function () { var r = o.apply(this, arguments); try { bellSync(); } catch (e) {} requestAnimationFrame(dockSync); return r; }; })();
/* locker liquid colour also tints your own tanks */
(function () {
  var o = applyEq; applyEq = function () {
    var r = o.apply(this, arguments), sl = SMAP[eqOf('slime')], de = document.documentElement.style;
    if (!sl || sl.id === 'sl_white') { de.removeProperty('--tkLiq'); de.removeProperty('--tkTop'); }
    else { var g = /gradient/.test(sl.b) ? sl.b : 'linear-gradient(180deg,' + sl.c + ',' + sl.e + ')'; de.setProperty('--tkLiq', g); de.setProperty('--tkTop', sl.c || '#fff'); }
    return r;
  };
})();

