
var AKEY = 'creamlog:age18';
/* Supabase connection. The publishable key is meant to be public. Never put a service_role key here. */
var CFG = {url: 'https://olorelgffrbkuabtzahh.supabase.co', key: 'sb_publishable_17_12idPw9GIRGWuv7ndcA_4n3juC8l'};
var sb = null, CLOUD = false, CLOUDFAIL = false, CUSER = null, FR = {}, SOC = {inc: [], out: []}, SOCIAL_OK = false, synced = {}, syncing = false, again = false, profT = 0, profErr = 0, soErr = 0, loadingUser = false, recovering = false;
try {
  if (CFG.url && CFG.key) { if (window.supabase && window.supabase.createClient) { sb = window.supabase.createClient(CFG.url, CFG.key); CLOUD = true; } else CLOUDFAIL = true; }
} catch (e) { CLOUDFAIL = true; }
var uid = '', ACC = {};
var DEF_P = {name: '', pub: true, discover: true, bio: ''}, DEF_S = {theme: 'dark', dRate: 5, dLen: 10, dRel: true, fx: true, pop: true, nt: true, tank: 24, snd: false, hap: true, tilt: false, wipe: true, h24: true, w: {k: 'load', s: '', p: ''}, tags: []};
function newG() { return {dset: {}, fz: 0, fd: {}, st: {}, lg: null, du: [], lost: 0, pick: null, bonus: 0, spent: 0, claimed: {}, owned: {}, eq: {theme: 'strawberry', splash: 'default', title: 't_none', fx: 'none'}, boosts: []}; }
var E = [], F = [], P = Object.assign({}, DEF_P), S = Object.assign({}, DEF_S), G = newG(), relV = true, histAll = false, tTimer, selTags = [], entFilter = '', entSort = 'new', entMax = 50, delArm = '', delT;
function ukey(n, u) { return 'creamer:u:' + (u || uid) + ':' + n; }
function rd(n, def, u) { try { var v = localStorage.getItem(ukey(n, u)); return v ? JSON.parse(v) : def; } catch (e) { return def; } }
function wr(n, v) { if (!uid) return; try { localStorage.setItem(ukey(n), JSON.stringify(v)); } catch (e) {} }
function saveE() { if (CLOUD) cloudSyncEntries(); else wr('loads', E); }
function saveP() { if (CLOUD) queueProf(); else wr('profile', P); }
function saveF() { if (!CLOUD) wr('friends', F); }
function saveS() { if (CLOUD) queueProf(); else wr('settings', S); }
function loadAcc() { try { ACC = JSON.parse(localStorage.getItem('creamer:accounts') || '{}'); } catch (e) { ACC = {}; } }
var GUEST = false, CLOUD_REAL = CLOUD, JOINB = 100;
function saveAcc() { try { var c = Object.assign({}, ACC); delete c.guest; localStorage.setItem('creamer:accounts', JSON.stringify(c)); } catch (e) {} }
var SEED = {soft_harbor: {n: 34, d: 60, bio: 'Night shifts and slow mornings.'}, quiet_fox: {n: 18, d: 60, bio: 'Keeping it simple.'}, dusk_wren: {n: 52, d: 75, bio: 'Here for the badges.'}}, DEMO = {}, openF = '';
function rng(a) { return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/* Made-up sessions for the three sample users. Real friends come from the backend later. */
function demoFor(name) {
  var hk = Math.floor(Date.now() / 3600000), cc = DEMO[name];
  if (cc && cc.hk === hk) return cc.list;
  var seed = 0, i; for (i = 0; i < name.length; i++) seed = (seed * 31 + name.charCodeAt(i)) | 0;
  var cfg = SEED[name], rate = cfg.n / cfg.d, out = [], now = Date.now(), today = dstart(now), id = 0;
  for (var d = cfg.d; d >= 0; d--) {
    var dt = new Date(today); dt.setDate(dt.getDate() - d);
    var r = rng(seed ^ Math.imul(Math.floor(dt.getTime() / 86400000), -1640531535)), k = (r() < rate ? 1 : 0) + (r() < rate * 0.3 ? 1 : 0);
    for (var j = 0; j < k; j++) {
      var hr = Math.floor(r() * 24), mi = Math.floor(r() * 60), dur = 3 + Math.floor(r() * r() * 50), rt = Math.min(10, 3 + Math.floor(r() * 8)), rl = r() < 0.75;
      var e0 = new Date(dt); e0.setHours(hr, mi, 0, 0); var end = e0.getTime() + dur * 60000;
      if (end > now) continue;
      out.push({id: id++, t: end, from: hm(new Date(end - dur * 60000)), to: hm(new Date(end)), dur: dur, rate: rt, rel: rl});
    }
  }
  DEMO[name] = {hk: hk, list: out}; return out;
}
var RESERVED = ['admin', 'support', 'creamer', 'moderator', 'system', 'root'];
/* All account/user lookups go through api and ACC. These are what the Supabase backend replaces. */
var api = {
  isTaken: function (n) { if (SEED[n]) return true; for (var k in ACC) if (ACC[k].username === n) return true; return false; },
  find: function (n, forAdd) {
    if (CLOUD) { var f = FR[n]; return f ? {entries: f.entries, bio: f.bio, priv: f.priv, dn: f.dn || '', pins: f.pins || [], th: f.th || 0} : null; }
    if (SEED[n]) return {entries: demoFor(n), bio: SEED[n].bio, priv: false};
    for (var k in ACC) if (ACC[k].username === n) {
      if (k === uid) return null;
      var pr = rd('profile', {}, k);
      if (forAdd && pr.discover === false) return null;
      return {entries: pr.pub ? rd('loads', [], k) : [], bio: pr.bio || '', priv: !pr.pub, dn: pr.dname || '', pins: pr.pind || [], th: +(rd('settings', {}, k).tank) || 0};
    }
    return null;
  }
};
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }
function rnd() { var a = new Uint8Array(8); if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(a); else for (var i = 0; i < 8; i++) a[i] = Math.floor(Math.random() * 256); return Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
function hashPw(salt, pw) {
  var s = salt + ':' + pw;
  if (window.crypto && crypto.subtle && window.TextEncoder) return crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then(function (b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); });
  var hh = 5381; for (var i = 0; i < s.length; i++) hh = ((hh << 5) + hh + s.charCodeAt(i)) | 0;
  return Promise.resolve(String(hh));
}
function ft(s) { if (S.h24 !== false) return s; var q = s.split(':'), hr = +q[0]; return ((hr % 12) || 12) + ':' + q[1] + (hr < 12 ? ' AM' : ' PM'); }
function $(id) { return document.getElementById(id); }
function pad(n) { return (n < 10 ? '0' : '') + n; }
function hm(d) { return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
function dayKey(t) { var d = new Date(t); return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); }

function sinceLabel(t, ago) {
  var m = Math.floor(Math.max(0, Date.now() - t) / 60000);
  if (m < 1) return ago ? 'just now' : '0m';
  var d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60), mm = m % 60;
  return (d ? d + 'd ' : '') + (d || h ? h + 'h ' : '') + mm + 'm' + (ago ? ' ago' : '');
}
function lastOf(arr) { var m = null; arr.forEach(function (x) { if (!m || x.t > m.t) m = x; }); return m; }
function tick() {
  checkNotifs(); if (uid) { renderFriendLists(false); tankShow(); evTick(); if (CLOUD && Date.now() - crewAt > 120000) crewLoad().then(renderCrew); }
  var els = document.querySelectorAll('[data-since]');
  for (var i = 0; i < els.length; i++) { var tx = sinceLabel(+els[i].getAttribute('data-since'), els[i].hasAttribute('data-ago')); if (els[i].hasAttribute('data-short')) tx = shortSince(tx); if (els[i].id === 'hSince') odoSet(els[i], tx); else els[i].textContent = tx; }
}
function sinceCell(u) {
  if (!u) return '<span class="empty">unavailable</span>';
  if (u.priv) return '<span class="empty">private</span>';
  var l = lastOf(u.entries);
  return l ? '<b data-since="' + l.t + '" data-ago="1">' + sinceLabel(l.t, true) + '</b>' : '<span class="empty">no loads yet</span>';
}
var fMoreOn = false, fAllOn = false;
function friendDetail(u) {
  var es = u.entries || [], rel = es.filter(function (x) { return x.rel; }), ll = lastOf(rel), le = lastOf(es), rs = 0;
  es.forEach(function (x) { rs += x.rate; });
  var lvF = tankOf(es, u.th);
  var top = '<div class="ftk fxwrap">' + frTank(lvF, false, 74, 118) + '<span>' + Math.floor(lvF * 100) + '%</span></div><div class="fbig">' + (ll ? '<b data-since="' + ll.t + '">' + sinceLabel(ll.t, false) + '</b>' : '<b class="fz">No loads yet</b>') + '</div>' +
    (le ? '<p class="sub fls">Last session ' + spanTxt(le, false) + ' · ' + fmtMin(le.dur) + ' · ' + le.rate + '/10 · ' + (le.rel ? 'load' : 'not released') + '</p>' : '') +
    '';
  var st = curStreak(es);
  var tiles = '<div class="tiles">' + tile(es.length, 'sessions') + tile(rel.length, 'loads') + tile(es.length ? (rs / es.length).toFixed(1) : '–', 'avg rating') + tile(st + (st === 1 ? ' day' : ' days'), 'streak') + '</div>';
  var hm = '', tmp = document.createElement('div'); tmp.innerHTML = statsHtml(es, false);
  Array.prototype.forEach.call(tmp.children, function (c) { var h = c.querySelector('h2'); if (h && h.textContent === 'Last 35 days') hm = c.outerHTML; });
  var nd = canNudge(openF) ? '<button type="button" class="go fnud" data-nudge="' + esc(openF) + '">' + rIc('drop', 20) + 'Nudge ' + esc(fn(openF)) + '</button>' : (S.nudged && S.nudged[openF] === ymd(new Date()) ? '<p class="note fnudn">Nudged today. You can nudge again tomorrow.</p>' : '');
  var act = '<div class="span2 fact">' + nd + '<button type="button" class="go" id="fDuel">Challenge to a duel</button><button type="button" id="fAll" aria-expanded="' + fAllOn + '">' + (fAllOn ? 'Hide all stats' : 'All stats') + '</button></div>';
  var all = fAllOn ? tmp.innerHTML.replace('class="card span2 hero"', 'class="card span2"') : '';
  return card(' span2 hero', 'Since last load', top + tiles) + hm + act + all;
}
function renderFriendView() {
  var det = openF && F.indexOf(openF) >= 0;
  if (!det) openF = '';
  $('fList').hidden = !!det; $('fDetail').hidden = !det;
  if (det) {
    var u = api.find(openF), body;
    if (!u) body = card('', 'Unavailable', '<p class="empty">This user is no longer available.</p>');
    else if (u.priv) body = card('', 'Private profile', '<p class="empty">' + esc(fn(openF)) + ' keeps their stats private.</p>');
    else body = friendDetail(u);
    $('fName').innerHTML = fnH(openF); if (document.activeElement !== $('fNick')) $('fNick').value = nickOf(openF); $('fAv').innerHTML = avatar(openF, false);
    var ub = u && !u.priv ? u.bio : (u && u.bio);
    $('fBody').innerHTML = (ub ? '<blockquote class="fbiob">' + esc(ub) + '</blockquote>' : '') + '<div class="fmore"><button type="button" id="fMute">' + (S.muteN && S.muteN[openF] ? 'Unmute their nudges' : 'Mute their nudges') + '</button><button type="button" id="fRemove">Remove friend</button></div><div class="sgrid">' + body + '</div>';
    $('fDetail').classList.toggle('more', fMoreOn); $('fMore').setAttribute('aria-expanded', String(fMoreOn));
  }
}
var fKey = '';
function friendSort() {
  var now = Date.now();
  return F.map(function (n) {
    var u = api.find(n), l = u && !u.priv ? lastOf((u.entries || []).filter(function (x) { return x.rel; })) : null;
    return {n: n, u: u, gap: !u || u.priv ? -1 : l ? now - l.t : Infinity};
  }).sort(function (a, b) { return a.gap === b.gap ? (a.n < b.n ? -1 : 1) : b.gap - a.gap; });
}
function gapLvl(g) { return g < 0 ? 'x' : g < 43200000 ? '0' : g < 259200000 ? '1' : '2'; }
function agoCell(f) {
  if (!f.u) return '<span class="ago lx">unavailable</span>';
  if (f.u.priv) return '<span class="ago lx">private</span>';
  var l = lastOf((f.u.entries || []).filter(function (x) { return x.rel; }));
  return l ? '<b class="ago l' + gapLvl(f.gap) + '" data-since="' + l.t + '" data-ago="1">' + sinceLabel(l.t, true) + '</b>' : '<span class="ago l2">no loads yet</span>';
}
var MTN = 0;
function shortSince(t) { return t.split(' ').slice(0, 2).join(' '); }
function tankOf(es, h) { var l = lastOf((es || []).filter(function (x) { return x.rel; })), ms = (+h > 0 ? +h : tankHrs()) * 3600000, el = l ? Date.now() - l.t : ms; return Math.max(0, Math.min(1, el / ms)); }
function miniTank(lv, big) {
  var id = 'mt' + (++MTN), W = 40, H = 66, ih = 58, y = 4 + ih * (1 - Math.min(lv, 0.9));
  return '<svg class="mtank' + (big ? ' big' : '') + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Tank ' + Math.floor(lv * 100) + '% full"><defs><clipPath id="' + id + '"><rect x="4" y="4" width="32" height="' + ih + '" rx="14"/></clipPath></defs>' +
    '<rect x="4" y="4" width="32" height="' + ih + '" rx="14" class="mtg"/>' +
    (lv > 0 ? '<g clip-path="url(#' + id + ')"><path class="mtl mtw" d="M-40 ' + (y + 1.5).toFixed(1) + ' Q-30 ' + (y - 1.5).toFixed(1) + ' -20 ' + (y + 1.5).toFixed(1) + ' T0 ' + (y + 1.5).toFixed(1) + ' T20 ' + (y + 1.5).toFixed(1) + ' T40 ' + (y + 1.5).toFixed(1) + ' T60 ' + (y + 1.5).toFixed(1) + ' T80 ' + (y + 1.5).toFixed(1) + ' V70 H-40Z"/></g>' : '') +
    '<rect x="4" y="4" width="32" height="' + ih + '" rx="14" class="mto"/></svg>';
}
function friendRow(f) {
  var nm = '<span class="frn"><b>' + esc(fn(f.n)) + '</b>' + ((nickOf(f.n) || dispOf(f.n)) ? '<small>@' + esc(f.n) + '</small>' : '') + (f.u && f.u.bio ? '<small class="frbio">' + esc(f.u.bio) + '</small>' : '') + '</span>';
  var right;
  if (!f.u) right = '<span class="frq">unavailable</span>';
  else if (f.u.priv) right = '<span class="frq">private</span>';
  else { var l = lastOf((f.u.entries || []).filter(function (x) { return x.rel; })); right = l ? '<b data-short data-since="' + l.t + '">' + shortSince(sinceLabel(l.t, false)) + '</b>' : '<span class="frq">no loads yet</span>'; }
  return avatar(f.n) + nm + '<span class="frt">' + (gapLvl(f.gap) === '2' ? '<i class="frdot" aria-label="3 days or more"></i>' : '') + right + (f.u && !f.u.priv ? miniTank(tankOf(f.u.entries, f.u.th)) : '') + '</span>';
}
function friendCard(f) {
  var top = '<span class="frh">' + avatar(f.n) + '<span class="frn"><b>' + fnH(f.n) + '</b></span><i class="frgo" aria-hidden="true">&#8250;</i></span>';
  if (!f.u) return top + '<span class="frm">Unavailable</span>';
  if (f.u.priv) return top + '<span class="frm">Keeps their stats private</span>';
  var es = f.u.entries || [], ll = lastOf(es.filter(function (x) { return x.rel; })), le = lastOf(es);
  var big = ll ? '<span class="frbig" data-since="' + ll.t + '">' + sinceLabel(ll.t, false) + '</span><span class="frlab">since last load</span>' : '<span class="frbig fz">No loads yet</span>';
  var last = le ? '<span class="frl2"><span class="frlab">Last session</span><span>' + spanTxt(le, false) + '</span><span>' + fmtMin(le.dur) + ' · rating ' + le.rate + '/10 · ' + (le.rel ? 'load' : 'not released') + '</span></span>' : '<span class="frl2"><span>No sessions yet</span></span>';
  return top + '<span class="frmid">' + big + '</span>' + last;
}
function nickOf(n) { return (S.nick && S.nick[n]) || ''; }
function fn(n) { return nickOf(n) || '@' + n; }
function fnH(n) { var k = nickOf(n); return k ? esc(k) + ' <small class="un">@' + esc(n) + '</small>' : '@' + esc(n); }
function avatar(n, sm) {
  var h = 0; for (var i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) % 360;
  return '<i class="av' + (sm ? ' sm' : '') + '" style="background:hsl(' + (320 + h % 40) + ',58%,52%)">' + esc((nickOf(n) || n).charAt(0).toUpperCase()) + '</i>';
}
function renderFriendLists(force) {
  var list = friendSort(), key = list.map(function (f) { var le = f.u && !f.u.priv ? lastOf(f.u.entries || []) : null; return f.n + nickOf(f.n) + gapLvl(f.gap) + (f.gap === Infinity ? 'n' : '') + (le ? le.id + '' + le.t : '') + ':' + (f.u && !f.u.priv ? Math.floor(tankOf(f.u.entries) * 20) : '') + (canNudge(f.n) ? 'N' : ''); }).join(',') + '|' + Math.floor(tankOf(E) * 20);
  if (!force && key === fKey) return;
  fKey = key;
  $('frCount').textContent = F.length ? '(' + F.length + ')' : '';
  $('fEmpty').hidden = !!list.length; $('frCard').hidden = !list.length; $('cmpWrap').hidden = !list.length;
  var ml = lastOf(E.filter(function (x) { return x.rel; }));
  var me = '<li><div class="frr frme">' + avatar(P.name || 'me') + '<span class="frn"><b>You</b></span>' + '<span class="frt">' + (ml ? '<b data-short data-since="' + ml.t + '">' + shortSince(sinceLabel(ml.t, false)) + '</b>' : '<span class="frq">no loads yet</span>') + miniTank(tankOf(E)) + '</span>' + '</div></li>';
  $('fl').innerHTML = list.length ? me + list.map(function (f) {
    var cn = canNudge(f.n); return '<li' + (cn ? ' class="nud"' : '') + '><button class="frr g' + gapLvl(f.gap) + '" type="button" data-open="' + esc(f.n) + '">' + friendRow(f) + '</button>' + (cn ? '<button type="button" class="nudgeb" data-nudge="' + esc(f.n) + '">' + rIc('drop', 15) + 'Nudge</button>' : '') + '</li>';
  }).join('') : '';
  $('hf').innerHTML = list.length ? list.slice(0, 5).map(function (f) {
    return '<li><span class="nm">' + avatar(f.n, true) + '<b>' + fnH(f.n) + '</b></span>' + agoCell(f) + '</li>';
  }).join('') + (list.length > 5 ? '<li class="empty">+' + (list.length - 5) + ' more in the Friends tab</li>' : '') : '<li class="empty">No friends yet.</li><li class="empty"><button type="button" data-gotab="friends" data-addf="1">Add a friend</button></li>';
}
function spanTxt(x, yr) {
  var e = new Date(x.t), st = new Date(x.t - x.dur * 60000), o = yr ? {day: 'numeric', month: 'short', year: 'numeric'} : {day: 'numeric', month: 'short'};
  if (ymd(st) !== ymd(e)) return st.toLocaleDateString(undefined, o) + ' ' + ft(x.from) + ' → ' + e.toLocaleDateString(undefined, o) + ' ' + ft(x.to);
  return e.toLocaleDateString(undefined, o) + ' · ' + ft(x.from) + '–' + ft(x.to);
}
function entryRow(x, yr) {
  var d = new Date(x.t).toLocaleDateString(undefined, yr ? {day: 'numeric', month: 'short', year: 'numeric'} : {day: 'numeric', month: 'short'});
  var tg = x.tags && x.tags.length ? '<small class="tg">' + x.tags.map(esc).join(', ') + '</small>' : '';
  return '<li><span>' + spanTxt(x, yr) + '<small>' + fmtMin(x.dur) + ' · ' + (x.rel ? 'load' : 'not released') + '</small>' + tg + '</span><span class="rt" style="font-size:24px;font-weight:800">' + x.rate + '<i style="font-style:normal;font-size:13px;font-weight:600;opacity:.6">/10</i></span><button class="x ed" type="button" data-edit="' + x.id + '" aria-label="Edit session">edit</button><button class="x" type="button" data-id="' + x.id + '" aria-label="Delete session">' + (delArm === String(x.id) ? 'sure?' : 'delete') + '</button></li>';
}
function delClick(e) {
  var id = e.target.getAttribute && e.target.getAttribute('data-id'); if (!id) return;
  clearTimeout(delT);
  if (delArm === id) { delArm = ''; E = E.filter(function (x) { return String(x.id) !== id; }); saveE(); render(); return; }
  delArm = id; render();
  delT = setTimeout(function () { delArm = ''; render(); }, 3000);
}
function applyTheme() {
  var t = 'dark', m = document.querySelector('meta[name=theme-color]');
  document.documentElement.setAttribute('data-theme', t); if (m) m.setAttribute('content', '#08080b');
}
function render() {
  applyTheme();
  if (!uid) return;
  leagueSettle(); duelSettle();
  var rows = E.slice().sort(function (a, b) { return b.t - a.t; }).slice(0, histAll ? 20 : 5);
  $('hist').innerHTML = rows.length ? rows.map(entryRow).join('') : '<li class="empty">No sessions yet. Tap Log a session.</li>';
  if (!$('entriesView').hidden) renderEntries();
  var l = lastOf(E.filter(function (x) { return x.rel; })), hs = $('hSince');
  if (l) {
    hs.setAttribute('data-since', l.t); odoSet(hs, sinceLabel(l.t, false));
    $('hLast').textContent = 'Last load ' + (ymd(new Date(l.t - l.dur * 60000)) !== ymd(new Date(l.t)) ? spanTxt(l, false) : fmtDate(l.t) + ', ' + ft(l.from) + '–' + ft(l.to)) + ', rating ' + l.rate + '.';
  } else { hs.removeAttribute('data-since'); odoSet(hs, 'No loads yet'); $('hLast').textContent = E.length ? 'The timer starts when you log a session as released.' : 'Tap the button below to log your first session.'; }
  hs.classList.toggle('hz', !l);
  $('histMore').hidden = E.length <= 5; $('histMore').textContent = histAll ? 'Show less' : 'Show more';
  renderSettings(); balSet(totals().bal); updateBadge(); checkNotifs();
  renderHomeCh(); renderStreak(); renderLeague(); renderRequests(); renderDuels();
  renderFriendLists(true); runShow(); tankShow(); renderPin(); renderEvents(); evTick(); renderCrew();
  renderStats(); statsLoad();
  $('guestBar').hidden = !GUEST; $('gStat').hidden = GUEST;
  renderFriendView();
  applyEq();
  renderRewards();
  renderProfile();
}

function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function fmtMin(m) {
  if (m < 60) return m + ' min';
  var d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60), n = m % 60;
  return (d ? d + 'd ' : '') + (h ? h + 'h ' : '') + (n ? n + 'm' : '').replace(/ $/, '');
}
function span() {
  var now = new Date(), a = $('tf').value.split(':'), b = $('tt').value.split(':'), d1 = ($('td').value || '').split('-'), d2 = ($('te').value || '').split('-');
  if (!$('td').value || !$('te').value || a.length < 2 || b.length < 2 || d1.length < 3 || d2.length < 3) return {err: 'Fill in the start and end, date and time.'};
  var fr = new Date(+d1[0], +d1[1] - 1, +d1[2], +a[0], +a[1], 0, 0), to = new Date(+d2[0], +d2[1] - 1, +d2[2], +b[0], +b[1], 0, 0);
  if (isNaN(fr) || isNaN(to) || fr.getFullYear() < 2000 || to.getFullYear() < 2000) return {err: 'That date or time is not valid.'};
  if (fr - now > 60000) return {err: 'The start is in the future.'};
  if (to - now > 60000) return {err: 'The end is in the future.'};
  if (to <= fr) return {err: 'The end has to be after the start.'};
  var dur = Math.round((to - fr) / 60000);
  if (dur > 20160) return {err: 'The longest session is 14 days.'};
  return {to: to, fr: fr, dur: dur};
}
function showDur() {
  var s = span(), d = $('durV'); d.textContent = s.err ? s.err : 'Duration: ' + fmtMin(s.dur); d.classList.toggle('err', !!s.err);
  ['td', 'tf', 'te', 'tt'].forEach(function (k) { $(k).setAttribute('aria-invalid', s.err ? 'true' : 'false'); });
}
function setRel(v) {
  relV = v;
  Array.prototype.forEach.call($('rel').children, function (b) { b.setAttribute('aria-pressed', (b.getAttribute('data-v') === '1') === v ? 'true' : 'false'); });
}
function openM() {
  var now = new Date(), f = new Date(now - S.dLen * 60000);
  $('tt').value = hm(now); $('tf').value = hm(f); $('td').max = ymd(now); $('te').max = ymd(now); $('td').value = ymd(f); $('te').value = ymd(now);
  rtSet(''); setRel(S.dRel); showDur(); selTags = []; renderTagBox();
  clearTimeout($('ov')._t); $('ov').classList.remove('out'); $('ov').hidden = false; $('rtG').querySelector('button').focus();
}
function renderTagBox() {
  var tg = S.tags || [];
  $('tagLab').hidden = !tg.length; $('tagNone').hidden = tg.length > 0;
  $('tagBox').innerHTML = tg.map(function (t, i) { return '<button type="button" data-i="' + i + '" aria-pressed="' + (selTags.indexOf(t) >= 0) + '">' + esc(t) + '</button>'; }).join('');
}
$('tagBox').addEventListener('click', function (e) {
  var b = e.target.closest ? e.target.closest('button') : null; if (!b) return;
  var t = (S.tags || [])[+b.getAttribute('data-i')]; if (t === undefined) return;
  var k = selTags.indexOf(t); if (k >= 0) selTags.splice(k, 1); else selTags.push(t);
  renderTagBox();
});
function closeM() { var o = $('ov'); clearTimeout(o._t); if (FXON() && !o.hidden) { o.classList.add('out'); o._t = setTimeout(function () { o.hidden = true; o.classList.remove('out'); }, 230); } else o.hidden = true; fromRun = false; $('add').focus({preventScroll: true}); }

$('add').addEventListener('click', function () { if (!S.runHint) { S.runHint = 1; saveS(); $('runHint').hidden = true; } });
$('add').addEventListener('click', openM);
$('cancel').addEventListener('click', closeM);
var ovDown = false;
$('ov').addEventListener('pointerdown', function (e) { ovDown = e.target === $('ov'); });
$('ov').addEventListener('click', function (e) { if (e.target === $('ov') && ovDown) closeM(); ovDown = false; });
function rtSet(v) {
  $('rt').value = v; $('rtErr').hidden = true; $('rtG').classList.remove('need');
  Array.prototype.forEach.call($('rtG').children, function (b) { var on = b.getAttribute('data-r') === String(v); b.setAttribute('aria-checked', String(on)); b.tabIndex = on || (!v && b.getAttribute('data-r') === '1') ? 0 : -1; });
  $('rtV').textContent = v ? v + ' / 10' : 'Tap a number'; $('rtV').classList.toggle('set', !!v);
}
$('rtG').addEventListener('click', function (e) { var b = e.target.closest('[data-r]'); if (b) { rtSet(b.getAttribute('data-r')); buzz([8]); } });
$('rtG').addEventListener('keydown', function (e) { var v = +$('rt').value || 0, k = e.key; if (k === 'ArrowRight' || k === 'ArrowUp') v = Math.min(10, v + 1); else if (k === 'ArrowLeft' || k === 'ArrowDown') v = Math.max(1, v - 1); else return; e.preventDefault(); rtSet(v); $('rtG').querySelector('[data-r="' + v + '"]').focus(); });
$('tf').addEventListener('input', showDur);
$('tt').addEventListener('input', showDur);
$('td').addEventListener('input', function () { if ($('te').value && $('td').value && $('te').value < $('td').value) $('te').value = $('td').value; showDur(); });
$('te').addEventListener('input', showDur);
$('rel').addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-v]'); if (!b) return; var v = b.getAttribute('data-v'); setRel(v === '1'); });
$('save').addEventListener('click', function () {
  if (!$('rt').value) { $('rtErr').hidden = false; var g = $('rtG'); g.classList.remove('need'); void g.offsetWidth; g.classList.add('need'); g.scrollIntoView({block: 'center', behavior: 'smooth'}); buzz([30, 40, 30]); return; }
  var s = span(); showDur(); if (!s || s.err) return;
  var b0 = totals(), e0 = earnedSet();
  E.push({id: Date.now(), t: s.to.getTime(), from: hm(s.fr), to: hm(s.to), dur: s.dur, rate: +$('rt').value, rel: relV, tags: selTags.filter(function (t) { return (S.tags || []).indexOf(t) >= 0; })});
  if (relV) demoReacts(E[E.length - 1].t);
  var fxRel = relV, fxCream = S.fx && FXON() && (!relV || eqOf('pour') === 'po_sheet');
  if (fxCream && relV) TKHOLD = Date.now() + 3000;
  saveE(); var evg = evAward(E[E.length - 1]); if (fromRun) { runSet(0); fromRun = false; } render(); closeM();
  var b1 = totals(), e1 = earnedSet(), msg = [], nb = Object.keys(e1).filter(function (k) { return !e0[k]; });
  msg.push(b1.lp > b0.lp ? '+' + (b1.lp - b0.lp) + ' LDs' : 'Daily LD limit reached');
  if (evg) msg.push(evg);
  if (!notifOn()) {
    if (nb.length) msg.push('Award: ' + BMAP[nb[0]].n + (nb.length > 1 ? ' +' + (nb.length - 1) : ''));
  }
  toast(msg.join(' · ')); if (S.fx) { burst(G.eq.fx); if (!fxCream || !saveFx(fxRel)) { TKHOLD = 0; tankShow(); if (fxRel) splash('save'); } } else { TKHOLD = 0; tankShow(); }
  wet('big'); buzz([25, 40, 35, 40, 60]);
});
document.addEventListener('keydown', function (e) {
  if (e.key !== 'Escape') return;
  if (!$('ov').hidden) closeM();
});
$('hist').addEventListener('click', delClick);
$('enList').addEventListener('click', delClick);
function clean(s) { return s.toLowerCase().replace(/[^a-z0-9_]/g, ''); }
function checkName(n) {
  if (!n) return {ok: false, msg: ''};
  if (n.length < 3) return {ok: false, msg: 'At least 3 characters.'};
  if (n === P.name) return {ok: false, msg: 'This is your current username.'};
  if (RESERVED.indexOf(n) >= 0) return {ok: false, msg: '@' + n + ' is reserved.'};
  if (api.isTaken(n)) return {ok: false, msg: '@' + n + ' is taken.'};
  return {ok: true, msg: '@' + n + ' is available.'};
}
var auth = $('auth'), authMode = 'in', gate = $('gate'), ok = false;
function lock() { document.body.style.overflow = (!gate.hidden || !auth.hidden || !$('settingsView').hidden || !$('wel').hidden || !$('gjoin').hidden) ? 'hidden' : ''; }
function appShow(on) { applyTheme(); var bt = $('boot'); if (bt) bt.hidden = true; if (on) pinBoot(); document.querySelector('.wrap').hidden = !on; $('add').hidden = !on; document.querySelector('.tabs').hidden = !on; }
function amsg(t) { $('aMsg').textContent = t; }
function showAuth(m) {
  authSeen = true; authMode = m; appShow(false);
  Array.prototype.forEach.call($('authTabs').children, function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-m') === m ? 'true' : 'false'); });
  $('fUser').hidden = m !== 'up'; $('fConf').hidden = m !== 'up'; auth.classList.toggle('m-up', m === 'up'); auth.classList.toggle('m-in', m !== 'up'); $('eHint').hidden = m !== 'up'; $('aConf').value = ''; $('aGo').textContent = m === 'up' ? 'Create account' : 'Log in';
  $('aPass').setAttribute('autocomplete', m === 'up' ? 'new-password' : 'current-password');
  $('aForgot').hidden = m === 'up'; amsg(''); $('aUMsg').textContent = '';
  $('fEmail').hidden = false; $('authTabs').hidden = false; $('lblPass').textContent = 'Password'; $('aGo').disabled = false;
  auth.hidden = false; lock();
}

/* ===== guest mode ===== */
function hadAcct() { try { return localStorage.getItem('creamer:had') === '1'; } catch (e) { return false; } }
function startGuest() {
  CLOUD_REAL = CLOUD || CLOUD_REAL; CLOUD = false; GUEST = true;
  ACC.guest = {email: '', username: 'guest', created: Date.now()};
  try { localStorage.setItem('creamer:tab', 'home'); } catch (e) {}
  loadUser('guest');
}
function leaveGuest(m) {
  GUEST = false; CLOUD = CLOUD_REAL; try { delete ACC.guest; } catch (e) {}
  logoutLocal(); showAuth(m || 'up');
}
function readGuest() {
  var g = {loads: [], S: null};
  try { g.loads = JSON.parse(localStorage.getItem('creamer:u:guest:loads') || '[]'); g.S = JSON.parse(localStorage.getItem('creamer:u:guest:settings') || 'null'); } catch (e) {}
  return g;
}
function wantJoin() { try { localStorage.setItem('creamer:join', '1'); } catch (e) {} }
function joinBonus() {
  var w = ''; try { w = localStorage.getItem('creamer:join') || ''; } catch (e) {}
  if (!w || !uid || GUEST) return;
  try { localStorage.removeItem('creamer:join'); } catch (e) {}
  if (G.joined) return;
  var g = readGuest(), n = 0;
  if (g.loads.length && !E.length) { E = g.loads.map(function (x, i) { return Object.assign({}, x, {id: Date.now() + i}); }); n = E.length; saveE(); }
  if (g.S) { ['theme', 'snd', 'hap', 'fx', 'w', 'tank', 'tilt'].forEach(function (k) { if (g.S[k] !== undefined) S[k] = g.S[k]; }); saveS(); }
  G.joined = 1; G.bonus += JOINB; saveG();
  ['loads', 'settings', 'game', 'profile'].forEach(function (k) { try { localStorage.removeItem('creamer:u:guest:' + k); } catch (e) {} });
  render(); toast('Welcome bonus: +' + JOINB + ' LDs' + (n ? '. ' + n + ' guest ' + (n === 1 ? 'session' : 'sessions') + ' imported.' : ''));
}
function openJoin() { $('gjoin').hidden = false; lock(); }
function closeJoin() { $('gjoin').hidden = true; lock(); }
function findByEmail(em) { for (var k in ACC) if (ACC[k].email === em) return k; return ''; }
function loadUser(id) {
  uid = id; if (id !== 'guest') { try { localStorage.setItem('creamer:had', '1'); } catch (e) {} }
  E = rd('loads', []); F = rd('friends', []);
  P = Object.assign({}, DEF_P, rd('profile', {})); P.name = ACC[id].username;
  S = Object.assign({}, DEF_S, rd('settings', {})); if (!S.sndOpt) { S.snd = false; S.sndOpt = 1; }
  G = Object.assign(newG(), rd('game', {})); G.eq = Object.assign(newG().eq, G.eq || {});
  openF = ''; histAll = false;
  try { localStorage.setItem('creamer:session', id); } catch (e) {}
  ['aUser', 'aEmail', 'aPass', 'aConf'].forEach(function (k) { $(k).value = ''; });
  auth.hidden = true; appShow(true); lock(); render(); tab(savedTab()); maybeWelcome();
}
function logout() {
  if (CLOUD) { cloudLogout(); return; }
  logoutLocal();
}
function logoutLocal() {
  GUEST = false; CLOUD = CLOUD_REAL; try { delete ACC.guest; } catch (e) {}
  try { localStorage.removeItem('creamer:tab'); localStorage.removeItem('creamer:rw'); } catch (e) {}
  clearN(); closeSet(); $('wel').hidden = true;
  try { localStorage.removeItem('creamer:session'); } catch (e) {}
  uid = ''; CUSER = null; CREW = null; crewAt = 0; crewMsg = ''; FR = {}; SOC = {inc: [], out: []}; SOCIAL_OK = false; synced = {}; E = []; F = []; P = Object.assign({}, DEF_P); S = Object.assign({}, DEF_S); G = newG(); openF = '';
  applyEq(); showAuth('in'); window.scrollTo(0, 0);
}
$('gjNo').addEventListener('click', closeJoin);
$('gjYes').addEventListener('click', function () { closeJoin(); leaveGuest('up'); });
$('gbUp').addEventListener('click', function () { leaveGuest('up'); });
$('gbIn').addEventListener('click', function () { leaveGuest('in'); });
document.addEventListener('click', function (e) {
  var g = e.target.closest ? e.target.closest('[data-go]') : null; if (!g) return;
  if (g.getAttribute('data-go') === 'guest') { startGuest(); return; }
  if (g.getAttribute('data-go') === 'up') { $('authCard').scrollIntoView({behavior: 'smooth', block: 'start'}); setTimeout(function () { try { $('aUser').focus({preventScroll: true}); } catch (x) {} }, 500); }
  else showAuth('in');
});
$('authTabs').addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('button') : null; if (b) showAuth(b.getAttribute('data-m')); });
$('aUser').addEventListener('input', function () { var n = clean($('aUser').value); $('aUser').value = n; if (CLOUD) { liveName(n, 'aUMsg', null); return; } $('aUMsg').textContent = checkName(n).msg; });
$('aConf').addEventListener('input', function () { var c = $('aConf').value; amsg(c && c !== $('aPass').value ? 'Passwords do not match.' : ''); });
$('aShow').addEventListener('click', function () { var pw = $('aPass'), on = pw.type === 'password'; pw.type = on ? 'text' : 'password'; $('aConf').type = pw.type; $('aShow').textContent = on ? 'Hide' : 'Show'; $('aShow').setAttribute('aria-pressed', on ? 'true' : 'false'); });
$('aForgot').addEventListener('click', function () {
  if (!CLOUD) { amsg('Password reset by email needs the real backend. It is not available in this demo.'); return; }
  var em = $('aEmail').value.trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { amsg('Type your email above, then tap this again.'); return; }
  sb.auth.resetPasswordForEmail(em, {redirectTo: location.origin + location.pathname}).then(function (r) { amsg(r.error ? cloudErr(r.error) : 'If this email has an account, a reset link is on its way.'); });
});
$('authForm').addEventListener('submit', function (e) {
  e.preventDefault();
  if (CLOUD) { cloudSubmit(); return; }
  var em = $('aEmail').value.trim().toLowerCase(), pw = $('aPass').value, id;
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { amsg('Enter a valid email address.'); return; }
  if (authMode === 'in') {
    id = findByEmail(em);
    if (!id) { amsg('Wrong email or password.'); return; }
    hashPw(ACC[id].salt, pw).then(function (hx) { if (hx !== ACC[id].hash) amsg('Wrong email or password.'); else loadUser(id); });
    return;
  }
  var n = clean($('aUser').value), r = checkName(n);
  if (!r.ok) { amsg(r.msg || 'Choose a username.'); return; }
  if (pw.length < 8) { amsg('Password needs at least 8 characters.'); return; }
  if (pw !== $('aConf').value) { amsg('Passwords do not match.'); return; }
  if (findByEmail(em)) { amsg('An account with this email already exists.'); return; }
  var salt = rnd(), first = !Object.keys(ACC).length;
  hashPw(salt, pw).then(function (hx) {
    var nid = 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    ACC[nid] = {email: em, username: n, salt: salt, hash: hx, created: Date.now()}; saveAcc();
    if (first) [['creamer:v2', 'loads'], ['creamer:friends', 'friends'], ['creamer:game', 'game'], ['creamer:settings', 'settings']].forEach(function (m) { try { var v = localStorage.getItem(m[0]); if (v) localStorage.setItem(ukey(m[1], nid), v); } catch (x) {} });
    wantJoin(); loadUser(nid); joinBonus(); toast('Welcome, @' + n);
  });
});
function fmsg(t) { $('fMsg').textContent = t; }
$('addForm').addEventListener('submit', function (e) {
  e.preventDefault();
  var n = clean($('fq').value);
  if (!P.name) { fmsg('Choose your own username first.'); return; }
  if (!n) return;
  if (n === P.name) { fmsg("That's you."); return; }
  if (F.indexOf(n) >= 0) { fmsg('@' + n + ' is already your friend.'); return; }
  if (CLOUD) {
    sb.rpc('send_friend_request', {name: n}).then(function (r) {
      if (r.error) { fmsg('Something went wrong. Try again.'); return; }
      var m = {not_found: 'No user @' + n + '.', self: "That's you.", exists: '@' + n + ' is already your friend.', pending: 'You already sent a request to @' + n + '.', sent: 'Request sent to @' + n + '.', accepted: 'You are now friends with @' + n + '.', auth: 'Log in again.'};
      if (r.data === 'accepted') MINE[n] = 1;
      fmsg(m[r.data] || 'Done.'); if (r.data === 'sent' || r.data === 'accepted') $('fq').value = '';
      return refreshSocial().then(render);
    });
    return;
  }
  if (!api.find(n, true)) { fmsg('No user @' + n + '.'); return; }
  F.push(n); saveF(); $('fq').value = ''; fmsg('Added @' + n + '.'); render();
});
$('fl').addEventListener('click', function (e) {
  var b = e.target.closest ? e.target.closest('[data-open]') : null;
  if (!b) return;
  openF = b.getAttribute('data-open'); fMoreOn = false; fAllOn = false; renderFriendView(); window.scrollTo(0, 0);
});
$('fBack').addEventListener('click', function () { openF = ''; fMoreOn = false; fAllOn = false; renderFriendView(); });
$('fMore').addEventListener('click', function () { fMoreOn = !fMoreOn; renderFriendView(); });
$('fBody').addEventListener('click', function (e) {
  if (e.target.id === 'fMute') { S.muteN = S.muteN || {}; if (S.muteN[openF]) delete S.muteN[openF]; else S.muteN[openF] = 1; saveS(); renderFriendView(); toast(S.muteN[openF] ? 'Nudges from them are muted.' : 'Nudges from them are back on.'); return; }
  if (e.target.id === 'fAll') { fAllOn = !fAllOn; renderFriendView(); return; }
  if (e.target.id === 'fDuel') { cmpOpen('duCard', openF); return; }
  if (e.target.id !== 'fRemove') return;
  if (CLOUD) { var fo = FR[openF]; openF = ''; if (fo) sb.rpc('remove_friend', {other: fo.id}).then(refreshSocial).then(render); else render(); return; }
  F = F.filter(function (x) { return x !== openF; }); saveF(); openF = ''; render();
});


/* ---------- In-app notifications ---------- */
var NQ = [], NSHOW = [], MINE = {}, MINEC = {}, MILES = [3, 5, 7, 10, 14, 21, 30, 50, 75, 100, 150, 200, 365];
function notifOn() { return S.nt !== false; }
function notify(o) {
  if (!uid || !notifOn()) return;
  if (o.id && (NSHOW.some(function (n) { return n.id === o.id; }) || NQ.some(function (n) { return n.id === o.id; }))) return;
  NQ.push(o); pumpN();
}
function pumpN() { while (NSHOW.length < 3 && NQ.length) showN(NQ.shift()); }
function showN(o) {
  var el = document.createElement('div'); el.className = 'nt'; el.setAttribute('role', 'status');
  el.innerHTML = '<button type="button" class="ntb"><b>' + esc(o.title) + '</b>' + (o.text ? '<span>' + esc(o.text) + '</span>' : '') + '</button><button type="button" class="ntx" aria-label="Dismiss"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
  var rec = {id: o.id, el: el, t: setTimeout(function () { closeN(rec); }, o.ms || 10000)};
  el.querySelector('.ntb').addEventListener('click', function () { closeN(rec); if (o.go) { try { o.go(); } catch (e) {} } });
  el.querySelector('.ntx').addEventListener('click', function () { closeN(rec); });
  $('nots').appendChild(el); NSHOW.push(rec);
}
function closeN(rec) { clearTimeout(rec.t); var i = NSHOW.indexOf(rec); if (i < 0) return; NSHOW.splice(i, 1); if (rec.el.parentNode) rec.el.parentNode.removeChild(rec.el); pumpN(); }
function clearN() { NQ = []; NSHOW.slice().forEach(closeN); }
function goTab(v) { closeSet(); tab(v); }
function goAdd() { closeSet(); openM(); }
function goFriend(name) { closeSet(); openF = name; renderFriendView(); tab('friends'); }
function goBadge(id) {
  if (BMAP[id]) { closeSet(); tab('profile'); renderProfile(); awOpen(id); return; }
  closeSet(); rwSub = 'rw'; try { localStorage.setItem('creamer:rw', 'rw'); } catch (e) {}
  tab('rewards'); renderRewards();
  setTimeout(function () {
    var el = document.querySelector('.bd[data-b="' + id + '"]'); if (!el) return;
    el.scrollIntoView({block: 'center', behavior: 'smooth'}); el.classList.add('hl');
    setTimeout(function () { el.classList.remove('hl'); }, 4000);
  }, 150);
}
function checkNotifs() {
  if (!uid || !G) return;
  var T = totals(), es = earnedSet(), cl = claimables(), st = curStreak(E), now = new Date(), key = ymd(now), wk = winOf('w').a, hit = 0;
  MILES.forEach(function (m) { if (st >= m) hit = m; });
  var clm = {}; cl.forEach(function (x) { clm[x.key] = x.r; });
  var first = !G.ns;
  if (first) {
    G.ns = {bd: Object.assign({}, es), lv: T.L, st: hit, cl: clm, fr: {}, rq: {}, du: {}, fl: [], fi: 0, dd: key, sk: '', wk: wk, lg: G.lg && G.lg.last ? String(G.lg.last.week) : ''};
    saveG(); return;
  }
  var n = G.ns, before = JSON.stringify(n);
  ['bd', 'cl', 'fr', 'rq', 'du'].forEach(function (k) { if (!n[k]) n[k] = {}; }); if (!n.fl) n.fl = [];
  // badges
  var nb = BADGES.filter(function (b) { return es[b.id] && !n.bd[b.id]; });
  G.awt = G.awt || {}; nb.forEach(function (b) { n.bd[b.id] = 1; if (!G.awt[b.id]) G.awt[b.id] = Date.now(); });
  Object.keys(n.bd).forEach(function (k) { if (!es[k]) delete n.bd[k]; });
  if (nb.length) { var hb = nb[0]; fxQueue(function () { holoBadge(hb); }); }
  if (nb.length && nb.length <= 2) nb.forEach(function (b) { notify({id: 'bd:' + b.id, title: 'New award: ' + b.n, text: b.d.replace(/\.?$/, '.') + ' Tap to see it.', go: function () { goBadge(b.id); }}); });
  else if (nb.length) notify({title: nb.length + ' new awards', text: nb.slice(0, 2).map(function (b) { return b.n; }).join(', ') + ' and more.', go: function () { goTab('rewards'); }});
  // level
  n.lv = T.L;
  // streak
  if (hit > n.st) notify({id: 'st', title: hit + '-day streak', text: 'You logged ' + hit + ' days in a row.', go: function () { goTab('home'); }});
  n.st = hit;
  // challenges
  var newc = Object.keys(clm).filter(function (k) { return k.charAt(0) === 'c' && !n.cl[k]; });
  if (newc.length) notify({id: 'cl', title: newc.length > 1 ? newc.length + ' challenges complete' : 'Challenge complete', text: 'Claim +' + newc.reduce(function (a, k) { return a + clm[k]; }, 0) + ' LDs.', go: function () { goTab('rewards'); }});
  n.cl = clm;
  // league
  var lw = G.lg && G.lg.last && !G.lg.last.idle ? String(G.lg.last.week) : '';
  if (lw && n.lg !== lw) {
    var L = G.lg.last;
    notify({id: 'lg', title: 'Weekly league result', text: ord(L.rank) + ' of ' + L.of + (L.to > L.from ? ', moved up to ' + TIERS[L.to] : L.to < L.from ? ', moved down to ' + TIERS[L.to] : '') + (L.prize > 0 ? '. +' + L.prize + ' LDs to claim.' : '.'), go: function () { goTab('friends'); }});
  }
  if (lw) n.lg = lw;
  // daily and weekly reminders
  if (n.dd !== key) { if (!dayPick()) notify({id: 'dd', title: "Choose today's challenge", text: 'Pick one for extra LDs.', go: function () { goTab('rewards'); }}); n.dd = key; }
  if (n.wk !== wk) { notify({id: 'wk', title: 'New weekly challenges', text: 'Three fresh ones for this week.', go: function () { goTab('rewards'); }}); n.wk = wk; }
  var today = dstart(now.getTime()), loggedToday = E.some(function (x) { return dstart(x.t) === today; });
  if (now.getHours() >= 19 && st >= 2 && !loggedToday && n.sk !== key) { notify({id: 'sk', title: 'Your ' + st + '-day streak ends tonight', text: 'Log a session before midnight to keep it.', go: goAdd}); n.sk = key; }
  // social
  if (!CLOUD || SOCIAL_OK) {
    F.forEach(function (name) {
      var u = api.find(name);
      if (!u || u.priv) { delete n.fr[name]; return; }
      var mx = 0; u.entries.forEach(function (x) { if (x.t > mx) mx = x.t; });
      if (n.fr[name] === undefined) { n.fr[name] = mx; return; }
      var nw = u.entries.filter(function (x) { return x.t > n.fr[name]; });
      n.fr[name] = mx;
      if (nw.length) notify({id: 'fr:' + name, title: fn(name) + ' logged ' + (nw.length > 1 ? nw.length + ' new sessions' : 'a new session'), text: nw.length === 1 ? 'Rated ' + nw[0].rate + ' out of 10, ' + nw[0].dur + ' min.' : 'Tap to see their stats.', go: function () { goFriend(name); }});
    });
    Object.keys(n.fr).forEach(function (k) { if (F.indexOf(k) < 0) delete n.fr[k]; });
  }
  if (CLOUD && SOCIAL_OK) {
    var rq = {};
    SOC.inc.forEach(function (r) { rq[r.id] = 1; if (!n.rq[r.id]) notify({id: 'rq:' + r.id, title: fn(r.username) + ' sent you a friend request', text: 'Tap to review it.', go: function () { goTab('friends'); }}); });
    n.rq = rq;
    if (n.fi) F.forEach(function (name) { if (n.fl.indexOf(name) < 0 && !MINE[name]) notify({id: 'fa:' + name, title: fn(name) + ' accepted your friend request', text: 'You are now friends.', go: function () { goFriend(name); }}); });
    n.fl = F.slice(); n.fi = 1;
    var dn = {};
    (G.du || []).forEach(function (d) {
      var sv = d.done ? 'done' : d.pend === 'in' ? 'pin' : d.pend === 'out' ? 'pout' : 'act', prev = n.du[d.cid];
      dn[d.cid] = sv + '|' + d.f;
      if (prev === undefined) { if (sv === 'pin') notify({id: 'du:' + d.cid, title: fn(d.f) + ' challenged you to a duel', text: DS[d.st][0] + ', ' + durTxt(d) + (false ? ', ' + d.k + ' LDs at stake.' : '.'), go: function () { goTab('friends'); }}); }
      else if (prev.split('|')[0] === 'pout' && sv === 'act') notify({id: 'da:' + d.cid, title: fn(d.f) + ' accepted your duel', text: 'It runs for ' + durTxt(d) + '.', go: function () { goTab('friends'); }});
    });
    Object.keys(n.du).forEach(function (k) { if (!dn[k] && n.du[k].split('|')[0] === 'pout' && !MINEC[k]) notify({id: 'dx:' + k, title: fn(n.du[k].split('|')[1]) + ' declined your duel', text: 'Your stake is back.', go: function () { goTab('friends'); }}); });
    n.du = dn;
  }
  if (JSON.stringify(n) !== before) saveG();
}

/* ---------- Supabase (cloud mode) ---------- */
function cloudErr(e) {
  var m = (e && e.message) || '';
  if (/invalid login/i.test(m)) return 'Wrong email or password.';
  if (/not confirmed/i.test(m)) return 'Confirm your email first. Check your inbox.';
  if (/rate limit|too many|security purposes/i.test(m)) return 'Too many tries. Wait a minute and try again.';
  if (/already registered/i.test(m)) return 'An account with this email already exists.';
  if (/password/i.test(m) && /weak|short|characters|least/i.test(m)) return 'Password is too weak. Use 8 or more characters.';
  if (/fetch|network|failed/i.test(m)) return 'No connection. Try again.';
  return 'Something went wrong. ' + m;
}
function mapEntry(r) { return {id: r.id, t: Date.parse(r.ended_at), from: r.from_t, to: r.to_t, dur: r.dur, rate: r.rate, rel: !!r.released, tags: r.tags || []}; }
function toRow(x) { return {ended_at: new Date(x.t).toISOString(), from_t: x.from, to_t: x.to, dur: x.dur, rate: x.rate, released: !!x.rel, tags: x.tags || []}; }
function fetchAll(make) {
  var out = [];
  return (function page(a, i) {
    return make(a, a + 999).then(function (r) {
      if (r.error) throw r.error;
      out = out.concat(r.data || []);
      return (r.data && r.data.length === 1000 && i < 20) ? page(a + 1000, i + 1) : out;
    });
  })(0, 0);
}
var nameT = 0;
function liveName(n, msgId, btnId) {
  clearTimeout(nameT);
  var msg = $(msgId), btn = btnId ? $(btnId) : null;
  if (btn) btn.disabled = true;
  if (!n) { msg.textContent = ''; return; }
  if (n.length < 3) { msg.textContent = 'At least 3 characters.'; return; }
  if (RESERVED.indexOf(n) >= 0) { msg.textContent = '@' + n + ' is reserved.'; return; }
  if (n === P.name) { msg.textContent = 'This is your current username.'; return; }
  msg.textContent = 'Checking…';
  nameT = setTimeout(function () {
    sb.rpc('username_available', {name: n}).then(function (r) {
      if (clean((btnId ? $('nn') : $('aUser')).value) !== n) return;
      if (r.error) { msg.textContent = 'Could not check. Try again.'; return; }
      msg.textContent = r.data ? '@' + n + ' is available.' : '@' + n + ' is taken.';
      if (btn) btn.disabled = !r.data;
    });
  }, 350);
}
async function cloudLoad(user) {
  if (loadingUser) return;
  loadingUser = true;
  try {
    var pr = await sb.from('profiles').select('username,bio,is_public,discoverable,settings,game').eq('id', user.id).single();
    if (pr.error || !pr.data) { amsg('Could not load your profile. Try again.'); showAuth('in'); amsg('Could not load your profile. Try again.'); return; }
    var rows = await fetchAll(function (a, b) { return sb.from('entries').select('id,ended_at,from_t,to_t,dur,rate,released,tags').eq('user_id', user.id).order('ended_at').order('id').range(a, b); });
    uid = user.id; CUSER = user; try { localStorage.setItem('creamer:had', '1'); } catch (e) {}
    E = rows.map(mapEntry); synced = {}; E.forEach(function (x) { synced[x.id] = true; });
    var d = pr.data;
    P = Object.assign({}, DEF_P, {name: d.username, pub: !!d.is_public, discover: d.discoverable !== false, bio: d.bio || ''});
    S = Object.assign({}, DEF_S, d.settings || {}); if (!S.sndOpt) { S.snd = false; S.sndOpt = 1; }
    P.dname = S.dname || ''; P.pin = S.pin || [];
    try { var ld = JSON.parse(localStorage.getItem('creamer:pf:' + user.id) || 'null'); if (ld && ld.t > (S.pfT || 0)) { P.dname = ld.dname || ''; P.pin = ld.pin || []; if (typeof ld.bio === 'string') P.bio = ld.bio; } } catch (e) {}
    G = Object.assign(newG(), d.game || {}); G.eq = Object.assign(newG().eq, G.eq || {}); G.du = [];
    F = []; FR = {}; SOCIAL_OK = false;
    await refreshSocial();
    openF = ''; histAll = false;
    ['aUser', 'aEmail', 'aPass', 'aConf'].forEach(function (k) { $(k).value = ''; });
    auth.hidden = true; appShow(true); lock(); render(); tab(savedTab()); maybeWelcome(); joinBonus();
    if (location.hash || location.search) { try { history.replaceState(null, '', location.pathname); } catch (e) {} }
  } catch (e) {
    showAuth('in'); amsg(cloudErr(e));
  } finally { loadingUser = false; }
}
async function refreshSocial() {
  if (!CLOUD || !uid) return;
  try {
    var fr = await sb.rpc('my_friends'); if (fr.error) throw fr.error;
    var rows = fr.data || [], acc = rows.filter(function (r) { return r.status === 'accepted'; });
    SOC.inc = rows.filter(function (r) { return r.status === 'pending' && r.incoming; });
    SOC.out = rows.filter(function (r) { return r.status === 'pending' && !r.incoming; });
    var byId = {}, nf = {};
    acc.forEach(function (r) { byId[r.id] = r.username; nf[r.username] = {id: r.id, entries: [], bio: r.bio || '', priv: !r.is_public, dn: typeof cleanName === 'function' ? cleanName(r.display_name) : '', pins: Array.isArray(r.pins) ? r.pins : [], th: +r.tank_hrs || 0}; });
    var ids = acc.filter(function (r) { return r.is_public; }).map(function (r) { return r.id; });
    if (ids.length) {
      var er = await fetchAll(function (a, b) { return sb.from('entries').select('user_id,id,ended_at,from_t,to_t,dur,rate,released,tags').in('user_id', ids).order('ended_at').order('id').range(a, b); });
      er.forEach(function (r) { var n = byId[r.user_id]; if (n) nf[n].entries.push(mapEntry(r)); });
    }
    var dr = await sb.rpc('my_duels'); if (dr.error) throw dr.error;
    FR = nf; F = Object.keys(nf).sort(); DNC = {}; buildDuels(dr.data || []);
    SOCIAL_OK = true; soErr = 0;
    await crewLoad();
  } catch (e) { if (!soErr++) toast('Could not load friends. Check your connection.'); }
}
function buildDuels(rows) {
  var seen = {}, out = [];
  rows.forEach(function (r) {
    seen[r.id] = 1;
    var a = r.starts_at ? Date.parse(r.starts_at) : 0, b = r.ends_at ? Date.parse(r.ends_at) : 0, ds = (G.dset || {})[r.id];
    if (r.status === 'declined' || r.status === 'cancelled') return;
    var base = {id: 'c' + r.id, cid: r.id, f: r.other, st: r.stat, days: r.days, mins: r.minutes || (r.days ? r.days * 1440 : 0), a: a, b: b, k: r.stake};
    if (r.status === 'pending') out.push(Object.assign(base, {done: false, pend: r.mine ? 'out' : 'in'}));
    else if (ds) out.push(Object.assign(base, {done: true, res: ds.res, my: ds.my, th: ds.th}));
    else out.push(Object.assign(base, {done: false}));
  });
  Object.keys(G.dset || {}).forEach(function (k) { if (!seen[k]) { var d = G.dset[k]; out.push({id: 'c' + k, cid: +k, f: d.f, st: d.st, a: 0, b: 0, k: d.k, done: true, res: d.res, my: d.my, th: d.th}); } });
  out.sort(function (x, y) { return x.cid - y.cid; });
  G.du = out;
}
function updateBadge() {
  var b = $('tFriends'), el = b.querySelector('.nb');
  if (!el) { el = document.createElement('b'); el.className = 'nb'; el.setAttribute('data-nosub', ''); b.appendChild(el); }
  var n = CLOUD ? SOC.inc.length + (G.du || []).filter(function (d) { return d.pend === 'in'; }).length : 0;
  el.hidden = !n; el.textContent = n > 9 ? '9+' : n;
  b.setAttribute('aria-label', n ? 'Friends, ' + n + ' waiting' : 'Friends');
}
function renderRequests() {
  var el = $('rqCard'); if (!el) return;
  var inc = SOC.inc, out = SOC.out; el.hidden = !CLOUD || !(inc.length || out.length);
  if (el.hidden) return;
  el.innerHTML = '<h2>Friend requests</h2>' + (inc.length ? '<ul>' + inc.map(function (r) { return '<li><span>' + fnH(r.username) + '</span><span><button type="button" class="go x" data-ra="' + r.id + '">Accept</button> <button type="button" class="x" data-rd="' + r.id + '">Decline</button></span></li>'; }).join('') + '</ul>' : '') +
    (out.length ? '<div class="sec">Sent</div><ul>' + out.map(function (r) { return '<li><span>' + fnH(r.username) + '</span><span><span class="empty">waiting</span> <button type="button" class="x" data-rc="' + r.id + '">Cancel</button></span></li>'; }).join('') + '</ul>' : '');
}
$('rqCard').addEventListener('click', function (e) {
  var b = e.target.closest ? e.target.closest('button') : null; if (!b || !CLOUD) return;
  var ra = b.getAttribute('data-ra'), rd2 = b.getAttribute('data-rd'), rc = b.getAttribute('data-rc'), done = function () { return refreshSocial().then(render); };
  if (ra) { var rr = SOC.inc.filter(function (x) { return String(x.id) === ra; })[0]; if (rr) MINE[rr.username] = 1; sb.rpc('respond_friend', {from_id: ra, accept: true}).then(done); }
  else if (rd2) sb.rpc('respond_friend', {from_id: rd2, accept: false}).then(done);
  else if (rc) sb.rpc('remove_friend', {other: rc}).then(done);
});
function cloudSyncEntries() {
  if (syncing) { again = true; return; }
  syncing = true;
  (async function () {
    var changed = false;
    try {
      do {
        again = false;
        var cur = {}; E.forEach(function (x) { cur[x.id] = 1; });
        var del = Object.keys(synced).filter(function (id) { return !cur[id]; });
        if (del.length) { var r1 = await sb.from('entries').delete().in('id', del.map(Number)); if (r1.error) throw r1.error; del.forEach(function (id) { delete synced[id]; }); }
        var add = E.filter(function (x) { return !synced[x.id]; });
        for (var i = 0; i < add.length; i++) {
          var x = add[i], r2 = await sb.from('entries').insert(toRow(x)).select('id').single();
          if (r2.error) throw r2.error;
          x.id = r2.data.id; synced[x.id] = true; changed = true;
        }
      } while (again);
    } catch (e) { toast('Could not save to your account. Check your connection.'); }
    syncing = false;
    if (changed) render();
  })();
}
var PROF_NOCOL = false, PROF_LASTERR = '';
function queueProf() { if (!CLOUD || !uid) return; clearTimeout(profT); profT = setTimeout(pushProf, 700); }
async function pushProf() {
  profT = 0; if (!CLOUD || !uid) return;
  var g = Object.assign({}, G); delete g.du;
  var row = {bio: P.bio || '', is_public: !!P.pub, discoverable: P.discover !== false, settings: S, game: g};
  if (!PROF_NOCOL) { row.display_name = P.dname || null; row.tank_hrs = tankHrs(); try { row.pins = pinDesc(); } catch (e) { row.pins = []; } }
  var r = await sb.from('profiles').update(row).eq('id', uid);
  if (r.error && !PROF_NOCOL) { console.warn('profile save with name failed', r.error); delete row.display_name; delete row.pins; delete row.tank_hrs; var r2 = await sb.from('profiles').update(row).eq('id', uid); if (!r2.error) PROF_NOCOL = true; r = r2; }
  if (r.error) { console.warn('profile save failed', r.error); var em = String(r.error.message || r.error.code || r.error.status || 'unknown'); if (em !== PROF_LASTERR) { PROF_LASTERR = em; toast('Not saved: ' + em.slice(0, 140)); } }
  else PROF_LASTERR = '';
}
function flushProf() { if (profT) { clearTimeout(profT); return pushProf(); } return Promise.resolve(); }
window.addEventListener('pagehide', function () { if (CLOUD && profT) { clearTimeout(profT); pushProf(); } });
async function cloudLogout() { try { await flushProf(); await sb.auth.signOut(); } catch (e) {} logoutLocal(); }
async function cloudErase() {
  try {
    var r = await sb.from('entries').delete().eq('user_id', uid); if (r.error) throw r.error;
    S = Object.assign({}, DEF_S); G = newG(); G.du = []; clearTimeout(profT); await pushProf();
    var u = CUSER; loadingUser = false; await cloudLoad(u); toast('Data erased');
  } catch (e) { toast('Could not erase. Check your connection.'); }
}
async function cloudDelete() {
  try {
    var r = await sb.rpc('delete_me'); if (r.error) throw r.error;
    try { await sb.auth.signOut(); } catch (e) {}
    logoutLocal(); toast('Account deleted');
  } catch (e) { toast('Could not delete the account. Check your connection.'); }
}
function showReset() {
  recovering = true; authMode = 'reset'; appShow(false);
  $('authTabs').hidden = true; $('fUser').hidden = true; $('fEmail').hidden = true; $('fConf').hidden = false; $('aConf').value = ''; $('aPass').value = '';
  $('lblPass').textContent = 'New password'; $('aPass').setAttribute('autocomplete', 'new-password'); $('aForgot').hidden = true; $('aGo').textContent = 'Set new password'; amsg('');
  auth.hidden = false; lock();
}
async function cloudSubmit() {
  var em = $('aEmail').value.trim().toLowerCase(), pw = $('aPass').value, go = $('aGo');
  if (authMode === 'reset') {
    if (pw.length < 8) { amsg('Password needs at least 8 characters.'); return; }
    if (pw !== $('aConf').value) { amsg('Passwords do not match.'); return; }
    go.disabled = true;
    try {
      var u = await sb.auth.updateUser({password: pw});
      if (u.error) amsg(cloudErr(u.error)); else { recovering = false; var s2 = await sb.auth.getSession(); if (s2.data.session) await cloudLoad(s2.data.session.user); else showAuth('in'); toast('Password changed'); }
    } catch (e) { amsg('No connection. Try again.'); }
    go.disabled = false; return;
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { amsg('Enter a valid email address.'); return; }
  go.disabled = true;
  try {
    if (authMode === 'in') {
      var r = await sb.auth.signInWithPassword({email: em, password: pw});
      if (r.error) amsg(cloudErr(r.error)); else await cloudLoad(r.data.user);
    } else {
      var n = clean($('aUser').value);
      if (n.length < 3) { amsg('Choose a username (3 to 20 characters).'); go.disabled = false; return; }
      if (RESERVED.indexOf(n) >= 0) { amsg('@' + n + ' is reserved.'); go.disabled = false; return; }
      if (pw.length < 8) { amsg('Password needs at least 8 characters.'); go.disabled = false; return; }
      if (pw !== $('aConf').value) { amsg('Passwords do not match.'); go.disabled = false; return; }
      var av = await sb.rpc('username_available', {name: n});
      if (av.error) { amsg('Could not check the username. Try again.'); go.disabled = false; return; }
      if (!av.data) { amsg('@' + n + ' is taken.'); go.disabled = false; return; }
      var r3 = await sb.auth.signUp({email: em, password: pw, options: {data: {username: n}, emailRedirectTo: location.origin + location.pathname}});
      if (r3.error) { amsg(/database error/i.test(r3.error.message || '') ? 'Could not create the account. The username may have just been taken.' : cloudErr(r3.error)); }
      else if (r3.data.session) { wantJoin(); await cloudLoad(r3.data.user); joinBonus(); toast('Welcome, @' + n); }
      else { wantJoin(); showAuth('in'); $('aEmail').value = em; amsg('Account created. Open the email we sent to confirm it, then log in. No email? You may already have an account: try logging in or reset your password.'); }
    }
  } catch (e) { amsg('No connection. Try again.'); }
  go.disabled = false;
}
function cloudInit() {
  $('aNote').hidden = true; $('fNote').hidden = true; $('duNote').textContent = "Every duel you win adds an award with your opponent's name on it. No LDs needed. Both of you need \"My friends\" stats (Settings, Privacy). The challenged friend has to accept.";
  recovering = /type=recovery/.test(location.hash + location.search);
  sb.auth.onAuthStateChange(function (ev, session) {
    if (ev === 'PASSWORD_RECOVERY') setTimeout(showReset, 0);
    else if (ev === 'SIGNED_IN' && session && !uid && !recovering && !loadingUser) setTimeout(function () { cloudLoad(session.user); }, 0);
    else if (ev === 'SIGNED_OUT' && uid) setTimeout(logoutLocal, 0);
  });
  sb.auth.getSession().then(function (r) {
    if (recovering) { showReset(); return; }
    if (r.data && r.data.session) cloudLoad(r.data.session.user); else showAuth(hadAcct() ? 'in' : 'up');
  }).catch(function () { showAuth('in'); amsg('No connection. Try again.'); });
  setInterval(function () { if (uid && !document.hidden && SOCIAL_OK) refreshSocial().then(function () { render(); }); }, 90000);
}
try { ok = localStorage.getItem(AKEY) === '1'; } catch (e) {}
$('yes').addEventListener('click', function () {
  try { localStorage.setItem(AKEY, '1'); } catch (e) {}
  gate.hidden = true; lock();
  if (!auth.hidden) { auth.scrollTop = 0; if (authMode !== 'up') try { $('aEmail').focus({preventScroll: true}); } catch (e) {} }
});
$('no').addEventListener('click', function () {
  gate.querySelector('.gc').innerHTML = '<h2 style="font-size:34px">Sorry</h2><p>You must be 18 or older to use this site.</p>';
});
function fmtDur(m) { m = Math.round(m); if (m < 60) return m + ' min'; var h = Math.floor(m / 60), r = m % 60; return h + 'h ' + pad(r) + 'm'; }
function fmtGap(ms) { var m = Math.round(ms / 60000); if (m < 60) return m + ' min'; var h = Math.floor(m / 60); if (h < 48) return h + 'h ' + (m % 60) + 'm'; return Math.floor(h / 24) + ' d ' + (h % 24) + 'h'; }
function fmtDate(t) { return new Date(t).toLocaleDateString(undefined, {day: 'numeric', month: 'short'}); }
function dstart(t) { var d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }
function tile(v, l) { return '<div><b>' + v + '</b><span>' + l + '</span></div>'; }
function kv(l, v) { return '<div class="kv"><span>' + l + '</span><b>' + v + '</b></div>'; }
function card(cls, title, body) { return '<section class="card' + cls + '"><h2>' + title + '</h2>' + body + '</section>'; }
function bars(vals, labels, tip, fixedMax) {
  var mx = fixedMax || Math.max.apply(null, vals.concat([1]));
  return vals.map(function (v, i) {
    return '<div><i style="height:' + Math.round(v / mx * 100) + '%" title="' + (tip ? tip(i, v) : v) + '"></i>' + (labels[i] || '') + '</div>';
  }).join('');
}
function avgOf(sum, c) { return c ? (sum / c).toFixed(1) : '–'; }

function statsHtml(E, mine) {
  if (!E.length) return card(' span2 hero', 'No stats yet', '<p class="sub">' + (mine ? 'Log your first session and your charts, streaks and records show up here.' : 'No sessions logged yet.') + '</p>' + (mine ? '<div class="row" style="max-width:320px"><button type="button" class="go" data-logit="1">Log a session</button></div>' : ''));
  var s = E.slice().sort(function (a, b) { return a.t - b.t; }), n = s.length, now = Date.now(), DAY = 86400000, i, j;
  var tot = 0, rsum = 0, rel = 0, relR = 0, unrR = 0;
  s.forEach(function (x) { tot += x.dur; rsum += x.rate; if (x.rel) { rel++; relR += x.rate; } else unrR += x.rate; });
  var unr = n - rel;

  var days = {};
  s.forEach(function (x) { var k = dstart(x.t), d = days[k] || (days[k] = {t: k, n: 0, sum: 0}); d.n++; d.sum += x.rate; });
  var dl = Object.keys(days).map(function (k) { return days[k]; }).sort(function (a, b) { return a.t - b.t; });
  var busiest = dl.reduce(function (a, b) { return b.n >= a.n ? b : a; });
  var bestDay = dl.reduce(function (a, b) { return b.sum / b.n >= a.sum / a.n ? b : a; });

  var hi = s.reduce(function (a, b) { return b.rate >= a.rate ? b : a; });
  var lo = s.reduce(function (a, b) { return b.rate <= a.rate ? b : a; });
  var lg = s.reduce(function (a, b) { return b.dur >= a.dur ? b : a; });
  var sh = s.reduce(function (a, b) { return b.dur <= a.dur ? b : a; });

  var longest = 1, cur = 0, sm0 = dayStreakMap(s, mine ? G.fd : null), sk0 = Object.keys(sm0).map(Number).sort(function (a, b) { return a - b; });
  sk0.forEach(function (k) { if (sm0[k] > longest) longest = sm0[k]; });
  if (Math.round((dstart(now) - sk0[sk0.length - 1]) / DAY) <= 1) cur = sm0[sk0[sk0.length - 1]];
  var gaps = []; for (i = 1; i < n; i++) gaps.push(s[i].t - s[i - 1].t);
  var maxGap = gaps.length ? Math.max.apply(null, gaps) : 0;
  var avgGap = gaps.length ? gaps.reduce(function (a, b) { return a + b; }, 0) / gaps.length : 0;
  var last = s[n - 1], since = Math.max(0, now - last.t), prevGap = n > 1 ? last.t - s[n - 2].t : 0;

  var hrs = [], per = {Morning: 0, Afternoon: 0, Evening: 0, Night: 0}, wd = [0, 0, 0, 0, 0, 0, 0], rc = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (j = 0; j < 24; j++) hrs.push(0);
  s.forEach(function (x) {
    var h = new Date(x.t - x.dur * 60000).getHours();
    hrs[h]++;
    if (h >= 5 && h < 12) per.Morning++; else if (h >= 12 && h < 17) per.Afternoon++; else if (h >= 17 && h < 22) per.Evening++; else per.Night++;
    wd[(new Date(x.t).getDay() + 6) % 7]++;
    rc[x.rate - 1]++;
  });
  var titles = {Morning: 'Early bird', Afternoon: 'Afternoon regular', Evening: 'Evening regular', Night: 'Night owl'};
  var topP = Object.keys(per).reduce(function (a, b) { return per[b] > per[a] ? b : a; });
  var peakH = hrs.indexOf(Math.max.apply(null, hrs));
  var WN = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  var peakW = wd.indexOf(Math.max.apply(null, wd));
  var modeR = rc.indexOf(Math.max.apply(null, rc)) + 1;
  var avgD = tot / n, pace = avgD < 5 ? 'Sprinter' : avgD <= 20 ? 'Steady' : 'Endurance';

  var edges = [0, 5, 10, 20, 40, Infinity], BL = ['<5', '5-10', '10-20', '20-40', '40+'], bs = [0, 0, 0, 0, 0], bc = [0, 0, 0, 0, 0];
  s.forEach(function (x) { for (var b = 0; b < 5; b++) if (x.dur >= edges[b] && x.dur < edges[b + 1]) { bs[b] += x.rate; bc[b]++; break; } });
  var ba = bs.map(function (v, b) { return bc[b] ? v / bc[b] : 0; });
  var bestB = 0; ba.forEach(function (v, b) { if (v > ba[bestB]) bestB = b; });

  var d0 = new Date(now), ms = new Date(d0.getFullYear(), d0.getMonth(), 1).getTime(), lms = new Date(d0.getFullYear(), d0.getMonth() - 1, 1).getTime();
  var thisM = s.filter(function (x) { return x.t >= ms; }).length, lastM = s.filter(function (x) { return x.t >= lms && x.t < ms; }).length;
  var diff = thisM - lastM;

  var today = dstart(now), mx = Math.max(busiest.n, 1), hm = '';
  for (j = 34; j >= 0; j--) {
    var dt = new Date(today); dt.setDate(dt.getDate() - j);
    var c = (days[dt.getTime()] || {n: 0}).n;
    hm += '<i' + (j === 0 ? ' class="t"' : '') + ' title="' + fmtDate(dt.getTime()) + ': ' + c + '"' + (c ? ' style="--a:' + (0.3 + 0.7 * c / mx).toFixed(2) + '"' : '') + '></i>';
  }

  var B = [
    ['First session', n >= 1, '1 session'], ['Ten up', n >= 10, '10 sessions'], ['Quarter', n >= 25, '25 sessions'], ['Half century', n >= 50, '50 sessions'], ['Century', n >= 100, '100 sessions'],
    ['Hat trick', busiest.n >= 3, '3 in one day'], ['Streaker', longest >= 3, '3-day streak'], ['Week warrior', longest >= 7, '7-day streak'],
    ['Perfect ten', hi.rate === 10, 'a 10/10 session'], ['Marathon', lg.dur >= 30, 'a 30+ min session'], ['Night owl', per.Night >= 5, '5 night sessions'], ['Early bird', per.Morning >= 5, '5 morning sessions']
  ];
  var MS = [1, 10, 25, 50, 100, 250], nextM = 0; for (j = 0; j < MS.length; j++) if (MS[j] > n) { nextM = MS[j]; break; }
  var got = B.filter(function (b) { return b[1]; }).length;

  var hrL = hrs.map(function (_, h) { return h % 6 === 0 ? pad(h) : ''; });
  var rcL = rc.map(function (_, r) { return String(r + 1); });
  var out = [];
  out.push(card(' span2 hero', 'Overview', '<div class="tiles">' + tile(n, n === 1 ? 'session' : 'sessions') + tile(rel, rel === 1 ? 'load' : 'loads') + tile(avgOf(rsum, n), 'avg rating') + tile(cur + (cur === 1 ? ' day' : ' days'), 'streak') + '</div>'));
  out.push(card('', 'More numbers', kv('Average gap', gaps.length ? fmtGap(avgGap) : '–') + kv('Total time', fmtDur(tot)) + kv('Released', Math.round(rel / n * 100) + '%') + kv('Average length', fmtDur(avgD)) + kv('Active days', dl.length) + kv('Per active day', (n / dl.length).toFixed(1))));
  out.push(card(' lastc', 'Last session', '<div class="bigt" data-since="' + last.t + '" data-ago="1">' + sinceLabel(last.t, true) + '</div>' + kv('Date', fmtDate(last.t)) + kv('Time', ft(last.from) + '–' + ft(last.to)) + kv('Length', fmtDur(last.dur)) + kv('Rating', last.rate + ' / 10') + kv('Released', last.rel ? 'yes' : 'no') + (n > 1 ? kv('Gap before it', fmtGap(prevGap)) : '')));
  out.push(card(' b', 'Records', kv('Most sessions in one day', busiest.n + ' (' + fmtDate(busiest.t) + ')') + kv('Highest rated', hi.rate + ' (' + fmtDate(hi.t) + ')') + kv('Lowest rated', lo.rate + ' (' + fmtDate(lo.t) + ')') + kv('Longest session', fmtDur(lg.dur) + ' (' + fmtDate(lg.t) + ')') + kv('Shortest session', fmtDur(sh.dur) + ' (' + fmtDate(sh.t) + ')') + kv('Best day, avg rating', (bestDay.sum / bestDay.n).toFixed(1) + ' (' + fmtDate(bestDay.t) + ')')));
  out.push(card(' b', 'Streaks and gaps', kv('Current streak', cur + (cur === 1 ? ' day' : ' days')) + kv('Longest streak', longest + (longest === 1 ? ' day' : ' days')) + kv('Time since last load', '<span data-since="' + last.t + '">' + sinceLabel(last.t, false) + '</span>') + kv('Longest gap', n > 1 ? fmtGap(maxGap) : '–') + kv('Average gap', n > 1 ? fmtGap(avgGap) : '–')));
  out.push(card('', 'Last 35 days', '<div class="hm">' + hm + '</div><p class="sub">Oldest first. Brighter means more sessions. The outlined square is today.</p>'));
  out.push(card('', 'This month', '<div class="bigt">' + thisM + '</div><p class="sub">' + (diff === 0 ? 'Same as last month (' + lastM + ').' : (diff > 0 ? '+' + diff + ' vs' : diff + ' vs') + ' last month (' + lastM + ').') + '</p>'));
  out.push(card(' span2', 'Time of day', '<div class="chart sm">' + bars(hrs, hrL, function (h, v) { return pad(h) + ':00, ' + v; }) + '</div>' + kv('Title', titles[topP] + ' (' + Math.round(per[topP] / n * 100) + '% of sessions start ' + topP.toLowerCase() + ')') + kv('Peak hour', pad(peakH) + ':00') + kv('Pace', pace + ' (avg ' + fmtDur(avgD) + ')')));
  out.push(card('', 'Weekdays', '<div class="chart">' + bars(wd, ['M', 'T', 'W', 'T', 'F', 'S', 'S'], function (d, v) { return WN[d] + ': ' + v; }) + '</div><p class="sub">Busiest: ' + WN[peakW] + '.</p>'));
  out.push(card(' b', 'Rating spread', '<div class="chart sm">' + bars(rc, rcL, function (r, v) { return 'Rating ' + (r + 1) + ': ' + v; }) + '</div><p class="sub">Most common rating: ' + modeR + '.</p>'));
  out.push(card('', 'Sweet spot', '<div class="chart">' + bars(ba, BL, function (b, v) { return BL[b] + ' min: ' + v.toFixed(1) + ' avg, ' + bc[b] + ' sessions'; }, 10) + '</div><p class="sub">Best average rating: ' + BL[bestB] + ' min (' + ba[bestB].toFixed(1) + ').</p>'));
  out.push(card(' b', 'Released or not', '<div class="split"><i style="width:' + (rel / n * 100) + '%;background:#f7a9c2"></i><i style="width:' + (unr / n * 100) + '%;background:#fdf1f4"></i></div>' + kv('Released', rel + ', avg rating ' + avgOf(relR, rel)) + kv('Not released', unr + ', avg rating ' + avgOf(unrR, unr))));
  /* ---- more stats ---- */
  var back = function (k) { var d = new Date(today); d.setDate(d.getDate() - k); return d.getTime(); };
  var cr = function (a, b) { return s.filter(function (x) { return x.t >= a && x.t < b; }).length; };
  var avgA = function (a) { return a.length ? a.reduce(function (p, q) { return p + q; }, 0) / a.length : 0; };
  var med = function (a) { var z = a.slice().sort(function (p, q) { return p - q; }), k = z.length; return !k ? 0 : k % 2 ? z[(k - 1) / 2] : (z[k / 2 - 1] + z[k / 2]) / 2; };
  var MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var wk0 = back((new Date(now).getDay() + 6) % 7), lwk0 = (function () { var d = new Date(wk0); d.setDate(d.getDate() - 7); return d.getTime(); })();
  var yr0 = new Date(d0.getFullYear(), 0, 1).getTime(), first = s[0], daysSince = Math.round((today - dstart(first.t)) / DAY) + 1;
  var c7 = cr(back(6), now + 1), c30 = cr(back(29), now + 1), thisW = cr(wk0, now + 1), lastW = cr(lwk0, wk0), thisY = cr(yr0, now + 1);
  var cToday = (days[today] || {n: 0}).n, cYest = (days[back(1)] || {n: 0}).n, weeks = Math.max(1, daysSince / 7), months = Math.max(1, daysSince / 30.44);
  var more = [];

  more.push(card('', 'Calendar', kv('Today', cToday) + kv('Yesterday', cYest) + kv('This week', thisW + ' (last week ' + lastW + ')') + kv('Last 7 days', c7) + kv('Last 30 days', c30) + kv('This year', thisY) + kv('Per week', (n / weeks).toFixed(1)) + kv('Per month', (n / months).toFixed(1)) + kv('First session', fmtDate(first.t) + ' ' + new Date(first.t).getFullYear()) + kv('Days since first', daysSince) + kv('Active days', Math.round(dl.length / daysSince * 100) + '%')));

  var topD = dl.slice().sort(function (a, b) { return b.n - a.n || b.t - a.t; }).slice(0, 3);
  var topR = s.slice().sort(function (a, b) { return b.rate - a.rate || b.t - a.t; }).slice(0, 3);
  var topL = s.slice().sort(function (a, b) { return b.dur - a.dur || b.t - a.t; }).slice(0, 3);
  more.push(card(' b', 'Podium', '<div class="sec" style="margin-top:0">Busiest days</div>' + topD.map(function (d, k) { return kv((k + 1) + '. ' + fmtDate(d.t), d.n); }).join('') +
    '<div class="sec">Highest rated</div>' + topR.map(function (x, k) { return kv((k + 1) + '. ' + fmtDate(x.t), x.rate + ' / 10'); }).join('') +
    '<div class="sec">Longest</div>' + topL.map(function (x, k) { return kv((k + 1) + '. ' + fmtDate(x.t), fmtDur(x.dur)); }).join('')));

  var mv = [], ml = [], mt = [], mn = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
  for (j = 11; j >= 0; j--) {
    var m0 = new Date(d0.getFullYear(), d0.getMonth() - j, 1), m1 = new Date(d0.getFullYear(), d0.getMonth() - j + 1, 1);
    mv.push(cr(m0.getTime(), m1.getTime())); ml.push(mn[m0.getMonth()]); mt.push(m0.toLocaleDateString(undefined, {month: 'short', year: 'numeric'}));
  }
  more.push(card(' span2', 'Last 12 months', '<div class="chart sm">' + bars(mv, ml, function (k, v) { return mt[k] + ': ' + v; }) + '</div><p class="sub">Best month in this range: ' + mt[mv.indexOf(Math.max.apply(null, mv))] + ' (' + Math.max.apply(null, mv) + ').</p>'));

  var dv = [], dlb = [], dtt = [];
  for (j = 13; j >= 0; j--) { var bt = back(j); dv.push((days[bt] || {n: 0}).n); dlb.push('SMTWTFS'.charAt(new Date(bt).getDay())); dtt.push(fmtDate(bt)); }
  var p7 = cr(back(13), back(6)), dd7 = c7 - p7;
  more.push(card('', 'Last 14 days', '<div class="chart sm">' + bars(dv, dlb, function (k, v) { return dtt[k] + ': ' + v; }) + '</div><p class="sub">Last 7 days: ' + c7 + ', the 7 before: ' + p7 + (dd7 ? ' (' + (dd7 > 0 ? '+' : '') + dd7 + ')' : ' (same)') + '.</p>'));

  var hz = [], hzMax = 1, hzH = '<div></div>' + ['00', '04', '08', '12', '16', '20'].map(function (h) { return '<div>' + h + '</div>'; }).join('');
  for (j = 0; j < 7; j++) hz.push([0, 0, 0, 0, 0, 0]);
  s.forEach(function (x) { var dd = new Date(x.t - x.dur * 60000), a = (dd.getDay() + 6) % 7, b = Math.floor(dd.getHours() / 4); hz[a][b]++; if (hz[a][b] > hzMax) hzMax = hz[a][b]; });
  hz.forEach(function (row, a) {
    hzH += '<div>' + 'MTWTFSS'.charAt(a) + '</div>' + row.map(function (v, b) { return '<i title="' + WN[a] + ' ' + pad(b * 4) + ':00 to ' + pad(b * 4 + 3) + ':59: ' + v + '"' + (v ? ' style="background:rgba(247,169,194,' + (0.3 + 0.7 * v / hzMax).toFixed(2) + ')"' : '') + '></i>'; }).join('');
  });
  more.push(card(' b', 'Week map', '<div class="hz">' + hzH + '</div><p class="sub">Rows are weekdays, columns are 4-hour blocks by start time. Darker is more.</p>'));

  var isWE = function (x) { var w = new Date(x.t).getDay(); return w === 0 || w === 6; };
  var wkE = s.filter(isWE), wkD = s.filter(function (x) { return !isWE(x); });
  var agg = function (a) { return a.length ? a.length + ' · rating ' + avgOf(a.reduce(function (p, x) { return p + x.rate; }, 0), a.length) + ' · ' + fmtDur(avgA(a.map(function (x) { return x.dur; }))) : '–'; };
  more.push(card('', 'Weekend or weekday', kv('Weekdays', agg(wkD)) + kv('Weekends', agg(wkE)) + kv('Weekend share', Math.round(wkE.length / n * 100) + '%') + '<p class="sub">Count · average rating · average length.</p>'));

  var rts = s.map(function (x) { return x.rate; }), l10 = rts.slice(-10), p10 = rts.slice(-20, -10), tr = p10.length ? avgA(l10) - avgA(p10) : null;
  more.push(card(' b', 'Rating trend', '<div class="chart sm">' + bars(rts.slice(-20), rts.slice(-20).map(function () { return ''; }), function (k, v) { return 'Rating ' + v; }, 10) + '</div><p class="sub">Your last ' + rts.slice(-20).length + ' ratings, oldest first.</p>' + kv('All time', avgOf(rsum, n)) + kv('Last 10', l10.length ? avgA(l10).toFixed(1) : '–') + kv('The 10 before', p10.length ? avgA(p10).toFixed(1) : '–') + kv('Trend', tr === null ? '–' : Math.abs(tr) < 0.15 ? 'Flat' : (tr > 0 ? 'Up ' : 'Down ') + Math.abs(tr).toFixed(1))));

  var grp = function (keyFn, names) {
    var g = {}; s.forEach(function (x) { var k = keyFn(x), o = g[k] || (g[k] = {s: 0, c: 0}); o.s += x.rate; o.c++; });
    var ks = Object.keys(g).filter(function (k) { return g[k].c >= 2; }); if (!ks.length) return {b: '–', w: '–'};
    ks.sort(function (a, b) { return g[b].s / g[b].c - g[a].s / g[a].c; });
    var f = function (k) { return names(k) + ' (' + (g[k].s / g[k].c).toFixed(1) + ')'; };
    return {b: f(ks[0]), w: ks.length > 1 ? f(ks[ks.length - 1]) : '–'};
  };
  var gW = grp(function (x) { return (new Date(x.t).getDay() + 6) % 7; }, function (k) { return WN[k]; });
  var gP = grp(function (x) { var h = new Date(x.t - x.dur * 60000).getHours(); return h >= 5 && h < 12 ? 'Morning' : h >= 12 && h < 17 ? 'Afternoon' : h >= 17 && h < 22 ? 'Evening' : 'Night'; }, String);
  var gM = grp(function (x) { return new Date(x.t).getMonth(); }, function (k) { return MN[k]; });
  more.push(card('', 'Best and worst', kv('Best weekday', gW.b) + kv('Weakest weekday', gW.w) + kv('Best time of day', gP.b) + kv('Weakest time of day', gP.w) + kv('Best month', gM.b) + kv('Weakest month', gM.w) + '<p class="sub">Average rating. Groups need 2 or more sessions.</p>'));

  var ds = s.map(function (x) { return x.dur; }), dsS = ds.slice().sort(function (p, q) { return p - q; });
  more.push(card(' b', 'Length', '<div class="chart sm">' + bars(bc, BL, function (k, v) { return BL[k] + ' min: ' + v; }) + '</div>' + kv('Median', fmtDur(med(ds))) + kv('Longest 10% start at', fmtDur(dsS[Math.min(n - 1, Math.floor(0.9 * n))])) + kv('Total hours', (tot / 60).toFixed(1) + ' h') + kv('30 min or more', ds.filter(function (v) { return v >= 30; }).length) + kv('Under 5 min', ds.filter(function (v) { return v < 5; }).length)));

  var gs = gaps.slice(), g1 = gs.filter(function (v) { return v < 3600000; }).length, g24 = gs.filter(function (v) { return v >= DAY; }).length, g7 = gs.filter(function (v) { return v >= 7 * DAY; }).length;
  var off = 0, offA = 0, offB = 0;
  for (i = 1; i < dl.length; i++) { var o = Math.round((dl[i].t - dl[i - 1].t) / DAY) - 1; if (o > off) { off = o; offA = dl[i - 1].t; offB = dl[i].t; } }
  var breakNow = Math.max(0, Math.round((today - dl[dl.length - 1].t) / DAY));
  var sd = gs.length ? Math.sqrt(gs.reduce(function (a, b) { return a + (b - avgGap) * (b - avgGap); }, 0) / gs.length) : 0, cv = avgGap ? sd / avgGap : 0;
  more.push(card('', 'Gaps', kv('Median gap', gs.length ? fmtGap(med(gs)) : '–') + kv('Shortest gap', gs.length ? fmtGap(Math.min.apply(null, gs)) : '–') + kv('Under 1 hour', g1) + kv('24 hours or more', g24) + kv('7 days or more', g7) + kv('Longest break', off ? off + (off === 1 ? ' day' : ' days') + ', ' + fmtDate(offA) + ' to ' + fmtDate(offB) : 'none') + kv('Days off right now', breakNow) + kv('Rhythm', gs.length < 4 ? '–' : cv < 0.6 ? 'Clockwork' : cv < 1.2 ? 'Regular' : 'Wild')));

  var mxl = ds.reduce(function (a, b) { return a + b; }, 0) / n, sxy = 0, sxx = 0, syy = 0;
  s.forEach(function (x) { sxy += (x.dur - mxl) * (x.rate - rsum / n); sxx += (x.dur - mxl) * (x.dur - mxl); syy += (x.rate - rsum / n) * (x.rate - rsum / n); });
  var rr = n >= 5 && sxx && syy ? sxy / Math.sqrt(sxx * syy) : null;
  var after = function (min, max) { var a = []; for (i = 1; i < n; i++) { var g = s[i].t - s[i - 1].t; if (g >= min && g < max) a.push(s[i].rate); } return a.length ? avgA(a).toFixed(1) + ' (' + a.length + ')' : '–'; };
  more.push(card(' b', 'What goes with what', kv('Length and rating', rr === null ? 'needs 5 sessions' : (Math.abs(rr) < 0.3 ? 'no clear link' : rr > 0 ? 'longer rates higher' : 'shorter rates higher') + ' (r ' + rr.toFixed(2) + ')') + kv('After under 24h', after(0, DAY)) + kv('After 24h or more', after(DAY, Infinity)) + kv('After 3 days or more', after(3 * DAY, Infinity)) + '<p class="sub">Average rating of the session that followed the gap, with the count.</p>'));

  var runBest = function (f) { var b = 0, c = 0; s.forEach(function (x) { c = f(x) ? c + 1 : 0; if (c > b) b = c; }); return b; };
  var startH = function (x) { return new Date(x.t - x.dur * 60000).getHours(); };
  more.push(card('', 'Odd counts', kv('Rated 10', cnt2(function (x) { return x.rate === 10; })) + kv('Rated 1', cnt2(function (x) { return x.rate === 1; })) + kv('Rated 7', cnt2(function (x) { return x.rate === 7; })) + kv('Crossed midnight', cnt2(function (x) { return dstart(x.t - x.dur * 60000) !== dstart(x.t); })) + kv('Ended 11:11 or 22:22', cnt2(function (x) { return x.to === '11:11' || x.to === '22:22'; })) + kv('Exactly 10 min', cnt2(function (x) { return x.dur === 10; })) + kv('Started 00:00 to 04:59', cnt2(function (x) { return startH(x) < 5; })) + kv('On Friday the 13th', cnt2(function (x) { var d = new Date(x.t); return d.getDate() === 13 && d.getDay() === 5; })) + kv('Most released in a row', runBest(function (x) { return x.rel; })) + kv('Most rated 8+ in a row', runBest(function (x) { return x.rate >= 8; }))));
  function cnt2(f) { return s.filter(f).length; }

  var tmap = {}; s.forEach(function (x) { (x.tags || []).forEach(function (t) { var o = tmap[t] || (tmap[t] = {c: 0, r: 0, d: 0}); o.c++; o.r += x.rate; o.d += x.dur; }); });
  var tk = Object.keys(tmap).sort(function (a, b) { return tmap[b].c - tmap[a].c; });
  if (tk.length) {
    var tb = tk.filter(function (t) { return tmap[t].c >= 2; }).sort(function (a, b) { return tmap[b].r / tmap[b].c - tmap[a].r / tmap[a].c; })[0];
    more.push(card(' span2', 'Tags', tk.slice(0, 12).map(function (t) { return kv(esc(t), tmap[t].c + ' · rating ' + avgOf(tmap[t].r, tmap[t].c) + ' · ' + fmtDur(tmap[t].d / tmap[t].c)); }).join('') + kv('Best rated tag', tb ? esc(tb) + ' (' + (tmap[tb].r / tmap[tb].c).toFixed(1) + ')' : '–') + kv('Sessions without a tag', s.filter(function (x) { return !(x.tags && x.tags.length); }).length) + '<p class="sub">Count · average rating · average length. Best rated needs 2 or more sessions.</p>'));
  }
  var ins = [], overall = rsum / n, overD = tot / n;
  var TPn = function (x) { var h = new Date(x.t - x.dur * 60000).getHours(); return h >= 5 && h < 12 ? 'in the morning' : h >= 12 && h < 17 ? 'in the afternoon' : h >= 17 && h < 22 ? 'in the evening' : 'at night'; };
  tk.forEach(function (t) {
    var o = tmap[t]; if (o.c < 3) return;
    var dr = o.r / o.c - overall, dd = o.d / o.c / overD - 1, te = s.filter(function (x) { return (x.tags || []).indexOf(t) >= 0; });
    if (Math.abs(dr) >= 0.5) ins.push({w: Math.abs(dr), t: 'Sessions tagged ' + esc(t) + ' rate ' + Math.abs(dr).toFixed(1) + (dr > 0 ? ' higher' : ' lower') + ' than your average.'});
    if (Math.abs(dd) >= 0.3) ins.push({w: Math.abs(dd) * 3, t: esc(t) + ' sessions run ' + Math.round(Math.abs(dd) * 100) + '% ' + (dd > 0 ? 'longer' : 'shorter') + ' than usual.'});
    var pc = {}; te.forEach(function (x) { var q = TPn(x); pc[q] = (pc[q] || 0) + 1; });
    var pk = Object.keys(pc).sort(function (p1, p2) { return pc[p2] - pc[p1]; })[0];
    if (pc[pk] / o.c >= 0.6) ins.push({w: 0.4, t: esc(t) + ' mostly happens ' + pk + '.'});
  });
  var pm = {}; s.forEach(function (x) { var g = (x.tags || []).slice().sort(); for (var u1 = 0; u1 < g.length; u1++) for (var u2 = u1 + 1; u2 < g.length; u2++) { var kk = g[u1] + '\u0001' + g[u2]; pm[kk] = (pm[kk] || 0) + 1; } });
  var pb = Object.keys(pm).sort(function (p1, p2) { return pm[p2] - pm[p1]; })[0];
  if (pb && pm[pb] >= 2) ins.push({w: 0.35, t: 'Most common pair: ' + esc(pb.split('\u0001')[0]) + ' and ' + esc(pb.split('\u0001')[1]) + ' (' + pm[pb] + ' times).'});
  var untag = s.filter(function (x) { return !(x.tags && x.tags.length); }).length;
  if (tk.length && untag / n >= 0.5) ins.push({w: 0.2, t: Math.round(untag / n * 100) + '% of your sessions have no tag.'});
  ins.sort(function (p1, p2) { return p2.w - p1.w; });
  more.push(card(' b', 'Tag insights', ins.length ? ins.slice(0, 5).map(function (q) { return '<p style="margin:8px 0">' + q.t + '</p>'; }).join('') : '<p class="sub" style="margin:0">' + (tk.length ? 'Use the same tag on 3 or more sessions and insights show up here.' : 'Add tags in Settings and use them when you log a session. Insights show up here.') + '</p>'));
  var span = Math.max(1, Math.min(30, daysSince)), pace = c30 / span, dim = new Date(d0.getFullYear(), d0.getMonth() + 1, 0).getDate(), leftM = dim - d0.getDate(), leftY = Math.round((new Date(d0.getFullYear(), 11, 31).getTime() - today) / DAY);
  var etaD = nextM && pace > 0 ? Math.ceil((nextM - n) / pace) : 0, etaT = new Date(today); etaT.setDate(etaT.getDate() + etaD);
  more.push(card(' b', 'Forecast', kv('Pace', pace.toFixed(2) + ' per day') + kv('Next milestone', nextM ? nextM + (etaD ? ', about ' + fmtDate(etaT.getTime()) : '') : '–') + kv('Projected this month', Math.round(thisM + pace * leftM)) + kv('Projected this year', Math.round(thisY + pace * leftY)) + '<p class="sub">Estimates at your last ' + span + '-day pace. They change as you do.</p>'));
  more.forEach(function (c) { out.push(c); });
  var byT = {}; out.forEach(function (h) { var m = h.match(/<h2[^>]*>([^<(]*)/); if (m) byT[m[1].trim()] = h; });
  return statsPremium({s: s, n: n, rel: rel, rsum: rsum, cur: cur, longest: longest, maxGap: maxGap, avgGap: avgGap, gaps: gaps, hi: hi, lg: lg, busiest: busiest, days: days, mx: mx, today: today,
    hrs: hrs, wd: wd, peakW: peakW, peakH: peakH, per: per, topP: topP, titles: titles, WN: WN, thisM: thisM, lastM: lastM, mv: mv, ml: ml, mt: mt, mine: mine, tagCard: byT['Tag insights']});
}
var SPICO = {moon: '<path d="M19 14.5A7.5 7.5 0 1 1 9.5 5a6 6 0 0 0 9.5 9.5Z"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>', fire: '<path d="M12 3c.5 3.5 5 5.5 5 10.5a5 5 0 0 1-10 0c0-2.6 1.6-4 2.4-6 .9 1.2 1.6 2.4 1.8 3.8C12.4 9 12.6 6 12 3Z"/>', cal: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>', star: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7Z"/>'};
function spIc(k, cls) { return '<svg class="' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + SPICO[k] + '</svg>'; }
function spark(vals) {
  if (vals.length < 2) return '';
  var mx = Math.max.apply(null, vals), mn = Math.min.apply(null, vals), rg = mx - mn || 1;
  return '<svg class="spk" viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true"><polyline points="' + vals.map(function (v, i) { return (i / (vals.length - 1) * 100).toFixed(1) + ',' + (21 - (v - mn) / rg * 18).toFixed(1); }).join(' ') + '"/></svg>';
}
function statsPremium(o) {
  var h = '', now = Date.now(), WEEK = 7 * 86400000, i;
  var pct = Math.round(o.per[o.topP] / o.n * 100), MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var avgR = o.rsum / o.n;
  /* story cards */
  var sc = [
    {k: o.topP === 'Night' || o.topP === 'Evening' ? 'moon' : 'sun', kick: 'Your type', big: o.titles[o.topP], sub: pct + '% of your sessions start in the ' + o.topP.toLowerCase() + '. Peak hour ' + pad(o.peakH) + ':00.'},
    o.cur ? {k: 'fire', kick: 'On fire', big: o.cur + (o.cur === 1 ? ' day' : ' days'), sub: o.cur >= o.longest ? 'Your current streak, and your longest ever. Keep it going today.' : 'Your current streak. Your record is ' + o.longest + ' days.'}
          : {k: 'fire', kick: 'Best streak', big: o.longest + (o.longest === 1 ? ' day' : ' days'), sub: 'Your longest run so far. Log today to start a new one.'},
    {k: 'cal', kick: 'Busiest day', big: o.WN[o.peakW], sub: o.wd[o.peakW] + ' of your ' + o.n + ' sessions happened on a ' + o.WN[o.peakW] + '.'},
    {k: 'star', kick: 'Average rating', big: avgR.toFixed(1) + ' / 10', sub: 'Your best was a ' + o.hi.rate + ' on ' + fmtDate(o.hi.t) + '.'}
  ];
  h += '<div class="span2 spst" aria-label="Highlights"><div class="spsl" id="spSl">' + sc.map(function (c) { return '<article class="spc">' + spIc(c.k, 'spw') + '<span class="spk2">' + c.kick + '</span><div><b>' + c.big + '</b><p>' + c.sub + '</p></div></article>'; }).join('') + '</div><div class="spdots" aria-hidden="true">' + sc.map(function (c, k) { return '<i' + (k ? '' : ' class="on"') + '></i>'; }).join('') + '</div></div>';
  /* ring: this month vs last */
  var dn = new Date(now), lmName = MN[(dn.getMonth() + 11) % 12], diff = o.thisM - o.lastM, fr = Math.min(1, o.thisM / Math.max(1, o.lastM, o.thisM)), R = 92, C = 2 * Math.PI * R, ang = 2 * Math.PI * fr - Math.PI / 2;
  h += '<div class="span2 spring"><span class="splab">This month</span><div class="sprw"><svg viewBox="0 0 230 230" role="img" aria-label="' + o.thisM + ' sessions this month"><defs><linearGradient id="spRg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cfcdd6"/></linearGradient></defs><circle cx="115" cy="115" r="' + R + '" fill="none" stroke="var(--t-in,#1b1b23)" stroke-width="18"/>' +
    (fr > 0 ? '<circle cx="115" cy="115" r="' + R + '" fill="none" stroke="url(#spRg)" stroke-width="18" stroke-linecap="round" stroke-dasharray="' + (C * fr).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 115 115)"/><circle cx="' + (115 + R * Math.cos(ang)).toFixed(1) + '" cy="' + (115 + R * Math.sin(ang)).toFixed(1) + '" r="5" fill="#0b0b0f"/>' : '') +
    '</svg><div class="sprc"><b>' + o.thisM + '</b><span>' + (o.thisM === 1 ? 'session' : 'sessions') + '</span><em>' + (diff === 0 ? 'Same as ' + lmName : (diff > 0 ? '+' : '') + diff + ' vs ' + lmName) + '</em></div></div></div>';
  /* tiles with sparklines */
  var wk = [], wr = [];
  for (i = 7; i >= 0; i--) { var a0 = now - (i + 1) * WEEK, b0 = now - i * WEEK, w = o.s.filter(function (x) { return x.t > a0 && x.t <= b0; }); wk.push(w.filter(function (x) { return x.rel; }).length); wr.push(w.length ? w.reduce(function (q, x) { return q + x.rate; }, 0) / w.length : (wr.length ? wr[wr.length - 1] : avgR)); }
  var gw = o.gaps.slice(-8).map(function (g) { return g / 3600000; });
  h += '<div class="span2 sptiles">' +
    '<div class="spt"><b>' + o.rel + '</b><span>loads</span>' + spark(wk) + '</div>' +
    '<div class="spt"><b>' + avgR.toFixed(1) + '</b><span>avg rating</span>' + spark(wr) + '</div>' +
    '<div class="spt"><b>' + o.cur + '</b><span>day streak</span><em>best ' + o.longest + '</em></div>' +
    '<div class="spt"><b>' + (o.gaps.length ? fmtGap(o.avgGap) : '–') + '</b><span>avg gap</span>' + spark(gw) + '</div></div>';
  /* droplet calendar */
  var dr = '';
  for (var j = 34; j >= 0; j--) {
    var dt = new Date(o.today); dt.setDate(dt.getDate() - j);
    var c = (o.days[dt.getTime()] || {n: 0}).n, k = 34 - j, cx = 26 + (k % 7) * 48, cy = 26 + Math.floor(k / 7) * 44;
    if (!c) dr += '<circle cx="' + cx + '" cy="' + cy + '" r="4" fill="var(--t-edge,#2c2c37)"/>';
    else { var sz = 6 + 10 * Math.min(1, c / o.mx); dr += '<path d="M' + cx + ' ' + (cy - sz * 1.4).toFixed(1) + 'C' + cx + ' ' + (cy - sz * 1.4).toFixed(1) + ' ' + (cx - sz).toFixed(1) + ' ' + (cy - sz * .2).toFixed(1) + ' ' + (cx - sz).toFixed(1) + ' ' + (cy + sz * .35).toFixed(1) + 'A' + sz.toFixed(1) + ' ' + sz.toFixed(1) + ' 0 0 0 ' + (cx + sz).toFixed(1) + ' ' + (cy + sz * .35).toFixed(1) + 'C' + (cx + sz).toFixed(1) + ' ' + (cy - sz * .2).toFixed(1) + ' ' + cx + ' ' + (cy - sz * 1.4).toFixed(1) + ' ' + cx + ' ' + (cy - sz * 1.4).toFixed(1) + 'Z" fill="#f4f4f6" opacity="' + (0.45 + 0.55 * Math.min(1, c / o.mx)).toFixed(2) + '"><title>' + fmtDate(dt.getTime()) + ': ' + c + '</title></path>'; }
    if (j === 0) dr += '<circle cx="' + cx + '" cy="' + cy + '" r="18" fill="none" stroke="var(--t-acc2,#ff6b88)" stroke-width="2"/>';
  }
  h += card(' span2 spcal', 'Last 35 days', '<svg viewBox="0 0 340 226" role="img" aria-label="Sessions per day over the last 35 days">' + dr + '</svg><p class="sub">Bigger drop, more sessions. The ring is today.</p>');
  /* radial clock */
  var hm2 = Math.max.apply(null, o.hrs) || 1, bars = '';
  o.hrs.forEach(function (v, hh) { var a1 = 2 * Math.PI * hh / 24 - Math.PI / 2, r0 = 46, r1 = r0 + 8 + v / hm2 * 58; bars += '<line x1="' + (120 + r0 * Math.cos(a1)).toFixed(1) + '" y1="' + (120 + r0 * Math.sin(a1)).toFixed(1) + '" x2="' + (120 + r1 * Math.cos(a1)).toFixed(1) + '" y2="' + (120 + r1 * Math.sin(a1)).toFixed(1) + '" stroke="#f4f4f6" stroke-width="7" stroke-linecap="round" opacity="' + (v ? 0.35 + 0.65 * v / hm2 : 0.12).toFixed(2) + '"/>'; });
  var lbl = function (t, x, y, an) { return '<text x="' + x + '" y="' + y + '" text-anchor="' + an + '" font-size="11" fill="var(--t-mute,#b9b9c7)">' + t + '</text>'; };
  h += card(' span2 spclk', 'When you log', '<svg viewBox="0 0 240 240" role="img" aria-label="Sessions by hour, peak at ' + pad(o.peakH) + ':00"><circle cx="120" cy="120" r="38" fill="var(--t-in,#1b1b23)"/>' + bars + '<text x="120" y="118" text-anchor="middle" class="spck">' + pad(o.peakH) + ':00</text><text x="120" y="136" text-anchor="middle" font-size="10" font-weight="700" letter-spacing="1" fill="var(--t-mute,#b9b9c7)">PEAK HOUR</text>' + lbl('00', 120, 10, 'middle') + lbl('06', 236, 124, 'end') + lbl('12', 120, 239, 'middle') + lbl('18', 4, 124, 'start') + '</svg><b class="spct">' + o.titles[o.topP] + '</b><p class="sub">' + pct + '% of sessions start in the ' + o.topP.toLowerCase() + ' · busiest on ' + o.WN[o.peakW] + '</p>');
  /* records as metal plaques */
  var pl = function (v, l, d) { return '<div class="spp"><div><b>' + v + '</b><span>' + l + '</span><em>' + d + '</em></div></div>'; };
  h += '<div class="span2 sprec"><span class="splab">Records</span><div class="sppg">' + pl(fmtDur(o.lg.dur), 'Longest session', fmtDate(o.lg.t)) + pl(o.hi.rate + '/10', 'Best rating', fmtDate(o.hi.t)) + pl(o.longest + (o.longest === 1 ? ' day' : ' days'), 'Longest streak', o.cur >= o.longest && o.cur ? 'Right now' : 'Personal best') + pl(o.n > 1 ? fmtGap(o.maxGap) : '–', 'Longest gap', o.busiest.n + ' max in one day') + '</div></div>';
  /* last 12 months */
  var mmx = Math.max.apply(null, o.mv) || 1;
  h += card(' span2 spmon', 'Last 12 months', '<div class="spmb">' + o.mv.map(function (v, k) { return '<div><i style="height:' + Math.max(6, v / mmx * 120).toFixed(0) + 'px"' + (v ? ' class="on"' : '') + ' title="' + esc(o.mt[k]) + ': ' + v + '"></i><span>' + o.ml[k] + '</span></div>'; }).join('') + '</div>');
  if (o.mine && (S.tags || []).length && o.tagCard) h += o.tagCard;
  return h;
}
document.addEventListener('scroll', function (e) {
  var sl = e.target; if (!sl || !sl.classList || !sl.classList.contains('spsl')) return;
  var k = Math.round(sl.scrollLeft / (sl.firstElementChild ? sl.firstElementChild.offsetWidth + 12 : 1)), ds = sl.parentNode.querySelectorAll('.spdots i');
  for (var q = 0; q < ds.length; q++) ds[q].classList.toggle('on', q === k);
}, true);
function renderStats() { $('sg').innerHTML = statsHtml(E, true); }
/* ---------- game: LDs, levels, badges, challenges, shop ---------- */
function saveG() { if (CLOUD) queueProf(); else wr('game', G); }
function asc(a, b) { return a.t - b.t; }
function toast(m) { if (!S.pop) return; var t = $('toast'); t.textContent = m; t.hidden = false; clearTimeout(tTimer); tTimer = setTimeout(function () { t.hidden = true; }, 3800); }

function dayStreakMap(arr, fz) {
  var ds = {}, all = {}; arr.forEach(function (x) { ds[dstart(x.t)] = 1; all[dstart(x.t)] = 1; });
  if (fz) Object.keys(fz).forEach(function (k) { all[k] = 1; });
  var ks = Object.keys(all).map(Number).sort(function (a, b) { return a - b; }), m = {}, run = 0;
  ks.forEach(function (k, i) { var inc = ds[k] ? 1 : 0; run = i && Math.round((k - ks[i - 1]) / 86400000) === 1 ? run + inc : inc; m[k] = run; });
  return m;
}
function boosted(t) { return G.boosts.some(function (b) { return t >= b.from && t < b.to; }); }
function loadPoints(arr) {
  var s = arr.slice().sort(asc), sm = dayStreakMap(arr, arr === E ? G.fd : null), cnt = {}, tot = 0;
  s.forEach(function (x) {
    var k = dstart(x.t); cnt[k] = (cnt[k] || 0) + 1;
    if (cnt[k] > 3) return;
    var p = 10; if (cnt[k] === 1) p += 5 + Math.min(20, 2 * (sm[k] - 1));
    tot += boosted(x.t) ? p * 2 : p;
  });
  return tot;
}
var LN = ['Droplet', 'Dribble', 'Drizzle', 'Puddle', 'Splash', 'Stream', 'Creek', 'Pond', 'River', 'Lake', 'Waterfall', 'Ocean', 'Tsunami', 'Cosmic Cream'];
function lvlOf(xp) { return Math.floor((1 + Math.sqrt(1 + 4 * xp / 25)) / 2); }
function xpFor(L) { return 25 * L * (L - 1); }
function lvlName(L) { return LN[Math.min(L, LN.length) - 1]; }
function locked() { return 0; }
function totals() { var lp = loadPoints(E), xp = lp + G.bonus; return {lp: lp, xp: xp, bal: Math.max(0, xp - G.spent - (G.lost || 0) - locked()), L: lvlOf(xp)}; }

function ctxOf(arr) {
  var s = arr.slice().sort(asc), n = s.length;
  var c = {n: n, streak: 0, busy: 0, hi: 0, lo: 11, maxDur: 0, minDur: 1e9, night: 0, morning: 0, afternoon: 0, evening: 0, wk: 0, mon: 0, wd: {}, rs: {}, gap: 0, metro: false, swing: false, ladder: false, tens2: false, pal: false, angel: false, cross: false, witch: false, dawn: false, leap: false, f13: false, ny: false, vday: false, hween: false, lucky7: false, round10: false, bull: false, sum: 0};
  var dayN = {}, same = 1, up = 1, d7 = {}, fr = {}, tu = {};
  s.forEach(function (x, k) {
    var sh = new Date(x.t - x.dur * 60000).getHours(), d = new Date(x.t), dk = dstart(x.t), w = d.getDay(), dg = x.to.replace(':', '');
    dayN[dk] = (dayN[dk] || 0) + 1;
    c.sum += x.rate; c.hi = Math.max(c.hi, x.rate); c.lo = Math.min(c.lo, x.rate); c.maxDur = Math.max(c.maxDur, x.dur); c.minDur = Math.min(c.minDur, x.dur);
    if (sh >= 22 || sh < 5) c.night++; else if (sh < 12) c.morning++; else if (sh < 17) c.afternoon++; else c.evening++;
    if (sh === 3) c.witch = true; if (sh === 5) c.dawn = true;
    c.wd[w] = 1; if (w === 0 || w === 6) c.wk++; if (w === 1) c.mon++;
    c.rs[x.rate] = 1;
    if (dg.charAt(0) === dg.charAt(3) && dg.charAt(1) === dg.charAt(2)) c.pal = true;
    if (x.to === '11:11' || x.to === '22:22') c.angel = true;
    if (x.from > x.to) c.cross = true;
    if (d.getMonth() === 1 && d.getDate() === 29) c.leap = true;
    if (w === 5 && d.getDate() === 13) c.f13 = true;
    if (d.getMonth() === 0 && d.getDate() === 1) c.ny = true;
    if (d.getMonth() === 1 && d.getDate() === 14) c.vday = true;
    if (d.getMonth() === 9 && d.getDate() === 31) c.hween = true;
    if (x.dur === 7 && x.rate === 7) c.lucky7 = true;
    if (x.dur === 10) c.round10 = true;
    if (x.rate === 7) { d7[dk] = (d7[dk] || 0) + 1; if (d7[dk] >= 3) c.t7 = true; }
    (fr[x.from] || (fr[x.from] = {}))[dk] = 1; if (Object.keys(fr[x.from]).length >= 3) c.clock = true;
    if (sh === 0) c.snack = true;
    (x.tags || []).forEach(function (t) { tu[t] = 1; });
    if (x.dur === 10 && x.rate === 10) c.bull = true;
    if (k) {
      var p = s[k - 1], g = (x.t - p.t) / 86400000;
      c.gap = Math.max(c.gap, g);
      if (x.t - p.t < 1800000) c.b2b = true;
      if (k >= 9 && x.t - s[k - 9].t <= 7 * 86400000) c.hot = true;
      same = x.rate === p.rate ? same + 1 : 1; if (same >= 5) c.metro = true;
      up = x.rate > p.rate ? up + 1 : 1; if (up >= 3) c.ladder = true;
      if (Math.abs(x.rate - p.rate) >= 7) c.swing = true;
      if (x.rate === 10 && p.rate === 10) c.tens2 = true;
    }
  });
  Object.keys(dayN).forEach(function (k) { c.busy = Math.max(c.busy, dayN[k]); });
  var sm = dayStreakMap(arr, arr === E ? G.fd : null); Object.keys(sm).forEach(function (k) { c.streak = Math.max(c.streak, sm[k]); });
  c.variety = c.night > 0 && c.morning > 0 && c.afternoon > 0 && c.evening > 0;
  c.wdAll = Object.keys(c.wd).length === 7; c.spec = Object.keys(c.rs).length === 10; c.avg = n ? c.sum / n : 0;
  c.fr = F.length; c.named = !!P.name; c.owned = Object.keys(G.owned).length; c.spent = G.spent;
  c.crin = !!G.crin; c.crw = G.crw || 0;
  var evl = G.evlog || {}, evs = {}; Object.keys(evl).forEach(function (k) { evs[evl[k].id] = 1; }); c.evd = Object.keys(evl).length; c.evk = Object.keys(evs).length; c.evGold = !!evs.gold; c.evLucky = !!evs.lucky7;
  c.chc = Object.keys(G.claimed).filter(function (k) { return k.indexOf('c:') === 0; }).length;
  c.L = lvlOf(loadPoints(arr) + G.bonus);
  c.dec26 = 0; c.ny27 = false; c.v27 = false;
  arr.forEach(function (x) { var d = new Date(x.t); if (d.getFullYear() === 2026 && d.getMonth() === 11) c.dec26++; if (d.getFullYear() === 2027 && d.getMonth() === 0 && d.getDate() === 1) c.ny27 = true; if (d.getFullYear() === 2027 && d.getMonth() === 1 && d.getDate() === 14) c.v27 = true; });
  var jt = typeof awJoined === 'function' ? awJoined() : 0; c.og = !!jt && new Date(jt).getFullYear() <= 2026;
  var gs = G.st || {}; c.nud = gs.nud || 0; c.fu = gs.fu || 0; c.dw = gs.dw || 0; c.pr = gs.pr || 0; c.wr = gs.wr || 0; c.tg = (S.tags || []).length; c.tgu = Object.keys(tu).length;
  return c;
}
function rarOf(r) { return r <= 20 ? 'Common' : r <= 45 ? 'Uncommon' : r <= 75 ? 'Rare' : r <= 120 ? 'Epic' : 'Legendary'; }
var RC = {Common: 'c', Uncommon: 'u', Rare: 'r', Epic: 'e', Legendary: 'l'};
var BADGES = [
  ['m1', 'First Drop', 'Log your first session', 10, function (c) { return c.n >= 1; }, 'first'],
  ['s7', 'Week Streak', 'Log on 7 days in a row', 75, function (c) { return c.streak >= 7; }, 'wk'],
  ['s30', 'Month Streak', 'Log on 30 days in a row', 400, function (c) { return c.streak >= 30; }, 'mo'],
  ['m100', 'Century', 'Log 100 sessions', 200, function (c) { return c.n >= 100; }, 'cent'],
  ['r1', 'Perfect 10', 'Rate a session 10 out of 10', 25, function (c) { return c.hi === 10; }, 'ten'],
  ['z2', 'Duelist', 'Win your first duel', 40, function (c) { return c.dw >= 1; }, 'duel'],
  ['z3', 'Gladiator', 'Win 5 duels', 100, function (c) { return c.dw >= 5; }, 'glad'],
  ['cr1', 'Crew Goals', 'Fill your crew tank before the week ends', 100, function (c) { return c.crw >= 1; }, 'crew'],
  ['og', 'Founder', 'Join Creamer in its first year', 50, function (c) { return c.og; }, 'og', '2026'],
  ['w26', 'Winter Pour', 'Log 15 sessions in December 2026', 80, function (c) { return c.dec26 >= 15; }, 'win', 'Dec 2026'],
  ['ny27', 'New Year 2027', 'Log a session on January 1, 2027', 50, function (c) { return c.ny27; }, 'ny', 'Jan 1, 2027'],
  ['v27', 'Valentine', 'Log a session on February 14, 2027', 40, function (c) { return c.v27; }, 'val', 'Feb 14, 2027']
].map(function (b) { return {id: b[0], n: b[1], d: b[2], r: b[3], f: b[4], s: false, des: b[5], lim: b[6] || '', rar: rarOf(b[3])}; });
var BMAP = {}; BADGES.forEach(function (b) { BMAP[b.id] = b; });
function earnedSet() { var c = ctxOf(E), o = {}; BADGES.forEach(function (b) { if (b.f(c)) o[b.id] = 1; }); return o; }

function sh(x) { return new Date(x.t - x.dur * 60000).getHours(); }
function per(x) { var h = sh(x); return h >= 22 || h < 5 ? 'n' : h < 12 ? 'm' : h < 17 ? 'a' : 'e'; }
function cnt(a, f) { return a.filter(f).length; }
var CH = {
  d: [
    {id: 'd1', n: 'Log a session', g: 1, r: 15, p: function (a) { return a.length; }},
    {id: 'd2', n: 'Log 2 sessions', g: 2, r: 25, p: function (a) { return a.length; }},
    {id: 'd3', n: 'A session of 10+ min', g: 1, r: 20, p: function (a) { return cnt(a, function (x) { return x.dur >= 10; }); }},
    {id: 'd4', n: 'A session rated 8 or higher', g: 1, r: 20, p: function (a) { return cnt(a, function (x) { return x.rate >= 8; }); }},
    {id: 'd5', n: 'A session that starts before 12:00', g: 1, r: 20, p: function (a) { return cnt(a, function (x) { return sh(x) < 12; }); }},
    {id: 'd6', n: 'A session that starts after 21:00', g: 1, r: 20, p: function (a) { return cnt(a, function (x) { return sh(x) >= 21; }); }},
    {id: 'd7', n: 'A load', g: 1, r: 15, p: function (a) { return cnt(a, function (x) { return x.rel; }); }},
    {id: 'd8', n: 'A session rated exactly 7', g: 1, r: 20, p: function (a) { return cnt(a, function (x) { return x.rate === 7; }); }},
    {id: 'd9', n: 'A quick one: 5 min or less', g: 1, r: 15, p: function (a) { return cnt(a, function (x) { return x.dur <= 5; }); }},
    {id: 'd10', n: 'A session of 20+ min', g: 1, r: 30, p: function (a) { return cnt(a, function (x) { return x.dur >= 20; }); }},
    {id: 'd11', n: 'Log 3 sessions', g: 3, r: 40, p: function (a) { return a.length; }},
    {id: 'd12', n: 'Two sessions rated 6 or higher', g: 2, r: 35, p: function (a) { return cnt(a, function (x) { return x.rate >= 6; }); }},
    {id: 'd13', n: 'A session that starts 12:00 to 16:59', g: 1, r: 20, p: function (a) { return cnt(a, function (x) { var h = sh(x); return h >= 12 && h < 17; }); }},
    {id: 'd14', n: 'A session rated 9 or 10', g: 1, r: 30, p: function (a) { return cnt(a, function (x) { return x.rate >= 9; }); }},
    {id: 'd15', n: 'A session of 15+ min', g: 1, r: 25, p: function (a) { return cnt(a, function (x) { return x.dur >= 15; }); }},
    {id: 'd16', n: 'Two sessions of 5+ min', g: 2, r: 30, p: function (a) { return cnt(a, function (x) { return x.dur >= 5; }); }},
    {id: 'd17', n: 'A session rated 6 or higher', g: 1, r: 15, p: function (a) { return cnt(a, function (x) { return x.rate >= 6; }); }},
    {id: 'd18', n: 'Two loads', g: 2, r: 30, p: function (a) { return cnt(a, function (x) { return x.rel; }); }},
    {id: 'd19', n: 'A session rated 10', g: 1, r: 40, p: function (a) { return cnt(a, function (x) { return x.rate === 10; }); }},
    {id: 'd20', n: 'A session that starts 05:00 to 08:59', g: 1, r: 25, p: function (a) { return cnt(a, function (x) { var h = sh(x); return h >= 5 && h < 9; }); }},
    {id: 'd21', n: 'A session that starts 17:00 to 20:59', g: 1, r: 20, p: function (a) { return cnt(a, function (x) { var h = sh(x); return h >= 17 && h < 21; }); }},
    {id: 'd22', n: 'A session rated 5 or lower', g: 1, r: 15, p: function (a) { return cnt(a, function (x) { return x.rate <= 5; }); }},
    {id: 'd23', n: '30 minutes in total', g: 30, r: 35, p: function (a) { return a.reduce(function (s, x) { return s + x.dur; }, 0); }},
    {id: 'd24', n: '45 minutes in total', g: 45, r: 45, p: function (a) { return a.reduce(function (s, x) { return s + x.dur; }, 0); }},
    {id: 'd25', n: 'A session that starts after midnight', g: 1, r: 30, p: function (a) { return cnt(a, function (x) { return sh(x) < 5; }); }},
    {id: 'd26', n: 'A tagged session', g: 1, r: 20, p: function (a) { return cnt(a, function (x) { return (x.tags || []).length > 0; }); }},
    {id: 'd27', n: 'Three sessions rated 5 or higher', g: 3, r: 45, p: function (a) { return cnt(a, function (x) { return x.rate >= 5; }); }},
    {id: 'd28', n: 'A session rated 7 or higher', g: 1, r: 20, p: function (a) { return cnt(a, function (x) { return x.rate >= 7; }); }},
    {id: 'd29', n: 'A session under 3 min', g: 1, r: 15, p: function (a) { return cnt(a, function (x) { return x.dur < 3; }); }},
    {id: 'd30', n: 'A session that starts 21:00 to 22:59', g: 1, r: 20, p: function (a) { return cnt(a, function (x) { var h = sh(x); return h >= 21 && h < 23; }); }}
  ],
  w: [
    {id: 'w1', n: 'Log 5 sessions', g: 5, r: 60, p: function (a) { return a.length; }},
    {id: 'w2', n: 'Log on 3 different days', g: 3, r: 60, p: function (a) { var d = {}; a.forEach(function (x) { d[dstart(x.t)] = 1; }); return Object.keys(d).length; }},
    {id: 'w3', n: '60 minutes in total', g: 60, r: 60, p: function (a) { return a.reduce(function (s, x) { return s + x.dur; }, 0); }},
    {id: 'w4', n: 'Average rating 7+ across 3 sessions', g: 1, r: 70, p: function (a) { return a.length >= 3 && a.reduce(function (s, x) { return s + x.rate; }, 0) / a.length >= 7 ? 1 : 0; }},
    {id: 'w5', n: 'A session on Saturday or Sunday', g: 1, r: 50, p: function (a) { return cnt(a, function (x) { var w = new Date(x.t).getDay(); return w === 0 || w === 6; }); }},
    {id: 'w6', n: 'Sessions in 3 parts of the day', g: 3, r: 80, p: function (a) { var d = {}; a.forEach(function (x) { d[per(x)] = 1; }); return Object.keys(d).length; }},
    {id: 'w7', n: 'Take a break: 24h+ between two sessions', g: 1, r: 70, p: function (a) { for (var i = 1; i < a.length; i++) if (a[i].t - a[i - 1].t >= 86400000) return 1; return 0; }},
    {id: 'w8', n: 'A 3-day streak', g: 3, r: 100, p: function (a) { var m = dayStreakMap(a), b = 0; Object.keys(m).forEach(function (k) { b = Math.max(b, m[k]); }); return b; }},
    {id: 'w9', n: 'Log 8 sessions', g: 8, r: 90, p: function (a) { return a.length; }},
    {id: 'w10', n: 'Log 12 sessions', g: 12, r: 130, p: function (a) { return a.length; }},
    {id: 'w11', n: 'Log on 5 different days', g: 5, r: 120, p: function (a) { var d = {}; a.forEach(function (x) { d[dstart(x.t)] = 1; }); return Object.keys(d).length; }},
    {id: 'w12', n: 'Log on all 7 days', g: 7, r: 200, p: function (a) { var d = {}; a.forEach(function (x) { d[dstart(x.t)] = 1; }); return Object.keys(d).length; }},
    {id: 'w13', n: '120 minutes in total', g: 120, r: 100, p: function (a) { return a.reduce(function (s, x) { return s + x.dur; }, 0); }},
    {id: 'w14', n: '200 minutes in total', g: 200, r: 150, p: function (a) { return a.reduce(function (s, x) { return s + x.dur; }, 0); }},
    {id: 'w15', n: 'Two sessions rated 9 or 10', g: 2, r: 90, p: function (a) { return cnt(a, function (x) { return x.rate >= 9; }); }},
    {id: 'w16', n: 'Three sessions rated 8 or higher', g: 3, r: 90, p: function (a) { return cnt(a, function (x) { return x.rate >= 8; }); }},
    {id: 'w17', n: 'A session of 25+ min', g: 1, r: 60, p: function (a) { return cnt(a, function (x) { return x.dur >= 25; }); }},
    {id: 'w18', n: 'Three quick ones: 5 min or less', g: 3, r: 50, p: function (a) { return cnt(a, function (x) { return x.dur <= 5; }); }},
    {id: 'w19', n: 'Two loads', g: 2, r: 50, p: function (a) { return cnt(a, function (x) { return x.rel; }); }},
    {id: 'w20', n: 'Four loads', g: 4, r: 90, p: function (a) { return cnt(a, function (x) { return x.rel; }); }},
    {id: 'w21', n: 'A session on both Saturday and Sunday', g: 2, r: 90, p: function (a) { var d = {}; a.forEach(function (x) { var w = new Date(x.t).getDay(); if (w === 0 || w === 6) d[w] = 1; }); return Object.keys(d).length; }},
    {id: 'w22', n: 'A session that starts before 08:00', g: 1, r: 60, p: function (a) { return cnt(a, function (x) { return sh(x) < 8; }); }},
    {id: 'w23', n: 'A session that starts after 23:00', g: 1, r: 60, p: function (a) { return cnt(a, function (x) { return sh(x) >= 23; }); }},
    {id: 'w24', n: 'Sessions in all 4 parts of the day', g: 4, r: 120, p: function (a) { var d = {}; a.forEach(function (x) { d[per(x)] = 1; }); return Object.keys(d).length; }},
    {id: 'w25', n: 'A 2-day streak', g: 2, r: 50, p: function (a) { var m = dayStreakMap(a), b = 0; Object.keys(m).forEach(function (k) { b = Math.max(b, m[k]); }); return b; }},
    {id: 'w26', n: 'A 5-day streak', g: 5, r: 160, p: function (a) { var m = dayStreakMap(a), b = 0; Object.keys(m).forEach(function (k) { b = Math.max(b, m[k]); }); return b; }},
    {id: 'w27', n: 'Three tagged sessions', g: 3, r: 60, p: function (a) { return cnt(a, function (x) { return (x.tags || []).length > 0; }); }},
    {id: 'w28', n: 'Use 2 different tags', g: 2, r: 60, p: function (a) { var d = {}; a.forEach(function (x) { (x.tags || []).forEach(function (t) { d[t] = 1; }); }); return Object.keys(d).length; }},
    {id: 'w29', n: 'Average rating 8+ across 4 sessions', g: 1, r: 100, p: function (a) { return a.length >= 4 && a.reduce(function (s, x) { return s + x.rate; }, 0) / a.length >= 8 ? 1 : 0; }},
    {id: 'w30', n: 'A session of 30+ min', g: 1, r: 80, p: function (a) { return cnt(a, function (x) { return x.dur >= 30; }); }},
    {id: 'w31', n: 'Two sessions on one day', g: 2, r: 40, p: function (a) { var d = {}, m = 0; a.forEach(function (x) { var k = dstart(x.t); d[k] = (d[k] || 0) + 1; m = Math.max(m, d[k]); }); return m; }},
    {id: 'w32', n: 'Three sessions on one day', g: 3, r: 70, p: function (a) { var d = {}, m = 0; a.forEach(function (x) { var k = dstart(x.t); d[k] = (d[k] || 0) + 1; m = Math.max(m, d[k]); }); return m; }},
    {id: 'w33', n: 'A session on Wednesday', g: 1, r: 40, p: function (a) { return cnt(a, function (x) { return new Date(x.t).getDay() === 3; }); }},
    {id: 'w34', n: 'A session on Monday', g: 1, r: 40, p: function (a) { return cnt(a, function (x) { return new Date(x.t).getDay() === 1; }); }},
    {id: 'w35', n: 'A session on Friday', g: 1, r: 40, p: function (a) { return cnt(a, function (x) { return new Date(x.t).getDay() === 5; }); }},
    {id: 'w36', n: '40 rating points in total', g: 40, r: 80, p: function (a) { return a.reduce(function (s, x) { return s + x.rate; }, 0); }},
    {id: 'w37', n: 'Log 7 sessions', g: 7, r: 80, p: function (a) { return a.length; }},
    {id: 'w38', n: '90 minutes in total', g: 90, r: 80, p: function (a) { return a.reduce(function (s, x) { return s + x.dur; }, 0); }}
  ]
};
function winOf(sc) {
  var d = new Date(); d.setHours(0, 0, 0, 0);
  if (sc === 'w') d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  var a = d.getTime(), e = new Date(a); e.setDate(e.getDate() + (sc === 'w' ? 7 : 1));
  return {a: a, b: e.getTime()};
}
function pickCh(sc, w) {
  var pool = CH[sc].slice(), r = rng((w.a / 60000) | 0), out = [];
  while (out.length < 3 && pool.length) out.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
  return out;
}
var CHD = {}; CH.d.forEach(function (c) { CHD[c.id] = c; });
function dayOffers(w) {
  var pool = CH.d.slice(), r = rng(((w.a / 60000) | 0) + 7), out = [];
  while (out.length < 4 && pool.length) out.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
  return out;
}
function dayPick() { var w = winOf('d'); return G.pick && G.pick.a === w.a && CHD[G.pick.id] ? G.pick : null; }
var selPick = '';
function chData() {
  var out = [];
  ['d', 'w'].forEach(function (sc) {
    var w = winOf(sc), ents = E.filter(function (x) { return x.t >= w.a && x.t < w.b; }).sort(asc);
    (sc === 'd' ? (dayPick() ? [CHD[dayPick().id]] : []) : pickCh(sc, w)).forEach(function (ch) {
      var p = Math.min(ch.g, Math.floor(ch.p(ents))), key = 'c:' + sc + ':' + w.a + ':' + ch.id;
      out.push({sc: sc, ch: ch, w: w, p: p, key: key, done: p >= ch.g, claimed: !!G.claimed[key]});
    });
  });
  return out;
}
function claimables() {
  var es = earnedSet(), out = [];
  BADGES.forEach(function (b) { if (es[b.id] && !G.claimed['b:' + b.id]) out.push({key: 'b:' + b.id, r: b.r}); });
  chData().forEach(function (x) { if (x.done && !x.claimed) out.push({key: x.key, r: x.ch.r}); });
  if (G.lg && G.lg.prize && G.lg.prize.r > 0 && !G.claimed[G.lg.prize.key]) out.push({key: G.lg.prize.key, r: G.lg.prize.r});
  return out;
}
function claim(key) {
  var list = key === 'all' ? claimables() : claimables().filter(function (x) { return x.key === key; }), tot = 0;
  list.forEach(function (x) { G.claimed[x.key] = 1; G.bonus += x.r; tot += x.r; });
  if (!tot) return;
  var L0 = lvlOf(totals().xp - tot); saveG(); render();
  var L1 = totals().L; toast('+' + tot + ' LDs claimed' + (L1 > L0 && !notifOn() ? ' · Level ' + L1 + ': ' + lvlName(L1) : ''));
}

var SHOP = [
  {id: 'strawberry', kind: 'theme', name: 'Strawberry', cost: 0, bg: '#fbd3e1', edge: '#f0cdd9', bar: '#f7d3de', ink: '#3b2a33'},
  {id: 'th_vanilla', kind: 'theme', name: 'Vanilla', cost: 120, bg: '#fff1cf', edge: '#f1dfb0', bar: '#f7e3b0', ink: '#3b2f22'},
  {id: 'th_mint', kind: 'theme', name: 'Mint Shake', cost: 120, bg: '#d3f2e3', edge: '#bfe3d0', bar: '#bfe8d3', ink: '#223b30'},
  {id: 'th_sky', kind: 'theme', name: 'Blue Raspberry', cost: 150, bg: '#d6e6fb', edge: '#c3d7f2', bar: '#c3d7f2', ink: '#22304a'},
  {id: 'th_peach', kind: 'theme', name: 'Peach Fizz', cost: 150, bg: '#ffdcc8', edge: '#f5c9b1', bar: '#f9cdb5', ink: '#4a2f22'},
  {id: 'th_night', kind: 'theme', name: 'Midnight Plum', cost: 300, lvl: 4, bg: '#2b1d25', edge: '#e8c8d3', bar: '#f3c3d2', ink: '#fde8ee'},
  {id: 'default', kind: 'splash', name: 'Classic', cost: 0, plus: '#cf4a78', rim: '#f0cdd9'},
  {id: 'sp_cherry', kind: 'splash', name: 'Cherry', cost: 100, plus: '#d6264f', rim: '#f4a4b6'},
  {id: 'sp_mint', kind: 'splash', name: 'Mint', cost: 100, plus: '#1f9e6e', rim: '#a8e0c8'},
  {id: 'sp_ocean', kind: 'splash', name: 'Ocean', cost: 100, plus: '#2a74c9', rim: '#a9ccf2'},
  {id: 'sp_gold', kind: 'splash', name: 'Gold', cost: 250, lvl: 3, plus: '#a8780a', rim: '#f1d37a'},
  {id: 'sp_lico', kind: 'splash', name: 'Licorice', cost: 250, lvl: 3, plus: '#2b2b2b', rim: '#9a9a9a'},
  {id: 't_none', kind: 'title', name: 'No title', cost: 0},
  {id: 't_cream', kind: 'title', name: 'Cream of the Crop', cost: 80},
  {id: 't_sage', kind: 'title', name: 'Soft Serve Sage', cost: 80},
  {id: 't_scholar', kind: 'title', name: 'Sundae Scholar', cost: 150},
  {id: 't_royal', kind: 'title', name: 'Drizzle Royalty', cost: 150},
  {id: 't_legend', kind: 'title', name: 'Legend of the Drip', cost: 400, lvl: 8},
  {id: 'none', kind: 'fx', name: 'No effect', cost: 0},
  {id: 'fx_sprinkles', kind: 'fx', name: 'Sprinkles', cost: 200},
  {id: 'fx_bubbles', kind: 'fx', name: 'Bubble Pop', cost: 200},
  {id: 'fx_stars', kind: 'fx', name: 'Star Splash', cost: 300, lvl: 5},
  {id: 'sl_white', kind: 'slime', name: 'Classic white', cost: 0, f: '#fff', b: '#fff', e: '#f1c4d4', c: '#ffffff'},
  {id: 'sl_vanilla', kind: 'slime', name: 'Vanilla cream', cost: 100, f: '#fff4d6', b: '#fff4d6', e: '#eed9a8', c: '#fff4d6'},
  {id: 'sl_straw', kind: 'slime', name: 'Strawberry milk', cost: 100, f: '#ffd3e3', b: '#ffd3e3', e: '#ef9fbd', c: '#ffd3e3'},
  {id: 'sl_matcha', kind: 'slime', name: 'Matcha latte', cost: 150, f: '#dff3d4', b: '#dff3d4', e: '#afd69a', c: '#dff3d4'},
  {id: 'sl_glitter', kind: 'slime', name: 'Glitter goo', cost: 250, lvl: 3, f: '#fff', b: '#fff', e: '#e7b9d6', c: '#ffffff', spark: 1},
  {id: 'sl_gold', kind: 'slime', name: 'Liquid gold', cost: 350, lvl: 5, f: 'url(#slGold)', b: 'linear-gradient(180deg,#fff6c9,#f3d06b)', e: '#d9a93a', c: '#f6dc84', spark: 1},
  {id: 'sl_galaxy', kind: 'slime', name: 'Galaxy goo', cost: 400, lvl: 6, f: 'url(#slGalaxy)', b: 'linear-gradient(180deg,#e6dcff,#b8cdfb)', e: '#9d8fe0', c: '#d6d0ff', spark: 1},
  {id: 'sl_rainbow', kind: 'slime', name: 'Rainbow swirl', cost: 500, lvl: 8, f: 'url(#slRainbow)', b: 'linear-gradient(90deg,#ffd1dc,#ffe9b8,#d8f5c8,#cde6ff,#e5d4ff)', e: '#d7a9d0', c: '#ffe9f3'},
  {id: 'dr_classic', kind: 'drip', name: 'Classic drip', cost: 0},
  {id: 'dr_ooze', kind: 'drip', name: 'Slow ooze', cost: 120, desc: 'Longer, heavier drips that take their time.'},
  {id: 'dr_jelly', kind: 'drip', name: 'Jelly wobble', cost: 150, desc: 'Drips bounce like jelly.'},
  {id: 'dr_rain', kind: 'drip', name: 'Downpour', cost: 200, lvl: 3, desc: 'Lots of drops falling all the time.'},
  {id: 'snd_classic', kind: 'snd', name: 'Squelch', cost: 0},
  {id: 'snd_bubble', kind: 'snd', name: 'Bubbles', cost: 100},
  {id: 'snd_pop', kind: 'snd', name: 'Pop', cost: 100},
  {id: 'snd_jelly', kind: 'snd', name: 'Jelly', cost: 120},
  {id: 'snd_deep', kind: 'snd', name: 'Deep goo', cost: 150, lvl: 2},
  {id: 'po_sheet', kind: 'pour', name: 'Slime sheet', cost: 0},
  {id: 'po_rise', kind: 'pour', name: 'Flood', cost: 150, desc: 'Slime floods up from the bottom.'},
  {id: 'po_splat', kind: 'pour', name: 'Splat', cost: 200, desc: 'A splat bursts out of the Log button.'},
  {id: 'po_rain', kind: 'pour', name: 'Downpour', cost: 250, lvl: 4, desc: 'A shower of drops rains down the screen.'},
  {id: 'bo_2x', kind: 'use', name: 'Double LDs, 24h', cost: 120, desc: 'Sessions logged in the next 24 hours earn double.'},
  {id: 'fz', kind: 'use', name: 'Streak freeze', cost: 90, desc: 'Covers one missed day so your streak survives. Hold up to 3.'},
  {id: 'cap', kind: 'use', name: 'Mystery Capsule', cost: 60, desc: 'Random prize: LDs back, or a cosmetic you do not own yet.'}
];
var SMAP = {}; SHOP.forEach(function (i) { SMAP[i.id] = i; });
var DEFEQ = {theme: 'strawberry', splash: 'default', title: 't_none', fx: 'none', slime: 'sl_white', drip: 'dr_classic', snd: 'snd_classic', pour: 'po_sheet'};
function eqOf(k) { var v = G.eq[k]; return SMAP[v] && SMAP[v].kind === k ? v : DEFEQ[k]; }
function applyEq() {
  var r = document.documentElement.style, th = SMAP[G.eq.theme] || SMAP.strawberry, sp = SMAP[G.eq.splash] || SMAP['default'];
  var t = SMAP[G.eq.title]; $('hTitle').textContent = t && t.cost ? t.name : '';
  var sl = SMAP[eqOf('slime')], de = document.documentElement;
  r.setProperty('--slF', sl.f); r.setProperty('--slB', sl.b); r.setProperty('--slE', sl.e); r.setProperty('--slC', sl.c);
  de.classList.toggle('sl-spark', !!sl.spark);
  ['dr_ooze', 'dr_jelly', 'dr_rain'].forEach(function (k) { de.classList.toggle(k, eqOf('drip') === k); });
}
function burst(kind) {
  if (!kind || kind === 'none' || !document.createElement) return;
  var b = $('add').getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2;
  var cols = kind === 'fx_sprinkles' ? ['#ff6fa5', '#ffd23f', '#5ad1c4', '#7aa7ff', '#ffffff'] : kind === 'fx_stars' ? ['#ffd23f', '#fff4a8'] : ['#ffffff', '#f7a9c2'];
  var cls = kind === 'fx_bubbles' ? 'bub' : kind === 'fx_stars' ? 'str' : 'spr';
  for (var i = 0; i < 22; i++) {
    var d = document.createElement('i'), a = Math.random() * 6.283, dist = 60 + Math.random() * 120;
    d.className = 'pf ' + cls;
    d.style.cssText = 'left:' + cx + 'px;top:' + cy + 'px;background:' + cols[i % cols.length] + ';--dx:' + Math.round(Math.cos(a) * dist) + 'px;--dy:' + Math.round(Math.sin(a) * dist - 40) + 'px;--r:' + Math.round(Math.random() * 360) + 'deg';
    document.body.appendChild(d);
    (function (el) { setTimeout(function () { el.remove(); }, 1000); })(d);
  }
}
function buy(id) {
  var it = SMAP[id], T = totals(); if (!it || !it.cost || T.bal < it.cost) return;
  if (it.kind !== 'use' && (G.owned[id] || (it.lvl && T.L < it.lvl))) return;
  if (id === 'fz' && (G.fz || 0) >= 3) return;
  G.spent += it.cost;
  if (id === 'fz') { G.fz = (G.fz || 0) + 1; toast('Streak freeze added (' + G.fz + ' of 3)'); }
  else if (id === 'bo_2x') {
    var now = Date.now(), from = G.boosts.reduce(function (m, b) { return Math.max(m, b.to); }, now);
    G.boosts.push({from: from, to: from + 86400000}); toast('Double LDs are on for 24 hours');
  } else if (id === 'cap') {
    var r = Math.random(), gain = 0, free = SHOP.filter(function (x) { return x.kind !== 'use' && x.cost && x.cost <= 250 && !x.lvl && !G.owned[x.id]; });
    if (r < 0.5) gain = 15 + Math.floor(Math.random() * 31);
    else if (r < 0.8) gain = 55 + Math.floor(Math.random() * 31);
    else if (r < 0.93 || !free.length) gain = 100 + Math.floor(Math.random() * 81);
    if (gain) { G.bonus += gain; toast('Capsule: +' + gain + ' LDs'); }
    else { var pz = free[Math.floor(Math.random() * free.length)]; G.owned[pz.id] = 1; toast('Capsule: you got ' + pz.name + '!'); }
  } else { G.owned[id] = 1; G.eq[it.kind] = id; toast('Bought ' + it.name); }
  saveG(); render();
}
function equip(id) {
  var it = SMAP[id]; if (!it || (it.cost && !G.owned[id])) return;
  G.eq[it.kind] = id; saveG(); render();
}
function itemHtml(it, T) {
  var owned = !it.cost || G.owned[it.id], on = DEFEQ[it.kind] ? eqOf(it.kind) === it.id : G.eq[it.kind] === it.id, btn;
  if (it.id === 'fz' && (G.fz || 0) >= 3) btn = '<button type="button" disabled>Full (3)</button>';
  else if (it.kind === 'use') btn = '<button type="button" data-buy="' + it.id + '"' + (T.bal < it.cost ? ' disabled' : '') + '>' + it.cost + ' LDs</button>';
  else if (on) btn = '<button type="button" disabled>Equipped</button>';
  else if (owned) btn = '<button type="button" class="go" data-eq="' + it.id + '">Equip</button>';
  else if (it.lvl && T.L < it.lvl) btn = '<button type="button" disabled>Level ' + it.lvl + '</button>';
  else btn = '<button type="button" data-buy="' + it.id + '"' + (T.bal < it.cost ? ' disabled' : '') + '>' + it.cost + ' LDs</button>';
  var pv = it.kind === 'theme' ? '<i class="sw" style="background:' + it.bg + '"></i>' : it.kind === 'splash' ? '<i class="sw" style="background:' + it.plus + '"></i>' : it.kind === 'slime' ? '<i class="sw slsw' + (it.spark ? ' sp' : '') + '" style="background:' + it.b + '"></i>' : '';
  if (it.kind === 'snd' || it.kind === 'pour') btn = '<button type="button" class="x prv" data-prev="' + it.id + '">Try it</button>' + btn;
  return '<div class="it"><b>' + it.name + '</b>' + pv + (it.desc ? '<span>' + it.desc + '</span>' : '') + btn + '</div>';
}
function chList(data, sc, title, reset) {
  var rows = data.filter(function (x) { return x.sc === sc; }).map(function (x) {
    var act = x.claimed ? '<span class="empty">claimed</span>' : x.done ? '<button type="button" class="go x" data-claim="' + x.key + '">Claim +' + x.ch.r + '</button>' : '<span class="empty">+' + x.ch.r + '</span>';
    return '<div class="ch"><div class="top"><b>' + x.ch.n + '</b>' + act + '</div><div class="bar"><i style="width:' + Math.round(x.p / x.ch.g * 100) + '%"></i></div><span class="sub">' + x.p + ' / ' + x.ch.g + '</span></div>';
  }).join('');
  return card(sc === 'd' ? '' : ' b', title, '<p class="sub" style="margin:-4px 0 6px">Resets in ' + reset + '</p>' + rows);
}
var rwAllB = false, rwSub = 'rw', DROPSVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5C12 2.5 5.5 10 5.5 14.5a6.5 6.5 0 0 0 13 0C18.5 10 12 2.5 12 2.5Z"/></svg>';
function renderRewards() {
  var T = totals(), now = Date.now(), cur = xpFor(T.L), nxt = xpFor(T.L + 1), es = earnedSet(), cl = claimables(), data = chData();
  var t = SMAP[G.eq.title], ttl = t && t.cost ? t.name : '', bo = G.boosts.filter(function (b) { return now >= b.from && now < b.to; })[0];
  var dk0 = ymd(new Date()); if (!G.dx || G.dx.d !== dk0) { G.dx = {d: dk0, xp: T.xp}; saveG(); }
  var today = Math.max(0, T.xp - G.dx.xp), clSum = cl.reduce(function (s0, x) { return s0 + x.r; }, 0);
  var top = '<div class="rwbal">' + DROPSVG + '<b>' + T.bal + '</b><span>LDs</span></div>' +
    '<p class="rwtoday">' + (today ? '+' + today + ' earned today' : 'Nothing earned yet today') + (ttl ? ' · ' + esc(ttl) : '') + '</p>' +
    '<ul class="rwhow"><li><b>+10</b><span>for each session, up to 3 a day</span></li><li><b>+5 to +20</b><span>for your first session of the day. Longer streak, more LDs</span></li><li><b>Extra</b><span>for challenges and awards. Claim them below</span></li></ul>' +
    (bo ? '<p class="sub"><b>Double LDs active</b>, ends in ' + fmtGap(bo.to - now) + '.</p>' : '') +
    (cl.length ? '<div class="row" style="max-width:320px"><button type="button" class="go" data-claim="all">Claim ' + cl.length + (cl.length === 1 ? ' reward' : ' rewards') + ' (+' + clSum + ')</button></div>' : '');
  var out = [card(' span2 hero', 'Your LDs', top), chList(data, 'w', 'Earn more', fmtGap(winOf('w').b - now)).replace('Resets in', 'Weekly challenges, reset in')];
  var got = BADGES.filter(function (b) { return es[b.id]; }).length;
  var nextB = BADGES.filter(function (b) { return !es[b.id] && !b.lim; }).sort(function (a, b) { return a.r - b.r; }).slice(0, 3);
  out.push(card(' span2', 'Awards', '<p class="rwbc"><b>' + got + '</b> of ' + BADGES.length + ' collected, plus one for every duel win and full crew tank</p>' + (nextB.length ? '<div class="sec">Closest next</div><div class="nbx">' + nextB.map(function (b) { return '<div><b>' + b.n + '</b><span>' + b.d + '</span><i>+' + b.r + '</i></div>'; }).join('') + '</div>' : '') + '<div class="row" style="max-width:320px;margin-top:12px"><button type="button" id="rwAw">Open your trophy case</button></div>'));
  out.push('<div class="span2 rwshop"><button type="button" class="go" data-sub="shop">' + DROPSVG + 'Spend LDs in the Shop</button><p class="sub">Slime colours, drip styles, splashes, sounds and boosts.</p></div>');
  var heads = {slime: 'Slime colour', drip: 'Drip style', pour: 'Logging splash', snd: 'Sound pack', theme: 'Themes', splash: 'Splash colors', title: 'Titles', fx: 'Save effects', use: 'Boosts and capsules'}, shop = '';
  ['slime', 'drip', 'pour', 'snd', 'title', 'fx', 'use'].forEach(function (k) {
    shop += '<div class="sec">' + heads[k] + '</div><div class="shop">' + SHOP.filter(function (i) { return i.kind === k; }).map(function (i) { return itemHtml(i, T); }).join('') + '</div>';
  });
  var shopCard = card(' span2 b', 'Shop', '<div class="balbig">' + DROPSVG + '<span>' + T.bal + '</span></div><p class="sub" style="margin:0 0 4px">Your LDs. Spend them on the items below.</p>' + shop);
  var seg = rwSub === 'shop' ? '<div class="span2" id="rwSeg"><button type="button" data-sub="rw" class="rwback">Back to rewards</button></div>' : '<span id="rwSeg" hidden></span>';
  balSet(T.bal);
  $('rw').innerHTML = seg + (rwSub === 'shop' ? shopCard : out.join(''));
}
$('rw').addEventListener('click', function (e) {
  if (e.target.id === 'rwAllB') { rwAllB = !rwAllB; renderRewards(); return; }
  if (dailyClick(e)) return;
  var t = e.target.closest ? e.target.closest('button') : null; if (!t) return;
  var k;
  if ((k = t.getAttribute('data-sub'))) { rwSub = k; try { localStorage.setItem('creamer:rw', k); } catch (e) {} renderRewards(); window.scrollTo(0, 0); }
  else if ((k = t.getAttribute('data-claim'))) claim(k);
  else if ((k = t.getAttribute('data-buy'))) buy(k);
  else if ((k = t.getAttribute('data-eq'))) equip(k);
  else if ((k = t.getAttribute('data-prev'))) { var pi = SMAP[k]; if (pi.kind === 'snd') wet('big', k, true); else splash('save', k); }
});

function dailyHtml() {
  var w = winOf('d'), pk = dayPick(), left = fmtGap(w.b - Date.now());
  if (!pk) {
    var offers = dayOffers(w);
    if (!offers.some(function (c) { return c.id === selPick; })) selPick = '';
    return '<span class="pill">Pick one</span><p class="sub" style="margin:0">It is locked in for the day, so choose carefully.</p><div class="opts">' + offers.map(function (c) {
      return '<button type="button" data-pick="' + c.id + '" aria-pressed="' + (c.id === selPick) + '"><b>' + c.n + '</b><span>+' + c.r + '</span></button>';
    }).join('') + '</div><button type="button" class="go lock" data-lock="1"' + (selPick ? '' : ' disabled') + '>' + (selPick ? 'Lock it in' : 'Pick one above') + '</button><p class="sub">New choices in ' + left + '.</p>';
  }
  var x = chData().filter(function (q) { return q.sc === 'd'; })[0];
  if (!x) return '';
  var act = x.claimed ? '<span class="empty">done</span>' : x.done ? '<button type="button" class="go x" data-claim="' + x.key + '">+' + x.ch.r + '</button>' : '<span class="empty">' + x.p + '/' + x.ch.g + '</span>';
  return '<div class="ch"><div class="top"><b>' + x.ch.n + '</b>' + act + '</div><div class="bar"><i style="width:' + Math.round(x.p / x.ch.g * 100) + '%"></i></div></div><p class="sub">Locked in. New choices in ' + left + '.</p>';
}
function freezeOk() {
  if (!E.length || !(G.fz > 0)) return 0;
  var t = dstart(Date.now()), y = new Date(t); y.setDate(y.getDate() - 1); var yk = y.getTime(); y.setDate(y.getDate() - 1); var bk = y.getTime();
  var has = function (k) { return E.some(function (x) { return dstart(x.t) === k; }) || (G.fd && G.fd[k]); };
  return !has(yk) && has(bk) ? yk : 0;
}
function renderStreak() {
  var st = curStreak(E), n = G.fz || 0, ok = freezeOk(), h = '';
  if (st > 0 || n > 0 || ok) h = '<div class="spills"><span class="spill">Streak <b>' + st + (st === 1 ? ' day' : ' days') + '</b></span><span class="spill">Freezes <b>' + n + ' of 3</b></span></div>';
  if (ok) h += '<div class="row" style="margin-top:10px"><button type="button" class="go" id="fzUse">Use a freeze on yesterday</button></div><p class="sub">Yesterday had no session. A freeze keeps your streak alive.</p>';
  $('hStreak').innerHTML = h;
}
$('hStreak').addEventListener('click', function (e) {
  if (e.target.id !== 'fzUse') return;
  var k = freezeOk(); if (!k) return;
  G.fd = Object.assign({}, G.fd); G.fd[k] = 1; G.fz--; G.st = Object.assign({}, G.st, {fu: ((G.st || {}).fu || 0) + 1}); saveG(); render(); toast('Streak freeze used');
});
function renderHomeCh() {
  var pk = dayPick(), c = $('dchCard');
  $('dch').innerHTML = dailyHtml();
  c.classList.toggle('shine', !pk); c.classList.toggle('locked', !!pk); c.classList.toggle('up', !pk); updUp();
  c.querySelector('h2').textContent = pk ? "Today's challenge" : "Choose today's challenge";
  c.classList.toggle('dc-open', dchOpen); $('dchH').setAttribute('aria-expanded', dchOpen ? 'true' : 'false');
  $('dchSum').textContent = pk ? 'Locked in for today. Tap to see progress.' : 'Pick one and earn bonus LDs. Tap to choose.';
}
var dchOpen = false;
function dchTog() { dchOpen = !dchOpen; renderHomeCh(); }
$('dchH').addEventListener('click', dchTog);
$('dchSum').addEventListener('click', dchTog);
$('dchH').addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); dchTog(); } });
function pickDaily(k) {
  if (dayPick() || !CHD[k]) return;
  if (k === selPick) return;
  selPick = k; render();
}
function lockDaily() {
  if (dayPick() || !selPick || !CHD[selPick]) return;
  G.pick = {a: winOf('d').a, id: selPick}; selPick = ''; saveG(); render(); toast('Challenge locked in');
}
function dailyClick(e) {
  var t = e.target.closest ? e.target.closest('button') : null; if (!t) return false;
  var k;
  if ((k = t.getAttribute('data-pick'))) { pickDaily(k); return true; }
  if (t.getAttribute('data-lock')) { lockDaily(); return true; }
  return false;
}
$('dch').addEventListener('click', function (e) {
  if (dailyClick(e)) return;
  var t = e.target.closest ? e.target.closest('button') : null, k = t && t.getAttribute('data-claim');
  if (k) claim(k);
});
$('histMore').addEventListener('click', function () { histAll = !histAll; render(); });
function segSet(id, on) { Array.prototype.forEach.call($(id).children, function (b) { b.setAttribute('aria-pressed', (b.getAttribute('data-v') === '1') === on ? 'true' : 'false'); }); }
function renderSettings() {
  document.documentElement.classList.toggle('nofx', !FXON());
  $('dWhere').textContent = CLOUD ? 'Your data is stored in your account, so it is the same on every device you log in from.' : 'Everything is stored in this browser only.';
  $('sName').textContent = P.name ? '@' + P.name : '–';
  $('sMail').textContent = CLOUD ? (CUSER ? CUSER.email : '–') : (uid && ACC[uid] ? ACC[uid].email : '–');
  renderWord(); renderTagList(); segSet('visSeg', P.pub); segSet('dRel', S.dRel); segSet('fmtSeg', S.h24 !== false);
  if (document.activeElement !== $('bio')) $('bio').value = P.bio || '';
  $('dRate').value = S.dRate; $('dRateV').textContent = S.dRate; $('dLen').value = S.dLen; $('dLenV').textContent = S.dLen + ' min';
  [['tFx', S.fx], ['tSnd', S.snd === true], ['tHap', S.hap !== false], ['tNot', S.nt !== false], ['tPop', S.pop], ['tFind', P.discover !== false]].forEach(function (q) { var b = $(q[0]); b.setAttribute('aria-checked', q[1] ? 'true' : 'false'); b.textContent = q[1] ? 'On' : 'Off'; });
}

/* Wording setting: swaps the word "load/loads" in all visible text, so the source strings stay unchanged. */
var WORDS = {load: ['load', 'loads'], sperm: ['sperm', 'sperm'], semen: ['semen', 'semen'], seed: ['seed', 'seeds'], milk: ['milk', 'milk']};
var NM = new WeakMap(), AM = new WeakMap(), swapped = false, obs = null, raf = 0;
function wordClean(v) { return String(v || '').replace(/[^\p{L} \-]/gu, '').replace(/\s+/g, ' ').slice(0, 20); }
function termNow() {
  var w = (S && S.w) || {k: 'load'};
  if (w.k === 'custom') { var a = wordClean(w.s).trim(); if (a) return [a, wordClean(w.p).trim() || a]; }
  return WORDS[w.k] || WORDS.load;
}
function caseLike(m, w) {
  if (m.length > 1 && m === m.toUpperCase()) return w.toUpperCase();
  return m.charAt(0) === m.charAt(0).toUpperCase() ? w.charAt(0).toUpperCase() + w.slice(1) : w;
}
function sub(str) {
  var t = termNow();
  if (t[0] === 'load' && t[1] === 'loads') return str;
  return str.replace(/\b(a|an)(\s+)load\b/gi, function (m, a, sp, off, whole) {
    var w = caseLike('load', t[0]), art = /^[aeiou]/i.test(w) ? 'an' : 'a';
    return caseLike(a, art) + sp + caseLike(whole.substr(off + m.length - 4, 4), t[0]);
  }).replace(/\bloads?\b/gi, function (m) { return caseLike(m, m.toLowerCase() === 'loads' ? t[1] : t[0]); });
}
function swapNode(n) {
  var rec = NM.get(n), cur = n.data, orig = rec && rec.r === cur ? rec.o : cur, out = sub(orig);
  if (out !== cur) n.data = out;
  if (out !== orig) NM.set(n, {o: orig, r: out}); else NM.delete(n);
}
function swapAttr(el, a) {
  var m = AM.get(el) || {}, rec = m[a], cur = el.getAttribute(a), orig = rec && rec.r === cur ? rec.o : cur, out = sub(orig);
  if (out !== cur) el.setAttribute(a, out);
  if (out !== orig) { m[a] = {o: orig, r: out}; AM.set(el, m); } else if (m[a]) delete m[a];
}
function swapAll() {
  raf = 0;
  var def = termNow()[0] === 'load' && termNow()[1] === 'loads';
  if (def && !swapped) return;
  if (obs) obs.disconnect();
  var tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), n, list = [];
  while ((n = tw.nextNode())) {
    var p = n.parentNode;
    if (!p || /^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT)$/.test(p.nodeName) || (p.closest && p.closest('[data-nosub]'))) continue;
    list.push(n);
  }
  list.forEach(swapNode);
  Array.prototype.forEach.call(document.querySelectorAll('[aria-label],[title],[placeholder]'), function (el) {
    if (el.closest('[data-nosub]')) return;
    ['aria-label', 'title', 'placeholder'].forEach(function (a) { if (el.hasAttribute(a)) swapAttr(el, a); });
  });
  swapped = !def;
  startObs();
}
function startObs() { if (obs) obs.observe(document.body, {childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['aria-label', 'title', 'placeholder']}); }
function queueSwap() { if (!raf) raf = requestAnimationFrame(swapAll); }
if (window.MutationObserver) { obs = new MutationObserver(queueSwap); startObs(); }
function renderWord() {
  var w = S.w || {k: 'load'}, t = termNow();
  var sel = $('wSel');
  if (!sel.options.length) {
    Object.keys(WORDS).forEach(function (k) { var o = document.createElement('option'); o.value = k; o.textContent = WORDS[k][0].charAt(0).toUpperCase() + WORDS[k][0].slice(1); sel.appendChild(o); });
    var oc = document.createElement('option'); oc.value = 'custom'; oc.textContent = 'Your own word'; sel.appendChild(oc);
  }
  sel.value = WORDS[w.k] || w.k === 'custom' ? w.k : 'load';
  $('wCustom').hidden = w.k !== 'custom';
  if (document.activeElement !== $('wS')) $('wS').value = w.s || '';
  if (document.activeElement !== $('wP')) $('wP').value = w.p || '';
  $('wEx').textContent = '1 ' + t[0] + ', 5 ' + t[1];
  var lb = 'Released?';
  $('relLab').textContent = lb; $('dRelLab').textContent = lb;
  queueSwap();
}
$('wSel').addEventListener('change', function () {
  S.w = Object.assign({k: 'load', s: '', p: ''}, S.w, {k: $('wSel').value}); saveS(); render(); renderSettings();
});
['wS', 'wP'].forEach(function (id) {
  $(id).addEventListener('input', function () {
    var v = wordClean($(id).value); if ($(id).value !== v) $(id).value = v;
    S.w = Object.assign({k: 'custom', s: '', p: ''}, S.w); S.w[id === 'wS' ? 's' : 'p'] = v; saveS(); renderWord();
  });
});
function renderTagList() {
  $('tagList').innerHTML = (S.tags || []).map(function (t, i) { return '<button type="button" data-d="' + i + '" aria-label="Remove tag ' + esc(t) + '">' + esc(t) + ' ×</button>'; }).join('');
}
$('tagForm').addEventListener('submit', function (e) {
  e.preventDefault();
  var t = $('tagIn').value.replace(/\s+/g, ' ').trim().slice(0, 24), cur = S.tags || [];
  if (!t) return;
  if (cur.some(function (x) { return x.toLowerCase() === t.toLowerCase(); })) { $('tagMsg').textContent = 'You already have this tag.'; return; }
  if (cur.length >= 200) { $('tagMsg').textContent = 'Limit reached (200 tags).'; return; }
  S.tags = cur.concat([t]); saveS(); $('tagIn').value = ''; $('tagMsg').textContent = 'Added.'; renderTagList(); renderTagBox();
});
$('tagList').addEventListener('click', function (e) {
  var b = e.target.closest ? e.target.closest('button') : null; if (!b) return;
  var i = +b.getAttribute('data-d'), cur = (S.tags || []).slice(); if (!(i >= 0 && i < cur.length)) return;
  cur.splice(i, 1); S.tags = cur; saveS(); $('tagMsg').textContent = ''; renderTagList(); renderTagBox();
});

/* ---------- Leagues ---------- */
var TIERS = ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond'];
function ord(n) { var v = n % 100, sfx = ['th', 'st', 'nd', 'rd']; return n + (sfx[(v - 20) % 10] || sfx[v] || sfx[0]); }
function wscore(arr, a, b) { var cnt = {}, tot = 0; arr.forEach(function (x) { if (x.t < a || x.t >= b) return; var k = dstart(x.t); cnt[k] = (cnt[k] || 0) + 1; if (cnt[k] <= 3) tot += 10; }); return tot; }
function leagueRows(a, b) {
  var rows = [{name: P.name, me: true, score: wscore(E, a, b)}];
  F.forEach(function (f) { var u = api.find(f); if (u && !u.priv) rows.push({name: f, me: false, score: wscore(u.entries, a, b)}); });
  rows.sort(function (x, y) { return y.score - x.score || (x.name < y.name ? -1 : 1); });
  return rows;
}
function leagueSettle() {
  if (!uid || !P.name || (CLOUD && !SOCIAL_OK)) return;
  var w = winOf('w');
  if (!G.lg) { G.lg = {tier: 0, week: w.a, last: null, prize: null}; saveG(); return; }
  if (G.lg.week >= w.a) return;
  var pa = G.lg.week, pb = new Date(pa); pb.setDate(pb.getDate() + 7);
  var rows = leagueRows(pa, pb.getTime()), n = rows.length, rank = 0, i; for (i = 0; i < n; i++) if (rows[i].me) rank = i + 1;
  var t0 = G.lg.tier, nt = t0;
  if (n >= 3 && rows[rank - 1].score > 0) {
    var prize = Math.round(([60, 40, 25][rank - 1] || 10) * (1 + 0.25 * t0));
    if (rank <= Math.ceil(n / 3) && nt < 4) nt++; else if (rank > n - Math.floor(n / 3) && nt > 0) nt--;
    if (nt > t0) G.st = Object.assign({}, G.st, {pr: ((G.st || {}).pr || 0) + 1});
    G.lg = {tier: nt, week: w.a, last: {week: pa, rank: rank, of: n, prize: prize, from: t0, to: nt}, prize: {key: 'l:' + pa, r: prize}};
  } else G.lg = {tier: t0, week: w.a, last: n >= 3 ? {week: pa, rank: rank, of: n, prize: 0, from: t0, to: t0, idle: true} : null, prize: null};
  saveG();
}
function renderLeague() {
  var el = $('lgCard'); if (!el || !G.lg) return;
  var w = winOf('w'), rows = leagueRows(w.a, w.b), n = rows.length, tier = G.lg.tier, h = '<h2>Weekly league</h2>';
  h += '<div class="kv"><span>League</span><b>' + TIERS[tier] + '</b></div><div class="kv"><span>Ends in</span><b>' + fmtGap(w.b - Date.now()) + '</b></div>';
  if (n < 3) h += '<p class="sub">Add 2 or more friends with public stats to start your league. Right now: ' + (n - 1) + '.</p>';
  else {
    var show = rows.slice(0, 8), mi = rows.map(function (r) { return r.me; }).indexOf(true);
    if (mi >= 8) show.push(rows[mi]);
    h += '<ul style="margin-top:8px">' + show.map(function (r) { var rk = rows.indexOf(r) + 1; return '<li' + (r.me ? ' class="lgme"' : '') + '><span>' + rk + '. @' + esc(r.name) + '</span><b>' + r.score + '</b></li>'; }).join('') + '</ul>';
    h += '<p class="sub">Score: 10 per session, 3 a day count. At week end the top third moves up, the bottom third moves down.</p>';
  }
  var L = G.lg.last;
  if (L) {
    h += '<div class="sec">Last week</div><p style="margin:0">' + (L.idle ? 'No sessions, no result.' : ord(L.rank) + ' of ' + L.of + (L.to > L.from ? ', moved up to ' + TIERS[L.to] : L.to < L.from ? ', moved down to ' + TIERS[L.to] : ', stayed in ' + TIERS[L.to]) + (L.prize ? ', +' + L.prize + ' LDs' : '')) + '</p>';
    if (G.lg.prize && G.lg.prize.r > 0 && !G.claimed[G.lg.prize.key]) h += '<div class="row" style="max-width:260px"><button type="button" class="go" data-claim="' + G.lg.prize.key + '">Claim +' + G.lg.prize.r + '</button></div>';
  }
  el.innerHTML = h;
}
$('lgCard').addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('button') : null, k = b && b.getAttribute('data-claim'); if (k) claim(k); });

/* ---------- Duels ---------- */
var DS = {
  n: ['Most sessions', function (a) { return a.length; }],
  l: ['Most loads', function (a) { return a.filter(function (x) { return x.rel; }).length; }],
  m: ['Most total minutes', function (a) { return a.reduce(function (t, x) { return t + x.dur; }, 0); }],
  a: ['Highest average rating', function (a) { return a.length >= 3 ? a.reduce(function (t, x) { return t + x.rate; }, 0) / a.length : 0; }],
  d: ['Most active days', function (a) { var d = {}; a.forEach(function (x) { d[dstart(x.t)] = 1; }); return Object.keys(d).length; }]
};
function dval(k, arr, a, b) { return DS[k][1](arr.filter(function (x) { return x.t >= a && x.t < b; })); }
function dfmt(k, v) { return k === 'a' ? v.toFixed(1) : k === 'm' ? fmtDur(v) : String(v); }
function duelSettle() {
  if (CLOUD && !SOCIAL_OK) return;
  var now = Date.now(), msg = '';
  (G.du || []).forEach(function (d) {
    if (d.done || d.pend || d.b > now) return;
    var u = api.find(d.f), avail = !!(u && !u.priv), mine = dval(d.st, E, d.a, d.b), th = avail ? dval(d.st, u.entries, d.a, d.b) : 0;
    d.done = true; d.my = mine; d.th = th; d.res = CLOUD && !avail ? 'd' : mine > th ? 'w' : mine < th ? 'l' : 'd';
    msg = d.res === 'w' ? 'You won the duel against @' + d.f + '' : d.res === 'l' ? 'You lost the duel against @' + d.f + '' : 'The duel against @' + d.f + ' ended in a draw';
    if (d.res === 'w') { G.st = Object.assign({}, G.st, {dw: ((G.st || {}).dw || 0) + 1}); }
    if (CLOUD) { G.dset = Object.assign({}, G.dset); G.dset[d.cid] = {f: d.f, st: d.st, k: d.k, my: mine, th: th, res: d.res}; }
  });
  if (msg) { saveG(); paSync(); if (notifOn()) notify({title: msg, text: 'Tap to see the result.', go: function () { goTab('friends'); }}); else toast(msg); }
}
function renderDuels() {
  var sel = $('duF'), pubF = F.filter(function (f) { var u = api.find(f); return u && !u.priv; }), key = pubF.map(function (f) { return f + nickOf(f); }).join(',');
  if (sel.getAttribute('data-k') !== key) { var cur = sel.value; sel.innerHTML = pubF.length ? pubF.map(function (f) { return '<option value="' + esc(f) + '">' + esc(fn(f)) + '</option>'; }).join('') : '<option value="">No friends with public stats</option>'; sel.setAttribute('data-k', key); if (pubF.indexOf(cur) >= 0) sel.value = cur; }
  $('duK').value = '0';
  var du = G.du || [], act = du.filter(function (d) { return !d.done; }), now = Date.now();
  $('duList').innerHTML = act.length ? act.map(function (d) {
    var who = esc(fn(d.f)), stake = '';
    if (d.pend === 'out') return '<div class="ch"><div class="top"><b>You vs ' + who + '</b><span class="empty">' + stake + '</span></div><p class="sub" style="margin:0">' + DS[d.st][0] + ', ' + durTxt(d) + '. Waiting for them to accept.</p><div class="row" style="margin-top:8px"><button type="button" class="x" data-dc="' + d.cid + '">Cancel</button></div></div>';
    if (d.pend === 'in') return '<div class="ch"><div class="top"><b>' + who + ' challenges you</b><span class="empty">' + stake + '</span></div><p class="sub" style="margin:0">' + DS[d.st][0] + ', ' + durTxt(d) + '.</p><div class="row" style="margin-top:8px"><button type="button" class="go x" data-da="' + d.cid + '">Accept</button><button type="button" class="x" data-dd="' + d.cid + '">Decline</button></div></div>';
    var u = api.find(d.f), me = dval(d.st, E, d.a, d.b), th = u && !u.priv ? dval(d.st, u.entries, d.a, d.b) : 0;
    return '<div class="ch"><div class="top"><b>You vs ' + who + '</b><span class="empty">' + stake + '</span></div><div class="kv"><span>' + DS[d.st][0] + '</span><b>' + dfmt(d.st, me) + ' to ' + dfmt(d.st, th) + '</b></div><p class="sub" style="margin:0">Ends in ' + fmtGap(d.b - now) + '.</p></div>';
  }).join('') : '<p class="sub" style="margin:0">No active duels.</p>';
  var hist = du.filter(function (d) { return d.done; }).slice(-5).reverse();
  $('duHist').innerHTML = hist.length ? '<div class="sec">Finished</div>' + hist.map(function (d) { return kv((d.res === 'w' ? 'Won' : d.res === 'l' ? 'Lost' : 'Draw') + ' vs @' + esc(d.f), dfmt(d.st, d.my) + ' to ' + dfmt(d.st, d.th)); }).join('') : '';
}
$('duList').addEventListener('click', function (e) {
  var b = e.target.closest ? e.target.closest('button') : null; if (!b || !CLOUD) return;
  var da = b.getAttribute('data-da'), dd = b.getAttribute('data-dd'), dc = b.getAttribute('data-dc'), done = function () { return refreshSocial().then(render); };
  if (da) {
    var d = (G.du || []).filter(function (x) { return String(x.cid) === da; })[0];
    sb.rpc('respond_duel', {duel_id: +da, accept: true}).then(done);
  } else if (dd) sb.rpc('respond_duel', {duel_id: +dd, accept: false}).then(done);
  else if (dc) { MINEC[dc] = 1; sb.rpc('cancel_duel', {duel_id: +dc}).then(done); }
});
$('duGo').addEventListener('click', function () {
  var f = $('duF').value, st = $('duS').value, mins = duMins(), k = +$('duK').value, m = $('duMsg'), du = G.du || [];
  if (!mins) { m.textContent = 'Pick a length from 5 minutes to 30 days.'; return; }
  if (!f) { m.textContent = 'Pick a friend with public stats first.'; return; }
  if (du.filter(function (d) { return !d.done; }).length >= 3) { m.textContent = 'You can run 3 duels at a time.'; return; }
  if (du.some(function (d) { return !d.done && d.f === f; })) { m.textContent = 'You already have a duel with @' + f + '.'; return; }
  if (CLOUD) {
    sb.rpc('create_duel_t', {opp_name: f, p_stat: st, p_minutes: mins, p_stake: k}).then(function (r) {
      if (r.error && (mins === 4320 || mins === 10080)) return sb.rpc('create_duel', {opp_name: f, p_stat: st, p_days: mins / 1440, p_stake: k});
      if (r.error) { r.error = {message: 'custom'}; } return r;
    }).then(function (r) {
      var t = {ok: 'Challenge sent. They need to accept.', not_friend: 'You are not friends with @' + f + '.', not_public: 'Both of you need "My friends" stats (Settings, Privacy).', exists: 'You already have a duel with @' + f + '.', limit: 'You can run 3 duels at a time.', auth: 'Log in again.'};
      m.textContent = r.error ? (r.error.message === 'custom' ? 'That length needs the latest database update (duels_v2.sql). 3 or 7 days work now.' : 'Something went wrong. Try again.') : (t[r.data] || 'Done.');
      return refreshSocial().then(render);
    });
    return;
  }
  var now = Date.now(); G.du = du.concat([{id: now, f: f, st: st, a: now, b: now + mins * 60000, mins: mins, k: k, done: false}]);
  saveG(); m.textContent = 'Duel started.'; render();
});

/* ---------- Year in numbers ---------- */
var BGS = ['linear-gradient(160deg,#fff,#fbc2d6)', 'linear-gradient(160deg,#fff4dc,#ffd0b0)', 'linear-gradient(160deg,#eafaf1,#bfe8d3)', 'linear-gradient(160deg,#eef5ff,#c3d7f2)', 'linear-gradient(160deg,#fff7d6,#f1d37a)', 'linear-gradient(160deg,#ffe0e8,#f48fb1)'];
var wrYear = 0, wrI = 0, wrS = [], wrTx = 0;
function wrapSlides(yr) {
  var a = yr ? new Date(yr, 0, 1).getTime() : 0, b = yr ? new Date(yr + 1, 0, 1).getTime() : 9e15;
  var s = E.filter(function (x) { return x.t >= a && x.t < b; }).sort(asc), n = s.length, lab = yr ? String(yr) : 'All time', q = 0, i;
  var out = [{bg: BGS[0], k: 'Your year', big: lab, c: 'in numbers.', chips: true}];
  var bg = function () { return BGS[(++q) % BGS.length]; };
  if (!n) { out.push({bg: bg(), k: 'Nothing here yet', big: '0', c: 'Log a session and come back.'}); return out; }
  var tot = 0, rsum = 0, rc = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], per = {Morning: 0, Afternoon: 0, Evening: 0, Night: 0}, hrs = [], wd = [0, 0, 0, 0, 0, 0, 0], mo = {}, dm = {}, tg = {};
  for (i = 0; i < 24; i++) hrs.push(0);
  s.forEach(function (x) {
    tot += x.dur; rsum += x.rate; rc[x.rate - 1]++;
    var h = new Date(x.t - x.dur * 60000).getHours(); hrs[h]++;
    per[h >= 5 && h < 12 ? 'Morning' : h >= 12 && h < 17 ? 'Afternoon' : h >= 17 && h < 22 ? 'Evening' : 'Night']++;
    wd[(new Date(x.t).getDay() + 6) % 7]++;
    var d = new Date(x.t), mk = d.getFullYear() * 100 + d.getMonth(); mo[mk] = (mo[mk] || 0) + 1;
    var dk = dstart(x.t); dm[dk] = (dm[dk] || 0) + 1;
    (x.tags || []).forEach(function (t) { tg[t] = (tg[t] || 0) + 1; });
  });
  var WN = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var titles = {Morning: 'Early bird', Afternoon: 'Afternoon regular', Evening: 'Evening regular', Night: 'Night owl'}, ph = {Morning: 'in the morning', Afternoon: 'in the afternoon', Evening: 'in the evening', Night: 'at night'};
  var topP = Object.keys(per).reduce(function (x, y) { return per[y] > per[x] ? y : x; }), peakH = hrs.indexOf(Math.max.apply(null, hrs));
  var days = Object.keys(dm).map(Number), busy = days.reduce(function (x, y) { return dm[y] > dm[x] || (dm[y] === dm[x] && y > x) ? y : x; });
  var mk = Object.keys(mo).reduce(function (x, y) { return mo[y] > mo[x] ? y : x; }), pw = wd.indexOf(Math.max.apply(null, wd));
  var sm = dayStreakMap(s, G.fd), longest = 1; Object.keys(sm).forEach(function (k) { if (sm[k] > longest) longest = sm[k]; });
  var avg = (rsum / n).toFixed(1), modeR = rc.indexOf(Math.max.apply(null, rc)) + 1, T = totals(), got = BADGES.filter(function (x) { return earnedSet()[x.id]; }).length;
  out.push({bg: bg(), k: 'You logged', big: n, c: (n === 1 ? 'entry' : 'entries') + ' on ' + days.length + (days.length === 1 ? ' different day.' : ' different days.')});
  out.push({bg: bg(), k: 'Time spent', big: fmtDur(tot), c: 'in total, ' + fmtDur(tot / n) + ' per session on average.'});
  out.push({bg: bg(), k: 'Average rating', big: avg, c: 'Most common rating: ' + modeR + '. Tens given: ' + rc[9] + '.'});
  out.push({bg: bg(), k: 'Your style', big: titles[topP], c: Math.round(per[topP] / n * 100) + '% of your sessions start ' + ph[topP] + '. Peak hour: ' + pad(peakH) + ':00.'});
  out.push({bg: bg(), k: 'Busiest weekday', big: WN[pw], c: wd[pw] + ' sessions landed on a ' + WN[pw] + '.'});
  out.push({bg: bg(), k: 'Best month', big: MN[mk % 100], c: mo[mk] + ' sessions. Busiest single day: ' + fmtDate(busy) + ' with ' + dm[busy] + '.'});
  out.push({bg: bg(), k: 'Longest streak', big: longest + (longest === 1 ? ' day' : ' days'), c: 'in a row' + (G.fd && Object.keys(G.fd).length ? ', freezes included.' : '.')});
  var tk = Object.keys(tg).sort(function (x, y) { return tg[y] - tg[x]; });
  if (tk.length) out.push({bg: bg(), k: 'Top tag', big: esc(tk[0]), c: 'used ' + tg[tk[0]] + ' times' + (tk.length > 1 ? '. Next: ' + tk.slice(1, 3).map(function (t) { return esc(t) + ' (' + tg[t] + ')'; }).join(', ') + '.' : '.')});
  out.push({bg: bg(), k: 'Right now', big: 'Level ' + T.L, c: lvlName(T.L) + ', ' + T.bal + ' LDs, ' + got + ' of ' + BADGES.length + ' awards.'});
  var lines = [['Entries', n], ['Active days', days.length], ['Total time', fmtDur(tot)], ['Average rating', avg], ['Longest streak', longest + ' d'], ['Style', titles[topP]], ['Busiest weekday', WN[pw]], ['Best month', MN[mk % 100]]];
  if (tk.length) lines.push(['Top tag', tk[0]]);
  out.push({bg: bg(), k: 'Summary', big: lab, c: '', list: lines});
  return out;
}
function drawWrap() {
  var sl = wrS[wrI], h = '';
  $('wr').style.background = sl.bg;
  $('wrDots').innerHTML = wrS.map(function (_, k) { return '<i' + (k <= wrI ? ' class="on"' : '') + '></i>'; }).join('');
  h += '<p class="wk">' + sl.k + '</p><div class="wb">' + sl.big + '</div>' + (sl.c ? '<p class="wc">' + sl.c + '</p>' : '');
  if (sl.chips) {
    var ys = {}; E.forEach(function (x) { ys[new Date(x.t).getFullYear()] = 1; });
    h += '<div class="chips" style="justify-content:center">' + Object.keys(ys).sort().reverse().map(function (y) { return '<button type="button" data-y="' + y + '" aria-pressed="' + (+y === wrYear) + '">' + y + '</button>'; }).join('') + '<button type="button" data-y="0" aria-pressed="' + (wrYear === 0) + '">All time</button></div>';
  }
  if (sl.list) h += '<div class="wsum">' + sl.list.map(function (r) { return kv(r[0], esc(r[1])); }).join('') + '</div><div class="row" style="justify-content:center"><button type="button" id="wrCopy" style="flex:none">Copy summary</button></div>';
  $('wrBody').innerHTML = h;
  $('wrPrev').disabled = wrI === 0; $('wrNext').disabled = wrI === wrS.length - 1;
}
var WEL = [
  ['Welcome to Creamer', 'A private tracker for your own numbers: when, how long and how it rated. It turns your sessions into stats, streaks and rewards. You never write text, only ratings, times and tags.'],
  ['Log a session', 'Tap Log a session on the Home screen. Set the rating, the from and to times and the yes or no, add tags if you like, then save. Home shows the time since your last session and your streak.'],
  ['Stats and LDs', 'Stats shows your patterns by hour, weekday and month. Every session earns LDs. Your balance is the white drop at the top. Tap it to open the Shop.'],
  ['Challenges and friends', 'Rewards has a daily challenge that you pick once a day, weekly challenges, badges and a league. Add friends by username in the Friends tab. You decide who sees your stats.'],
  ['Make it yours', 'The gear at the top opens Settings: wording, default rating, tags and privacy. The Common questions section there answers the rest.']
], welI = 0, welKeep = false;
function welShow() {
  $('welDots').innerHTML = WEL.map(function (x, i) { return '<i' + (i === welI ? ' class="on"' : '') + '></i>'; }).join('');
  $('welBody').innerHTML = '<h2>' + WEL[welI][0] + '</h2><p>' + WEL[welI][1] + '</p>';
  $('welNext').textContent = welI === WEL.length - 1 ? 'Start' : 'Next';
  $('welSkip').textContent = welI === 0 ? 'Skip' : 'Back';
}
function openWel(keep) { welI = 0; welKeep = !!keep; welShow(); $('wel').hidden = false; lock(); }
function closeWel() { $('wel').hidden = true; lock(); if (!welKeep && !G.wel) { G.wel = 1; saveG(); } }
function maybeWelcome() { if (uid && !G.wel && !E.length) openWel(false); }
$('welNext').addEventListener('click', function () { if (welI >= WEL.length - 1) closeWel(); else { welI++; welShow(); } });
$('welSkip').addEventListener('click', function () { if (welI === 0) closeWel(); else { welI--; welShow(); } });
$('welAgain').addEventListener('click', function () { closeSet(); openWel(true); });
function openWrap() {
  var y = new Date().getFullYear();
  wrYear = E.some(function (x) { return new Date(x.t).getFullYear() === y; }) ? y : 0;
  wrS = wrapSlides(wrYear); wrI = 0; drawWrap(); $('wr').hidden = false; document.body.style.overflow = 'hidden';
  if (!((G.st || {}).wr)) { G.st = Object.assign({}, G.st, {wr: 1}); saveG(); render(); }
}
function closeWrap() { $('wr').hidden = true; lock(); }
document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.wrOpen')) openWrap(); });
$('wrX').addEventListener('click', closeWrap);
$('wrNext').addEventListener('click', function () { if (wrI < wrS.length - 1) { wrI++; drawWrap(); } });
$('wrPrev').addEventListener('click', function () { if (wrI > 0) { wrI--; drawWrap(); } });
$('wrBody').addEventListener('click', function (e) {
  var b = e.target.closest ? e.target.closest('button') : null; if (!b) return;
  if (b.getAttribute('data-y') !== null) { wrYear = +b.getAttribute('data-y'); wrS = wrapSlides(wrYear); drawWrap(); return; }
  if (b.id === 'wrCopy') {
    var sl = wrS[wrS.length - 1], txt = 'Creamer, ' + sl.big + '\n' + sl.list.map(function (r) { return r[0] + ': ' + r[1]; }).join('\n');
    try { navigator.clipboard.writeText(txt).then(function () { toast('Summary copied'); }, function () { toast('Copy is blocked in this browser'); }); } catch (x) { toast('Copy is blocked in this browser'); }
  }
});
$('wr').addEventListener('touchstart', function (e) { wrTx = e.touches[0].clientX; }, {passive: true});
$('wr').addEventListener('touchend', function (e) { var dx = e.changedTouches[0].clientX - wrTx; if (Math.abs(dx) < 60) return; if (dx < 0) $('wrNext').click(); else $('wrPrev').click(); }, {passive: true});
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('wr').hidden) closeWrap(); });
function segClick(id, fn) {
  $(id).addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button') : null, v = b && b.getAttribute('data-v');
    if (v !== null && v !== undefined) fn(v === '1');
  });
}
function twoStep(id, idle, ask, fn) {
  var b = $(id), on = 0, t;
  b.addEventListener('click', function () {
    if (!on) { on = 1; b.textContent = ask; t = setTimeout(function () { on = 0; b.textContent = idle; }, 4000); return; }
    clearTimeout(t); on = 0; b.textContent = idle; fn();
  });
}
function wipeUser(id) { try { var pre = ukey('', id); Object.keys(localStorage).forEach(function (k) { if (k.indexOf(pre) === 0) localStorage.removeItem(k); }); } catch (e) {} }
segClick('visSeg', function (on) { P.pub = on; saveP(); renderSettings(); renderProfile(); });
segClick('dRel', function (on) { S.dRel = on; saveS(); renderSettings(); });
segClick('fmtSeg', function (on) { S.h24 = on; saveS(); render(); });
$('dRate').addEventListener('input', function () { S.dRate = +$('dRate').value; $('dRateV').textContent = S.dRate; saveS(); });
$('dLen').addEventListener('input', function () { S.dLen = +$('dLen').value; $('dLenV').textContent = S.dLen + ' min'; saveS(); });
$('fNickSave').addEventListener('click', function () {
  if (!openF) return; var v = $('fNick').value.trim().slice(0, 24); S.nick = S.nick || {};
  if (v) S.nick[openF] = v; else delete S.nick[openF];
  saveS(); render(); renderFriendView(); toast(v ? 'Nickname saved' : 'Nickname removed');
});
$('fNick').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); $('fNickSave').click(); } });
$('tSnd').addEventListener('click', function () { S.snd = S.snd !== true; S.sndOpt = 1; saveS(); renderSettings(); if (S.snd) wet('tap'); });
$('tHap').addEventListener('click', function () { S.hap = S.hap === false; saveS(); renderSettings(); if (S.hap) buzz([30]); });
$('tFx').addEventListener('click', function () { S.fx = !S.fx; saveS(); renderSettings(); });
$('tNot').addEventListener('click', function () { S.nt = S.nt === false; saveS(); if (S.nt === false) clearN(); renderSettings(); });
$('tPop').addEventListener('click', function () { S.pop = !S.pop; saveS(); renderSettings(); });
$('tFind').addEventListener('click', function () { P.discover = P.discover === false; saveP(); renderSettings(); });
$('bio').addEventListener('input', function () { P.bio = $('bio').value.slice(0, 80); saveP(); renderProfile(); });
$('nn').addEventListener('input', function () { var n = clean($('nn').value); $('nn').value = n; if (CLOUD) { liveName(n, 'nMsg', 'nGo'); return; } var r = checkName(n); $('nMsg').textContent = r.msg; $('nGo').disabled = !r.ok; });
$('nameForm').addEventListener('submit', function (e) {
  e.preventDefault();
  if (CLOUD) {
    var cn = clean($('nn').value); if (cn.length < 3) return;
    sb.rpc('change_username', {new_name: cn}).then(function (r) {
      var m = {ok: '', same: 'This is your current username.', taken: '@' + cn + ' is taken.', auth: 'Log in again.'};
      if (r.error || r.data !== 'ok') { $('nMsg').textContent = r.error ? 'Something went wrong. Try again.' : (m[r.data] || 'Could not change the username.'); return; }
      P.name = cn; $('nn').value = ''; $('nMsg').textContent = ''; $('nGo').disabled = true; render(); toast('Username changed to @' + cn);
    });
    return;
  }
  var n = clean($('nn').value), r = checkName(n);
  if (!r.ok) { $('nMsg').textContent = r.msg; return; }
  var old = P.name; ACC[uid].username = n; saveAcc(); P.name = n; saveP();
  Object.keys(ACC).forEach(function (k) {
    var f = rd('friends', [], k), i = f.indexOf(old);
    if (i >= 0) { f[i] = n; try { localStorage.setItem(ukey('friends', k), JSON.stringify(f)); } catch (x) {} }
  });
  $('nn').value = ''; $('nMsg').textContent = ''; $('nGo').disabled = true; render(); toast('Username changed to @' + n);
});
$('pwForm').addEventListener('submit', function (e) {
  e.preventDefault();
  var cur = $('pCur').value, nw = $('pNew').value, m = $('pMsg'), a = CLOUD ? null : ACC[uid];
  if (nw.length < 8) { m.textContent = 'New password needs at least 8 characters.'; return; }
  if (CLOUD) {
    sb.auth.signInWithPassword({email: CUSER.email, password: cur}).then(function (r) {
      if (r.error) { m.textContent = 'Current password is wrong.'; return; }
      return sb.auth.updateUser({password: nw}).then(function (u) { if (u.error) { m.textContent = cloudErr(u.error); return; } $('pCur').value = ''; $('pNew').value = ''; m.textContent = 'Password changed.'; });
    });
    return;
  }
  hashPw(a.salt, cur).then(function (hx) {
    if (hx !== a.hash) { m.textContent = 'Current password is wrong.'; return; }
    var salt = rnd();
    return hashPw(salt, nw).then(function (h2) { a.salt = salt; a.hash = h2; saveAcc(); $('pCur').value = ''; $('pNew').value = ''; m.textContent = 'Password changed.'; });
  });
});
$('dCopy').addEventListener('click', function () {
  var txt = JSON.stringify({loads: E, profile: P, friends: F, game: G, settings: S}), m = $('dMsg');
  try { navigator.clipboard.writeText(txt).then(function () { m.textContent = 'Copied to clipboard.'; }, function () { m.textContent = "Couldn't copy here."; }); } catch (e) { m.textContent = "Couldn't copy here."; }
});
twoStep('dReset', 'Erase my data', 'Tap again to erase sessions and rewards', function () {
  if (CLOUD) { cloudErase(); return; }
  var id = uid; wipeUser(id); loadUser(id); toast('Data erased');
});
twoStep('dDelete', 'Delete account', 'Tap again to delete for good', function () {
  if (CLOUD) { cloudDelete(); return; }
  var id = uid; wipeUser(id); delete ACC[id]; saveAcc(); logout();
});
$('dLogout').addEventListener('click', logout);

function curStreak(arr) {
  var m = dayStreakMap(arr, arr === E ? G.fd : null), ks = Object.keys(m).map(Number).sort(function (a, b) { return a - b; });
  if (!ks.length) return 0;
  var last = ks[ks.length - 1];
  return Math.round((dstart(Date.now()) - last) / 86400000) <= 1 ? m[last] : 0;
}
function renderProfile() {
  if (!uid || (!CLOUD && !ACC[uid])) return;
  var T = totals(), c = ctxOf(E), es = earnedSet(), sp = SMAP[G.eq.splash] || SMAP['default'], t = SMAP[G.eq.title], ttl = t && t.cost ? t.name : '';
  var got = BADGES.filter(function (b) { return es[b.id]; }), top = got.slice().sort(function (a, b) { return b.r - a.r; }).slice(0, 4);
  var joined = new Date(CLOUD ? CUSER.created_at : ACC[uid].created).toLocaleDateString(undefined, {month: 'long', year: 'numeric'});
  var head = '<div style="display:flex;gap:16px;align-items:center"><div class="av" style="background:' + sp.plus + '">' + esc(P.name.charAt(0).toUpperCase()) + '</div><div style="min-width:0"><div class="bigt" style="font-size:30px;overflow-wrap:anywhere">@' + P.name + '</div>' + (ttl ? '<p class="sub" style="margin:2px 0 0">' + ttl + '</p>' : '') + '<p class="sub" style="margin:2px 0 0">Joined ' + joined + ' · ' + (P.pub ? 'public' : 'private') + '</p></div></div>' +
    (P.bio ? '<p style="margin:14px 0 0">' + esc(P.bio) + '</p>' : '<p class="sub">No bio yet. Add one below.</p>') + '<div class="row" style="max-width:260px"><button type="button" id="pfSet">Settings</button></div>';
  var nxt = xpFor(T.L + 1), cur = xpFor(T.L);
  $('pf').innerHTML = card(' span2 hero', 'Profile', head + '<div class="plv"><span>LDs</span><span>' + T.bal + '</span></div>') +
    
    card('', 'Numbers', '<div class="tiles">' + tile(E.length, 'sessions') + tile(E.filter(function (x) { return x.rel; }).length, 'loads') + tile(curStreak(E), 'day streak') + tile(c.streak, 'best streak') + tile(avgOf(c.sum, c.n), 'avg rating') + tile(got.length + '/' + BADGES.length, 'awards') + '</div>') +
    card(' span2 awcard', 'Trophy case', awCase());
  setTimeout(awThumbs, 30);
}
$('pf').addEventListener('click', function (e) { if (e.target.id === 'pfSet') openSet(); });
function renderEntries() {
  var used = {}; E.forEach(function (x) { (x.tags || []).forEach(function (t) { used[t] = (used[t] || 0) + 1; }); });
  var names = Object.keys(used).sort(function (a, b) { return used[b] - used[a]; });
  if (entFilter && !used[entFilter]) entFilter = '';
  $('enTags').innerHTML = names.length ? '<button type="button" data-f="" aria-pressed="' + (entFilter === '') + '">All</button>' + names.map(function (t, i) { return '<button type="button" data-f="' + i + '" aria-pressed="' + (entFilter === t) + '">' + esc(t) + ' ' + used[t] + '</button>'; }).join('') : '';
  var rows = E.filter(function (x) { return !entFilter || (x.tags || []).indexOf(entFilter) >= 0; }).sort(function (a, b) { return entSort === 'old' ? a.t - b.t : b.t - a.t; });
  $('enCount').textContent = rows.length + (rows.length === 1 ? ' session' : ' sessions') + (entFilter ? ' with this tag' : ' in total');
  var out = '', last = '';
  rows.slice(0, entMax).forEach(function (x) {
    var m = new Date(x.t).toLocaleDateString(undefined, {month: 'long', year: 'numeric'});
    if (m !== last) { out += '<li class="sec" style="display:block;border:0;padding-bottom:0">' + m + '</li>'; last = m; }
    out += entryRow(x, true);
  });
  $('enList').innerHTML = out || '<li class="empty">Nothing here yet.</li>';
  $('enMore').hidden = rows.length <= entMax;
  Array.prototype.forEach.call($('enSort').children, function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-s') === entSort ? 'true' : 'false'); });
  $('enTags')._names = names;
}
$('enTags').addEventListener('click', function (e) {
  var b = e.target.closest ? e.target.closest('button') : null; if (!b) return;
  var f = b.getAttribute('data-f'); entFilter = f === '' ? '' : ($('enTags')._names || [])[+f] || ''; entMax = 50; renderEntries();
});
$('enSort').addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('button') : null; if (b) { entSort = b.getAttribute('data-s'); renderEntries(); } });
$('enMore').addEventListener('click', function () { entMax += 50; renderEntries(); });
$('allBtn').addEventListener('click', function () { entFilter = ''; entMax = 50; tab('entries'); });
$('enBack').addEventListener('click', function () { tab('home'); });
var TABS = ['home', 'entries', 'stats', 'friends', 'rewards', 'profile'];
function savedTab() {
  var v = 'home'; try { v = localStorage.getItem('creamer:tab') || 'home'; rwSub = localStorage.getItem('creamer:rw') === 'shop' ? 'shop' : 'rw'; } catch (e) {}
  renderRewards();
  return TABS.indexOf(v) >= 0 ? v : 'home';
}
function tab(v) {
  if (GUEST && (v === 'friends' || v === 'rewards')) { openJoin(); return; }
  try { localStorage.setItem('creamer:tab', v); } catch (e) {}
  ['home', 'entries', 'stats', 'friends', 'rewards', 'profile'].forEach(function (k) {
    $(k + 'View').hidden = k !== v;
    var kk = k === 'entries' ? 'home' : k, on = k === v || (v === 'entries' && k === 'home');
    var b = $('t' + kk.charAt(0).toUpperCase() + kk.slice(1));
    if (k === 'entries') return;
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  if (v === 'entries') renderEntries();
  window.scrollTo(0, 0);
}

/* ===== Settings sections ===== */
var SGROUPS = [['acct', 'Account', 'Username, password, profile, log out', ['Account', 'Password', 'Profile', 'Session']], ['look', 'Look and feedback', 'Theme, sounds, vibration, effects', ['Look', 'Feedback']], ['log', 'Logging', 'Defaults, wording, tank, tags', ['Preferences', 'Tank', 'Tags']], ['priv', 'Privacy and security', 'Visibility, discovery, PIN lock', ['Privacy', 'PIN lock']], ['data', 'Your data', 'Export or delete your data', ['Data']], ['help', 'Help', 'Common questions and about', ['Common questions', 'About']]];
function setGroup(g) {
  var t = 'Settings';
  SGROUPS.forEach(function (x) { if (x[0] === g) t = x[1]; });
  $('setMenu').hidden = !!g; $('setBack').hidden = !g; $('setT').textContent = t;
  Array.prototype.forEach.call(document.querySelectorAll('#settingsView .stack.home > section'), function (sc) { sc.hidden = sc.getAttribute('data-sg') !== g; });
  $('settingsView').querySelector('.sbox').scrollTop = 0;
}
function buildSetMenu() {
  var m = '';
  SGROUPS.forEach(function (x) { if (GUEST && (x[0] === 'acct' || x[0] === 'priv')) return; m += '<button type="button" class="smi" data-g="' + x[0] + '"><span><b>' + x[1] + '</b><small>' + x[2] + '</small></span><i aria-hidden="true">&rsaquo;</i></button>'; });
  $('setMenu').innerHTML = m;
}
(function () {
  buildSetMenu();
  Array.prototype.forEach.call(document.querySelectorAll('#settingsView .stack.home > section'), function (sc) {
    var h = sc.querySelector('h2'), n = h ? h.textContent.trim() : '';
    SGROUPS.forEach(function (x) { if (x[3].indexOf(n) >= 0) sc.setAttribute('data-sg', x[0]); });
  });
  $('setMenu').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) setGroup(b.getAttribute('data-g')); });
  $('setBack').addEventListener('click', function () { setGroup(''); });
  setGroup('');
})();
function openSet() { buildSetMenu(); setGroup(''); $('settingsView').hidden = false; $('gear').setAttribute('aria-pressed', 'true'); $('settingsView').querySelector('.sbox').scrollTop = 0; lock(); }
function closeSet() { $('settingsView').hidden = true; $('gear').setAttribute('aria-pressed', 'false'); lock(); }
$('hBal').addEventListener('click', function () { rwSub = 'shop'; try { localStorage.setItem('creamer:rw', 'shop'); } catch (e) {} tab('rewards'); renderRewards(); });
$('gear').addEventListener('click', function () { if ($('settingsView').hidden) openSet(); else closeSet(); });
$('setX').addEventListener('click', closeSet);
var sDown = false;
$('settingsView').addEventListener('pointerdown', function (e) { sDown = e.target === $('settingsView'); });
$('settingsView').addEventListener('click', function (e) { if (e.target === $('settingsView') && sDown) closeSet(); sDown = false; });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('settingsView').hidden) closeSet(); });
$('tHome').addEventListener('click', function () { tabW('home'); });
$('tStats').addEventListener('click', function () { tabW('stats'); });
$('tRewards').addEventListener('click', function () { tabW('rewards'); });
$('tProfile').addEventListener('click', function () { tabW('profile'); });
$('tFriends').addEventListener('click', function () { if (!$('friendsView').hidden) { openF = ''; renderFriendView(); } tabW('friends'); if (CLOUD && uid) refreshSocial().then(render); });
setInterval(tick, 15000);
if (CLOUD) cloudInit();
else {
  if (CLOUDFAIL) { $('aNote').textContent = 'Could not load the sign-in service, so this page runs in demo mode. Your data stays in this browser. Reload to try again.'; }
  loadAcc();
  var sess = ''; try { sess = localStorage.getItem('creamer:session') || ''; } catch (e) {}
  if (sess && ACC[sess]) setTimeout(function () { loadUser(sess); }, 0); else showAuth(hadAcct() ? 'in' : 'up');
}
gate.hidden = ok; lock(); if (!ok) $('yes').focus();

/* tap splat */
(function () {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.addEventListener('pointerdown', function (e) {
    var b = e.target.closest && e.target.closest('button,.tabs button,summary');
    if (!b) return;
    var x = e.clientX, y = e.clientY, i, el;
    el = document.createElement('i'); el.className = 'splat'; el.style.left = x + 'px'; el.style.top = y + 'px'; document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 600);
    for (i = 0; i < 6; i++) {
      var a = Math.PI * 2 * i / 6 + Math.random() * 0.8, d = 26 + Math.random() * 26;
      el = document.createElement('i'); el.className = 'sp'; el.style.left = x + 'px'; el.style.top = y + 'px';
      el.style.setProperty('--dx', Math.cos(a) * d + 'px'); el.style.setProperty('--dy', Math.sin(a) * d + 14 + 'px');
      document.body.appendChild(el); (function (q) { setTimeout(function () { q.remove(); }, 650); })(el);
    }
  }, true);
})();
/* ===== wet engine: sound, haptics, smear, jelly, splash, wipe, tilt ===== */
var AC = null, NB = null, hapL = null, REDUCE = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
function ac() {
  try {
    if (!AC) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; AC = new C(); }
    if (AC.state === 'suspended') AC.resume();
    return AC;
  } catch (e) { return null; }
}
function nbuf(a) {
  if (NB) return NB;
  NB = a.createBuffer(1, a.sampleRate, a.sampleRate); var d = NB.getChannelData(0);
  for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return NB;
}
function bubble(a, t, f0, f1, dur, vol) {
  var o = a.createOscillator(), g = a.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.8);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}
function sloosh(a, t, f0, f1, dur, vol, q) {
  var s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  s.buffer = nbuf(a); s.loop = true; f.type = 'bandpass'; f.Q.value = q || 3;
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.25); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(a.destination); s.start(t); s.stop(t + dur + 0.02);
}
function wet(kind, pk, force) {
  if (S.snd !== true && !force) return;
  var a = ac(); if (!a) return; var t = a.currentTime + 0.005, r = Math.random, i;
  pk = pk || eqOf('snd');
  if (pk === 'snd_bubble') {
    var nb = kind === 'big' ? 12 : kind === 'smear' ? 1 : 3;
    for (i = 0; i < nb; i++) bubble(a, t + i * (kind === 'big' ? 0.06 : 0.045) + r() * 0.02, 300 + r() * 300, 800 + r() * 700, 0.07, kind === 'smear' ? 0.05 : 0.14);
    return;
  }
  if (pk === 'snd_pop') {
    var np = kind === 'big' ? 6 : 1;
    for (i = 0; i < np; i++) { bubble(a, t + i * 0.09, 500 + r() * 200, 1500 + r() * 600, 0.045, kind === 'smear' ? 0.04 : 0.22); sloosh(a, t + i * 0.09, 3000, 1500, 0.03, 0.05, 1); }
    return;
  }
  if (pk === 'snd_jelly') {
    var o = a.createOscillator(), g = a.createGain(), lf = a.createOscillator(), lg = a.createGain(), d = kind === 'big' ? 0.9 : kind === 'smear' ? 0.15 : 0.3;
    o.type = 'sine'; o.frequency.setValueAtTime(kind === 'big' ? 110 : 160, t); o.frequency.exponentialRampToValueAtTime(kind === 'big' ? 70 : 120, t + d);
    lf.frequency.value = kind === 'big' ? 9 : 14; lg.gain.value = 30; lf.connect(lg); lg.connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(kind === 'smear' ? 0.06 : 0.24, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(a.destination); o.start(t); lf.start(t); o.stop(t + d + 0.02); lf.stop(t + d + 0.02);
    return;
  }
  if (pk === 'snd_deep') {
    if (kind === 'big') { sloosh(a, t, 600, 90, 0.8, 0.35, 1.5); for (i = 0; i < 4; i++) bubble(a, t + 0.1 + i * 0.12, 55 + r() * 20, 120 + r() * 40, 0.2, 0.25); }
    else { bubble(a, t, 60 + r() * 20, 130 + r() * 30, kind === 'smear' ? 0.08 : 0.16, kind === 'smear' ? 0.08 : 0.28); sloosh(a, t, 400, 150, 0.12, 0.08, 1.5); }
    return;
  }
  if (kind === 'tap') { bubble(a, t, 150 + r() * 70, 360 + r() * 140, 0.11, 0.2); sloosh(a, t, 900, 2600, 0.07, 0.07, 2); }
  else if (kind === 'big') {
    sloosh(a, t, 2200, 320, 0.5, 0.3, 2.5);
    for (var i = 0; i < 5; i++) bubble(a, t + 0.06 + i * 0.075 + r() * 0.03, 110 + r() * 60, 260 + r() * 200, 0.12, 0.17);
    sloosh(a, t + 0.35, 700, 250, 0.9, 0.09, 4);
  }
  else if (kind === 'wipe') { sloosh(a, t, 2600, 500, 0.45, 0.14, 2); bubble(a, t + 0.05, 140, 300, 0.1, 0.12); }
  else if (kind === 'smear') { sloosh(a, t, 600 + r() * 600, 1800, 0.12, 0.05, 3); }
}
function buzz(p) {
  if (S.hap === false) return;
  try {
    if (navigator.vibrate) { navigator.vibrate(p); return; }
    if (!hapL) {
      hapL = document.createElement('label'); hapL.setAttribute('aria-hidden', 'true'); hapL.style.cssText = 'position:fixed;left:-99px;top:-99px;opacity:0;pointer-events:none';
      var i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); hapL.appendChild(i); document.body.appendChild(hapL);
    }
    var at = 0; p.forEach(function (v, k) { if (k % 2 === 0) setTimeout(function () { hapL.click(); }, at); at += v; });
  } catch (e) {}
}
document.addEventListener('pointerdown', function (e) {
  if (REDUCE || !e.target.closest) return;
  var b = e.target.closest('button,summary'), c = !b && e.target.closest('.card');
  var el = b || c; if (!el || el.disabled) return;
  if (!b) return; var cl = 'jel'; el.classList.remove('jel', 'jelS'); void el.offsetWidth; el.classList.add(cl);
  setTimeout(function () { el.classList.remove(cl); }, 520);
}, true);
document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('button,summary'); if (!b || b.disabled) return;
  if (b.id === 'save' || /^t(Snd|Hap)$/.test(b.id)) return;
  wet('tap'); buzz([14]);
}, true);
var spT = 0;
function splash(kind, style) {
  if (REDUCE) return; var el = $('splash'); if (!el) return;
  style = style || eqOf('pour');
  if (kind === 'save' && style === 'po_rain') { rainDrops(); return; }
  if (kind === 'save' && style === 'po_splat') { var ab = $('add').getBoundingClientRect(); el.style.setProperty('--cx', (ab.left + ab.width / 2) + 'px'); el.style.setProperty('--cy', (ab.top + ab.height / 2) + 'px'); }
  el.className = ''; void el.offsetWidth; el.className = kind === 'wipe' ? 'wp' : style === 'po_rise' ? 'rise' : style === 'po_splat' ? 'splt' : 'on';
  clearTimeout(spT); spT = setTimeout(function () { el.className = ''; }, kind === 'wipe' ? 850 : 2050);
}
function rainDrops() {
  for (var i = 0; i < 46; i++) {
    var d = document.createElement('i'); d.className = 'rdrop';
    var w = 8 + Math.random() * 12;
    d.style.cssText = 'left:' + (Math.random() * 100) + 'vw;width:' + w + 'px;height:' + (w * 1.4) + 'px;animation-delay:' + (Math.random() * 0.9).toFixed(2) + 's;animation-duration:' + (0.8 + Math.random() * 0.7).toFixed(2) + 's';
    document.body.appendChild(d); (function (q) { setTimeout(function () { q.remove(); }, 2600); })(d);
  }
}
function tabW(v) {
  var cur = ['home', 'entries', 'stats', 'friends', 'rewards', 'profile'].filter(function (k) { return !$(k + 'View').hidden; })[0];
  tab(v);
}
(function () {
  return; /* finger smear removed */
  var cv = document.createElement('canvas'); cv.id = 'smear'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv);
  var cx = cv.getContext('2d'), P = [], run = false, lx = 0, ly = 0, down = false, lastSnd = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
  function size() { cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr); }
  size(); addEventListener('resize', size);
  function add(x, y) {
    var d = Math.hypot(x - lx, y - ly); if (d < 7) return;
    var n = Math.min(4, Math.ceil(d / 12));
    for (var i = 1; i <= n; i++) P.push({x: lx + (x - lx) * i / n + (Math.random() - 0.5) * 4, y: ly + (y - ly) * i / n + (Math.random() - 0.5) * 4, r: 9 + Math.random() * 9, t: performance.now(), v: 0, o: (Math.random() - 0.5) * 0.06});
    lx = x; ly = y;
    if (P.length > 260) P.splice(0, P.length - 260);
    var now = performance.now(); if (now - lastSnd > 170 && d > 14) { lastSnd = now; wet('smear'); }
    if (!run) { run = true; requestAnimationFrame(loop); }
  }
  function loop(now) {
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, innerWidth, innerHeight);
    var gx = (window.TILTX || 0) * 0.5, slC = (getComputedStyle(document.documentElement).getPropertyValue('--slC') || '#fff').trim() || '#fff';
    for (var i = P.length - 1; i >= 0; i--) {
      var q = P[i], age = (now - q.t) / 1000;
      if (age > 4.2) { P.splice(i, 1); continue; }
      q.v += 0.04 + age * 0.03; q.y += q.v * (age > 0.5 ? 1 : 0.2); q.x += gx + q.o;
      var fade = age > 3 ? 1 - (age - 3) / 1.2 : 1, st = Math.min(age * 7, 22), r = q.r * (1 - age * 0.05);
      cx.globalAlpha = fade * 0.92;
      cx.fillStyle = 'rgba(236,150,185,.55)'; cx.beginPath(); cx.ellipse(q.x, q.y + 2, r + 1.5, r + st + 2, 0, 0, 6.3); cx.fill();
      cx.fillStyle = slC; cx.beginPath(); cx.ellipse(q.x, q.y, r, r + st, 0, 0, 6.3); cx.fill();
      cx.globalAlpha = fade; cx.beginPath(); cx.ellipse(q.x - r * 0.3, q.y - r * 0.35, r * 0.28, r * 0.2, 0, 0, 6.3); cx.fill();
    }
    if (P.length) requestAnimationFrame(loop); else { run = false; cx.clearRect(0, 0, innerWidth, innerHeight); }
  }
  addEventListener('touchstart', function (e) { var t = e.touches[0]; lx = t.clientX; ly = t.clientY; down = true; }, {passive: true});
  addEventListener('touchmove', function (e) { var t = e.touches[0]; add(t.clientX, t.clientY); }, {passive: true});
  addEventListener('touchend', function () { down = false; }, {passive: true});
  addEventListener('mousedown', function (e) { lx = e.clientX; ly = e.clientY; down = true; });
  addEventListener('mousemove', function (e) { if (down && e.buttons === 1) add(e.clientX, e.clientY); });
  addEventListener('mouseup', function () { down = false; });
})();
var tiltH = null, tgx = 0, tgy = 0, cgx = 0, cgy = 0, tAnim = 0, tiltWait = false;
window.TILTX = 0;
function tiltAsk(cb) {
  var D = window.DeviceOrientationEvent;
  if (!D) { cb(false); return; }
  if (typeof D.requestPermission === 'function') D.requestPermission().then(function (r) { cb(r === 'granted'); }, function () { cb(false); });
  else cb(true);
}
function tiltLoop() {
  cgx += (tgx - cgx) * 0.08; cgy += (tgy - cgy) * 0.08; window.TILTX = cgx / 12;
  var t = $('tl'), sw = document.querySelector('.slimewrap');
  if (t) { t.style.setProperty('--tx', (cgx * 3).toFixed(1) + 'px'); t.style.setProperty('--ty', (cgy * 2).toFixed(1) + 'px'); }
  if (!TK.run) { TK.run = 1; requestAnimationFrame(tankLoop); }
  if (sw) { sw.style.setProperty('--sk', (-cgx * 0.55).toFixed(2) + 'deg'); sw.style.setProperty('--sy', (1 + Math.max(-0.2, Math.min(0.7, cgy / 40))).toFixed(2)); }
  tAnim = requestAnimationFrame(tiltLoop);
}
function tiltOn() {
  if (tiltH || REDUCE) return;
  tiltH = function (e) {
    if (e.gamma == null) return;
    tgx = Math.max(-30, Math.min(30, e.gamma)); tgy = Math.max(-30, Math.min(30, (e.beta || 45) - 45));
  };
  addEventListener('deviceorientation', tiltH); tAnim = requestAnimationFrame(tiltLoop);
}
function tiltOff() {
  if (tiltH) removeEventListener('deviceorientation', tiltH); tiltH = null; cancelAnimationFrame(tAnim);
  window.TILTX = 0; var t = $('tl'), sw = document.querySelector('.slimewrap');
  if (t) { t.style.removeProperty('--tx'); t.style.removeProperty('--ty'); } if (sw) { sw.style.removeProperty('--sk'); sw.style.removeProperty('--sy'); }
}
function tiltResume() {
  S.tilt = false; if (tiltH) tiltOff(); return;
  if (typeof (window.DeviceOrientationEvent || {}).requestPermission !== 'function') { tiltOn(); return; }
  tiltWait = true;
  document.addEventListener('click', function f() { document.removeEventListener('click', f, true); tiltAsk(function (ok) { tiltWait = false; if (ok) tiltOn(); }); }, true);
}
(function () { var rs = renderSettings; renderSettings = function () { rs.apply(this, arguments); tiltResume(); }; })();

/* ===== start / stop timer ===== */
var fromRun = fromRun || false, runIv = runIv || 0;
function runGet() { try { return +localStorage.getItem(ukey('run')) || 0; } catch (e) { return 0; } }
function runSet(t) { try { if (t) localStorage.setItem(ukey('run'), String(t)); else localStorage.removeItem(ukey('run')); } catch (e) {} runShow(); }
function runFmt(ms) { var s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60; return (h ? h + ':' + pad(m) : m) + ':' + pad(x); }
function runShow() {
  var t = uid ? runGet() : 0;
  $('runGo').hidden = !!t; $('runOn').hidden = !t; var ha = $('runBox').parentNode; ha.classList.toggle('running', !!t); $('runHint').hidden = !!S.runHint || !!t;
  clearInterval(runIv); runIv = 0;
  if (t) { var up = function () { $('runT').textContent = runFmt(Date.now() - t); }; up(); runIv = setInterval(up, 1000); }
}
$('runGo').addEventListener('click', function () { S.runHint = 1; saveS(); runSet(Date.now()); toast('Started. It counts live.'); });
$('runX').addEventListener('click', function () { runSet(0); toast('Timer cancelled'); });
$('runStop').addEventListener('click', function () {
  var t = runGet(); if (!t) return;
  var a = new Date(t), b = new Date();
  if (b - a < 60000) a = new Date(b - 60000);
  openM(); fromRun = true;
  $('tf').value = hm(a); $('tt').value = hm(b); $('td').value = ymd(a); $('te').value = ymd(b); showDur();
});

/* ===== tank ===== */
function tankHrs() { var h = +S.tank; return h > 0 ? h : 24; }
function tankShow() {
  if (!uid) return;
  var l = lastOf(E.filter(function (x) { return x.rel; })), ms = tankHrs() * 3600000, el = l ? Date.now() - l.t : ms, lv = Math.max(0, Math.min(1, el / ms));
  if (TKHOLD > Date.now()) return;
  $('tLiq').style.transform = 'translateY(' + (124 - lv * 114).toFixed(1) + 'px)'; var bb = $('tBub'); bb.style.setProperty('--lh', (lv * 114).toFixed(0)); bb.classList.toggle('lo', lv < 0.12);
  var gl = l ? Math.min(1, el / (72 * 3600000)) : 0.6; $('add').style.setProperty('--gl', gl.toFixed(3));
  $('tPct').textContent = Math.floor(lv * 100) + '%';
  $('tSub').textContent = lv >= 1 ? 'Full' : 'Full in ' + fmtGap(ms - el);
  $('tank').classList.toggle('full', lv >= 1);
  $('tank').setAttribute('aria-label', 'Tank ' + Math.floor(lv * 100) + ' percent full');
  var sel = $('tankSel'), th = tankHrs(), pre = [].some.call(sel.options, function (o) { return o.value === String(th); });
  if (document.activeElement !== sel && document.activeElement !== $('tankN') && document.activeElement !== $('tankU')) { sel.value = pre ? String(th) : 'custom'; tankCShow(!pre, th); }
}
$('tankSel').addEventListener('change', function () { if ($('tankSel').value === 'custom') { tankCShow(true); $('tankN').focus(); return; } tankCShow(false); S.tank = +$('tankSel').value; saveS(); tankShow(); });



/* ===== global numbers ===== */
var GST = GST || {members: null, active: null, loads: null, at: 0, demo: false};
function gmsList() { return [100, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000, 250000, 500000, 1000000, 5000000]; }
function renderGlobal() {
  if (!$('gsLoads')) return;
  var n = function (v) { return v === null ? '–' : (+v).toLocaleString(); };
  $('gsAct').textContent = n(GST.active); $('gsMem').textContent = n(GST.members); $('gsLoads').textContent = n(GST.loads);
  var L = GST.loads, nx = 0, pv = 0, i, GMS = gmsList();
  if (L !== null) { for (i = 0; i < GMS.length; i++) { if (GMS[i] > L) { nx = GMS[i]; break; } pv = GMS[i]; } if (!nx) nx = L + 1; }
  $('gsBar').style.width = nx ? Math.max(2, Math.round((L - pv) / (nx - pv) * 100)) + '%' : '0%';
  $('gsNext').textContent = nx ? (nx - L).toLocaleString() + ' more until ' + nx.toLocaleString() + (GST.demo ? '. Demo mode shows only your own numbers.' : '.') : '';
}
function statsLoad(force) {
  if (!uid) return;
  if (!CLOUD) { var wk = Date.now() - 7 * 86400000; GST = {members: 1, active: E.some(function (x) { return x.t > wk; }) ? 1 : 0, loads: E.length, at: Date.now(), demo: true}; renderGlobal(); return; }
  if (!force && Date.now() - GST.at < 45000) return;
  GST.at = Date.now();
  sb.rpc('app_stats').then(function (r) {
    if (r.error || !r.data) return;
    GST.members = +r.data.members; GST.active = +r.data.active; GST.loads = +r.data.loads; GST.demo = false; renderGlobal();
  });
}
setInterval(function () { if (uid && !document.hidden && $('homeView') && !$('homeView').hidden) statsLoad(); }, 30000);

/* ===== PIN lock ===== */
var authSeen = authSeen || false, pinBooted = pinBooted || false, pinMode = pinMode || '', pinBuf = pinBuf || '', pinFirst = pinFirst || '', pinFails = pinFails || 0, pinWaitTo = pinWaitTo || 0, pinHid = pinHid || 0, pinNext = pinNext || null;
function pinHash(pin, salt) { var h = 2166136261 >>> 0, str = salt + ':' + pin, r; for (r = 0; r < 5000; r++) for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i) + r; h = Math.imul(h, 16777619) >>> 0; } return h.toString(16); }
function pinGet() { try { return JSON.parse(localStorage.getItem(ukey('pin')) || 'null'); } catch (e) { return null; } }
function pinPut(o) { try { if (o) localStorage.setItem(ukey('pin'), JSON.stringify(o)); else localStorage.removeItem(ukey('pin')); } catch (e) {} }
function pinOn() { return !!(uid && pinGet()); }
function pinDots(bad) {
  Array.prototype.forEach.call($('pinDots').children, function (d, i) { d.className = i < pinBuf.length ? 'on' : ''; });
  if (bad) { var el = $('pinDots'); el.classList.remove('bad'); void el.offsetWidth; el.classList.add('bad'); }
}
function pinOpen(mode, next) {
  pinMode = mode; pinBuf = ''; pinFirst = ''; pinNext = next || null;
  $('pinT').textContent = mode === 'set' ? 'Choose a 4-digit PIN' : 'Enter your PIN';
  $('pinS').textContent = mode === 'verify' ? 'Confirm it is you.' : '';
  $('pinCancel').style.visibility = mode === 'unlock' ? 'hidden' : 'visible';
  $('pinForgot').hidden = mode !== 'unlock';
  pinDots(); $('pinLock').hidden = false; document.body.style.overflow = 'hidden';
}
function pinClose() { $('pinLock').hidden = true; pinMode = ''; pinBuf = ''; lock(); }
function pinLockNow() { if (pinOn() && $('pinLock').hidden) { closeSet(); pinOpen('unlock'); } }
function pinBoot() { if (pinBooted) return; pinBooted = true; if (!authSeen) pinLockNow(); }
function pinEnter() {
  var o = pinGet();
  if (pinMode === 'set') {
    if (!pinFirst) { pinFirst = pinBuf; pinBuf = ''; $('pinT').textContent = 'Type it again'; pinDots(); return; }
    if (pinBuf !== pinFirst) { pinFirst = ''; pinBuf = ''; $('pinT').textContent = 'They did not match. Choose a PIN'; pinDots(true); buzz([60, 40, 60]); return; }
    var salt = Math.random().toString(36).slice(2, 10);
    pinPut({s: salt, h: pinHash(pinBuf, salt), a: o ? o.a : 1}); pinClose(); renderPin(); toast('PIN set'); return;
  }
  if (Date.now() < pinWaitTo) { pinBuf = ''; pinDots(true); return; }
  if (o && pinHash(pinBuf, o.s) === o.h) {
    pinFails = 0; var nx = pinNext; pinClose(); if (nx) nx(); return;
  }
  pinFails++; pinBuf = ''; pinDots(true); buzz([60, 40, 60]);
  if (pinFails >= 5) { pinWaitTo = Date.now() + 30000; pinFails = 0; $('pinS').textContent = 'Too many tries. Wait 30 seconds.'; setTimeout(function () { if (!$('pinLock').hidden) $('pinS').textContent = ''; }, 30000); }
  else $('pinS').textContent = 'Wrong PIN.';
}
$('pinPad').addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('button'); if (!b) return;
  var k = b.getAttribute('data-k');
  if (k === 'x') { pinClose(); return; }
  if (k === 'b') { pinBuf = pinBuf.slice(0, -1); pinDots(); return; }
  if (pinBuf.length >= 4) return;
  pinBuf += k; pinDots();
  if (pinBuf.length === 4) setTimeout(pinEnter, 120);
});
document.addEventListener('keydown', function (e) {
  if ($('pinLock').hidden) return;
  if (/^[0-9]$/.test(e.key) && pinBuf.length < 4) { pinBuf += e.key; pinDots(); if (pinBuf.length === 4) setTimeout(pinEnter, 120); }
  else if (e.key === 'Backspace') { pinBuf = pinBuf.slice(0, -1); pinDots(); }
});
$('pinForgot').addEventListener('click', function () { pinPut(null); pinClose(); logout(); });
function renderPin() {
  var o = uid ? pinGet() : null;
  $('pinState').textContent = o ? 'On' : 'Off'; $('pinSet').textContent = o ? 'Change PIN' : 'Set a PIN'; $('pinOff').hidden = !o;
  $('pinAfter').value = String(o ? o.a : 1); $('pinAfter').disabled = !o;
}
$('pinSet').addEventListener('click', function () { if (pinGet()) pinOpen('verify', function () { pinOpen('set'); }); else pinOpen('set'); });
$('pinOff').addEventListener('click', function () { pinOpen('verify', function () { pinPut(null); renderPin(); toast('PIN removed'); }); });
$('pinAfter').addEventListener('change', function () { var o = pinGet(); if (!o) return; o.a = +$('pinAfter').value; pinPut(o); });
document.addEventListener('visibilitychange', function () {
  if (!pinOn()) return;
  var o = pinGet();
  if (document.hidden) { pinHid = Date.now(); if (!o.a) pinLockNow(); }
  else if (pinHid && Date.now() - pinHid >= o.a * 60000) pinLockNow();
});
(function () { var rs = renderSettings; renderSettings = function () { rs.apply(this, arguments); renderPin(); }; })();

/* ===== surprise events ===== */
function hm2(x) { return x.from.split(':').map(Number); }
var EVENTS = [
  {id: 'rush', n: 'Slime Rush', d: 'Every session pays extra.', r: 25, max: 2, w: 3},
  {id: 'happy', n: 'Happy Hour', d: 'One session, big bonus. Be quick.', r: 45, max: 1, w: 1},
  {id: 'perfect', n: 'Perfect Pour', d: 'Rate a session 8 or higher.', r: 40, max: 2, w: 'day', c: function (x) { return x.rate >= 8; }},
  {id: 'slow', n: 'Slow Drip', d: 'A session of 20 minutes or more.', r: 45, max: 1, w: 'day', c: function (x) { return x.dur >= 20; }},
  {id: 'quick', n: 'Quick Splash', d: 'A session under 6 minutes.', r: 30, max: 2, w: 4, c: function (x) { return x.dur < 6; }},
  {id: 'midnight', n: 'Midnight Ooze', d: 'Late sessions only.', r: 50, max: 1, w: [21, 24]},
  {id: 'dew', n: 'Morning Dew', d: 'Start the day wet.', r: 35, max: 1, w: [6, 11]},
  {id: 'lunch', n: 'Lunch Break', d: 'A midday session pays extra.', r: 35, max: 1, w: [12, 14]},
  {id: 'afterwork', n: 'After Work', d: 'Unwind and get paid for it.', r: 35, max: 1, w: [17, 20]},
  {id: 'release', n: 'Full Release', d: 'A session that ends in a release.', r: 30, max: 2, w: 'day', c: function (x) { return x.rel; }},
  {id: 'hold', n: 'Hold It', d: 'A session with no release.', r: 40, max: 1, w: 'day', c: function (x) { return !x.rel; }},
  {id: 'lucky7', n: 'Lucky Seven', d: 'Rate a session exactly 7.', r: 77, max: 1, w: 'day', c: function (x) { return x.rate === 7; }},
  {id: 'ten', n: 'Ten Out of Ten', d: 'A session you rate 10.', r: 100, max: 1, w: 'day', wt: 0.6, c: function (x) { return x.rate === 10; }},
  {id: 'double', n: 'Double Trouble', d: 'Your second session of the day pays big.', r: 60, max: 1, w: 'day', c: function (x) { var k = dstart(x.t); return E.filter(function (e) { return dstart(e.t) === k; }).length >= 2; }},
  {id: 'storm', n: 'Cream Storm', d: 'Small bonus on every session, up to 5.', r: 15, max: 5, w: 6},
  {id: 'gold', n: 'Golden Drip', d: 'Rare. One session, huge bonus.', r: 120, max: 1, w: 2, wt: 0.35},
  {id: 'haul', n: 'Long Haul', d: 'A session of 30 minutes or more.', r: 80, max: 1, w: 'day', wt: 0.6, c: function (x) { return x.dur >= 30; }},
  {id: 'tag', n: 'Tag Team', d: 'Log a session with at least one tag.', r: 25, max: 2, w: 'day', c: function (x) { return (x.tags || []).length > 0; }},
  {id: 'round', n: 'Round Number', d: 'A session lasting a multiple of 5 minutes.', r: 25, max: 2, w: 4, c: function (x) { return x.dur % 5 === 0; }},
  {id: 'weekend', n: 'Weekend Flood', d: 'Every weekend session pays extra.', r: 30, max: 3, w: 'day', wk: 1},
  {id: 'pal', n: 'Mirror Mirror', d: 'End a session at a mirror time like 12:21.', r: 111, max: 1, w: 'day', wt: 0.5, c: function (x) { var g = x.to.replace(':', ''); return g.charAt(0) === g.charAt(3) && g.charAt(1) === g.charAt(2); }},
  {id: 'mystery', n: 'Mystery Goo', d: 'Each session pays a random 10 to 150.', r: 0, max: 2, w: 3},
  {id: 'freeze', n: 'Ice Cream Social', d: 'A session earns a free streak freeze.', r: 0, max: 1, w: 'day', wt: 0.7},
  {id: 'mid', n: 'Middle Ground', d: 'Rate a session 4, 5 or 6.', r: 30, max: 2, w: 'day', c: function (x) { return x.rate >= 4 && x.rate <= 6; }},
  {id: 'early', n: 'Early Bird Squirt', d: 'A session that starts before 8:00.', r: 40, max: 1, w: [4, 8]},
  {id: 'sync', n: 'Synchro Splash', d: 'Session at the top of the hour, ending at :00.', r: 60, max: 1, w: 'day', wt: 0.6, c: function (x) { return /:00$/.test(x.to); }}
];
var EVM = {}; EVENTS.forEach(function (e) { EVM[e.id] = e; });
function evRng(seed) { var h = 1779033703 ^ seed.length; for (var i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } return function () { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }
function evDay(t) {
  var d = new Date(t); d.setHours(0, 0, 0, 0);
  var key = ymd(d), rnd = evRng('creamer-ev-v1:' + key), out = [], wkd = d.getDay() === 0 || d.getDay() === 6, roll = rnd();
  var cnt = roll < 0.35 ? 0 : roll < 0.8 ? 1 : 2, used = {};
  for (var k = 0; k < cnt; k++) {
    var pool = EVENTS.filter(function (e) { return !used[e.id] && (!e.wk || wkd); }), tw = pool.reduce(function (a, e) { return a + (e.wt || 1); }, 0), x = rnd() * tw, pick = pool[0];
    for (var i = 0; i < pool.length; i++) { x -= pool[i].wt || 1; if (x <= 0) { pick = pool[i]; break; } }
    used[pick.id] = 1;
    var a, b;
    if (pick.w === 'day') { a = 0; b = 24; }
    else if (typeof pick.w === 'number') { a = 8 + Math.floor(rnd() * (23 - 8 - pick.w + 1)); b = a + pick.w; }
    else { a = pick.w[0]; b = pick.w[1]; }
    var s0 = new Date(d); s0.setHours(a); var s1 = new Date(d); s1.setHours(b);
    if (k === 1 && pick.w === 'day' && out[0] && out[0].ev.w === 'day') continue;
    out.push({ev: pick, key: key + ':' + pick.id, a: s0.getTime(), b: s1.getTime()});
  }
  return out;
}
function evNow(t) { t = t || Date.now(); return evDay(t).filter(function (o) { return t >= o.a && t < o.b; }); }
function evLater(t) { t = t || Date.now(); return evDay(t).filter(function (o) { return o.a > t; }); }
function evUsed(key) { return ((G.evlog || {})[key] || {}).n || 0; }
function evAward(x) {
  if (!x) return '';
  var now = Date.now(), out = [];
  evNow(now).forEach(function (o) {
    var e = o.ev;
    if (x.t < o.a || x.t > Math.min(o.b, now + 60000)) return;
    if (evUsed(o.key) >= e.max) return;
    if (e.c && !e.c(x)) return;
    G.evlog = G.evlog || {};
    var rec = G.evlog[o.key] || (G.evlog[o.key] = {id: e.id, n: 0, got: 0});
    var gain = e.r;
    if (e.id === 'mystery') gain = 10 + Math.floor(evRng('m' + x.id)() * 141);
    if (e.id === 'freeze') { if ((G.fz || 0) < 3) { G.fz = (G.fz || 0) + 1; gain = 0; out.push(e.n + ': free streak freeze'); } else gain = 40; }
    rec.n++; rec.got += gain;
    if (gain) { G.bonus += gain; out.push(e.n + ' +' + gain + ' LDs'); }
  });
  if (out.length) { saveG(); }
  return out.join(' · ');
}
function evRule(e) {
  return e.id === 'mystery' ? 'Random 10–150 LDs per session, up to ' + e.max :
    e.id === 'freeze' ? 'A free streak freeze for one session' :
    '+' + e.r + ' LDs' + (e.max > 1 ? ' per session, up to ' + e.max : ' for one session');
}
function renderEvents() {
  if (!uid) return;
  var now = Date.now(), act = evNow(now), later = evLater(now), el = $('evCard');
  if (!act.length && !later.length) { el.hidden = true; el.classList.remove('up'); updUp(); return; }
  el.hidden = false;
  G.evack = G.evack || {};
  var h = '', fresh = act.filter(function (o) { return !G.evack[o.key] && !evUsed(o.key); });
  el.classList.toggle('up', fresh.length > 0);
  if (act.length) {
    h += '<div class="evh"><span class="evlive">Live</span><span class="eyb">Surprise event' + (act.length > 1 ? 's' : '') + '</span></div>';
    h += act.map(function (o) {
      var e = o.ev, u = evUsed(o.key), done = u >= e.max;
      return '<div class="evi' + (done ? ' done' : '') + '"><div class="evn">' + e.n + '</div><p class="evd">' + e.d + '</p>' +
        '<div class="evr"><b>' + evRule(e) + '</b>' + (e.max > 1 || done ? '<span>' + Math.min(u, e.max) + ' of ' + e.max + (done ? ', all caught' : '') + '</span>' : '') + '</div>' +
        '<div class="evt">' + (o.b - o.a >= 86400000 ? 'All day, ends' : 'Ends') + ' in <b data-evend="' + o.b + '">' + fmtGap(o.b - now) + '</b></div>' + (!done && !G.evack[o.key] && !u ? '<button type="button" class="go evack" data-k="' + o.key + '">Got it</button>' : '') + '</div>';
    }).join('');
  } else {
    h += '<div class="evh"><span class="eyb">Something is brewing</span></div><div class="evi soon"><div class="evn">A surprise event is coming later today</div><p class="evd">Keep an eye on Home. It shows up here when it goes live.</p></div>';
  }
  el.innerHTML = h; updUp();
}
function updUp() { var n = document.querySelectorAll('#todayBox > .up:not([hidden])').length; $('tHome').classList.toggle('dot', n > 0); }
$('evCard').addEventListener('click', function (e) {
  var b = e.target.closest('.evack'); if (!b) return;
  G.evack = G.evack || {}; G.evack[b.getAttribute('data-k')] = 1; var ks = Object.keys(G.evack); if (ks.length > 40) delete G.evack[ks[0]]; saveG(); renderEvents();
});
function evTick() {
  if (!uid) return;
  var now = Date.now(), act = evNow(now), key = act.map(function (o) { return o.key; }).join(',');
  if (key !== (evTick.k || '')) { evTick.k = key; renderEvents(); }
  else Array.prototype.forEach.call(document.querySelectorAll('[data-evend]'), function (b) { b.textContent = fmtGap(+b.getAttribute('data-evend') - now); });
  G.evseen = G.evseen || {};
  act.forEach(function (o) {
    if (G.evseen[o.key]) return;
    G.evseen[o.key] = 1; var ks = Object.keys(G.evseen); if (ks.length > 40) delete G.evseen[ks[0]]; saveG();
    notify({id: 'ev:' + o.key, title: 'Surprise event: ' + o.ev.n, text: o.ev.d + ' ' + evRule(o.ev) + '.', go: function () { goTab('home'); }});
  });
}

/* ===== crew tank ===== */
var CREW = CREW || null, crewAt = crewAt || 0, crewMsg = crewMsg || '';
var CREWC = ['#ffffff', '#ffb3cf', '#ffe08a', '#b9e6a5', '#a9cdfb', '#cdb6ff', '#ffc29e', '#9fe0e6'];
function crewWeek() { return winOf('w'); }
function crewDemoGet() { try { return JSON.parse(localStorage.getItem(ukey('crew')) || 'null'); } catch (e) { return null; } }
function crewDemoPut(o) { try { if (o) localStorage.setItem(ukey('crew'), JSON.stringify(o)); else localStorage.removeItem(ukey('crew')); } catch (e) {} }
function myWeekCount() { var a = crewWeek().a; return E.filter(function (x) { return x.t >= a; }).length; }
async function crewLoad() {
  if (!uid) return;
  crewAt = Date.now();
  var a = crewWeek().a;
  if (!CLOUD) {
    var d = crewDemoGet();
    if (!d) { CREW = {ok: true, inv: []}; return; }
    CREW = {ok: true, inv: [], id: 1, name: d.name, goal: d.goal, mine: true, members: [{n: P.name || 'you', me: true, st: 'in', c: 0}].concat(d.members.filter(function (n) { return F.indexOf(n) >= 0; }).map(function (n) {
      var u = api.find(n); return {n: n, me: false, st: 'in', c: u ? u.entries.filter(function (x) { return x.t >= a; }).length : 0};
    }))};
    return;
  }
  try {
    var r = await sb.rpc('my_crew', {p_since: new Date(a).toISOString()}); if (r.error) throw r.error;
    var iv = await sb.rpc('my_crew_invites'); if (iv.error) throw iv.error;
    var rows = r.data || [], c = {ok: true, inv: (iv.data || []).map(function (x) { return {id: x.crew_id, name: x.name, from: x.from_name, cnt: x.members}; })};
    if (rows.length) { c.id = rows[0].crew_id; c.name = rows[0].name; c.goal = rows[0].goal; c.mine = rows[0].owner_me; c.members = rows.map(function (x) { return {n: x.username, me: x.is_me, st: x.status, c: x.cnt}; }); }
    CREW = c;
  } catch (e) { CREW = {ok: false, inv: []}; }
}
function crewMembersIn() { return CREW && CREW.members ? CREW.members.filter(function (m) { return m.st === 'in'; }) : []; }
function crewTotal() { return crewMembersIn().reduce(function (s, m) { return s + (m.me ? myWeekCount() : m.c); }, 0); }
function crewCheck() {
  if (!CREW || !CREW.members) return;
  G.crin = 1;
  var w = crewWeek(), key = 'w' + w.a, tot = crewTotal();
  G.crwk = G.crwk || {};
  if (tot >= CREW.goal && !G.crwk[key]) {
    G.crwk[key] = 1; G.crw = (G.crw || 0) + 1; G.pas = G.pas || {}; G.pas.init = 1; saveG();
    paAdd('c', CREW.name || 'Your crew', Date.now(), {goal: CREW.goal});
    notify({id: 'crew:' + key, title: 'Crew tank is full!', text: CREW.name + ' hit ' + CREW.goal + ' sessions this week. Your crew gets a new award.', go: function () { goTab('friends'); }});
    toast('Crew tank full!'); splash('save'); wet('big'); buzz([30, 40, 30, 40, 80]);
    return true;
  }
}
function crewSvg(big) {
  var ms = crewMembersIn(), goal = CREW.goal, H = 130, top = 140, y = top, per = H / goal, out = '', topCol = '#fff', tot = 0;
  ms.forEach(function (m, i) {
    var c = m.me ? myWeekCount() : m.c; if (!c) return;
    var h = Math.min(c * per, Math.max(0, y - 10)); if (h <= 0) return;
    y -= h; tot += c; topCol = CREWC[i % CREWC.length];
    out += '<rect x="0" y="' + y.toFixed(1) + '" width="240" height="' + (h + 1).toFixed(1) + '" fill="' + topCol + '"/><path d="M0 ' + y.toFixed(1) + 'H240" stroke="rgba(120,40,70,.12)" stroke-width="1.5"/>';
  });
  var wave = tot && y > 10 ? '<g transform="translate(0,' + y.toFixed(1) + ')"><g class="cwv"><path fill="' + topCol + '" d="M-60 1Q-45 -6 -30 1T0 1T30 1T60 1T90 1T120 1T150 1T180 1T210 1T240 1T270 1T300 1V4H-60Z"/></g></g>' : '';
  return '<svg class="ctank' + (tot >= goal ? ' full' : '') + '" viewBox="0 0 240 150" aria-hidden="true"><defs><clipPath id="cclip' + (big ? 'b' : 's') + '"><rect x="10" y="10" width="220" height="130" rx="30"/></clipPath></defs>' +
    '<rect class="cg" x="6" y="6" width="228" height="138" rx="34"/><g clip-path="url(#cclip' + (big ? 'b' : 's') + ')">' + out + wave + '</g>' +
    '<path class="cgl" d="M26 40C26 28 32 22 42 20"/><text x="120" y="88" text-anchor="middle" class="ctx">' + tot + ' / ' + goal + '</text></svg>';
}
function renderCrew() {
  if (!uid) return;
  var el = $('crewCard'), hm0 = $('crewHome');
  if (!CREW) { el.innerHTML = '<h2>Crew tank</h2><p class="sub">Loading…</p>'; hm0.hidden = true; if (!crewAt) crewLoad().then(renderCrew); return; }
  if (!CREW.ok) { el.innerHTML = '<h2>Crew tank</h2><p class="sub">Crews are not available right now.</p>'; hm0.hidden = true; return; }
  crewCheck();
  var w = crewWeek(), left = fmtGap(w.b - Date.now()), h = '<h2>Crew tank</h2>';
  if (CREW.inv && CREW.inv.length && !CREW.members) h += CREW.inv.map(function (x) {
    return '<div class="cinv"><div><b>' + esc(x.name) + '</b><span>' + (x.from ? esc(fn(x.from)) + ' invited you' : 'You are invited') + ', ' + x.cnt + (x.cnt === 1 ? ' member' : ' members') + '</span></div><div class="row"><button type="button" class="go x" data-cra="' + x.id + '">Join</button><button type="button" class="x" data-crd="' + x.id + '">Decline</button></div></div>';
  }).join('');
  if (!CREW.members) {
    h += '<p class="sub">Team up with up to 7 friends. Every session anyone logs fills one shared tank. Fill it before Monday and the whole crew gets an award with its name.</p>' +
      '<div class="cform"><input type="text" id="crName" maxlength="30" placeholder="Crew name" aria-label="Crew name"><select id="crGoal" aria-label="Weekly goal"><option value="10">Goal: 10 sessions a week</option><option value="15" selected>Goal: 15 sessions a week</option><option value="20">Goal: 20 sessions a week</option><option value="30">Goal: 30 sessions a week</option><option value="50">Goal: 50 sessions a week</option></select><button type="button" class="go" id="crMake">Start a crew</button></div>';
    hm0.hidden = true;
  } else {
    var tot = crewTotal(), ms = CREW.members, full = tot >= CREW.goal;
    h = '<div class="crt"><h2>' + esc(CREW.name) + '</h2><span class="eyb">Crew tank</span></div>' + crewSvg(true) +
      '<p class="cst">' + (full ? '<b>Full!</b> Crew badge progress for everyone.' : '<b>' + (CREW.goal - tot) + ' more</b> to fill it. Empties in ' + left + '.') + '</p><ul class="cml">' +
      ms.map(function (m, i) {
        var c = m.me ? myWeekCount() : m.c, idx = crewMembersIn().indexOf(m);
        return '<li><span class="nm"><i class="csw" style="background:' + (m.st === 'in' ? CREWC[idx % CREWC.length] : 'transparent') + '"></i>' + avatar(m.n, true) + '<b>' + (m.me ? 'You' : fnH(m.n)) + '</b></span>' + (m.st === 'in' ? '<b class="cc">' + c + '</b>' : '<span class="empty">invited</span>') + '</li>';
      }).join('') + '</ul>';
    var cand = F.filter(function (f) { return !ms.some(function (m) { return m.n === f; }); });
    if (ms.length < 8) h += '<div class="sec">Invite a friend</div>' + (cand.length ? '<div class="cform"><select id="crInv" aria-label="Friend to invite">' + cand.map(function (f) { return '<option value="' + esc(f) + '">' + esc(fn(f)) + '</option>'; }).join('') + '</select><button type="button" class="go" id="crInvGo">Invite</button></div>' : '<p class="sub">' + (F.length ? 'All your friends are in the crew or invited.' : 'Add a friend first, then invite them here.') + '</p>');
    if (CREW.mine) h += '<div class="sec">Weekly goal</div><select id="crGoalSet" aria-label="Weekly goal">' + [10, 15, 20, 30, 50, 80].concat([CREW.goal]).filter(function (v, i, a) { return a.indexOf(v) === i; }).sort(function (a, b) { return a - b; }).map(function (v) { return '<option value="' + v + '"' + (v === CREW.goal ? ' selected' : '') + '>' + v + ' sessions a week</option>'; }).join('') + '</select>';
    h += '<div class="row" style="margin-top:14px"><button type="button" class="x" id="crLeave">Leave crew</button></div>';
    hm0.hidden = false;
    hm0.innerHTML = '<div class="chm"><div class="chm-t"><span class="eyb">Crew tank</span><b>' + esc(CREW.name) + '</b><span>' + (full ? 'Full! Badge progress for all' : tot + ' of ' + CREW.goal + ' this week') + '</span></div>' + crewSvg(false) + '</div>';
  }
  if (crewMsg) h += '<p class="note" role="status">' + esc(crewMsg) + '</p>';
  el.innerHTML = h;
}
async function crewAct(fnName, args, okMsg, demo) {
  crewMsg = '';
  if (!CLOUD) { crewMsg = demo() || okMsg || ''; await crewLoad(); render(); clearTimeout(crewAct.t); crewAct.t = setTimeout(function () { crewMsg = ''; renderCrew(); }, 6000); return; }
  try {
    var r = await sb.rpc(fnName, args || {}); if (r.error) throw r.error;
    var M = {in_crew: 'You are already in a crew.', name: 'Give the crew a name.', not_friend: 'You can only invite friends.', busy: 'That friend is already in another crew.', full: 'The crew is full (8 people).', exists: 'Already invited.', gone: 'That invite is no longer open.', no_crew: 'You are not in a crew.'};
    crewMsg = (r.data && M[r.data]) || okMsg || '';
  } catch (e) { crewMsg = 'Could not reach the server. Check your connection.'; }
  await crewLoad(); render();
  clearTimeout(crewAct.t); crewAct.t = setTimeout(function () { crewMsg = ''; renderCrew(); }, 6000);
}
$('crewCard').addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('button'); if (!b) return;
  var k;
  if (b.id === 'crMake') {
    var nm = $('crName').value.trim(), g = +$('crGoal').value;
    if (!nm) { crewMsg = 'Give the crew a name.'; renderCrew(); return; }
    crewAct('create_crew', {p_name: nm, p_goal: g}, 'Crew started. Invite your friends.', function () { crewDemoPut({name: nm.slice(0, 30), goal: g, members: []}); });
  } else if (b.id === 'crInvGo') {
    var who = $('crInv').value; if (!who) return;
    crewAct('invite_to_crew', {name: who}, 'Invite sent to ' + fn(who) + '.', function () { var d = crewDemoGet(); d.members.push(who); crewDemoPut(d); return fn(who) + ' joined (demo friends join right away).'; });
  } else if (b.id === 'crLeave') {
    if (b.getAttribute('data-arm') !== '1') { b.setAttribute('data-arm', '1'); b.textContent = 'Tap again to leave'; return; }
    crewAct('leave_crew', {}, 'You left the crew.', function () { crewDemoPut(null); });
  } else if ((k = b.getAttribute('data-cra'))) crewAct('respond_crew', {p_crew: +k, accept: true}, 'You joined the crew.', function () {});
  else if ((k = b.getAttribute('data-crd'))) crewAct('respond_crew', {p_crew: +k, accept: false}, 'Invite declined.', function () {});
});
$('crewCard').addEventListener('change', function (e) {
  if (e.target.id !== 'crGoalSet') return;
  var g = +e.target.value;
  crewAct('set_crew', {p_name: '', p_goal: g}, 'Goal changed to ' + g + '.', function () { var d = crewDemoGet(); d.goal = g; crewDemoPut(d); });
});
$('crewHome').addEventListener('click', function () { cmpOpen('crewCard'); });

/* ===== folds: secondary cards collapse to one row ===== */
var FOLD = {}, KEEP = {'This month': 1, 'When you log': 1, 'Records': 1, 'Last 12 months': 1, 'Tag insights': 1, 'Your social': 1, 'Earn more': 1, 'Badges': 1, 'Awards': 1, 'Trophy case': 1, 'Showcase': 1, 'Overview': 1, 'No stats yet': 1, 'Last 35 days': 1, 'Weekly challenges': 1, 'Next badges to get': 1, 'Shop': 1, 'Numbers': 1, 'Top badges': 1, 'Profile': 1, 'Your level': 1};
var FSUM = {'All badges': 'Every badge, what it takes and its reward.', 'How to earn LDs': 'Where LDs come from.', 'More numbers': 'Average gap, total time, released share, average length.', 'Last session': 'Details of your most recent session.', 'Records': 'Your highs and lows.', 'Streaks and gaps': 'Current and longest streaks, gaps between sessions.', 'This month': 'Compared with last month.', 'Time of day': 'When your sessions happen.', 'Weekdays': 'Your busiest days.', 'Rating spread': 'How you rate your sessions.', 'Sweet spot': 'Which length rates best.', 'Released or not': 'Released share and ratings.', 'Calendar': 'Counts by day, week, month and year.', 'Podium': 'Top 3 days, ratings and lengths.', 'Last 12 months': 'Sessions per month.'};
function foldAll() {
  ['statsView', 'friendsView', 'rewardsView', 'profileView'].forEach(function (v) {
    var root = $(v); if (!root) return;
    Array.prototype.forEach.call(root.querySelectorAll('section.card'), function (c) {
      if (c.id === 'frCard' || c.id === 'rqCard' || c.classList.contains('hero')) return;
      if (c.parentElement && c.parentElement.closest('section.card')) return;
      var h = c.querySelector(':scope > h2'); if (!h) return;
      var t = h.textContent.replace(/\s*\(.*$/, '').trim(), k = c.getAttribute('data-k') || t;
      if (KEEP[t]) { c.classList.remove('fold'); if (t === 'Last 35 days' && !c.classList.contains('hmc')) c.classList.add('hmc'); return; }
      if (!c.getAttribute('data-k')) c.setAttribute('data-k', k);
      if (!c.getAttribute('data-sum') && FSUM[t]) c.setAttribute('data-sum', FSUM[t]);
      if (!c.classList.contains('fold')) c.classList.add('fold');
      var o = !!FOLD[k]; if (c.classList.contains('open') !== o) c.classList.toggle('open', o);
      if (h.getAttribute('role') !== 'button') { h.setAttribute('role', 'button'); h.setAttribute('tabindex', '0'); }
      if (h.getAttribute('aria-expanded') !== String(o)) h.setAttribute('aria-expanded', String(o));
    });
  });
  statsMore();
}
var allSt = false;
function statsMore() {
  var sg = $('sg'); if (!sg) return;
  var f = sg.querySelectorAll(':scope > section.fold'), b = $('stAll');
  Array.prototype.forEach.call(f, function (c, i) { var x = !allSt && i >= 6; if (c.hidden !== x) c.hidden = x; });
  if (f.length > 6) {
    if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'stAll'; b.className = 'span2'; b.addEventListener('click', function () { allSt = !allSt; statsMore(); }); }
    if (b.parentElement !== sg || sg.lastElementChild !== b) sg.appendChild(b);
    var t = allSt ? 'Show fewer stats' : 'Show all stats (' + (f.length - 6) + ' more)'; if (b.textContent !== t) b.textContent = t;
  } else if (b && b.parentElement) b.parentElement.removeChild(b);
}
function foldTog(c) { var k = c.getAttribute('data-k'); FOLD[k] = !FOLD[k]; foldAll(); }
document.addEventListener('click', function (e) {
  var g = e.target.closest && e.target.closest('[data-gotab]'); if (g) { goTab(g.getAttribute('data-gotab')); if (g.hasAttribute('data-addf')) fAddToggle(true); return; }
  if (e.target.closest && e.target.closest('[data-logit]')) { tab('home'); setTimeout(function () { $('add').click(); }, 50); return; }
  var c = e.target.closest && e.target.closest('section.fold'); if (!c) return;
  var h = e.target.closest('h2');
  if (c.classList.contains('open') && !(h && h.parentElement === c)) return;
  foldTog(c);
});
document.addEventListener('keydown', function (e) {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('section.fold > h2')) { e.preventDefault(); foldTog(e.target.parentElement); }
});
(function () { var q = 0; new MutationObserver(function () { if (q) return; q = 1; Promise.resolve().then(function () { q = 0; foldAll(); }); }).observe(document.querySelector('.wrap'), {childList: true, subtree: true}); foldAll(); })();

/* ===== premium helpers ===== */
function FXON() { return S.fx !== false && !REDUCE; }
function odoSet(el, txt) {
  if (!FXON() || !/\d/.test(txt)) { if (el._odo || el.textContent !== txt) el.textContent = txt; el._odo = null; el.removeAttribute('aria-label'); return; }
  var sig = txt.replace(/\d/g, '0'), cols = '0<br>1<br>2<br>3<br>4<br>5<br>6<br>7<br>8<br>9';
  if (el._odo !== sig || !el.querySelector('.odc')) {
    el.innerHTML = txt.split('').map(function (c) { return /\d/.test(c) ? '<span class="odd" aria-hidden="true"><span class="odc" style="transform:translateY(-' + (+c * 10) + '%)">' + cols + '</span></span>' : (c === ' ' ? ' ' : '<span class="ods" aria-hidden="true">' + esc(c) + '</span>'); }).join('');
    el._odo = sig; el.setAttribute('aria-label', txt); return;
  }
  var cs = el.querySelectorAll('.odc'), k = 0;
  txt.split('').forEach(function (c) { if (/\d/.test(c)) { cs[k].style.transform = 'translateY(-' + (+c * 10) + '%)'; k++; } });
  el.setAttribute('aria-label', txt);
}
function balSet(v) {
  var el = $('hBalN'); if (!el) return;
  var had = el.hasAttribute('data-v'), from = +el.getAttribute('data-v');
  el.setAttribute('data-v', v);
  if (!had || !FXON() || from === v || isNaN(from)) { cancelAnimationFrame(el._r); el.textContent = v; return; }
  var t0 = performance.now(), d = Math.min(1400, 500 + Math.abs(v - from) * 8);
  cancelAnimationFrame(el._r);
  (function f(t) { var q = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - q, 3); el.textContent = Math.round(from + (v - from) * e); if (q < 1) el._r = requestAnimationFrame(f); else if (v > from) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); } })(t0);
}

(function () {
  var tb = tab, ORD = ['home', 'entries', 'stats', 'friends', 'rewards', 'profile'], cur = null;
  tab = function (v) {
    if (cur === null) cur = ORD.filter(function (k) { return $(k + 'View') && !$(k + 'View').hidden; })[0] || 'home';
    var i0 = ORD.indexOf(cur), r = tb.apply(this, arguments), i1 = ORD.indexOf(v);
    if (FXON() && i1 >= 0 && v !== cur) { var el = $(v + 'View'); if (el) { el.classList.remove('vin', 'vl', 'vr'); void el.offsetWidth; el.classList.add('vin', i1 > i0 ? 'vr' : 'vl'); clearTimeout(el._vt); el._vt = setTimeout(function () { el.classList.remove('vin', 'vl', 'vr'); }, 500); } }
    if (i1 >= 0) cur = v;
    if (v === 'friends') setTimeout(dropsSync, 30);
    return r;
  };
})();

var TKHOLD = 0, TK = {a: 0, v: 0, run: 0};
function tankKick(f) { if (!FXON()) return; TK.v += f; if (!TK.run) { TK.run = 1; requestAnimationFrame(tankLoop); } }
function tankLoop() {
  var tgt = tiltH ? -cgx * 0.7 : 0;
  TK.v += (tgt - TK.a) * 0.05; TK.v *= 0.925; TK.a += TK.v;
  var tr = $('tRot'); if (tr) tr.setAttribute('transform', 'rotate(' + TK.a.toFixed(2) + ' 40 0)');
  if (tiltH || Math.abs(TK.v) > 0.01 || Math.abs(TK.a - tgt) > 0.04) requestAnimationFrame(tankLoop); else { TK.run = 0; if (tr) tr.setAttribute('transform', 'rotate(' + tgt.toFixed(2) + ' 40 0)'); }
}
$('tank').addEventListener('click', function () { tankKick((Math.random() < .5 ? -1 : 1) * (6 + Math.random() * 4)); buzz([12]); });

var CR = {busy: 0};
function creamBurst(o) {
  if (!FXON()) return false;
  var sv = $('cream'), g = sv.querySelector('g'), ns = 'http://www.w3.org/2000/svg';
  var x0 = o.x, y0 = o.y, P = [], i, n = o.n || 34, W = o.w || 80;
  g.innerHTML = '';
  for (i = 0; i < n; i++) {
    var a = -Math.PI / 2 + (Math.random() - 0.5) * (o.spread || 2.7), sp = (o.pow || 1) * (5 + Math.random() * 11), r = (o.size || 1) * (5 + Math.random() * 12);
    var c = document.createElementNS(ns, 'circle'); c.setAttribute('r', r); g.appendChild(c);
    P.push({x: x0 + (Math.random() - 0.5) * W, y: y0, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2, r: r, d: Math.random() * 0.3, el: c, st: 0});
  }
  var core = document.createElementNS(ns, 'circle'); g.appendChild(core);
  sv.style.display = 'block'; CR.busy++;
  var t0 = performance.now(), hit = false, T1 = o.fly || 0.5, T2 = 0.75, tx = o.tx, ty = o.ty;
  function fr(now) {
    var t = (now - t0) / 1000, alive = 0;
    var cr = t < 0.32 ? Math.sin(t / 0.32 * Math.PI) * (o.core || 34) : 0; core.setAttribute('cx', x0); core.setAttribute('cy', y0); core.setAttribute('r', cr.toFixed(1));
    P.forEach(function (q) {
      if (q.gone) return; alive++;
      if (tx == null || t < T1 + q.d) { q.vx *= 0.985; q.vy += 0.5; q.x += q.vx; q.y += q.vy; }
      else {
        if (!q.st) { q.st = 1; q.sx = q.x; q.sy = q.y; q.t0 = t; }
        var k = Math.min(1, (t - q.t0) / T2), e = k * k * k;
        q.x = q.sx + (tx - q.sx) * e; q.y = q.sy + (ty - q.sy) * e - Math.sin(k * Math.PI) * 50;
        q.el.setAttribute('r', (q.r * (1 - 0.7 * e)).toFixed(1));
        if (k >= 1) { q.gone = 1; q.el.remove(); if (!hit) { hit = true; if (o.onHit) o.onHit(); } }
      }
      if (tx == null && q.y > innerHeight + 40) { q.gone = 1; q.el.remove(); }
      if (!q.gone) { q.el.setAttribute('cx', q.x.toFixed(1)); q.el.setAttribute('cy', q.y.toFixed(1)); }
    });
    if (alive && t < 3) requestAnimationFrame(fr);
    else { g.innerHTML = ''; sv.style.display = 'none'; CR.busy = Math.max(0, CR.busy - 1); if (!hit && o.onHit) o.onHit(); if (!CR.busy) fxPump(); }
  }
  requestAnimationFrame(fr);
  return true;
}
function ripple(x, y) {
  if (!FXON()) return;
  ['', ' r2'].forEach(function (k) { var d = document.createElement('i'); d.className = 'rip' + k; d.style.left = x + 'px'; d.style.top = y + 'px'; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 1300); });
}
function saveFx(rel) {
  var b = $('add').getBoundingClientRect(); if (!b.width) { TKHOLD = 0; return false; }
  var cx = b.left + b.width / 2, cy = b.top + b.height / 2;
  if (!rel) { ripple(cx, cy); creamBurst({x: cx, y: cy, n: 8, size: 0.6, pow: 0.55, core: 16}); return true; }
  var tk = $('tank').getBoundingClientRect(), has = tk.width > 0;
  return creamBurst({x: cx, y: cy, tx: has ? tk.left + tk.width / 2 : null, ty: has ? tk.top + tk.height * 0.72 : null, w: b.width * 0.6, onHit: function () { TKHOLD = 0; tankShow(); tankKick(11); buzz([14, 30, 22]); }});
}

(function () {
  var b = $('relYes'), H = null, D = 700;
  function stop(done) {
    if (!H) return; cancelAnimationFrame(H.r); H = null; b.classList.remove('holding'); b.style.removeProperty('--p');
    if (!done) { var h = $('holdHint'); if (h) { h.style.fontWeight = '800'; setTimeout(function () { h.style.fontWeight = ''; }, 900); } }
  }
  b.addEventListener('pointerdown', function (e) {
    return;
    e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {}
    var t0 = performance.now(), step = 0; H = {};
    b.classList.add('holding');
    (function f(now) {
      if (!H) return;
      var p = Math.min(1, (now - t0) / D); b.style.setProperty('--p', p.toFixed(3));
      var st = Math.floor(p * 4); if (st > step) { step = st; buzz([6 + st * 7]); }
      if (p >= 1) { stop(true); setRel(true); var r = b.getBoundingClientRect(); creamBurst({x: r.left + r.width / 2, y: r.top + r.height / 2, n: 16, size: 0.7, pow: 0.8, core: 22, w: r.width * 0.5}); buzz([30, 40, 70]); return; }
      H.r = requestAnimationFrame(f);
    })(t0);
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (k) { b.addEventListener(k, function () { stop(false); }); });
  b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
})();

var FXQ = [];
function fxQueue(f) { if (!FXON()) return; FXQ.push(f); setTimeout(fxPump, 60); }
function fxPump() { if (CR.busy || !$('holo').hidden || !$('awOv').hidden || !$('pour').hidden || !FXQ.length) return; FXQ.shift()(); }
function holoBadge(b) {
  if (b && b.des) { awOpen(b.id, true); return; }
  var h = $('holo'), c = $('hcard');
  $('hRar').textContent = b.rar; $('hName').textContent = b.n; $('hDesc').textContent = b.d.replace(/\.?$/, '.'); $('hRew').textContent = '+' + b.r + ' LDs to claim';
  c.style.animation = 'none'; void c.offsetWidth; c.style.animation = '';
  h.hidden = false; buzz([20, 40, 30, 40, 60]);
  var t0 = performance.now(), live = true, user = false;
  function setP(px, py) { c.style.setProperty('--hx', (px * 100).toFixed(1) + '%'); c.style.setProperty('--hy', (py * 100).toFixed(1) + '%'); c.style.setProperty('--ry', ((px - 0.5) * 26).toFixed(1) + 'deg'); c.style.setProperty('--rx', ((0.5 - py) * 22).toFixed(1) + 'deg'); }
  function mv(e) { var r = c.getBoundingClientRect(); user = true; setP(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), Math.max(0, Math.min(1, (e.clientY - r.top) / r.height))); }
  h.addEventListener('pointermove', mv);
  (function idle(now) { if (!live) return; if (!user) { var t = (now - t0) / 1000, tx = tiltH ? cgx / 30 : Math.sin(t * 1.3) * 0.6, ty = tiltH ? cgy / 30 : Math.cos(t * 0.9) * 0.5; if (t > 1) setP(0.5 + tx * 0.5, 0.5 + ty * 0.5); } requestAnimationFrame(idle); })(t0);
  function close() { live = false; h.hidden = true; h.removeEventListener('pointermove', mv); h.removeEventListener('click', close); setTimeout(fxPump, 200); }
  setTimeout(function () { h.addEventListener('click', close); }, 500);
}
function levelPour(L) {
  var o = $('pour'); $('pL').textContent = L; $('pN').textContent = lvlName(L);
  o.className = ''; o.hidden = false; void o.offsetWidth; o.className = 'in';
  setTimeout(function () { buzz([40, 30, 80]); }, 800);
  var done = false;
  function drain() { if (done) return; done = true; o.className = 'out'; setTimeout(function () { o.hidden = true; o.className = ''; fxPump(); }, 870); }
  var tm = setTimeout(drain, 3000);
  o.onclick = function () { clearTimeout(tm); drain(); };
}

var DR = {b: [], run: 0, key: ''};
function dropsSync() {
  var box = $('fDrops'); if (!box) return;
  var on = false;
  box.hidden = !on; $('fDropN').hidden = !on;
  if (!on) { DR.run = 0; return; }
  var list = friendSort(), key = list.map(function (f) { return f.n + ':' + gapLvl(f.gap) + ':' + (f.gap === Infinity ? 'x' : Math.round(f.gap / 3600000)); }).join(',');
  var W = box.clientWidth || 320, H = box.clientHeight || 250;
  if (key !== DR.key) {
    var old = {}; DR.b.forEach(function (q) { old[q.n] = q; });
    box.innerHTML = ''; DR.b = [];
    list.forEach(function (f, i) {
      var h = f.gap === Infinity ? -1 : f.gap / 3600000, r = h < 0 ? 24 : 26 + 26 * Math.min(1, Math.log(1 + h) / Math.log(1 + 168));
      r = Math.min(r, H / 2 - 6, W / 2 - 6);
      var el = document.createElement('div'); el.className = 'fdp' + (gapLvl(f.gap) === '2' ? ' hot' : '') + (h < 0 ? ' dim' : '');
      el.style.width = el.style.height = (r * 2) + 'px';
      var nm = nickOf(f.n) || f.n;
      el.innerHTML = '<b>' + esc(nm) + '</b><span>' + (h < 0 ? (f.u && f.u.priv ? 'private' : 'no loads') : sinceLabel(Date.now() - f.gap, false).split(' ').slice(0, 2).join(' ')) + '</span>';
      el.setAttribute('role', 'button'); el.setAttribute('tabindex', '0'); el.setAttribute('aria-label', nm);
      box.appendChild(el);
      var o = old[f.n], q = {n: f.n, r: r, el: el, x: o ? o.x : r + Math.random() * (W - 2 * r), y: o ? o.y : r + Math.random() * (H - 2 * r), vx: o ? o.vx : (Math.random() - .5) * 2, vy: o ? o.vy : (Math.random() - .5) * 2, drag: null};
      DR.b.push(q); dropGrab(q, box);
    });
    DR.key = key;
  }
  if (!DR.run) { DR.run = 1; requestAnimationFrame(dropLoop); }
}
function dropOpen(n) { var b = document.querySelector('#fl [data-open="' + (window.CSS && CSS.escape ? CSS.escape(n) : n) + '"]'); if (b) b.click(); }
function dropGrab(q, box) {
  var el = q.el, sx, sy, st, lx, ly, lt, moved;
  el.addEventListener('pointerdown', function (e) {
    e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) {}
    var r = box.getBoundingClientRect(); sx = lx = e.clientX; sy = ly = e.clientY; st = lt = performance.now(); moved = false;
    q.drag = {ox: e.clientX - r.left - q.x, oy: e.clientY - r.top - q.y}; q.vx = q.vy = 0; buzz([8]);
  });
  el.addEventListener('pointermove', function (e) {
    if (!q.drag) return; var r = box.getBoundingClientRect(), now = performance.now(), dt = Math.max(8, now - lt);
    if (Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 6) moved = true;
    var nx = e.clientX - r.left - q.drag.ox, ny = e.clientY - r.top - q.drag.oy;
    q.vx = (e.clientX - lx) / dt * 16; q.vy = (e.clientY - ly) / dt * 16; q.x = nx; q.y = ny; lx = e.clientX; ly = e.clientY; lt = now;
  });
  function up() { if (!q.drag) return; q.drag = null; if (!moved && performance.now() - st < 350) dropOpen(q.n); }
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', function () { q.drag = null; });
  el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); dropOpen(q.n); } });
}
function dropLoop(now) {
  var box = $('fDrops');
  if (!box || box.hidden || $('friendsView').hidden || !FXON()) { DR.run = 0; return; }
  var W = box.clientWidth, H = box.clientHeight, B = DR.b, i, j, t = now / 1000;
  B.forEach(function (q, k) {
    if (q.drag) return;
    q.vx += Math.sin(t * 0.7 + k * 1.9) * 0.03 + (W / 2 - q.x) * 0.00025; q.vy += Math.cos(t * 0.6 + k * 2.3) * 0.03 + (H / 2 - q.y) * 0.0005;
    q.vx *= 0.985; q.vy *= 0.985; q.x += q.vx; q.y += q.vy;
    if (q.x < q.r) { q.x = q.r; q.vx = Math.abs(q.vx) * 0.7; } if (q.x > W - q.r) { q.x = W - q.r; q.vx = -Math.abs(q.vx) * 0.7; }
    if (q.y < q.r) { q.y = q.r; q.vy = Math.abs(q.vy) * 0.7; } if (q.y > H - q.r) { q.y = H - q.r; q.vy = -Math.abs(q.vy) * 0.7; }
  });
  for (i = 0; i < B.length; i++) for (j = i + 1; j < B.length; j++) {
    var a = B[i], b = B[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy) || 0.01, m = a.r + b.r;
    if (d < m) {
      var nx = dx / d, ny = dy / d, o = (m - d) / 2, wa = a.drag ? 0 : b.drag ? 2 : 1, wb = b.drag ? 0 : a.drag ? 2 : 1;
      a.x -= nx * o * wa; a.y -= ny * o * wa; b.x += nx * o * wb; b.y += ny * o * wb;
      var rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (rv < 0) { var imp = -rv * 0.85; if (!a.drag) { a.vx -= nx * imp; a.vy -= ny * imp; } if (!b.drag) { b.vx += nx * imp; b.vy += ny * imp; } }
    }
  }
  B.forEach(function (q) { var s = 1 + Math.max(-0.08, Math.min(0.08, (Math.abs(q.vx) - Math.abs(q.vy)) * 0.01)); q.el.style.transform = 'translate(' + (q.x - q.r).toFixed(1) + 'px,' + (q.y - q.r).toFixed(1) + 'px) scale(' + s.toFixed(3) + ',' + (2 - s).toFixed(3) + ')'; });
  requestAnimationFrame(dropLoop);
}
(function () { var rf = renderFriendLists; renderFriendLists = function () { var r = rf.apply(this, arguments); if (!$('friendsView').hidden) dropsSync(); return r; }; })();
(function () { var rv = renderFriendView; renderFriendView = function () { var r = rv.apply(this, arguments); dropsSync(); return r; }; })();


/* ===== simple friends tab ===== */
function fAddToggle(on) { var f = $('addForm'); f.hidden = on === undefined ? !f.hidden : !on; $('fAddBtn').setAttribute('aria-expanded', String(!f.hidden)); if (!f.hidden) setTimeout(function () { $('fq').focus(); }, 30); }
$('fAddBtn').addEventListener('click', function () { fAddToggle(); });
function fInvite() {
  var me = P.name ? '@' + P.name : 'me', txt = (S.inviteMsg || 'Add me on Creamer') + ': ' + me, url = 'https://creamer.ink';
  if (navigator.share) { navigator.share({title: 'Creamer', text: txt, url: url}).catch(function () {}); return; }
  var full = txt + '\n' + url;
  try { navigator.clipboard.writeText(full).then(function () { toast('Invite copied. Paste it in any chat.'); }, function () { toast(full); }); } catch (e) { toast(full); }
}
$('fInvite').addEventListener('click', fInvite);
$('fEmpty').addEventListener('click', function (e) { if (e.target.closest('[data-fadd]')) fAddToggle(true); else if (e.target.closest('[data-finv]')) fInvite(); });

/* ===== compete tiles + sheet ===== */
var CMP = '';
function cmpOpen(id, who) {
  CMP = id; ['duCard', 'crewCard', 'lgCard', 'duView'].forEach(function (k) { $(k).hidden = k !== id; });
  var o = $('cmpOv'); clearTimeout(o._t); o.classList.remove('out'); o.hidden = false;
  render(); chipAll();
  if (who) { var sel = $('duF'); for (var i = 0; i < sel.options.length; i++) if (sel.options[i].value === who) { sel.value = who; chipAll(); } }
  setTimeout(function () { var x = $('cmpX'); if (x) x.focus({preventScroll: true}); }, 30);
}
function cmpClose() { var o = $('cmpOv'); if (o.hidden) return; CMP = ''; if (FXON()) { o.classList.add('out'); clearTimeout(o._t); o._t = setTimeout(function () { o.hidden = true; o.classList.remove('out'); }, 230); } else o.hidden = true; }
$('cmpX').addEventListener('click', cmpClose);
$('cmpOv').addEventListener('click', function (e) { if (e.target === $('cmpOv')) cmpClose(); });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('cmpOv').hidden) cmpClose(); });
document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[data-cmp]'); if (t) cmpOpen(t.getAttribute('data-cmp')); });
function chipify(id) {
  var sel = $(id); if (!sel) return;
  var box = sel.nextElementSibling;
  if (!box || !box.classList.contains('chips2')) {
    box = document.createElement('div'); box.className = 'chips2'; box.setAttribute('role', 'group');
    var lb = document.querySelector('label[for="' + id + '"]'); if (lb) box.setAttribute('aria-label', lb.textContent);
    sel.parentNode.insertBefore(box, sel.nextSibling); sel.classList.add('vh'); sel.setAttribute('tabindex', '-1');
    box.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || b.disabled) return; sel.value = b.getAttribute('data-v'); sel.dispatchEvent(new Event('change', {bubbles: true})); chipify(id); });
  }
  var key = Array.prototype.map.call(sel.options, function (o) { return o.value + o.text + o.disabled; }).join('|') + '#' + sel.value;
  if (box._k === key) return; box._k = key;
  box.innerHTML = Array.prototype.map.call(sel.options, function (o) { return '<button type="button" data-v="' + esc(o.value) + '" aria-pressed="' + (o.value === sel.value) + '"' + (o.disabled || !o.value ? ' disabled' : '') + '>' + esc(o.text) + '</button>'; }).join('');
}
function chipAll() { ['duF', 'duS', 'duD', 'crGoal', 'crInv', 'crGoalSet'].forEach(chipify); }
function renderCompete() {
  if (!uid || !G) return;
  var du = G.du || [], act = du.filter(function (d) { return !d.done; }), inc = act.filter(function (d) { return d.pend === 'in'; })[0], run = act.filter(function (d) { return !d.pend; })[0], now = Date.now(), t, st;
  if (inc) { t = esc(fn(inc.f)) + ' challenges you'; st = 'Tap to accept or decline'; }
  else if (run) { var u = api.find(run.f), me = dval(run.st, E, run.a, run.b), th = u && !u.priv ? dval(run.st, u.entries, run.a, run.b) : 0; t = 'vs ' + esc(fn(run.f)); st = (me > th ? 'You lead ' : me < th ? 'Behind ' : 'Tied ') + dfmt(run.st, me) + ' to ' + dfmt(run.st, th) + ' · ' + fmtGap(run.b - now) + ' left'; }
  else if (act.length) { t = 'Waiting for ' + esc(fn(act[0].f)); st = 'They have not accepted yet'; }
  else { t = 'Duel a friend'; st = '1 vs 1, from 5 minutes to 30 days'; }
  $('ctDu').innerHTML = t; $('ctDuS').textContent = st;
  var cb = $('ctCrB');
  if (CREW && CREW.ok && CREW.members) { var tot = crewTotal(), pc = Math.min(100, Math.round(tot / CREW.goal * 100)); $('ctCr').textContent = CREW.name; $('ctCrS').textContent = cxCompeteTxt(); cb.hidden = false; cb.firstChild.style.width = pc + '%'; }
  else if (CREW && CREW.inv && CREW.inv.length) { $('ctCr').textContent = 'Crew invite'; $('ctCrS').textContent = 'Tap to join ' + CREW.inv[0].name; cb.hidden = true; }
  else { $('ctCr').textContent = 'Start a crew'; $('ctCrS').textContent = 'Fill one tank together, up to 30 people'; cb.hidden = true; }
  if (G.lg) { var w = winOf('w'), rows = leagueRows(w.a, w.b), mi = rows.map(function (r) { return r.me; }).indexOf(true);
    if (rows.length < 3) { $('ctLg').textContent = TIERS[G.lg.tier] + ' league'; $('ctLgS').textContent = 'Needs 2 friends with public stats'; }
    else { $('ctLg').textContent = '#' + (mi + 1) + ' of ' + rows.length + ' · ' + TIERS[G.lg.tier]; $('ctLgS').textContent = 'Resets in ' + fmtGap(w.b - now); } }
  if (!$('cmpOv').hidden) chipAll();
}
(function () { var rc = renderCrew; renderCrew = function () { var r = rc.apply(this, arguments); try { renderCompete(); } catch (e) {} return r; }; })();
(function () { var rd = renderDuels; renderDuels = function () { var r = rd.apply(this, arguments); if (!$('cmpOv').hidden) chipAll(); return r; }; })();

/* ===== social: feed, reactions, nudges ===== */
var SOCR = [], SOCAT = 0, SOCBUSY = 0, SOCOK = true, RXT = null, NMTO = '';
var RNAME = {drop: 'Splash', fire: 'Fire', crown: 'Respect', moon: 'Rest up'}, RORD = ['drop', 'fire', 'crown', 'moon'];
var RIC = {drop: '<path d="M12 3C12 3 6 10 6 14.5a6 6 0 0 0 12 0C18 10 12 3 12 3Z"/>', fire: '<path d="M12 3c.5 3.5 5 5.5 5 10.5a5 5 0 0 1-10 0c0-2.6 1.6-4 2.4-6 .9 1.2 1.6 2.4 1.8 3.8C12.4 9 12.6 6 12 3Z"/>', crown: '<path d="M4 8l4 4 4-6 4 6 4-4-1.6 10H5.6Z"/>', moon: '<path d="M19 14.5A7.5 7.5 0 1 1 9.5 5a6 6 0 0 0 9.5 9.5Z"/>'};
function rIc(k, sz) { return '<svg class="ric" width="' + (sz || 18) + '" height="' + (sz || 18) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">' + (RIC[k] || RIC.drop) + '</svg>'; }
function socDK() { return ymd(new Date()); }
function socDemoRd() { try { return JSON.parse(localStorage.getItem('creamer:social') || '[]'); } catch (e) { return []; } }
function socDemoWr(a) { try { localStorage.setItem('creamer:social', JSON.stringify(a.slice(-800))); } catch (e) {} }
function idName(id) { if (id === uid) return P.name; for (var k in FR) if (FR[k] && FR[k].id === id) return k; return null; }
function canNudge(n) {
  if (!n || F.indexOf(n) < 0) return false; var u = api.find(n); if (!u || u.priv) return false;
  if (CLOUD && !(FR[n] && FR[n].id)) return false;
  return tankOf(u.entries, u.th) >= 1 && !(S.nudged && S.nudged[n] === socDK());
}
async function socLoad() {
  if (!uid || SOCBUSY) return; if (CLOUD && F.length && !Object.keys(FR).length) return; SOCBUSY = 1; SOCAT = Date.now();
  try {
    if (CLOUD) {
      var r = await sb.from('social').select('from_id,to_id,kind,target,emoji,msg,from_name,created_at').gte('created_at', new Date(Date.now() - 8 * 86400000).toISOString()).order('created_at', {ascending: false}).limit(500);
      if (r.error) SOCOK = false;
      else { SOCOK = true; SOCR = (r.data || []).map(function (x) { return {from: x.from_name, to: idName(x.to_id), toid: x.to_id, kind: x.kind, target: x.target == null ? null : +x.target, emoji: x.emoji, msg: x.msg || '', at: Date.parse(x.created_at)}; }); }
    } else {
      var all = socDemoRd(), lim = Date.now() - 8 * 86400000;
      var sf = F.filter(function (n) { return SEED[n]; })[0];
      if (sf && tankOf(E) >= 1 && E.length && !all.some(function (x) { return x.kind === 'nudge' && x.to === P.name && x.from === sf && ymd(new Date(x.at)) === socDK(); })) { all.push({from: sf, to: P.name, kind: 'nudge', msg: '', at: Date.now()}); socDemoWr(all); }
      SOCR = all.filter(function (x) { return x.at > lim; }).sort(function (a, b) { return b.at - a.at; });
    }
  } catch (e) { SOCOK = false; }
  SOCBUSY = 0; renderSocial();
}
function socFix() { SOCR.forEach(function (r) { if (!r.to && r.toid) r.to = idName(r.toid); }); }
function reactsFor(owner, target) { socFix(); return SOCR.filter(function (r) { return r.kind === 'react' && r.to === owner && r.target === target; }); }
function myReact(owner, target) { var m = reactsFor(owner, target).filter(function (r) { return r.from === P.name; })[0]; return m ? m.emoji : null; }
function sendReact(owner, target, emoji) {
  var cur = myReact(owner, target), nw = cur === emoji ? null : emoji;
  SOCR = SOCR.filter(function (r) { return !(r.kind === 'react' && r.from === P.name && r.to === owner && r.target === target); });
  if (nw) SOCR.unshift({from: P.name, to: owner, kind: 'react', target: target, emoji: nw, at: Date.now()});
  if (CLOUD) { var fo = FR[owner]; if (fo && fo.id) sb.rpc('social_react', {p_to: fo.id, p_target: target, p_emoji: nw}).then(function (r) { if (r.error) toast('Could not save the reaction. Is social.sql installed?'); }); }
  else { var all = socDemoRd().filter(function (r) { return !(r.kind === 'react' && r.from === P.name && r.to === owner && r.target === target); }); if (nw) all.push({from: P.name, to: owner, kind: 'react', target: target, emoji: nw, at: Date.now()}); socDemoWr(all); }
  buzz([10]); renderSocial();
}
function nudgeText(from, msg) { return msg ? '@' + from + ': ' + msg : '@' + from + ' thinks your tank is full'; }
function nudgeGo(n) {
  if (!canNudge(n)) { toast(S.nudged && S.nudged[n] === socDK() ? 'You already nudged ' + fn(n) + ' today.' : 'You can nudge once their tank is full.'); return; }
  if (!S.nmSet) { NMTO = n; $('nmIn').value = S.nudgeMsg || ''; nmPrev(); ovOpen('nmOv'); setTimeout(function () { $('nmIn').focus(); }, 60); return; }
  S.nudged = S.nudged || {}; S.nudged[n] = socDK(); saveS();
  G.st = G.st || {}; G.st.nud = (G.st.nud || 0) + 1; saveG();
  if (CLOUD) { var fo = FR[n]; sb.rpc('social_nudge', {p_to: fo.id, p_msg: S.nudgeMsg || ''}).then(function (r) { if (r.error) toast('Could not send the nudge. Is social.sql installed?'); else if (r.data === 'too_soon') toast('You already nudged ' + fn(n) + ' today.'); }); }
  else { var all = socDemoRd(); all.push({from: P.name, to: n, kind: 'nudge', msg: S.nudgeMsg || '', at: Date.now()}); socDemoWr(all); }
  toast('Nudge sent to ' + fn(n) + '.'); buzz([20, 40, 30]); render();
}
function nmPrev() { $('nmPrev').textContent = nudgeText(P.name, $('nmIn').value.trim()); }
$('nmIn').addEventListener('input', nmPrev);
$('nmGo').addEventListener('click', function () { S.nudgeMsg = $('nmIn').value.trim().slice(0, 80); S.nmSet = true; saveS(); ovClose('nmOv'); var n = NMTO; NMTO = ''; if (n) nudgeGo(n); });
function ovOpen(id) { var o = $(id); clearTimeout(o._t); o.classList.remove('out'); o.hidden = false; }
function ovClose(id) { var o = $(id); if (o.hidden) return; if (FXON()) { o.classList.add('out'); clearTimeout(o._t); o._t = setTimeout(function () { o.hidden = true; o.classList.remove('out'); }, 200); } else o.hidden = true; }
['feedOv', 'rxOv', 'nmOv'].forEach(function (id) { $(id).addEventListener('click', function (e) { if (e.target === $(id)) ovClose(id); }); });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') ['feedOv', 'rxOv', 'nmOv'].forEach(ovClose); });
function feedItems() {
  var it = [], now = Date.now(), wk = now - 7 * 86400000;
  F.forEach(function (n) {
    var u = api.find(n); if (!u || u.priv) return; var es = u.entries || [];
    es.forEach(function (x) { if (x.rel && x.t > wk && x.t <= now) it.push({k: 'load', who: n, t: x.t, rate: x.rate}); });
    var st = curStreak(es), l = lastOf(es); if (l && MILES.indexOf(st) >= 0 && now - l.t < 2 * 86400000) it.push({k: 'streak', who: n, t: l.t + 1, n: st});
  });
  SOCR.forEach(function (r) { if (r.kind === 'react' && r.to === P.name && r.from !== P.name && r.at > wk) it.push({k: 'got', who: r.from, t: r.at, emoji: r.emoji}); });
  return it.sort(function (a, b) { return b.t - a.t; });
}
function reactRow(owner, target) {
  var rs = reactsFor(owner, target), cnt = {}, mine = myReact(owner, target), key = esc(owner) + '|' + target;
  rs.forEach(function (r) { cnt[r.emoji] = (cnt[r.emoji] || 0) + 1; });
  var h = RORD.filter(function (k) { return cnt[k]; }).map(function (k) { return '<button type="button" class="rxc" data-rx="' + key + '|' + k + '" aria-pressed="' + (mine === k) + '" aria-label="' + RNAME[k] + ', ' + cnt[k] + '">' + rIc(k, 16) + '<span>' + cnt[k] + '</span></button>'; }).join('');
  return '<div class="rxrow">' + h + '<button type="button" class="rxc rxadd" data-rxp="' + key + '" aria-label="React">' + (h ? '+' : rIc('drop', 16) + '<span>React</span>') + '</button></div>';
}
function feedHtml(x) {
  var who = '<b>' + esc(fn(x.who)) + '</b>', txt, row = '';
  if (x.k === 'load') { txt = who + ' logged a load · ' + x.rate + '/10'; row = reactRow(x.who, x.t); }
  else if (x.k === 'streak') { txt = who + ' hit a ' + x.n + '-day streak'; row = reactRow(x.who, x.t); }
  else txt = who + ' reacted ' + rIc(x.emoji, 16) + ' to your load';
  return '<div class="fitem">' + avatar(x.who, true) + '<div class="fitx"><div class="fitt">' + txt + '</div><div class="fitm">' + sinceLabel(x.t, true) + '</div>' + row + '</div></div>';
}
function renderSocial() {
  if (!uid) return; socFix();
  var it = feedItems(), w = $('feedWrap');
  w.hidden = !F.length || !it.length;
  $('feedTop').innerHTML = it.slice(0, 2).map(feedHtml).join('');
  $('feedAll').hidden = it.length <= 2;
  if (!$('feedOv').hidden) $('feedFull').innerHTML = it.slice(0, 40).map(feedHtml).join('') || '<p class="empty">Nothing yet this week.</p>';
  if (!$('rxOv').hidden && RXT) rxPickRender();
  var seen = S.nSeen || 0, mute = S.muteN || {};
  var nd = SOCR.filter(function (r) { return r.kind === 'nudge' && r.to === P.name && r.from !== P.name && r.at > seen && !mute[r.from]; })[0], nb = $('nudgeBar');
  if (nd) { nb.hidden = false; nb.innerHTML = avatar(nd.from, true) + '<div class="nbt"><b>' + esc(fn(nd.from)) + ' nudged you</b><span>' + esc(nd.msg ? nd.msg : 'Your tank is full. Time to log?') + '</span></div><button type="button" class="go" data-nlog="' + nd.at + '">Log</button><button type="button" class="nbx2" data-nx="' + nd.at + '" aria-label="Dismiss">&#215;</button>';
    if (!nb._at || nb._at !== nd.at) { nb._at = nd.at; buzz([20, 40, 20]); } }
  else nb.hidden = true;
  var ll = lastOf(E.filter(function (x) { return x.rel; })), rh = $('rxHome');
  var rs = ll ? reactsFor(P.name, ll.t).filter(function (r) { return r.from !== P.name; }) : [];
  if (rs.length) { rh.hidden = false; var ks = []; rs.forEach(function (r) { if (ks.indexOf(r.emoji) < 0) ks.push(r.emoji); });
    rh.innerHTML = '<span class="rxav">' + rs.slice(0, 3).map(function (r) { return avatar(r.from, true); }).join('') + '</span><span class="rxt"><b>' + rs.length + (rs.length === 1 ? ' reaction' : ' reactions') + '</b> on your last load</span><span class="rxi">' + ks.map(function (k) { return rIc(k, 18); }).join('') + '</span>'; }
  else rh.hidden = true;
}
function rxPickRender() {
  var p = RXT.split('|'), owner = p[0], t = +p[1], mine = myReact(owner, t);
  $('rxPick').innerHTML = RORD.map(function (k) { return '<button type="button" data-rxe="' + k + '" aria-pressed="' + (mine === k) + '"><span>' + rIc(k, 28) + '</span>' + RNAME[k] + '</button>'; }).join('');
}
document.addEventListener('click', function (e) {
  if (!e.target.closest) return;
  var b;
  if ((b = e.target.closest('[data-rx]'))) { var q = b.getAttribute('data-rx').split('|'); sendReact(q[0], +q[1], q[2]); return; }
  if ((b = e.target.closest('[data-rxp]'))) { RXT = b.getAttribute('data-rxp'); rxPickRender(); ovOpen('rxOv'); return; }
  if ((b = e.target.closest('[data-rxe]'))) { var q2 = RXT.split('|'); sendReact(q2[0], +q2[1], b.getAttribute('data-rxe')); ovClose('rxOv'); return; }
  if ((b = e.target.closest('[data-nudge]'))) { e.stopPropagation(); nudgeGo(b.getAttribute('data-nudge')); return; }
  if ((b = e.target.closest('[data-close]'))) { ovClose(b.getAttribute('data-close')); return; }
  if ((b = e.target.closest('[data-nx]'))) { S.nSeen = +b.getAttribute('data-nx'); saveS(); renderSocial(); return; }
  if ((b = e.target.closest('[data-nlog]'))) { S.nSeen = +b.getAttribute('data-nlog'); saveS(); renderSocial(); $('add').click(); return; }
  if (e.target.closest('#feedAll')) { ovOpen('feedOv'); renderSocial(); return; }
  if (e.target.closest('#rxHome')) { goTab('friends'); ovOpen('feedOv'); renderSocial(); return; }
});
setInterval(function () { if (uid && !document.hidden) socLoad(); }, 60000);
document.addEventListener('visibilitychange', function () { if (!document.hidden && uid && Date.now() - SOCAT > 20000) socLoad(); });
(function () { var rc = renderCompete; renderCompete = function () { var r = rc.apply(this, arguments); if (uid && !SOCBUSY && Date.now() - SOCAT > 60000) socLoad(); else renderSocial(); return r; }; })();
/* demo: sample friends react to your loads */
function demoReacts(t) {
  if (CLOUD) return; var sf = F.filter(function (n) { return SEED[n]; }); if (!sf.length) return;
  sf.slice(0, 3).forEach(function (n, i) { setTimeout(function () { var all = socDemoRd(); all.push({from: n, to: P.name, kind: 'react', target: t, emoji: RORD[(i + Math.floor(t / 1000)) % 4], at: Date.now()}); socDemoWr(all); socLoad(); }, 3500 + i * 2500); });
}
/* profile: your social */
function socCardFill() {
  if (document.activeElement !== $('psBio')) $('psBio').value = P.bio || '';
  if (document.activeElement !== $('psNm')) $('psNm').value = S.nudgeMsg || '';
  if (document.activeElement !== $('psInv')) $('psInv').value = S.inviteMsg || '';
  $('psNmP').textContent = nudgeText(P.name || 'you', $('psNm').value.trim());
  $('psInvP').textContent = ($('psInv').value.trim() || 'Add me on Creamer') + ': @' + (P.name || 'you') + ' creamer.ink';
}
$('psBio').addEventListener('input', function () { P.bio = $('psBio').value.slice(0, 80); if ($('bio')) $('bio').value = P.bio; saveP(); });
$('psBio').addEventListener('change', function () { renderProfile(); });
$('psNm').addEventListener('input', function () { S.nudgeMsg = $('psNm').value.trim().slice(0, 80); S.nmSet = true; saveS(); socCardFill(); });
$('psInv').addEventListener('input', function () { S.inviteMsg = $('psInv').value.trim().slice(0, 100); saveS(); socCardFill(); });
(function () { var rp = renderProfile; renderProfile = function () { var r = rp.apply(this, arguments); try { socCardFill(); } catch (e) {} return r; }; })();


/* ---------- Awards (3D trophy case) ---------- */
var AWC = {}, AWK = {}, AWBUSY = false, AWV = null, AWCUR = null;
var AW_END = {og: new Date(2027, 0, 1).getTime(), w26: new Date(2027, 0, 1).getTime(), ny27: new Date(2027, 0, 2).getTime(), v27: new Date(2027, 1, 15).getTime()};
var AW_START = {w26: new Date(2026, 11, 1).getTime(), ny27: new Date(2027, 0, 1).getTime(), v27: new Date(2027, 1, 14).getTime()};
window.addEventListener('aw3d', function () { awThumbs(); if (AWCUR && !$('awOv').hidden && !AWV) awMount(); });
function awDate(t) { return t ? new Date(t).toLocaleDateString(undefined, {day: 'numeric', month: 'short', year: 'numeric'}) : '—'; }
function awShort(t) { return t ? new Date(t).toLocaleDateString(undefined, {day: 'numeric', month: 'short'}) : '—'; }
function wkNo(t) { var d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + 3 - (d.getDay() + 6) % 7); var w1 = new Date(d.getFullYear(), 0, 4); return 1 + Math.round(((d - w1) / 86400000 - 3 + (w1.getDay() + 6) % 7) / 7); }
function paList(k) { var o = G.pa || {}; return Object.keys(o).map(function (x) { return o[x]; }).filter(function (p) { return p.k === k; }).sort(function (a, b) { return b.t - a.t; }); }
function paAdd(k, n, t, info, quiet) {
  G.pa = G.pa || {}; var key = k + ':' + String(n).toLowerCase(), p = G.pa[key];
  if (!p) p = G.pa[key] = {key: key, k: k, n: String(n), c: 0, t0: t, t: t};
  p.c++; if (t >= p.t || p.c === 1) { p.t = t; if (info) p.i = info; } p.t0 = Math.min(p.t0, t);
  saveG();
  if (!quiet) {
    var it = awItem('pa:' + key);
    if (it) { fxQueue(function () { awOpen(it.key, true); }); notify({id: 'aw:' + key + ':' + p.c, title: 'New award: ' + it.n, text: (k === 'd' ? 'You beat @' + p.n + '.' : p.n + ' filled the tank.') + ' Tap to see it.', go: function () { awOpen(it.key); }}); }
  }
  return p;
}
function paSync() {
  if (!G) return;
  G.pas = G.pas || {}; var first = !G.pas.init, ch = false;
  (G.du || []).forEach(function (d) {
    var id = 'd:' + (d.cid || (d.f + ':' + d.a));
    if (d.done && d.res === 'w' && !G.pas[id]) { G.pas[id] = 1; paAdd('d', d.f, d.b || Date.now(), {my: d.my, th: d.th, st: d.st}, first); ch = true; }
  });
  if (first && (G.crw || 0) > 0 && !paList('c').length) { var p = paAdd('c', (CREW && CREW.name) || 'Your crew', Date.now(), null, true); p.c = G.crw; }
  if (first) { G.pas.init = 1; ch = true; }
  if (ch) saveG();
}
function awProg(id, c) {
  var P = {m1: [c.n, 1], s7: [c.streak, 7], s30: [c.streak, 30], m100: [c.n, 100], r1: [c.hi === 10 ? 1 : 0, 1], z2: [c.dw, 1], z3: [c.dw, 5], cr1: [c.crw, 1], w26: [c.dec26, 15]};
  var p = P[id]; return p ? Math.min(p[0], p[1]) + ' of ' + p[1] : '';
}
function awItems() {
  var es = earnedSet(), c = ctxOf(E), now = Date.now(), out = [];
  G.awt = G.awt || {};
  BADGES.forEach(function (b) {
    var on = !!es[b.id], sub;
    if (on) sub = G.awt[b.id] ? awShort(G.awt[b.id]) : 'Earned';
    else if (b.lim) sub = now >= (AW_END[b.id] || 0) ? 'Missed' : (AW_START[b.id] && now < AW_START[b.id] ? b.lim : 'Now on');
    else sub = awProg(b.id, c);
    out.push({key: b.id, id: b.id, des: b.des, n: b.n, d: b.d, sub: sub, on: on, lim: !!b.lim, b: b});
  });
  paList('d').forEach(function (p) { var nm = nickOf(p.n) || p.n.charAt(0).toUpperCase() + p.n.slice(1); out.push({key: 'pa:' + p.key, id: 'pd', des: 'pduel', name: nm, n: 'Beat ' + nm, d: 'Duel win against @' + p.n + '.', sub: awShort(p.t), on: true, stack: p.c, p: p}); });
  paList('c').forEach(function (p) { out.push({key: 'pa:' + p.key, id: 'pc', des: 'pcrew', name: p.n, wk: 'WK ' + wkNo(p.t), n: p.n, d: 'Filled the crew tank.', sub: 'Week ' + wkNo(p.t), on: true, stack: p.c, p: p}); });
  return out;
}
function awItem(key) { return awItems().filter(function (x) { return x.key === key; })[0]; }
function awKey(x) { var k = x.des + '|' + (x.name || '') + '|' + (x.wk || ''); AWK[k] = {des: x.des, name: x.name, sub: x.wk}; return k; }
function awTile(x) {
  var k = awKey(x), src = AWC[k];
  return '<button type="button" class="awt' + (x.on ? '' : ' lk') + '" data-aw="' + esc(x.key) + '" aria-label="' + esc(x.n + (x.on ? '' : ', locked')) + '">' + (x.stack > 1 ? '<i class="awx">×' + x.stack + '</i>' : '') +
    '<span class="awi" data-k="' + esc(k) + '">' + (src ? '<img alt="" src="' + src + '">' : '') + '</span><b>' + esc(x.n) + '</b><span>' + esc(x.sub) + '</span></button>';
}
function awCase() {
  paSync();
  var L = awItems(), got = L.filter(function (x) { return x.on; }).length;
  function sec(t, arr) { return arr.length ? '<div class="awsec">' + t + '</div><div class="awg">' + arr.map(awTile).join('') + '</div>' : ''; }
  var ms = L.filter(function (x) { return x.b && !x.lim; }).sort(function (a, b) { return (b.on ? 1 : 0) - (a.on ? 1 : 0); });
  return '<div class="awhd"><b>' + got + '</b><span>' + (got === 1 ? 'award' : 'awards') + ' earned</span></div>' +
    sec('Limited edition', L.filter(function (x) { return x.lim; })) + sec('Milestones', ms) +
    sec('Duel wins', L.filter(function (x) { return x.id === 'pd'; })) + sec('Crew tanks', L.filter(function (x) { return x.id === 'pc'; })) +
    (paList('d').length + paList('c').length ? '' : '<p class="note" style="margin-top:14px">Every duel you win and every crew tank you fill adds its own award here, with their name on it.</p>');
}
function awThumbs() {
  var A = window.AW3D; if (!A || AWBUSY) return;
  var el = document.querySelector('.awi[data-k]:empty'); if (!el) return;
  var k = el.getAttribute('data-k'), spec = AWK[k];
  if (AWC[k]) { document.querySelectorAll('.awi[data-k="' + k.replace(/"/g, '\\"') + '"]').forEach(function (s) { if (!s.firstChild) s.innerHTML = '<img alt="" src="' + AWC[k] + '">'; }); setTimeout(awThumbs, 0); return; }
  if (!spec) { el.innerHTML = '<img alt="">'; setTimeout(awThumbs, 0); return; }
  AWBUSY = true;
  A.thumb(spec.des, {size: 300, name: spec.name, sub: spec.sub}).then(function (u) {
    AWC[k] = u; AWBUSY = false;
    document.querySelectorAll('.awi[data-k]').forEach(function (s) { if (s.getAttribute('data-k') === k && !s.firstChild) s.innerHTML = '<img alt="" src="' + u + '">'; });
    setTimeout(awThumbs, 30);
  }).catch(function () { AWBUSY = false; });
}
function awStats(x) {
  var c = ctxOf(E), s = E.slice().sort(function (a, b) { return a.t - b.t; }), T = function (k, v, sub) { return {k: k, v: String(v), sub: sub || ''}; };
  var wins = (G.du || []).filter(function (q) { return q.done && q.res === 'w'; }).sort(function (a, b) { return b.b - a.b; }), et = G.awt && G.awt[x.id];
  if (!x.on) return {t: [T('Progress', x.sub || 'Not yet', x.d)], f: x.lim ? (x.sub === 'Missed' ? 'This edition has ended.' : 'Limited edition. Only on its dates.') : ''};
  switch (x.id) {
    case 'm1': var f = s[0]; return {t: [T('First session', awShort(f.t), new Date(f.t).getFullYear() + ', ' + f.to), T('Rating', f.rate + ' / 10'), T('Length', fmtDur(f.dur)), T('Sessions since', E.length - 1)], f: 'Where it started.'};
    case 's7': case 's30': return {t: [T('Best streak', c.streak + ' days'), T('Current', curStreak(E) + ' days'), T('Sessions', E.length), T('Earned', et ? awShort(et) : '—', et ? String(new Date(et).getFullYear()) : '')], f: ''};
    case 'm100': return {t: [T('100th session', awShort(s[99].t), String(new Date(s[99].t).getFullYear())), T('Total now', E.length), T('First one', awShort(s[0].t), String(new Date(s[0].t).getFullYear())), T('Avg rating', avgOf(c.sum, c.n))], f: ''};
    case 'r1': var tens = s.filter(function (q) { return q.rate === 10; }); return {t: [T('First 10', awShort(tens[0].t), new Date(tens[0].t).getFullYear() + ', ' + tens[0].to), T('Tens total', tens.length), T('Length', fmtDur(tens[0].dur)), T('Last 10', awShort(tens[tens.length - 1].t))], f: ''};
    case 'z2': case 'z3': var lw = wins[0]; return {t: [T('Duel wins', c.dw), T('Last win', lw ? '@' + lw.f : '—', lw ? awShort(lw.b) : ''), T('Last score', lw ? dfmt(lw.st, lw.my) + ' – ' + dfmt(lw.st, lw.th) : '—', lw ? DS[lw.st][0] : ''), T('Earned', et ? awShort(et) : '—')], f: ''};
    case 'cr1': return {t: [T('Full tanks', c.crw), T('Crew', CREW && CREW.name ? CREW.name : '—'), T('Goal', CREW && CREW.goal ? CREW.goal : '—', 'sessions a week'), T('Earned', et ? awShort(et) : '—')], f: ''};
    case 'og': var jt = awJoined(); return {t: [T('Joined', awShort(jt), String(new Date(jt).getFullYear())), T('Sessions', E.length, 'since joining'), T('Edition', '2026', 'Limited'), T('First session', s[0] ? awShort(s[0].t) : '—')], f: 'No longer given out after Dec 31, 2026.'};
    case 'w26': return {t: [T('December', c.dec26, 'sessions'), T('Needed', 15), T('Edition', 'Dec 2026', 'Limited'), T('Earned', et ? awShort(et) : '—')], f: 'Only in December 2026.'};
    case 'ny27': case 'v27': var dd = x.id === 'ny27' ? [0, 1] : [1, 14], q = s.filter(function (e) { var d = new Date(e.t); return d.getFullYear() === 2027 && d.getMonth() === dd[0] && d.getDate() === dd[1]; })[0];
      return {t: [T('Session', q ? q.to : '—', q ? awShort(q.t) + ' 2027' : ''), T('Rating', q ? q.rate + ' / 10' : '—'), T('Length', q ? fmtDur(q.dur) : '—'), T('Edition', x.id === 'ny27' ? 'Jan 1' : 'Feb 14', '2027 only')], f: 'Limited edition.'};
    case 'pd': var p = x.p, i = p.i || {}, ws = (G.du || []).filter(function (q) { return q.done && q.f === p.n; }), w = ws.filter(function (q) { return q.res === 'w'; }).length, l = ws.filter(function (q) { return q.res === 'l'; }).length;
      return {t: [T('Score', i.st ? dfmt(i.st, i.my) + ' – ' + dfmt(i.st, i.th) : '—', i.st ? DS[i.st][0] : ''), T('Head to head', w + ' – ' + l, w > l ? 'You lead @' + p.n : w === l ? 'Level' : '@' + p.n + ' leads'), T('Wins over them', p.c, p.c > 1 ? 'Stacked ×' + p.c : 'First one'), T('Last win', awShort(p.t), String(new Date(p.t).getFullYear()))], f: 'First win over @' + p.n + ': ' + awDate(p.t0)};
    case 'pc': var pc = x.p, ms = CREW && CREW.name === pc.n ? crewMembersIn() : [];
      return {t: [T('Crew', pc.n), T('Full tanks', pc.c, pc.c > 1 ? 'Stacked ×' + pc.c : 'First one'), T('Last filled', 'Week ' + wkNo(pc.t), awShort(pc.t)), T('Members', ms.length || '—', ms.length ? ms.map(function (m) { return m.me ? 'you' : m.n; }).slice(0, 4).join(', ') : '')], f: 'First full tank: ' + awDate(pc.t0)};
  }
  return {t: [T('Earned', et ? awShort(et) : 'Yes')], f: ''};
}
function awJoined() { try { var j = CLOUD && CUSER ? CUSER.created_at : (ACC && ACC[uid] ? ACC[uid].created : 0); return j ? new Date(j).getTime() : 0; } catch (e) { return 0; } }
function awMount() {
  var A = window.AW3D, x = AWCUR; if (!A || !x) return;
  if (AWV) { AWV.dispose(); AWV = null; }
  $('awStage').innerHTML = '';
  var when = x.p ? awDate(x.p.t) : G.awt && G.awt[x.id] ? awDate(G.awt[x.id]) : '';
  AWV = A.viewer($('awStage'), x.des, {name: x.name, sub: x.wk, locked: !x.on, back: [x.n.toUpperCase(), x.id === 'pd' ? 'WIN NO. ' + x.p.c : x.id === 'pc' ? 'TANK NO. ' + x.p.c : (x.on ? 'EARNED' : 'LOCKED'), when.toUpperCase(), '@' + (P.name || 'CREAMER').toUpperCase()]});
}
function awOpen(key, isNew) {
  var x = awItem(key); if (!x) return;
  AWCUR = x;
  $('awNew').hidden = !isNew; $('awN').textContent = x.n; $('awD').textContent = x.d.replace(/\.?$/, '.');
  var st = awStats(x);
  $('awS').innerHTML = st.t.map(function (q) { return '<div><span>' + esc(q.k) + '</span><b>' + esc(q.v) + '</b>' + (q.sub ? '<i>' + esc(q.sub) + '</i>' : '') + '</div>'; }).join('');
  $('awS').classList.toggle('one', st.t.length === 1);
  $('awF').textContent = st.f || ''; $('awF').hidden = !st.f;
  var b = x.b, can = b && x.on && !G.claimed['b:' + b.id] && b.r;
  $('awCl').innerHTML = can ? '<button type="button" class="go" data-claim="b:' + b.id + '">Claim +' + b.r + ' LDs</button>' : '';
  $('awHint').textContent = window.AW3D ? 'Drag to spin · tap to flip' : 'Loading the 3D view…';
  $('awOv').hidden = false; document.documentElement.classList.add('awlock');
  if (isNew) buzz([20, 40, 30, 40, 60]);
  awMount();
}
function awClose() {
  if (AWV) { AWV.dispose(); AWV = null; }
  AWCUR = null; $('awOv').hidden = true; document.documentElement.classList.remove('awlock');
  setTimeout(fxPump, 200);
}
$('awX').addEventListener('click', awClose);
$('awCl').addEventListener('click', function (e) { var t = e.target.closest ? e.target.closest('[data-claim]') : null; if (!t) return; claim(t.getAttribute('data-claim')); $('awCl').innerHTML = '<p class="note" style="text-align:center">Claimed.</p>'; });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('awOv').hidden) awClose(); });
document.addEventListener('click', function (e) {
  var t = e.target.closest ? e.target.closest('.awt[data-aw]') : null;
  if (t) { awOpen(t.getAttribute('data-aw')); return; }
  if (e.target.id === 'rwAw') { goTab('profile'); setTimeout(function () { var c = document.querySelector('.awcard'); if (c) c.scrollIntoView({block: 'start', behavior: 'smooth'}); }, 120); }
});

/* ---------- Profile (showcase) + display names ---------- */
var DNC = {}, PE = null;
function cleanName(s) { return String(s || '').replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 30); }
function dispOf(n) {
  if (!n) return '';
  if (CLOUD) { var f = FR[n]; return f && f.dn ? f.dn : ''; }
  if (!(n in DNC)) { var u = api.find(n); DNC[n] = u && u.dn ? u.dn : ''; }
  return DNC[n];
}
function pinItems() {
  var L = awItems().filter(function (x) { return x.on; }), by = {}; L.forEach(function (x) { by[x.key] = x; });
  var pins = (P.pin || []).map(function (k) { return by[k]; }).filter(Boolean);
  if (!pins.length) pins = L.filter(function (x) { return x.p; }).concat(L.filter(function (x) { return !x.p; }).sort(function (a, b) { return (b.b ? b.b.r : 0) - (a.b ? a.b.r : 0); })).slice(0, 3);
  return pins;
}
function pinDesc() { return pinItems().map(function (x) { return {des: x.des, name: x.name || null, sub: x.wk || null, n: x.n}; }); }
var PF_DRIP = '<svg class="pfdrip" viewBox="0 0 358 70" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H358 V18 C340 18 336 30 336 44 A8 8 0 0 1 320 44 C320 30 312 18 290 18 C250 18 246 26 246 36 A7 7 0 0 1 232 36 C232 24 220 18 190 18 C150 18 148 30 148 54 A9 9 0 0 1 130 54 C130 28 120 18 90 18 C60 18 58 26 58 34 A6 6 0 0 1 46 34 C46 24 30 18 0 18Z" fill="#f4f1ea"/><path d="M14 8 C80 4 200 4 340 8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".9"/></svg>';
var PF_GEAR = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/></svg>';
function pfHero(T, es) {
  var dn = cleanName(P.dname), nm = dn || '@' + P.name, ini = (dn || P.name || '?').charAt(0).toUpperCase();
  var joined = new Date(CLOUD ? CUSER.created_at : ACC[uid].created).toLocaleDateString(undefined, {month: 'short', year: 'numeric'});
  var tags = (es.og ? '<span class="pft r">Founder</span>' : '') + '<span class="pft">' + (P.pub ? 'Public' : 'Private') + '</span><span class="pft">' + T.bal.toLocaleString() + ' LDs</span>';
  return '<section class="card span2 pfhero"><h2>Profile</h2>' + PF_DRIP +
    '<div class="pfrow"><div class="pfav"><i>' + esc(ini) + '</i></div><div class="pfbtns"><button type="button" id="pfSet" aria-label="Settings">' + PF_GEAR + '</button><button type="button" id="pfEdit">Edit profile</button></div></div>' +
    '<p class="pfn">' + esc(nm) + '</p><p class="pfh">' + (dn ? '@' + esc(P.name) + '<i></i>' : '') + 'since ' + esc(joined) + '</p>' +
    (P.bio ? '<p class="pfb">' + esc(P.bio) + '</p>' : '<p class="pfb pfm">No bio yet.</p>') + '<div class="pftags">' + tags + '</div></section>';
}
function pfShow() {
  var pins = pinItems();
  if (!pins.length) return card(' span2 pfshow', 'Showcase', '<p class="note">Earn your first award and it shows up here. Pin your favourite three in Edit profile.</p>');
  return card(' span2 pfshow', 'Showcase', '<div class="pfsh">' + pins.map(function (x, i) { var k = awKey(x), src = AWC[k]; return '<button type="button" class="awt pfpin' + (i === 1 ? ' mid' : '') + '" data-aw="' + esc(x.key) + '" aria-label="' + esc(x.n) + '"><span class="awi" data-k="' + esc(k) + '">' + (src ? '<img alt="" src="' + src + '">' : '') + '</span><b>' + esc(x.n) + '</b></button>'; }).join('') + '</div><div class="pfglow"></div>');
}
function pfStats(c) {
  return '<div class="span2 pfst">' + [[E.length, E.length === 1 ? 'session' : 'sessions'], [c.streak, 'best streak'], [avgOf(c.sum, c.n), 'avg rating']].map(function (t) { return '<div><b>' + t[0] + '</b><span>' + t[1] + '</span></div>'; }).join('') + '</div>';
}
renderProfile = function () {
  if (!uid || (!CLOUD && !ACC[uid])) return;
  var T = totals(), c = ctxOf(E), es = earnedSet();
  $('pf').innerHTML = pfHero(T, es) + pfShow() + pfStats(c) + card(' span2 awcard', 'Trophy case', awCase());
  setTimeout(awThumbs, 30);
  try { socCardFill(); } catch (e) {}
};
$('pf').addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#pfEdit')) peOpen(); });
// friend display names everywhere fn() is used
fn = function (n) { return nickOf(n) || dispOf(n) || '@' + n; };
fnH = function (n) { var k = nickOf(n) || dispOf(n); return k ? esc(k) + ' <small class="un">@' + esc(n) + '</small>' : '@' + esc(n); };
avatar = function (n, sm) {
  var h = 0; for (var i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) % 360;
  return '<i class="av' + (sm ? ' sm' : '') + '" style="background:hsl(' + (320 + h % 40) + ',58%,52%)">' + esc((nickOf(n) || dispOf(n) || n).charAt(0).toUpperCase()) + '</i>';
};
function friendPins(u) {
  var ps = (u && u.pins || []).filter(function (p) { return p && p.des; }).slice(0, 3);
  if (!ps.length) return '';
  return '<div class="fpins"><div class="awsec">Showcase</div><div class="pfsh">' + ps.map(function (p) { var x = {des: p.des, name: p.name || undefined, wk: p.sub || undefined}, k = awKey(x), src = AWC[k]; return '<div class="awt pfpin"><span class="awi" data-k="' + esc(k) + '">' + (src ? '<img alt="" src="' + src + '">' : '') + '</span><b>' + esc(p.n || '') + '</b></div>'; }).join('') + '</div></div>';
}
(function () {
  var rf = renderFriendView;
  renderFriendView = function () {
    var r = rf.apply(this, arguments);
    if (openF && !$('fDetail').hidden) {
      var u = api.find(openF), h = friendPins(u);
      if (h && !$('fBody').querySelector('.fpins')) { $('fBody').insertAdjacentHTML('afterbegin', h); setTimeout(awThumbs, 30); }
    }
    return r;
  };
})();
/* ---------- Edit profile sheet ---------- */
function peOpen() {
  PE = {pin: (P.pin && P.pin.length ? P.pin : pinItems().map(function (x) { return x.key; })).slice(0, 3)};
  $('peName').value = cleanName(P.dname); $('peBio').value = P.bio || ''; $('peUser').textContent = P.name;
  peDraw(); $('peOv').hidden = false; document.documentElement.classList.add('awlock');
  setTimeout(function () { try { $('peName').focus({preventScroll: true}); } catch (e) {} }, 250);
}
function peClose() { $('peOv').hidden = true; document.documentElement.classList.remove('awlock'); PE = null; }
function peDraw() {
  if (!PE) return;
  var L = awItems().filter(function (x) { return x.on; });
  $('pePick').innerHTML = L.length ? L.map(function (x) {
    var i = PE.pin.indexOf(x.key), k = awKey(x), src = AWC[k];
    return '<button type="button" class="pep' + (i >= 0 ? ' on' : '') + '" data-pk="' + esc(x.key) + '" aria-pressed="' + (i >= 0) + '"><span class="awi" data-k="' + esc(k) + '">' + (src ? '<img alt="" src="' + src + '">' : '') + '</span><span>' + esc(x.n) + '</span>' + (i >= 0 ? '<i>' + (i + 1) + '</i>' : '') + '</button>';
  }).join('') : '<p class="note">No awards yet. Your first session earns First Drop.</p>';
  pePrev(); setTimeout(awThumbs, 30);
}
function pePrev() {
  var dn = cleanName($('peName').value), ini = (dn || P.name || '?').charAt(0).toUpperCase();
  $('peCount').textContent = dn.length + ' / 30';
  $('pePrev').innerHTML = '<span class="peav">' + esc(ini) + '</span><span class="pepn"><b>' + (dn ? esc(dn) + ' <small>@' + esc(P.name) + '</small>' : '@' + esc(P.name)) + '</b><small>Loaded 3h ago</small></span>';
}
$('peName').addEventListener('input', pePrev);
$('pePick').addEventListener('click', function (e) {
  var b = e.target.closest ? e.target.closest('[data-pk]') : null; if (!b || !PE) return;
  var k = b.getAttribute('data-pk'), i = PE.pin.indexOf(k);
  if (i >= 0) PE.pin.splice(i, 1); else if (PE.pin.length >= 3) { toast('Unpin one first. You can pin 3.'); return; } else PE.pin.push(k);
  peDraw();
});
$('peX').addEventListener('click', peClose);
$('peSave').addEventListener('click', function () {
  if (!PE) return;
  P.dname = cleanName($('peName').value); P.bio = $('peBio').value.slice(0, 80); P.pin = PE.pin.slice(0, 3);
  P.pind = pinDesc(); S.dname = P.dname; S.pin = P.pin; S.pfT = Date.now();
  try { localStorage.setItem('creamer:pf:' + uid, JSON.stringify({t: S.pfT, dname: P.dname, pin: P.pin, bio: P.bio})); } catch (e) {}
  saveP(); saveS(); peClose(); render(); toast('Profile saved');
});
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('peOv').hidden) peClose(); });

(function () { ['first||', 'pduel|Mike|', 'og||'].forEach(function (k) { var p = k.split('|'); AWK[k] = {des: p[0], name: p[1] || undefined, sub: p[2] || undefined}; }); setTimeout(awThumbs, 400); })();

/* ---------- Word for "load" ---------- */
var LW_LIST = [['load', 'loads', 'loaded'], ['nut', 'nuts', 'nutted'], ['bust', 'busts', 'busted'], ['drop', 'drops', 'dropped'], ['release', 'releases', 'released'], ['finish', 'finishes', 'finished']];
function lwForms(w) {
  w = String(w == null ? (S && S.lw) || 'load' : w).toLowerCase().replace(/[^a-zÀ-ɏЀ-ӿ' -]/g, '').trim().slice(0, 16) || 'load';
  for (var i = 0; i < LW_LIST.length; i++) if (LW_LIST[i][0] === w) return LW_LIST[i];
  var pl = /(s|x|z|ch|sh)$/.test(w) ? w + 'es' : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : w + 's';
  var past = /e$/.test(w) ? w + 'd' : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ied' : w + 'ed';
  return [w, pl, past];
}
var LWOBS = null, LWRE = /\b(load|loads|loaded)\b/gi;
function lwCase(src, rep) { return src === src.toUpperCase() ? rep.toUpperCase() : src.charAt(0) === src.charAt(0).toUpperCase() ? rep.charAt(0).toUpperCase() + rep.slice(1) : rep; }
function lwNode(t) {
  var v = t.nodeValue; if (!v || !/load/i.test(v)) return;
  var p = t.parentNode; if (!p || (p.closest && p.closest('#auth,script,style,textarea,.nolw'))) return;
  var f = lwForms(), nv = v.replace(LWRE, function (m) { var k = m.toLowerCase(); return lwCase(m, k === 'load' ? f[0] : k === 'loads' ? f[1] : f[2]); });
  if (nv !== v) t.nodeValue = nv;
}
function lwWalk(root) {
  if (!root) return;
  if (root.nodeType === 3) { lwNode(root); return; }
  if (root.nodeType !== 1) return;
  var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode())) lwNode(n);
}
function lwApply() {
  if (lwForms()[0] === 'load') { if (LWOBS) { LWOBS.disconnect(); LWOBS = null; } return; }
  if (!LWOBS) {
    lwWalk(document.body);
    LWOBS = new MutationObserver(function (ms) { ms.forEach(function (m) { if (m.type === 'characterData') lwNode(m.target); else m.addedNodes.forEach(lwWalk); }); });
    LWOBS.observe(document.body, {childList: true, subtree: true, characterData: true});
  }
}
(function () { var r0 = render; render = function () { var x = r0.apply(this, arguments); try { lwApply(); } catch (e) {} return x; }; })();

/* ---------- Setup cards after sign-up ---------- */
var ONB = null;
function onbOpen() {
  ONB = {i: 0, lw: (S.lw || 'load'), rate: 0, tank: tankHrs(), pub: P.pub !== false};
  $('onbName').value = cleanName(P.dname);
  var d = new Date(Date.now() - 3600000); d.setSeconds(0, 0);
  $('onbWhen').value = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  $('onbFr').value = ''; $('onbFrMsg').textContent = '';
  $('onb').hidden = false; document.documentElement.classList.add('awlock'); onbShow();
}
function onbClose() {
  $('onb').hidden = true; document.documentElement.classList.remove('awlock');
  G.onb = 1; G.wel = 1; saveG(); ONB = null; render();
}
function onbShow() {
  var i = ONB.i, f = lwForms(ONB.lw);
  document.querySelectorAll('#onb .onbc').forEach(function (c, k) { c.hidden = k !== i; });
  $('onbDots').innerHTML = [0, 1, 2, 3, 4].map(function (k) { return '<i' + (k === i ? ' class="on"' : k < i ? ' class="was"' : '') + '></i>'; }).join('');
  $('onbBack').style.visibility = i ? 'visible' : 'hidden';
  $('onbNext').textContent = i === 4 ? 'Finish' : i === 3 ? 'Save and continue' : 'Continue';
  $('onbSkip').textContent = i === 4 ? 'Skip for now' : i === 3 ? "I don't remember" : 'Skip';
  var TP = [[1, '1 hour'], [12, '12 hours'], [24, '1 day'], [72, '3 days'], [168, '1 week']], isPre = TP.some(function (o) { return o[0] === ONB.tank; }), cus = ONB.tc || !isPre;
  $('onbTank').innerHTML = TP.map(function (o) { var on = !cus && ONB.tank === o[0]; return '<button type="button" class="onbt' + (on ? ' on' : '') + '" data-t="' + o[0] + '" aria-pressed="' + on + '">' + o[1] + '</button>'; }).join('') + '<button type="button" class="onbt' + (cus ? ' on' : '') + '" data-t="c" aria-pressed="' + cus + '">Custom</button>';
  $('onbTC').hidden = !cus;
  if (cus && document.activeElement !== $('onbTN') && document.activeElement !== $('onbTU')) { var d = ONB.tank % 24 === 0; $('onbTU').value = d ? '24' : '1'; $('onbTN').value = d ? ONB.tank / 24 : ONB.tank; }
  $('onbPT').textContent = 'The tank on your Home screen shows how full you are. Recharge time is how long it takes to fill back up after a ' + f[0] + '. For some people that is an hour, for others 3 days. Pick yours or enter your own. Friends see a small version of your tank next to your name.';
  $('onbPub').setAttribute('aria-checked', String(ONB.pub));
  $('onbWord').innerHTML = LW_LIST.map(function (w) { return '<button type="button" class="onbw' + (w[0] === f[0] ? ' on' : '') + '" data-w="' + w[0] + '" aria-pressed="' + (w[0] === f[0]) + '">' + w[0].charAt(0).toUpperCase() + w[0].slice(1) + '</button>'; }).join('');
  if (LW_LIST.every(function (w) { return w[0] !== f[0]; })) $('onbOwn').value = f[0];
  $('onbPrev').innerHTML = '<span>Time since last ' + esc(f[0]) + '</span><b>3H 42M</b><small>' + esc(lwCase('Loads', f[1])) + ' this week: 4</small>';
  $('onbQ3').textContent = 'When was your last ' + f[0] + '?';
  $('onbRate').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) { return '<button type="button" data-r="' + n + '" aria-pressed="' + (ONB.rate === n) + '"' + (ONB.rate === n ? ' class="on"' : '') + '>' + n + '</button>'; }).join('');
  var dn = cleanName($('onbName').value);
  $('onbHello').textContent = dn ? 'Nice to meet you, ' + dn + '.' : 'Friends will see your @' + (P.name || '') + ' until you add one.';
  if (i === 0) setTimeout(function () { try { $('onbName').focus({preventScroll: true}); } catch (e) {} }, 200);
}
function onbSaveLast() {
  var v = $('onbWhen').value, t = v ? new Date(v).getTime() : NaN;
  if (!ONB.rate) { $('onbLMsg').textContent = 'Pick a rating from 1 to 10.'; return false; }
  if (!isFinite(t) || t > Date.now() + 60000) { $('onbLMsg').textContent = 'Pick a time in the past.'; return false; }
  var dur = Math.max(1, Math.min(240, +S.dLen || 10)), st = new Date(t - dur * 60000), en = new Date(t);
  var hm2 = function (d) { return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); };
  E.push({id: Date.now(), t: t, from: hm2(st), to: hm2(en), dur: dur, rate: ONB.rate, rel: true, tags: []}); saveE();
  return true;
}
function onbAddFriend() {
  var n = clean($('onbFr').value), msg = $('onbFrMsg');
  if (!P.name) { msg.textContent = 'Create an account to add friends.'; return; }
  if (!n) { msg.textContent = 'Type their username first.'; return; }
  if (n === P.name) { msg.textContent = "That's you."; return; }
  if (F.indexOf(n) >= 0) { msg.textContent = '@' + n + ' is already your friend.'; return; }
  if (CLOUD) {
    msg.textContent = 'Sending…';
    sb.rpc('send_friend_request', {name: n}).then(function (r) {
      if (r.error) { msg.textContent = 'Something went wrong. Try again.'; return; }
      var m = {not_found: 'No user @' + n + '. Check the spelling.', self: "That's you.", exists: '@' + n + ' is already your friend.', pending: 'Request already sent to @' + n + '.', sent: 'Request sent to @' + n + '. Add another or tap Finish.', accepted: 'You are now friends with @' + n + '.'};
      msg.textContent = m[r.data] || 'Done.'; if (r.data === 'sent' || r.data === 'accepted') $('onbFr').value = '';
      refreshSocial();
    });
    return;
  }
  if (!api.find(n, true)) { msg.textContent = 'No user @' + n + '. Check the spelling.'; return; }
  F.push(n); saveF(); $('onbFr').value = ''; msg.textContent = 'Added @' + n + '. Add another or tap Finish.';
}
$('onbName').addEventListener('input', function () { if (ONB) $('onbHello').textContent = cleanName($('onbName').value) ? 'Nice to meet you, ' + cleanName($('onbName').value) + '.' : 'Friends will see your @' + (P.name || '') + ' until you add one.'; });
$('onbWord').addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('[data-w]') : null; if (!b || !ONB) return; ONB.lw = b.getAttribute('data-w'); $('onbOwn').value = ''; onbShow(); });
$('onbOwn').addEventListener('input', function () { if (!ONB) return; var v = $('onbOwn').value.trim(); ONB.lw = v || 'load'; var cur = $('onbOwn').value; onbShow(); $('onbOwn').value = cur; });
$('onbRate').addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('[data-r]') : null; if (!b || !ONB) return; ONB.rate = +b.getAttribute('data-r'); $('onbLMsg').textContent = ''; onbShow(); });
$('onbFrGo').addEventListener('click', onbAddFriend);
$('onbFr').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); onbAddFriend(); } });
$('onbTank').addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('[data-t]') : null; if (!b || !ONB) return; var v = b.getAttribute('data-t'); if (v === 'c') { ONB.tc = true; onbShow(); setTimeout(function () { $('onbTN').focus(); }, 50); return; } ONB.tc = false; ONB.tank = +v; $('onbTMsg').textContent = ''; onbShow(); });
function onbTCRead() { var n = parseFloat($('onbTN').value), h = Math.round(n * +$('onbTU').value); if (!(h >= 1 && h <= 8760)) { $('onbTMsg').textContent = 'Enter between 1 hour and 365 days.'; return 0; } $('onbTMsg').textContent = ''; ONB.tank = h; return h; }
$('onbTN').addEventListener('input', function () { if (ONB) onbTCRead(); });
$('onbTU').addEventListener('change', function () { if (ONB) onbTCRead(); });
function tankCShow(on, h) { $('tankC').hidden = !on; $('tankC').style.display = on ? 'flex' : 'none'; if (on && h && document.activeElement !== $('tankN')) { var d = h % 24 === 0; $('tankU').value = d ? '24' : '1'; $('tankN').value = d ? h / 24 : h; } }
function tankCSave() { var n = parseFloat($('tankN').value), h = Math.round(n * +$('tankU').value); if (h >= 1 && h <= 8760) { S.tank = h; saveS(); tankShow(); } }
$('tankN').addEventListener('change', tankCSave); $('tankU').addEventListener('change', tankCSave);
$('onbPub').addEventListener('click', function () { if (!ONB) return; ONB.pub = !ONB.pub; onbShow(); });
$('onbBack').addEventListener('click', function () { if (ONB && ONB.i) { ONB.i--; onbShow(); } });
$('onbSkip').addEventListener('click', function () { if (!ONB) return; if (ONB.i >= 4) { onbPubSave(); onbClose(); return; } ONB.i++; onbShow(); });
function onbPubSave() { if (ONB && P.pub !== ONB.pub) { P.pub = ONB.pub; saveP(); } }
$('onbNext').addEventListener('click', function () {
  if (!ONB) return;
  if (ONB.i === 0) { P.dname = cleanName($('onbName').value); S.dname = P.dname; S.pfT = Date.now(); try { localStorage.setItem('creamer:pf:' + uid, JSON.stringify({t: S.pfT, dname: P.dname, pin: P.pin || [], bio: P.bio || ''})); } catch (e) {} saveP(); saveS(); }
  if (ONB.i === 1) { S.lw = lwForms(ONB.lw)[0]; saveS(); lwApply(); }
  if (ONB.i === 2) { if (ONB.tc && !onbTCRead()) return; S.tank = ONB.tank; saveS(); }
  if (ONB.i === 3 && !onbSaveLast()) return;
  if (ONB.i === 4) { onbPubSave(); if (clean($('onbFr').value)) onbAddFriend(); onbClose(); return; }
  ONB.i++; onbShow();
});
maybeWelcome = function () { if (uid && !G.onb && !G.wel && !E.length) onbOpen(); };
setTimeout(function () { try { lwApply(); } catch (e) {} }, 0);

/* word choice in Edit profile */
(function () {
  var f = $('peWordF'); if (!f) return;
  var po = peOpen; peOpen = function () { po.apply(this, arguments); var w = lwForms()[0], known = LW_LIST.some(function (x) { return x[0] === w; }); $('peWord').value = known ? w : 'own'; $('peWordOwn').hidden = known; $('peWordOwn').value = known ? '' : w; };
  $('peWord').addEventListener('change', function () { var own = $('peWord').value === 'own'; $('peWordOwn').hidden = !own; if (own) $('peWordOwn').focus(); });
  $('peSave').addEventListener('click', function () {
    var v = $('peWord').value, w = lwForms(v === 'own' ? ($('peWordOwn').value || 'load') : v)[0];
    if (w !== lwForms()[0]) { S.lw = w; saveS(); setTimeout(function () { flushProf().then(function () { location.reload(); }); }, 400); }
  }, true);
})();

/* ---------- Friends tab (E): circles, live duels, crew, leaderboard ---------- */
var FRSEG = 'w', FRE_K = '';
function durTxt(d) {
  var m = d.mins || (d.days ? d.days * 1440 : d.b && d.a ? Math.round((d.b - d.a) / 60000) : 0);
  if (!m) return '';
  if (m % 1440 === 0) return m / 1440 + (m === 1440 ? ' day' : ' days');
  if (m % 60 === 0) return m / 60 + (m === 60 ? ' hour' : ' hours');
  if (m > 120) return Math.floor(m / 60) + 'h ' + (m % 60) + 'm';
  return m + ' min';
}
function cdTxt(ms) {
  var s = Math.max(0, Math.floor(ms / 1000)), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), x = s % 60, p = function (n) { return (n < 10 ? '0' : '') + n; };
  return (d ? d + 'D ' : '') + p(h) + ':' + p(m) + ':' + p(x);
}
function agoS(t) { var m = Math.max(0, Math.floor((Date.now() - t) / 60000)); return m < 60 ? m + 'm' : m < 1440 ? Math.floor(m / 60) + 'h' : Math.floor(m / 1440) + 'd'; }
function frTank(lv, me, w, h) {
  lv = Math.max(0, Math.min(1, lv || 0)); var r = Math.round(w * .32);
  return '<span class="fqtk' + (me ? ' me' : '') + '" style="width:' + w + 'px;height:' + h + 'px;border-radius:' + r + 'px" role="img" aria-label="Tank ' + Math.round(lv * 100) + '% full"><span class="fqtki" style="border-radius:' + Math.max(2, r - 3) + 'px">' +
    (lv > 0 ? '<span class="fqtkl" style="height:' + (lv * 100).toFixed(1) + '%"><svg class="fwv2" viewBox="0 0 400 16" preserveAspectRatio="none" aria-hidden="true"><path d="M0 9 Q25 2 50 9 T100 9 T150 9 T200 9 T250 9 T300 9 T350 9 T400 9 V16 H0Z"/></svg><svg class="fwv" viewBox="0 0 400 14" preserveAspectRatio="none" aria-hidden="true"><path d="M0 8 Q25 0 50 8 T100 8 T150 8 T200 8 T250 8 T300 8 T350 8 T400 8 V14 H0Z"/></svg>' + (h > 60 ? '<i class="fbub"></i><i class="fbub b2"></i><i class="fbub b3"></i>' : '') + '</span>' : '') +
    '<span class="fqtkg"></span></span></span>';
}
function frName(n) { return nickOf(n) || dispOf(n) || n; }
function frStories(list) {
  if (!list.length) return '';
  return '<div class="fsto" role="list">' + list.map(function (f) {
    var u = f.u, ok = u && !u.priv, l = ok ? lastOf((u.entries || []).filter(function (x) { return x.rel; })) : null, hot = l && Date.now() - l.t < 3 * 3600000;
    return '<button type="button" role="listitem" class="fst' + (hot ? ' hot' : '') + '" data-open="' + esc(f.n) + '"><span class="fstr">' + avatar(f.n) + '</span><b>' + esc(frName(f.n)) + '</b><small>' + (l ? agoS(l.t) : u && u.priv ? 'private' : '—') + '</small></button>';
  }).join('') + '</div>';
}
function frDuelVals(d) {
  var u = api.find(d.f), me = dval(d.st, E, d.a, d.b), th = u && !u.priv ? dval(d.st, u.entries, d.a, d.b) : 0;
  var lead = me > th ? 'You lead by ' + dfmt(d.st, d.st === 'a' ? me - th : me - th) : me < th ? frName(d.f) + ' leads by ' + dfmt(d.st, th - me) : 'All square';
  return {me: me, th: th, lm: tankOf(E), lt: u && !u.priv ? tankOf(u.entries, u.th) : 0, lead: lead};
}
function frDuelBig(d) {
  var v = frDuelVals(d), nm = esc(frName(d.f));
  return '<div class="fduel"><div class="fdtop"><span class="fdlive"><i></i>Live duel</span><span class="fdst">' + esc(DS[d.st][0]) + '</span></div>' +
    '<div class="fdend"><span>Ends in</span><b data-end="' + d.b + '">' + cdTxt(d.b - Date.now()) + '</b></div>' +
    '<div class="fdrow"><div class="fdside">' + frTank(v.lm, true, 92, 142) + '<b>You</b><small>Tank ' + Math.floor(v.lm * 100) + '%</small></div>' +
    '<div class="fdmid"><div class="fdsc">' + dfmt(d.st, v.me) + '<i>:</i>' + dfmt(d.st, v.th) + '</div><span class="fdvs">VS</span></div>' +
    '<div class="fdside">' + frTank(v.lt, false, 92, 142) + '<b>' + nm + '</b><small>Tank ' + Math.floor(v.lt * 100) + '%</small></div></div><p class="fdlead">' + esc(v.lead) + '</p></div>';
}
function frDuelSlim(d) {
  var v = frDuelVals(d);
  return '<div class="fdslim"><span class="fdt2">' + frTank(v.lm, true, 24, 40) + frTank(v.lt, false, 24, 40) + '</span><span class="fdtx"><b>You vs ' + esc(frName(d.f)) + ' <small>· ' + esc(DS[d.st][0]) + '</small></b><small>' + esc(v.lead) + ' · <span data-end="' + d.b + '">' + cdTxt(d.b - Date.now()) + '</span></small></span><b class="fdsc2">' + dfmt(d.st, v.me) + ':' + dfmt(d.st, v.th) + '</b></div>';
}
function frDuelPend(d) {
  var nm = esc(frName(d.f)), what = esc(DS[d.st][0]) + ' · ' + esc(durTxt(d));
  if (d.pend === 'in') return '<div class="fdslim fdin"><span class="fdtx"><b>' + nm + ' challenges you</b><small>' + what + '</small></span><span class="fdbt"><button type="button" class="go" data-da="' + d.cid + '">Accept</button><button type="button" data-dd="' + d.cid + '">Decline</button></span></div>';
  return '<div class="fdslim"><span class="fdtx"><b>Waiting for ' + nm + '</b><small>' + what + ' · they need to accept</small></span><span class="fdbt"><button type="button" data-dc="' + d.cid + '">Cancel</button></span></div>';
}
function frLB(list) {
  var now = Date.now(), wd0 = new Date(now); wd0.setHours(0, 0, 0, 0); wd0.setDate(wd0.getDate() - (wd0.getDay() + 6) % 7); var ws = wd0.getTime(), rows = [];
  var add = function (n, es, me, priv, th) {
    var rel = (es || []).filter(function (x) { return x.rel; }), l = lastOf(rel);
    rows.push({n: n, me: me, priv: priv, l: l, wk: rel.filter(function (x) { return x.t >= ws; }).length, all: rel.length, lv: priv ? 0 : tankOf(es, th)});
  };
  add(P.name || 'you', E, true, false);
  list.forEach(function (f) { var u = f.u; if (!u) return; add(f.n, u.entries, false, !!u.priv, u.th); });
  var key = FRSEG === 'w' ? 'wk' : FRSEG === 'a' ? 'all' : 'lv';
  rows.sort(function (a, b) { return (a.priv - b.priv) || (b[key] - a[key]) || ((b.l ? b.l.t : 0) - (a.l ? a.l.t : 0)); });
  var inDuel = {}; (G.du || []).forEach(function (d) { if (!d.done && !d.pend) inDuel[d.f] = 1; });
  var w = lwForms(), seg = '<div class="fseg" role="group" aria-label="Sort friends">' + [['w', 'This week'], ['a', 'All time'], ['t', 'Full tanks']].map(function (s) { return '<button type="button" data-seg="' + s[0] + '" aria-pressed="' + (FRSEG === s[0]) + '">' + s[1] + '</button>'; }).join('') + '</div>';
  var rk = 0;
  return seg + '<div class="flb">' + rows.map(function (r) {
    if (!r.priv) rk++;
    var sub = r.priv ? 'Keeps stats private' : (r.l ? 'Last one ' + sinceLabel(r.l.t, false).split(' ').slice(0, 2).join(' ') + ' ago' : 'No ' + w[1] + ' yet') + ' · ' + (FRSEG === 'a' ? r.all + ' total' : r.wk + ' this week');
    var nm = r.me ? 'You' : esc(frName(r.n)), un = r.me ? (P.dname ? esc(cleanName(P.dname)) : '') : ((nickOf(r.n) || dispOf(r.n)) ? '@' + esc(r.n) : '');
    var tk = r.priv ? '<span class="fqtk lock" style="width:40px;height:64px;border-radius:13px" aria-label="Private"></span>' : frTank(r.lv, r.me, 40, 64);
    var tag = !r.me && inDuel[r.n] ? '<span class="ftag">In a duel</span>' : r.lv >= 1 && !r.priv ? '<span class="ftag w">Full tank</span>' : '';
    var nb = !r.me && !r.priv && canNudge(r.n) ? '<button type="button" class="fnb" data-nudge="' + esc(r.n) + '">Nudge</button>' : '';
    return '<div class="flr' + (r.me ? ' me' : '') + '"' + (r.me ? '' : ' data-open="' + esc(r.n) + '" role="button" tabindex="0"') + '><span class="flk">' + (r.priv ? '' : rk) + '</span>' + tk + '<span class="flt"><b>' + nm + (un ? ' <small>' + un + '</small>' : '') + '</b><small>' + esc(sub) + '</small>' + tag + '</span>' + nb + '</div>';
  }).join('') + '</div>';
}
function frE() {
  var box = $('frE'); if (!box || !uid || !G) return;
  var list = friendSort(), du = (G.du || []).filter(function (d) { return !d.done; }), act = du.filter(function (d) { return !d.pend; }), pend = du.filter(function (d) { return d.pend; });
  var key = [FRSEG, F.join(','), JSON.stringify(du.map(function (d) { var v = d.pend ? 0 : frDuelVals(d); return [d.cid || d.id, d.pend, v.me, v.th, Math.floor((v.lm || 0) * 50), Math.floor((v.lt || 0) * 50)]; })), list.map(function (f) { var u = f.u; return f.n + (u && !u.priv ? (u.entries || []).length + ':' + Math.floor(tankOf(u.entries, u.th) * 30) : 'p'); }).join(','), E.length, Math.floor(tankOf(E) * 30), $('ctCr').textContent, $('ctCrS').textContent, $('ctLg').textContent, P.dname || ''].join('|');
  key += '|' + lnKey(); if (key === FRE_K) return; FRE_K = key;
  if (!list.length) { box.innerHTML = ''; return; }
  var h = frStories(list);
  h += lnSection(act, pend);
  h += '<div class="fsec"><span>Leaderboard</span><small>Tap a friend to open</small></div>' + frLB(list);
  box.innerHTML = h;
}
(function () {
  var rf = renderFriendLists; renderFriendLists = function () { var r = rf.apply(this, arguments); try { frE(); } catch (e) { console.warn(e); } return r; };
  var rc = renderCompete; renderCompete = function () { var r = rc.apply(this, arguments); try { frE(); } catch (e) { console.warn(e); } return r; };
})();
$('frE').addEventListener('click', function (e) {
  var t = e.target.closest ? e.target : null; if (!t) return;
  var b;
  if ((b = t.closest('[data-seg]'))) { FRSEG = b.getAttribute('data-seg'); FRE_K = ''; frE(); return; }
  if ((b = t.closest('[data-nudge]'))) return;
  if ((b = t.closest('[data-da],[data-dd],[data-dc]'))) {
    if (!CLOUD) return;
    var da = b.getAttribute('data-da'), dd = b.getAttribute('data-dd'), dc = b.getAttribute('data-dc'), done = function () { return refreshSocial().then(render); };
    if (da) sb.rpc('respond_duel', {duel_id: +da, accept: true}).then(done);
    else if (dd) sb.rpc('respond_duel', {duel_id: +dd, accept: false}).then(done);
    else if (dc) { MINEC[dc] = 1; sb.rpc('cancel_duel', {duel_id: +dc}).then(done); }
    return;
  }
  if ((b = t.closest('[data-open]'))) { openF = b.getAttribute('data-open'); fMoreOn = false; fAllOn = false; renderFriendView(); window.scrollTo(0, 0); }
});
$('frE').addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.getAttribute && e.target.getAttribute('data-open') && e.target.classList.contains('flr')) { e.preventDefault(); e.target.click(); } });
setInterval(function () {
  if ($('friendsView').hidden) return;
  var els = document.querySelectorAll('#frE [data-end]'), now = Date.now();
  for (var i = 0; i < els.length; i++) els[i].textContent = cdTxt(+els[i].getAttribute('data-end') - now);
}, 1000);
/* ---------- custom duel length ---------- */
function duMins() {
  var v = $('duD').value;
  if (v !== 'custom') return +v;
  var n = parseFloat($('duN').value), m = Math.round(n * +$('duU').value);
  return m >= 5 && m <= 43200 ? m : 0;
}
$('duD').addEventListener('change', function () { var c = $('duD').value === 'custom'; $('duDC').hidden = !c; $('duDC').style.display = c ? 'flex' : 'none'; if (c) setTimeout(function () { $('duN').focus(); }, 50); });
/* ---------- Edit a past session ---------- */
var ED = null;
function edOpen(id) {
  var x = E.filter(function (q) { return String(q.id) === String(id); })[0]; if (!x) return;
  ED = {id: x.id, rate: x.rate, rel: !!x.rel, tags: (x.tags || []).slice()};
  var st = new Date(x.t - x.dur * 60000);
  $('edStart').value = new Date(st.getTime() - st.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  $('edDur').value = x.dur; $('edMsg').textContent = ''; $('edDel').textContent = 'Delete this session'; ED.arm = false;
  edDraw(); $('edOv').hidden = false; document.documentElement.classList.add('awlock');
}
function edClose() { $('edOv').hidden = true; document.documentElement.classList.remove('awlock'); ED = null; }
function edDraw() {
  $('edRate').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) { return '<button type="button" data-r="' + n + '" aria-pressed="' + (ED.rate === n) + '"' + (ED.rate === n ? ' class="on"' : '') + '>' + n + '</button>'; }).join('');
  Array.prototype.forEach.call($('edRel').children, function (b) { b.setAttribute('aria-pressed', String((b.getAttribute('data-v') === '1') === ED.rel)); });
}
$('edRate').addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('[data-r]') : null; if (!b || !ED) return; ED.rate = +b.getAttribute('data-r'); edDraw(); });
$('edRel').addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('[data-v]') : null; if (!b || !ED) return; ED.rel = b.getAttribute('data-v') === '1'; edDraw(); });
$('edX').addEventListener('click', edClose);
$('edDel').addEventListener('click', function () {
  if (!ED) return;
  if (!ED.arm) { ED.arm = true; $('edDel').textContent = 'Tap again to delete'; return; }
  var id = String(ED.id); E = E.filter(function (q) { return String(q.id) !== id; }); saveE(); edClose(); render(); toast('Session deleted');
});
$('edSave').addEventListener('click', function () {
  if (!ED) return;
  var st = new Date($('edStart').value).getTime(), dur = Math.round(+$('edDur').value);
  if (!isFinite(st)) { $('edMsg').textContent = 'Pick when it started.'; return; }
  if (!(dur >= 1 && dur <= 600)) { $('edMsg').textContent = 'Length must be between 1 and 600 minutes.'; return; }
  var t = st + dur * 60000; if (t > Date.now() + 60000) { $('edMsg').textContent = 'It can not end in the future.'; return; }
  var hm = function (d) { return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); };
  var id = String(ED.id), nx = {id: Date.now(), t: t, from: hm(new Date(st)), to: hm(new Date(t)), dur: dur, rate: ED.rate, rel: ED.rel, tags: ED.tags};
  E = E.filter(function (q) { return String(q.id) !== id; }); E.push(nx); saveE(); edClose(); render(); toast('Session updated');
});
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('edOv').hidden) edClose(); });
function edClick(e) { var b = e.target.closest ? e.target.closest('[data-edit]') : null; if (!b) return; e.stopPropagation(); edOpen(b.getAttribute('data-edit')); }
$('hist').addEventListener('click', edClick, true);
$('enList').addEventListener('click', edClick, true);
/* ---------- Log sheet (L) ---------- */
var LG = {custom: false, edit: null, arm: false}, LGL = [5, 10, 20, 30, 45], LGMO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function lgDay(d) { var a = new Date(); a.setHours(0, 0, 0, 0); var b = new Date(d); b.setHours(0, 0, 0, 0); var df = Math.round((a - b) / 864e5); return df === 0 ? 'Today' : df === 1 ? 'Yesterday' : d.getDate() + ' ' + LGMO[d.getMonth()]; }
function lgDraw() {
  if (!$('lgN')) return;
  var v = +$('rt').value || 0, s = span();
  $('lgN').textContent = v || '?';
  Array.prototype.forEach.call($('rtG').children, function (b) { b.classList.toggle('f', +b.getAttribute('data-r') <= v); });
  $('lgSum').textContent = s.err ? 'Set when it happened below' : lgDay(s.fr) + ' ' + hm(s.fr) + ' to ' + hm(s.to) + ' · ' + fmtMin(s.dur);
  var es = LG.edit ? E.filter(function (x) { return String(x.id) !== String(LG.edit); }) : E, cur = tankOf(es);
  $('lgTk').innerHTML = frTank(relV ? 0 : cur, true, 70, 112);
  $('lgTkT').textContent = relV ? 'Tank empties' : 'Tank stays ' + Math.floor(cur * 100) + '%';
  var m = s.err ? 0 : s.dur;
  Array.prototype.forEach.call($('lgLen').children, function (b) { var bm = b.getAttribute('data-m'); b.setAttribute('aria-pressed', String(bm === 'c' ? LG.custom : !LG.custom && +bm === m)); });
  $('lgEnd').hidden = !LG.custom;
}
(function () {
  var o1 = rtSet; rtSet = function () { o1.apply(this, arguments); lgDraw(); };
  var o2 = setRel; setRel = function () { o2.apply(this, arguments); lgDraw(); };
  var o3 = showDur; showDur = function () {
    o3.apply(this, arguments); var s = span();
    if (!s.err) { $('durV').textContent = ''; if (LGL.indexOf(s.dur) < 0) LG.custom = true; }
    lgDraw();
  };
  var o4 = openM; openM = function () { o4.apply(this, arguments); lgAfterOpen(); };
  var o5 = closeM; closeM = function () { o5.apply(this, arguments); lgAfterClose(); };
  $('add').addEventListener('click', lgAfterOpen);
  $('cancel').addEventListener('click', lgAfterClose);
  var o6 = renderTagBox; renderTagBox = function () { o6.apply(this, arguments); $('tagLab').hidden = false; $('tagNone').hidden = true; };
})();
function lgAfterOpen() {
  LG.edit = null; LG.arm = false; var s = span(); LG.custom = !s.err && LGL.indexOf(s.dur) < 0;
  $('mt').textContent = 'Log a load'; $('lgDel').hidden = true; $('lgTagIn').hidden = true; showDur(); lvShow();
}
function lgAfterClose() { LG.edit = null; lvShow(); setTimeout(lvShow, 260); }
function lgStart() { var d = ($('td').value || '').split('-'), t = ($('tf').value || '').split(':'); if (d.length < 3 || t.length < 2) return null; var x = new Date(+d[0], +d[1] - 1, +d[2], +t[0], +t[1], 0, 0); return isNaN(x) ? null : x; }
function lgSetSpan(a, b) { $('td').value = ymd(a); $('tf').value = hm(a); $('te').value = ymd(b); $('tt').value = hm(b); }
function lgLenSet(m) {
  var a = lgStart() || new Date(Date.now() - m * 60000), b = new Date(a.getTime() + m * 60000), now = Date.now();
  if (b.getTime() > now) { b = new Date(now); a = new Date(now - m * 60000); }
  lgSetSpan(a, b); showDur();
}
$('lgLen').addEventListener('click', function (e) {
  var b = e.target.closest ? e.target.closest('[data-m]') : null; if (!b) return;
  var m = b.getAttribute('data-m');
  if (m === 'c') { LG.custom = true; lgDraw(); setTimeout(function () { $('tt').focus(); }, 30); return; }
  LG.custom = false; lgLenSet(+m); buzz([8]);
});
['td', 'tf'].forEach(function (k) { $(k).addEventListener('input', function () { if (LG.custom) return; var s = span(), m = 0; Array.prototype.forEach.call($('lgLen').children, function (b) { if (b.getAttribute('aria-pressed') === 'true') m = +b.getAttribute('data-m'); }); var a = lgStart(); if (!a || !m) return; var b = new Date(a.getTime() + m * 60000); $('te').value = ymd(b); $('tt').value = hm(b); showDur(); }); });
$('lgTagAdd').addEventListener('click', function () { var w = $('lgTagIn'); w.hidden = !w.hidden; if (!w.hidden) setTimeout(function () { $('lgTagT').focus(); }, 30); });
function lgTagGo() {
  var t = ($('lgTagT').value || '').trim().replace(/\s+/g, ' ').slice(0, 24); if (!t) return;
  S.tags = S.tags || []; if (S.tags.indexOf(t) < 0) { S.tags.push(t); saveS(); }
  if (selTags.indexOf(t) < 0) selTags.push(t);
  $('lgTagT').value = ''; $('lgTagIn').hidden = true; renderTagBox(); if (typeof renderSettings === 'function') try { renderSettings(); } catch (e) {}
}
$('lgTagGo').addEventListener('click', lgTagGo);
$('lgTagT').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); lgTagGo(); } });
/* edit a past session in the same sheet */
edOpen = function (id) {
  var x = E.filter(function (q) { return String(q.id) === String(id); })[0]; if (!x) return;
  openM(); LG.edit = x.id; LG.custom = LGL.indexOf(x.dur) < 0;
  lgSetSpan(new Date(x.t - x.dur * 60000), new Date(x.t));
  rtSet(String(x.rate)); setRel(!!x.rel); selTags = (x.tags || []).slice(); renderTagBox();
  $('mt').textContent = 'Edit session'; $('lgDel').hidden = false; $('lgDel').textContent = 'Delete this session'; showDur();
};
$('save').addEventListener('click', function (e) {
  if (!LG.edit) return;
  e.stopImmediatePropagation();
  if (!$('rt').value) { $('rtErr').hidden = false; return; }
  var s = span(); showDur(); if (!s || s.err) { $('durV').textContent = s.err || ''; LG.custom = true; lgDraw(); return; }
  var id = String(LG.edit), nx = {id: Date.now(), t: s.to.getTime(), from: hm(s.fr), to: hm(s.to), dur: s.dur, rate: +$('rt').value, rel: relV, tags: selTags.filter(function (t) { return (S.tags || []).indexOf(t) >= 0; })};
  E = E.filter(function (q) { return String(q.id) !== id; }); E.push(nx); saveE(); closeM(); render(); try { tankShow(); } catch (er) {} toast('Session updated');
}, true);
$('lgDel').addEventListener('click', function () {
  if (!LG.edit) return;
  if (!LG.arm) { LG.arm = true; $('lgDel').textContent = 'Tap again to delete'; return; }
  var id = String(LG.edit); E = E.filter(function (q) { return String(q.id) !== id; }); saveE(); closeM(); render(); try { tankShow(); } catch (er) {} toast('Session deleted');
});

/* ---------- Live session (N): full screen, or a bar above the menu ---------- */
function lvMini() { try { return localStorage.getItem(ukey('runMini')) === '1'; } catch (e) { return false; } }
function lvMiniSet(v) { try { localStorage.setItem(ukey('runMini'), v ? '1' : '0'); } catch (e) {} }
var LVA = false;
function lvShow() {
  var t = uid ? runGet() : 0, ov = $('ov'), sheet = !ov.hidden && !ov.classList.contains('out');
  var full = !!t && !sheet && !lvMini(), mini = !!t && !sheet && !full;
  $('lvOv').hidden = !full; $('lvBar').hidden = !mini;
  var h = document.documentElement; h.classList.toggle('lvmini', mini); h.classList.toggle('lvfull', full);
  if (mini) { var tb = document.querySelector('.tabs'); $('lvBar').style.bottom = ((tb && !tb.hidden ? tb.offsetHeight : 0) + 10) + 'px'; }
  if (!full) { LVA = false; $('lvCan').textContent = 'Cancel session'; }
  if (t) $('lvSt').textContent = 'Started ' + hm(new Date(t));
  lvTick();
}
function lvTick() {
  var t = uid ? runGet() : 0, g = $('runGo');
  if (!t) { if (g && g._lv) { g._lv = 0; g.querySelector('.hb1').innerHTML = '<i class="livedot" aria-hidden="true"></i>Start now'; g.querySelector('.hb2').textContent = 'counts live'; g.setAttribute('aria-label', 'Start now, counts live'); } return; }
  var s = runFmt(Date.now() - t); $('lvT').textContent = s; $('lvBT').textContent = s;
  if (g) { g.hidden = false; if (!g._lv) { g._lv = 1; g.querySelector('.hb1').innerHTML = '<i class="livedot" aria-hidden="true"></i>Live'; g.setAttribute('aria-label', 'Open live session'); } g.querySelector('.hb2').textContent = s; }
}
setInterval(lvTick, 1000);
(function () { var o = runShow; runShow = function () { o.apply(this, arguments); var ha = $('runBox').parentNode; ha.classList.remove('running'); lvShow(); }; })();
$('runGo').addEventListener('click', function (e) {
  if (runGet()) { e.stopImmediatePropagation(); lvMiniSet(false); lvShow(); return; }
  lvMiniSet(false);
}, true);
$('lvMin').addEventListener('click', function () { lvMiniSet(true); lvShow(); });
$('lvOpen').addEventListener('click', function () { lvMiniSet(false); lvShow(); });
function lvStop() { lvMiniSet(true); $('runStop').click(); lvShow(); }
$('lvStop').addEventListener('click', lvStop);
$('lvBStop').addEventListener('click', lvStop);
$('lvCan').addEventListener('click', function () {
  if (!LVA) { LVA = true; $('lvCan').textContent = 'Tap again to cancel'; return; }
  LVA = false; runSet(0); toast('Session cancelled');
});
(function () {
  var y0 = null, ov = $('lvOv');
  ov.addEventListener('pointerdown', function (e) { y0 = e.target.closest('button') ? null : e.clientY; });
  ov.addEventListener('pointerup', function (e) { if (y0 !== null && e.clientY - y0 > 80) { lvMiniSet(true); lvShow(); } y0 = null; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !ov.hidden) { lvMiniSet(true); lvShow(); } });
  window.addEventListener('resize', function () { if (!$('lvBar').hidden) lvShow(); });
})();

/* ---------- Duel sheet (H) ---------- */
var DUSD = {n: 'Every session counts', l: 'Only released ones count', m: 'Total time logged', a: 'Needs 3+ sessions each', d: 'Days with at least one session'};
function duPub() { return F.filter(function (f) { var u = api.find(f); return u && !u.priv; }); }
function duDraw() {
  if (!$('duQ')) return;
  var pub = duPub(), f = $('duF').value, u = f ? api.find(f) : null, q = clean($('duQ').value || '');
  var me = frTank(tankOf(E), true, 86, 134), th = u && !u.priv ? frTank(tankOf(u.entries, u.th), false, 86, 134) : '<span class="fqtk lock" style="width:86px;height:134px;border-radius:27px" role="img" aria-label="No opponent yet"></span>';
  var mins = duMins(), sv = $('duS').value, st = $('duS').options[$('duS').selectedIndex];
  $('duPost').innerHTML = '<div class="dupg"><div>' + me + '<b>You</b></div><div>' + th + '<b>' + (f ? esc(frName(f)) : 'Who?') + '</b></div></div><span class="duvs">VS</span><div class="duline">' + esc(st ? st.text : '') + ' · ' + (mins ? esc(durTxt({mins: mins})) : 'pick a length') + '</div>';
  var list = pub.filter(function (n) { return !q || n.indexOf(q) >= 0 || String(frName(n)).toLowerCase().indexOf(q) >= 0; });
  list = list.slice(0, 8);
  $('duSug').innerHTML = list.map(function (n) { var dn = frName(n); return '<button type="button" data-du="' + esc(n) + '" aria-pressed="' + (n === f) + '"><i>' + esc(String(dn).charAt(0).toUpperCase()) + '</i>' + esc(dn) + (dn !== n ? ' <small>@' + esc(n) + '</small>' : '') + '</button>'; }).join('');
  $('duNone').hidden = !(q && !list.length);
  $('duNone').textContent = pub.length ? 'No friend with public stats matches @' + q + '.' : 'No friends with public stats yet.';
  $('duSt').innerHTML = Array.prototype.map.call($('duS').options, function (o) { return '<button type="button" role="radio" data-s="' + o.value + '" aria-checked="' + (o.value === sv) + '"><i></i><span><b>' + esc(o.text) + '</b><small>' + (DUSD[o.value] || '') + '</small></span></button>'; }).join('');
  var dv = $('duD').value;
  $('duLen').innerHTML = Array.prototype.map.call($('duD').options, function (o) { return '<button type="button" data-l="' + o.value + '" aria-pressed="' + (o.value === dv) + '">' + esc(o.text) + '</button>'; }).join('');
}
$('duQ').addEventListener('input', function () { var q = clean($('duQ').value), pub = duPub(); $('duF').value = pub.indexOf(q) >= 0 ? q : ''; $('duMsg').textContent = ''; duDraw(); });
$('duSug').addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('[data-du]') : null; if (!b) return; var n = b.getAttribute('data-du'); $('duF').value = n; $('duQ').value = n; $('duMsg').textContent = ''; duDraw(); buzz([8]); });
$('duSt').addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('[data-s]') : null; if (!b) return; $('duS').value = b.getAttribute('data-s'); duDraw(); });
$('duLen').addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('[data-l]') : null; if (!b) return; $('duD').value = b.getAttribute('data-l'); $('duD').dispatchEvent(new Event('change', {bubbles: true})); duDraw(); });
['duN', 'duU'].forEach(function (k) { $(k).addEventListener('input', duDraw); $(k).addEventListener('change', duDraw); });
$('duGo').addEventListener('click', function (e) {
  var q = clean($('duQ').value || ''), sel = $('duF');
  if (!sel.value && q) {
    if (!CLOUD) { e.stopImmediatePropagation(); $('duMsg').textContent = '@' + q + ' is not in your friends with public stats. Add them as a friend first.'; return; }
    var o = document.createElement('option'); o.value = q; o.textContent = q; sel.appendChild(o); sel.value = q;
  }
  if (!sel.value) { e.stopImmediatePropagation(); $('duMsg').textContent = 'Type a username first.'; $('duQ').focus(); }
}, true);
chipAll = function () { ['crGoal', 'crInv', 'crGoalSet'].forEach(chipify); };
(function () {
  var o = renderDuels; renderDuels = function () { o.apply(this, arguments); duDraw(); };
  var c = cmpOpen; cmpOpen = function (id, who) {
    c.apply(this, arguments);
    if (id === 'duCard') { if (who) { $('duF').value = who; $('duQ').value = who; } else { $('duF').value = ''; $('duQ').value = ''; } $('duMsg').textContent = ''; duDraw(); }
  };
})();
try { lvShow(); } catch (e) {}
/* ---------- Crew tanks v3: up to 3 live tanks, archive of filled ones ---------- */
var CX = {q: '', mem: [], unit: 'l', gi: 2, dl: 0, addQ: '', addOpen: false, kick: '', need: false, sel: 'new', pick: false, from: ''};
var CREWS = {ok: true, inv: [], list: []}, CXDONE = {};
var CXG = [10, 25, 50, 100], CXGM = [60, 300, 600, 1200], CXDL = [[0, 'None'], [7, '1 week'], [14, '2 weeks'], [30, '1 month'], ['c', 'Pick']];
var CXU = {l: ['Loads', 'loads', 'load'], n: ['Sessions', 'sessions', 'session'], m: ['Minutes', 'minutes', 'minute']};
function cxCount(es, unit, a, b) { var s = 0; (es || []).forEach(function (x) { if (x.t < a || (b && x.t > b)) return; if (unit === 'l') { if (x.rel) s++; } else if (unit === 'm') s += +x.dur || 0; else s++; }); return s; }
function cxFmt(v, unit) { return unit === 'm' ? (v >= 60 ? Math.floor(v / 60) + 'h' + (v % 60 ? ' ' + (v % 60) + 'm' : '') : v + 'm') : String(v); }
function cxUnitTxt(unit, v) { var u = CXU[unit] || CXU.n; return v === 1 ? u[2] : u[1]; }
function cxEnd(c) { var e = 0; if (c.dl) e = c.dl; if (c.done && (!e || c.done < e)) e = c.done; return e; }
function cxMine(c) { var me = (c.members || []).filter(function (m) { return m.me; })[0]; return cxCount(E, c.unit, Math.max(c.st || 0, me ? me.j || 0 : 0), cxEnd(c)); }
function cxIn(c) { return (c.members || []).filter(function (m) { return m.st === 'in'; }); }
function cxTot(c) { return cxIn(c).reduce(function (s, m) { return s + (m.me ? cxMine(c) : m.c); }, 0); }
function cxSt(c) { var tot = cxTot(c), full = tot >= c.goal, over = !full && !!c.dl && Date.now() > c.dl; return {tot: tot, full: full || !!c.filled, over: over || (!!c.done && !c.filled && tot < c.goal), live: !full && !over && !c.done && !c.filled}; }
function cxLive() { return CREWS.list.filter(function (c) { return cxSt(c).live; }); }
function cxArch() { return CREWS.list.filter(function (c) { return !cxSt(c).live; }).sort(function (a, b) { return (b.done || b.dl || b.st) - (a.done || a.dl || a.st); }); }
function cxById(id) { return CREWS.list.filter(function (c) { return String(c.id) === String(id); })[0]; }
function cxSync() { var a = cxLive()[0]; CREW = a ? Object.assign({ok: CREWS.ok, inv: CREWS.inv}, a) : {ok: CREWS.ok, inv: CREWS.inv}; }
function cxDemoAll() {
  var a = null; try { a = JSON.parse(localStorage.getItem(ukey('crews')) || 'null'); } catch (e) {}
  if (!a) { a = []; var d = crewDemoGet(); if (d) { if (!d.unit) { d.unit = 'n'; d.st = crewWeek().a; } d.id = d.id || Date.now(); a.push(d); } cxDemoPut(a); crewDemoPut(null); }
  return a;
}
function cxDemoPut(a) { try { localStorage.setItem(ukey('crews'), JSON.stringify(a)); } catch (e) {} }
function cxDemoEdit(id, f) { var a = cxDemoAll(); a.forEach(function (d) { if (String(d.id) === String(id)) f(d); }); cxDemoPut(a.filter(function (d) { return !d.gone; })); }
crewLoad = async function () {
  if (!uid) return;
  crewAt = Date.now();
  if (!CLOUD) {
    CREWS = {ok: true, inv: [], list: cxDemoAll().map(function (d) {
      return {id: d.id, name: d.name, desc: d.desc || '', unit: d.unit, goal: d.goal, dl: d.dl || 0, st: d.st, done: d.done || 0, filled: !!d.filled, mine: true,
        members: [{n: P.name || 'you', me: true, st: 'in', c: 0, j: d.st}].concat((d.members || []).filter(function (n) { return api.find(n); }).map(function (n) {
          var u = api.find(n); return {n: n, me: false, st: 'in', j: d.st, c: u && !u.priv ? cxCount(u.entries, d.unit, d.st, cxEnd({dl: d.dl, done: d.done})) : 0};
        }))};
    })};
    cxSync(); return;
  }
  try {
    var r = await sb.rpc('my_crews3'); if (r.error) { CX.need = true; throw r.error; }
    CX.need = false;
    var iv = await sb.rpc('my_crew_invites'); if (iv.error) throw iv.error;
    var by = {}, order = [];
    (r.data || []).forEach(function (x) {
      var c = by[x.crew_id];
      if (!c) { c = by[x.crew_id] = {id: x.crew_id, name: x.name, desc: x.descr || '', unit: x.unit || 'n', goal: x.goal, dl: x.deadline ? new Date(x.deadline).getTime() : 0, st: new Date(x.started_at).getTime(), done: x.done_at ? new Date(x.done_at).getTime() : 0, filled: !!x.filled, mine: x.owner_me, members: []}; order.push(c); }
      if (x.display_name) { try { DNC[x.username] = x.display_name; } catch (e) {} }
      c.members.push({n: x.username, dn: x.display_name || '', me: x.is_me, st: x.status, c: x.cnt, j: x.joined_at ? new Date(x.joined_at).getTime() : c.st});
    });
    CREWS = {ok: true, inv: (iv.data || []).map(function (x) { return {id: x.crew_id, name: x.name, from: x.from_name, cnt: x.members}; }), list: order};
  } catch (e) { CREWS = {ok: false, inv: [], list: []}; }
  cxSync();
};
crewMembersIn = function () { return CREW && CREW.members ? cxIn(CREW) : []; };
crewTotal = function (c) { c = c || CREW; return c && c.members ? cxTot(c) : 0; };
myWeekCount = function () { return CREW && CREW.members ? cxMine(CREW) : 0; };
function cxState(c) { return cxSt(c || CREW); }
crewCheck = function () {
  if (!CREWS.list.length) return;
  G.crin = 1; G.crdone = G.crdone || {}; var hit = false;
  CREWS.list.forEach(function (c) {
    var s = cxSt(c), key = 'c' + c.id + ':' + c.name;
    if (CLOUD && !c.done && (s.full || s.over) && !CXDONE[c.id]) { CXDONE[c.id] = 1; sb.rpc('crew_done', {p_crew: c.id}).then(function () {}, function () {}); }
    if (!CLOUD && !c.done && (s.full || s.over)) cxDemoEdit(c.id, function (d) { d.done = Date.now(); d.filled = s.full; });
    if (s.full && !G.crdone[key]) {
      G.crdone[key] = 1; G.crw = (G.crw || 0) + 1; G.pas = G.pas || {}; G.pas.init = 1; saveG(); hit = true;
      paAdd('c', c.name || 'Your crew', Date.now(), {goal: c.goal, unit: c.unit});
      notify({id: 'crew:' + key, title: 'Crew tank is full!', text: c.name + ' hit ' + cxFmt(c.goal, c.unit) + ' ' + cxUnitTxt(c.unit, c.goal) + '. Everyone gets the ' + c.name + ' award.', go: function () { lnOpenCrew(c.id); }});
    }
  });
  if (hit) { toast('Crew tank full!'); splash('save'); wet('big'); buzz([30, 40, 30, 40, 80]); }
  return hit;
};
function cxPool() { return F.slice(); }
function cxName(n) { var d = (typeof frName === 'function' ? frName(n) : n) || n; return String(d); }
function cxAv(n, s) { var d = cxName(n); return '<i class="cxav" style="width:' + s + 'px;height:' + s + 'px;font-size:' + Math.round(s * .52) + 'px">' + esc(d.charAt(0).toUpperCase()) + '</i>'; }
function cxTank(lv, w, h, big, small) { return '<div class="cxtk">' + frTank(lv, true, w, h) + '<div class="cxtkl"><b>' + big + '</b><span>' + small + '</span></div></div>'; }
function cxSugs(q, taken) {
  q = clean(q || ''); var pool = cxPool(), out = pool.filter(function (n) { return taken.indexOf(n) < 0 && n !== P.name && (!q || n.indexOf(q) >= 0 || cxName(n).toLowerCase().indexOf(q) >= 0); }).slice(0, 8);
  var h = out.map(function (n) { var d = cxName(n); return '<button type="button" data-cxadd="' + esc(n) + '">' + cxAv(n, 32) + '+ ' + esc(d) + (d !== n ? ' <small>@' + esc(n) + '</small>' : '') + '</button>'; }).join('');
  if (q.length >= 3 && out.indexOf(q) < 0 && taken.indexOf(q) < 0 && q !== P.name) h = '<button type="button" class="cxdash" data-cxadd="' + esc(q) + '">Add @' + esc(q) + '</button>' + h;
  return h;
}
function cxGoals() { return CX.unit === 'm' ? CXGM : CXG; }
function cxGoalVal() { if (CX.gi === 4) { var v = Math.round(+($('cxGoalN') || {}).value || +CX.gn || 0); return v >= 1 && v <= 100000 ? v : 0; } return cxGoals()[CX.gi]; }
function cxDlVal() { var d = CXDL[CX.dl] ? CXDL[CX.dl][0] : 0; if (d === 'c') { var v = ($('cxDlD') || {}).value || CX.dld; if (!v) return -1; var t = new Date(v + 'T23:59:00').getTime(); return t > Date.now() ? t : -1; } return d ? Date.now() + d * 864e5 : 0; }
function cxInvHtml() {
  return (CREWS.inv || []).map(function (x) {
    return '<div class="cxinv"><div><b>' + esc(x.name) + '</b><span>' + (x.from ? esc(cxName(x.from)) + ' invited you' : 'You are invited') + ' · ' + x.cnt + (x.cnt === 1 ? ' member' : ' members') + '</span></div><div class="cxinvb"><button type="button" class="cxjoin" data-cra="' + x.id + '">Join</button><button type="button" data-crd="' + x.id + '">Decline</button></div></div>';
  }).join('');
}
function cxNew() {
  var name = CX.name || '', g = cxGoalVal(), ul = CXU[CX.unit][1], full3 = cxLive().length >= 3;
  var h = cxInvHtml() + '<h2 class="cxh">Start a crew tank</h2>' +
    (full3 ? '<p class="cxmsg">You are in 3 live tanks. Fill one or leave one to start another.</p>' : '') +
    '<div class="cxpost"><span id="cxTkN">' + cxTank(0, 150, 210, '0<em>/' + esc(g ? cxFmt(g, CX.unit) : '?') + '</em>', ul) + '</span><div class="cxpt" id="cxPT">' + esc(name.trim() || 'Your crew') + '</div><div class="cxps">Fill it and everyone gets a tank award with this name</div></div>' +
    '<span class="cxk">Name</span><input type="text" id="cxName" class="cxname" maxlength="30" placeholder="The Boys" aria-label="Crew name" value="' + esc(name) + '" autocomplete="off">' +
    '<textarea id="cxDesc" class="cxdesc" maxlength="140" rows="2" placeholder="Description (optional)" aria-label="Description">' + esc(CX.desc || '') + '</textarea>' +
    '<div class="cxrow"><span class="cxk">Members</span><small>' + (CX.mem.length + 1) + ' of 30</small></div>' +
    '<div class="cxchips"><span class="cxme">' + cxAv(P.name || 'y', 30) + 'You</span>' + CX.mem.map(function (n) { return '<button type="button" class="cxm" data-cxrm="' + esc(n) + '" aria-label="Remove ' + esc(cxName(n)) + '">' + cxAv(n, 30) + esc(cxName(n)) + '<span>&#215;</span></button>'; }).join('') + '</div>' +
    '<div class="cxq"><span>@</span><input type="text" id="cxQ" placeholder="type a username" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="24" aria-label="Add by username" value="' + esc(CX.q) + '"></div>' +
    '<div class="cxsug" id="cxSug">' + cxSugs(CX.q, CX.mem) + '</div>' +
    '<span class="cxk">Goal</span><div class="cxseg c3">' + ['l', 'n', 'm'].map(function (u) { return '<button type="button" data-cxu="' + u + '" aria-pressed="' + (CX.unit === u) + '">' + CXU[u][0] + '</button>'; }).join('') + '</div>' +
    '<div class="cxseg c5">' + cxGoals().map(function (v, i) { return '<button type="button" data-cxg="' + i + '" aria-pressed="' + (CX.gi === i) + '">' + cxFmt(v, CX.unit) + '</button>'; }).join('') + '<button type="button" data-cxg="4" aria-pressed="' + (CX.gi === 4) + '">Custom</button></div>' +
    (CX.gi === 4 ? '<div class="cxcust"><input type="number" id="cxGoalN" min="1" max="100000" inputmode="numeric" placeholder="' + (CX.unit === 'm' ? '450' : '75') + '" aria-label="Custom goal" value="' + esc(CX.gn || '') + '"><span>' + ul + '</span></div>' : '') +
    '<span class="cxk">Deadline</span><div class="cxseg c5">' + CXDL.map(function (d, i) { return '<button type="button" data-cxd="' + i + '" aria-pressed="' + (CX.dl === i) + '">' + d[1] + '</button>'; }).join('') + '</div>' +
    (CXDL[CX.dl] && CXDL[CX.dl][0] === 'c' ? '<div class="cxcust"><input type="date" id="cxDlD" min="' + ymd(new Date(Date.now() + 864e5)) + '" aria-label="Deadline date" value="' + esc(CX.dld || '') + '"></div>' : '') +
    '<p class="cxnote">Every ' + CXU[CX.unit][2] + ' anyone in the crew logs fills the tank. ' + (CX.dl ? 'Fill it before the deadline.' : 'No deadline: it stays open until it is full.') + '</p>' +
    '<button type="button" class="cxgo" id="cxMake"' + (full3 ? ' disabled' : '') + '>START ' + esc((name.trim() || 'the crew').toUpperCase()) + '</button>' +
    '<p class="cxnote c">Everyone gets an invite. The tank starts with whoever joins. You can be in 3 live tanks at a time.</p>';
  return h;
}
function cxDate(t) { var d = new Date(t); return d.getDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()] + (d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : ''); }
function cxPage(c) {
  var s = cxSt(c), ms = c.members, u = c.unit, g = c.goal, lv = Math.min(1, s.tot / g), ul = cxUnitTxt(u, g).toUpperCase();
  var line = s.full ? 'Filled!' : s.over ? 'Ended ' + cxFmt(g - s.tot, u) + ' short' : cxFmt(g - s.tot, u) + ' to go';
  var sub = s.live ? (c.dl ? 'Ends in <span data-cxend="' + c.dl + '">' + cdTxt(c.dl - Date.now()) + '</span>' : 'No deadline') : (s.full ? 'Filled ' + cxDate(c.done || Date.now()) : 'Ended ' + cxDate(c.dl || c.done || Date.now())) + ' · started ' + cxDate(c.st);
  var ins = cxIn(c), rows = ms.map(function (m) { return {m: m, c: m.st === 'in' ? (m.me ? cxMine(c) : m.c) : -1}; }).sort(function (a, b) { return b.c - a.c; });
  var top = Math.max(1, rows.length ? rows[0].c : 1), r = 0;
  var h = (CX.from ? '<button type="button" class="cxback" data-cxsel="' + CX.from + '">&#8249; ' + (CX.from === 'arch' ? 'Filled tanks' : 'Back') + '</button>' : '') +
    '<div class="cxtop"><h2 class="cxh">' + esc(c.name) + '</h2>' + (c.desc ? '<p class="cxd">' + esc(c.desc) + '</p>' : '') + '</div>' +
    '<div class="cxbig">' + cxTank(lv, 170, 250, cxFmt(Math.min(s.tot, g), u) + '<em>/' + cxFmt(g, u) + '</em>', ul) + '<div class="cxln' + (s.full ? ' ok' : '') + '">' + line + '</div><div class="cxsub">' + sub + '</div></div>' +
    '<div class="cxaw"><span class="cxmed"><i></i></span><span><b>' + esc(c.name) + '</b> tank award for all ' + ins.length + (s.full ? '. Unlocked.' : s.over ? '. Missed this time.' : ' when it is full') + '</span></div>' +
    '<div class="cxlist"><div class="cxlh"><span class="cxk">Contributions</span><small>' + ins.length + ' of 30 in</small></div>' +
    rows.map(function (x) {
      var m = x.m, nm = m.me ? 'You' : (m.dn || cxName(m.n)), kick = c.mine && !m.me && s.live ? '<button type="button" class="cxkick" data-cxkick="' + esc(m.n) + '" aria-label="Remove ' + esc(nm) + '">' + (CX.kick === m.n ? 'Remove?' : '&#215;') + '</button>' : '';
      if (x.c < 0) return '<div class="cxr inv"><span class="cxrk"></span>' + cxAv(m.n, 34) + '<span class="cxrn"><b>' + esc(nm) + '</b><small>Invited, not joined yet</small></span>' + kick + '</div>';
      r++;
      return '<div class="cxr' + (m.me ? ' me' : '') + '"><span class="cxrk">' + r + '</span>' + cxAv(m.n, 34) + '<span class="cxrn"><b>' + esc(nm) + '</b><span class="cxbar"><i style="width:' + Math.round(x.c / top * 100) + '%"></i></span></span><span class="cxrc"><b>' + cxFmt(x.c, u) + '</b><small>' + (s.tot ? Math.round(x.c / s.tot * 100) : 0) + '%</small></span>' + kick + '</div>';
    }).join('') + '</div>';
  if (s.live) {
    if (c.mine && ms.length < 30) {
      h += '<button type="button" class="cxadd" id="cxAddT">' + (CX.addOpen ? 'Done adding' : '+ Add members') + '</button>';
      if (CX.addOpen) h += '<div class="cxq"><span>@</span><input type="text" id="cxAQ" placeholder="type a username" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="24" aria-label="Add by username" value="' + esc(CX.addQ) + '"></div><div class="cxsug" id="cxASug">' + cxSugs(CX.addQ, ms.map(function (m) { return m.n; })) + '</div>';
    } else if (!c.mine) h += '<p class="cxnote c">Only the person who started the tank can add or remove members.</p>';
    h += '<button type="button" class="cxleave" id="cxLeave">Leave this tank</button>';
  } else h += '<button type="button" class="cxleave" id="cxLeave">Remove from my archive</button>';
  return h;
}
function cxArchHtml() {
  var a = cxArch();
  return '<h2 class="cxh">Filled tanks</h2><p class="cxnote">Every tank you finished stays here. Tap one to see who poured what.</p>' +
    (a.length ? '<div class="cxarch">' + a.map(function (c) {
      var s = cxSt(c);
      return '<button type="button" class="cxai" data-cxsel="' + c.id + '" data-cxfrom="arch">' + frTank(Math.min(1, s.tot / c.goal), true, 44, 68) + '<span class="cxain"><b>' + esc(c.name) + '</b><small>' + (s.full ? 'Filled ' + cxDate(c.done || Date.now()) : 'Missed · ' + cxFmt(s.tot, c.unit) + ' of ' + cxFmt(c.goal, c.unit)) + ' · ' + cxIn(c).length + ' people</small></span><span class="cxaf">' + cxFmt(Math.min(s.tot, c.goal), c.unit) + '<small>' + cxUnitTxt(c.unit, c.goal) + '</small></span></button>';
    }).join('') + '</div>' : '<p class="cxnote" style="margin-top:14px">No finished tanks yet.</p>');
}
renderCrew = function () {
  if (!uid) return;
  var el = $('crewCard'), hm0 = $('crewHome');
  if (!crewAt) { el.innerHTML = '<h2 class="cxh">Crew tank</h2><p class="cxnote">Loading…</p>'; hm0.hidden = true; crewLoad().then(render); return; }
  if (!CREWS.ok) { el.innerHTML = '<h2 class="cxh">Crew tank</h2><p class="cxnote">' + (CX.need ? 'Crew tanks need the latest database update (crew_v3.sql).' : 'Crews are not available right now.') + '</p>'; hm0.hidden = true; try { renderCompete(); } catch (e) {} return; }
  crewCheck(); cxSync();
  var keep = document.activeElement && el.contains(document.activeElement) ? document.activeElement.id : '', pos = keep && document.activeElement.selectionStart;
  var c = CX.sel !== 'new' && CX.sel !== 'arch' ? cxById(CX.sel) : null;
  var h = CX.sel === 'arch' ? cxArchHtml() : c ? cxPage(c) : cxNew();
  if (crewMsg) h += '<p class="cxmsg" role="status">' + esc(crewMsg) + '</p>';
  el.innerHTML = h;
  if (keep && $(keep)) { var k = $(keep); k.focus({preventScroll: true}); try { if (pos != null) k.setSelectionRange(pos, pos); } catch (e) {} }
  var a = cxLive()[0];
  if (a) { var s = cxSt(a); hm0.hidden = false; hm0.innerHTML = '<div class="chm"><div class="chm-t"><span class="eyb">Crew tank' + (cxLive().length > 1 ? 's · ' + cxLive().length : '') + '</span><b>' + esc(a.name) + '</b><span>' + cxFmt(s.tot, a.unit) + ' of ' + cxFmt(a.goal, a.unit) + ' ' + cxUnitTxt(a.unit, a.goal) + '</span></div>' + frTank(Math.min(1, s.tot / a.goal), true, 56, 86) + '</div>'; }
  else hm0.hidden = true;
  try { renderCompete(); } catch (e) {}
};
setInterval(function () { var els = document.querySelectorAll('#crewCard [data-cxend]'); for (var i = 0; i < els.length; i++) els[i].textContent = cdTxt(+els[i].getAttribute('data-cxend') - Date.now()); }, 1000);
function cxLiveName() { var n = CX.name || ''; if ($('cxPT')) $('cxPT').textContent = n.trim() || 'Your crew'; var g = cxGoalVal(); if ($('cxTkN')) $('cxTkN').innerHTML = cxTank(0, 150, 210, '0<em>/' + esc(g ? cxFmt(g, CX.unit) : '?') + '</em>', CXU[CX.unit][1]); if ($('cxMake')) $('cxMake').textContent = 'START ' + (n.trim() || 'the crew').toUpperCase(); }
$('crewCard').addEventListener('input', function (e) {
  var id = e.target.id;
  if (id === 'cxName') { CX.name = e.target.value; cxLiveName(); }
  else if (id === 'cxGoalN') { CX.gn = e.target.value; cxLiveName(); }
  else if (id === 'cxDesc') CX.desc = e.target.value;
  else if (id === 'cxDlD') CX.dld = e.target.value;
  else if (id === 'cxQ') { CX.q = e.target.value; $('cxSug').innerHTML = cxSugs(CX.q, CX.mem); }
  else if (id === 'cxAQ') { CX.addQ = e.target.value; var c = cxById(CX.sel); $('cxASug').innerHTML = cxSugs(CX.addQ, c ? c.members.map(function (m) { return m.n; }) : []); }
});
$('crewCard').addEventListener('keydown', function (e) {
  if (e.key !== 'Enter') return; var id = e.target.id, q = clean(e.target.value || '');
  if ((id === 'cxQ' || id === 'cxAQ') && q.length >= 3) { e.preventDefault(); var b = $(id === 'cxQ' ? 'cxSug' : 'cxASug').querySelector('[data-cxadd]'); if (b) b.click(); }
});
async function cxInviteMany(cid, list) {
  var bad = [];
  for (var i = 0; i < list.length; i++) {
    try { var r = await sb.rpc('invite_crew3', {p_crew: cid, name: list[i]}); if (r.error || r.data !== 'sent') bad.push('@' + list[i] + (r.data === 'no_user' ? ' (no such user)' : '')); } catch (e) { bad.push('@' + list[i]); }
  }
  return bad;
}
async function cxRespond(id, yes) {
  if (!CLOUD) return;
  if (yes && cxLive().length >= 3) { crewMsg = 'You are in 3 live tanks. Fill one or leave one first.'; render(); return; }
  crewAct('respond_crew', {p_crew: +id, accept: yes}, yes ? 'You joined the tank.' : 'Invite declined.', function () {});
}
$('crewCard').addEventListener('click', async function (e) {
  var b = e.target.closest && e.target.closest('button'); if (!b) return;
  var v, c = cxById(CX.sel);
  if ((v = b.getAttribute('data-cxsel'))) { CX.sel = v === 'arch' || v === 'new' ? v : v; CX.from = b.getAttribute('data-cxfrom') || ''; CX.addOpen = false; CX.kick = ''; crewMsg = ''; renderCrew(); var cd = $('cmpOv').querySelector('.card'); if (cd) cd.scrollTop = 0; return; }
  if ((v = b.getAttribute('data-cra'))) { cxRespond(v, true); return; }
  if ((v = b.getAttribute('data-crd'))) { cxRespond(v, false); return; }
  if ((v = b.getAttribute('data-cxadd'))) {
    if (c) {
      CX.addQ = '';
      if (!CLOUD) { if (!api.find(v)) { crewMsg = 'No user @' + v + '.'; renderCrew(); return; } cxDemoEdit(c.id, function (d) { d.members = (d.members || []).concat([v]); }); crewMsg = cxName(v) + ' joined (demo users join right away).'; await crewLoad(); render(); return; }
      crewAct('invite_crew3', {p_crew: c.id, name: v}, 'Invite sent to @' + v + '.', function () {});
      return;
    }
    if (CX.mem.length >= 29) { crewMsg = 'A tank can have up to 30 people.'; renderCrew(); return; }
    if (CX.mem.indexOf(v) < 0) CX.mem.push(v); CX.q = ''; crewMsg = ''; renderCrew(); var q = $('cxQ'); if (q) q.focus({preventScroll: true}); return;
  }
  if ((v = b.getAttribute('data-cxrm'))) { CX.mem = CX.mem.filter(function (n) { return n !== v; }); renderCrew(); return; }
  if ((v = b.getAttribute('data-cxu'))) { CX.unit = v; renderCrew(); return; }
  if ((v = b.getAttribute('data-cxg'))) { CX.gi = +v; renderCrew(); if (CX.gi === 4 && $('cxGoalN')) $('cxGoalN').focus(); return; }
  if ((v = b.getAttribute('data-cxd'))) { CX.dl = +v; renderCrew(); return; }
  if ((v = b.getAttribute('data-cxkick')) && c) {
    if (CX.kick !== v) { CX.kick = v; renderCrew(); return; }
    CX.kick = '';
    if (!CLOUD) { cxDemoEdit(c.id, function (d) { d.members = (d.members || []).filter(function (n) { return n !== v; }); }); crewMsg = cxName(v) + ' removed.'; await crewLoad(); render(); return; }
    crewAct('kick_crew3', {p_crew: c.id, name: v}, cxName(v) + ' removed.', function () {});
    return;
  }
  if (b.id === 'cxAddT') { CX.addOpen = !CX.addOpen; CX.addQ = ''; renderCrew(); if (CX.addOpen && $('cxAQ')) $('cxAQ').focus(); return; }
  if (b.id === 'cxMake') {
    var nm = (CX.name || '').trim(), g = cxGoalVal(), dl = cxDlVal(), desc = (CX.desc || '').trim().slice(0, 140);
    if (!nm) { crewMsg = 'Give the tank a name.'; renderCrew(); $('cxName').focus(); return; }
    if (!g) { crewMsg = 'Set a goal from 1 to 100000.'; renderCrew(); return; }
    if (dl < 0) { crewMsg = 'Pick a deadline date after today.'; renderCrew(); return; }
    if (cxLive().length >= 3) { crewMsg = 'You are in 3 live tanks already.'; renderCrew(); return; }
    var mem = CX.mem.slice(), reset = function () { CX.mem = []; CX.q = ''; CX.name = ''; CX.desc = ''; CX.gn = ''; CX.dld = ''; };
    if (!CLOUD) {
      var id = Date.now(), all = cxDemoAll(); all.push({id: id, name: nm.slice(0, 30), desc: desc, unit: CX.unit, goal: g, dl: dl, st: Date.now(), members: mem.filter(function (n) { return api.find(n); })}); cxDemoPut(all);
      reset(); CX.sel = id; CX.from = ''; crewMsg = 'Tank started.'; await crewLoad(); render(); return;
    }
    b.disabled = true; b.textContent = 'Starting…';
    try {
      var r = await sb.rpc('create_crew3', {p_name: nm, p_desc: desc, p_unit: CX.unit, p_goal: g, p_deadline: dl ? new Date(dl).toISOString() : null});
      if (r.error) throw r.error;
      var cid = +r.data;
      if (!(cid > 0)) { crewMsg = {max: 'You are in 3 live tanks already.', name: 'Give the tank a name.', auth: 'Log in again.'}[r.data] || 'Could not start the tank.'; renderCrew(); return; }
      var bad = await cxInviteMany(cid, mem); reset(); CX.sel = cid; CX.from = '';
      crewMsg = 'Tank started.' + (mem.length ? ' Invites sent' + (bad.length ? ', except ' + bad.join(', ') : '') + '.' : '');
    } catch (er) { crewMsg = er && /function|schema cache/.test(er.message || '') ? 'Crew tanks need the latest database update (crew_v3.sql).' : 'Could not reach the server. Check your connection.'; }
    await crewLoad(); render(); return;
  }
  if (b.id === 'cxLeave' && c) {
    if (b.getAttribute('data-arm') !== '1') { b.setAttribute('data-arm', '1'); b.textContent = 'Tap again to confirm'; return; }
    var cid2 = c.id; CX.addOpen = false; CX.sel = CX.from === 'arch' ? 'arch' : 'new'; CX.from = '';
    crewAct('leave_crew3', {p_crew: cid2}, 'Done.', function () { cxDemoEdit(cid2, function (d) { d.gone = 1; }); });
  }
});
crewAct = async function (fnName, args, okMsg, demo) {
  crewMsg = '';
  if (!CLOUD) { crewMsg = demo() || okMsg || ''; await crewLoad(); render(); clearTimeout(crewAct.t); crewAct.t = setTimeout(function () { crewMsg = ''; renderCrew(); }, 6000); return; }
  try {
    var r = await sb.rpc(fnName, args || {}); if (r.error) throw r.error;
    var M = {max: 'You are in 3 live tanks. Fill one or leave one first.', name: 'Give the tank a name.', full: 'The tank is full of people (30).', exists: 'Already in the tank or invited.', gone: 'That is no longer open.', no_crew: 'You are not in that tank.', not_owner: 'Only the person who started the tank can do that.', no_user: 'No user with that username.'};
    crewMsg = (r.data && M[r.data]) || okMsg || '';
  } catch (e) { crewMsg = e && /function|schema cache/.test(e.message || '') ? 'Crew tanks need the latest database update (crew_v3.sql).' : 'Could not reach the server. Check your connection.'; }
  await crewLoad(); render();
  clearTimeout(crewAct.t); crewAct.t = setTimeout(function () { crewMsg = ''; renderCrew(); }, 6000);
};
function cxCompeteTxt() { var l = cxLive(); if (!l.length) return 'Fill one tank together, up to 30 people'; var c = l[0], s = cxSt(c); return cxFmt(s.tot, c.unit) + ' of ' + cxFmt(c.goal, c.unit) + ' ' + cxUnitTxt(c.unit, c.goal) + (l.length > 1 ? ' · +' + (l.length - 1) + ' more' : ''); }
(function () {
  var c = cmpOpen; cmpOpen = function (id) {
    if (id === 'crewCard' && !CX.pick) { var l = cxLive(); CX.sel = l.length ? l[0].id : 'new'; CX.from = ''; }
    CX.pick = false; CX.addOpen = false; CX.kick = '';
    return c.apply(this, arguments);
  };
})();
function lnOpenCrew(id, from) { CX.pick = true; CX.sel = id; CX.from = from || ''; crewMsg = ''; cmpOpen('crewCard'); }
/* full tanks keep moving */
(function () {
  var o = frTank; frTank = function (lv, me, w, h) {
    var s = o.apply(this, arguments); lv = Math.max(0, Math.min(1, +lv || 0));
    return lv > 0.9 ? s.replace(/(class="fqtkl" style="height:)[0-9.]+%/, '$1' + (90 + (lv - 0.9) * 30).toFixed(1) + '%') : s;
  };
})();
/* ---------- Friends: Live now (duels + crew tanks, same-size cards), duel detail ---------- */
var LNF = 'a', LNI = 0;
function lnKey() { return LNF + '|' + JSON.stringify(CREWS.list.map(function (c) { var s = cxSt(c); return [c.id, s.tot, s.live, c.members.length]; })) + '|' + (CREWS.inv || []).length + '|' + (CREWS.ok ? 1 : 0); }
function lnDuelCard(d) {
  if (d.pend) {
    var nm = esc(frName(d.f)), u = api.find(d.f), lt = u && !u.priv ? tankOf(u.entries, u.th) : 0, inn = d.pend === 'in';
    return '<div class="lnc" data-lnd="' + esc(String(d.cid || d.id)) + '" role="button" tabindex="0"><div class="fduel lnin' + (inn ? ' hot' : '') + '"><div class="fdtop"><span class="fdlive"><i></i>' + (inn ? 'Challenge' : 'Waiting') + '</span><span class="fdst">' + esc(DS[d.st][0]) + '</span></div>' +
      '<div class="fdend"><span>Length</span><b>' + esc(durTxt(d)) + '</b></div>' +
      '<div class="fdrow"><div class="fdside">' + frTank(tankOf(E), true, 84, 128) + '<b>You</b></div><div class="fdmid"><span class="fdvs">VS</span></div><div class="fdside">' + frTank(lt, false, 84, 128) + '<b>' + nm + '</b></div></div>' +
      '<p class="fdlead">' + (inn ? nm + ' challenges you' : 'Waiting for ' + nm + ' to accept') + '</p>' +
      '<div class="lnbt">' + (inn ? (CLOUD ? '<button type="button" class="go" data-da="' + d.cid + '">Accept</button><button type="button" data-dd="' + d.cid + '">Decline</button>' : '') : (CLOUD ? '<button type="button" data-dc="' + d.cid + '">Cancel</button>' : '')) + '</div></div></div>';
  }
  return '<div class="lnc" data-lnd="' + esc(String(d.cid || d.id)) + '" role="button" tabindex="0" aria-label="Open duel with ' + esc(frName(d.f)) + '">' + frDuelBig(d).replace('frTank(', 'frTank(') + '</div>';
}
function lnTankCard(c) {
  var s = cxSt(c), lv = Math.min(1, s.tot / c.goal), ins = cxIn(c), rows = ins.map(function (m) { return {m: m, c: m.me ? cxMine(c) : m.c}; }).sort(function (a, b) { return b.c - a.c; }), top = Math.max(1, rows.length ? rows[0].c : 1);
  return '<div class="lnc" data-lnt="' + c.id + '" role="button" tabindex="0" aria-label="Open ' + esc(c.name) + '"><div class="fduel lncr"><div class="fdtop"><span class="fdlive"><i></i>Crew tank</span><span class="fdst">' + esc(CXU[c.unit][0]) + '</span></div>' +
    '<div class="fdend"><span>' + (c.dl ? 'Ends in' : 'Deadline') + '</span><b' + (c.dl ? ' data-end="' + c.dl + '">' + cdTxt(c.dl - Date.now()) : '>None') + '</b></div>' +
    '<div class="lncrw"><div class="cxtk lntk">' + frTank(lv, true, 96, 150) + '<div class="cxtkl"><b>' + cxFmt(Math.min(s.tot, c.goal), c.unit) + '<em>/' + cxFmt(c.goal, c.unit) + '</em></b></div></div>' +
    '<div class="lncri"><b class="lncn">' + esc(c.name) + '</b><small>' + ins.length + (ins.length === 1 ? ' person' : ' people') + '</small>' +
    rows.slice(0, 4).map(function (x) { return '<div class="lncm">' + cxAv(x.m.n, 24) + '<span><b>' + esc(x.m.me ? 'You' : (x.m.dn || cxName(x.m.n))) + '</b><i><u style="width:' + Math.round(x.c / top * 100) + '%"></u></i></span><em>' + cxFmt(x.c, c.unit) + '</em></div>'; }).join('') +
    (rows.length > 4 ? '<small>+' + (rows.length - 4) + ' more</small>' : '') + '</div></div>' +
    '<div class="lncrb"><span>' + cxFmt(c.goal - s.tot, c.unit) + ' to go</span><span>You added ' + cxFmt(cxMine(c), c.unit) + '</span></div></div></div>';
}
function lnInvCard(x) {
  return '<div class="lnc" data-lninv="' + x.id + '"><div class="fduel lnin hot"><div class="fdtop"><span class="fdlive"><i></i>Tank invite</span><span class="fdst">' + x.cnt + (x.cnt === 1 ? ' member' : ' members') + '</span></div>' +
    '<div class="lninv">' + frTank(0.35, true, 96, 150) + '<b class="lncn">' + esc(x.name) + '</b><p>' + (x.from ? esc(cxName(x.from)) + ' invited you to fill this tank together.' : 'You are invited to fill this tank together.') + '</p></div>' +
    '<div class="lnbt"><button type="button" class="go" data-cra="' + x.id + '">Join</button><button type="button" data-crd="' + x.id + '">Decline</button></div></div></div>';
}
function lnSection(act, pend) {
  var tanks = cxLive(), inv = CREWS.inv || [], nd = act.length + pend.length, nt = tanks.length + inv.length, cards = [];
  if (LNF !== 't') { pend.filter(function (d) { return d.pend === 'in'; }).forEach(function (d) { cards.push(lnDuelCard(d)); }); act.forEach(function (d) { cards.push(lnDuelCard(d)); }); pend.filter(function (d) { return d.pend !== 'in'; }).forEach(function (d) { cards.push(lnDuelCard(d)); }); }
  if (LNF !== 'd') { inv.forEach(function (x) { cards.push(lnInvCard(x)); }); tanks.forEach(function (c) { cards.push(lnTankCard(c)); }); }
  if (!cards.length) cards.push('<div class="lnc"><div class="fduel lnempty"><b class="lncn">Nothing live</b><p>' + (LNF === 't' ? 'Start a crew tank and fill it together.' : LNF === 'd' ? 'Challenge a friend to a duel.' : 'Start a duel or a crew tank. They show up here while they run.') + '</p></div></div>');
  var dl = Math.max(0, 3 - act.length - pend.length), tl = Math.max(0, 3 - tanks.length), na = cxArch().length;
  if (LNI >= cards.length) LNI = 0;
  var chip = function (k, t, n) { return '<button type="button" data-lnf="' + k + '" aria-pressed="' + (LNF === k) + '">' + t + ' <span>' + n + '</span></button>'; };
  return '<div class="fsec"><span>Live now</span><small>' + nd + (nd === 1 ? ' duel' : ' duels') + ' · ' + tanks.length + (tanks.length === 1 ? ' tank' : ' tanks') + '</small></div>' +
    '<div class="lnf">' + chip('a', 'All', nd + nt) + chip('d', 'Duels', nd) + chip('t', 'Tanks', nt) + '</div>' +
    '<div class="lnr" id="lnRow">' + cards.join('') + '</div>' +
    (cards.length > 1 ? '<div class="lndots" id="lnDots">' + cards.map(function (x, i) { return '<i' + (i === LNI ? ' class="on"' : '') + '></i>'; }).join('') + '</div>' : '') +
    '<div class="lnadd"><button type="button" data-cmp="duCard"' + (dl ? '' : ' disabled') + '>+ Duel · ' + dl + ' left</button><button type="button" data-lnnew="1"' + (tl ? '' : ' disabled') + '>+ Tank · ' + tl + ' left</button></div>' +
    (na ? '<button type="button" class="lnarch" data-lnarch="1"><span class="lnat">' + frTank(1, true, 22, 34) + '</span><span><b>Filled tanks</b><small>' + na + (na === 1 ? ' tank' : ' tanks') + ' in your archive</small></span><i aria-hidden="true">&#8250;</i></button>' : '');
}
$('frE').addEventListener('click', function (e) {
  var t = e.target; if (!t || !t.closest) return;
  var b;
  if ((b = t.closest('[data-lnf]'))) { LNF = b.getAttribute('data-lnf'); LNI = 0; FRE_K = ''; frE(); return; }
  if ((b = t.closest('[data-cra],[data-crd]'))) { cxRespond(b.getAttribute('data-cra') || b.getAttribute('data-crd'), !!b.getAttribute('data-cra')); return; }
  if (t.closest('button')) { if ((b = t.closest('[data-lnnew]'))) lnOpenCrew('new'); else if ((b = t.closest('[data-lnarch]'))) lnOpenCrew('arch'); return; }
  if ((b = t.closest('[data-lnt]'))) { lnOpenCrew(b.getAttribute('data-lnt')); return; }
  if ((b = t.closest('[data-lnd]'))) { dvOpen(b.getAttribute('data-lnd')); return; }
});
$('frE').addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('lnc')) { e.preventDefault(); e.target.click(); } });
$('frE').addEventListener('scroll', function (e) {
  if (e.target.id !== 'lnRow') return; var r = e.target, c = r.firstElementChild; if (!c) return;
  var i = Math.round(r.scrollLeft / (c.offsetWidth + 10)); if (i === LNI) return; LNI = i;
  var ds = $('lnDots'); if (ds) Array.prototype.forEach.call(ds.children, function (x, k) { x.className = k === i ? 'on' : ''; });
}, true);
(function () {
  var o = frE; frE = function () {
    var r = $('lnRow'), sl = r ? r.scrollLeft : 0, k0 = FRE_K; var res = o.apply(this, arguments);
    if (FRE_K !== k0) { var r2 = $('lnRow'); if (r2) r2.scrollLeft = sl; }
    return res;
  };
})();
/* duel detail */
var DV = '';
function dvFind(id) { return (G.du || []).filter(function (d) { return String(d.cid || d.id) === String(id); })[0]; }
function dvDate(t) { var d = new Date(t); return cxDate(t) + ', ' + hm(d); }
function dvRender() {
  var el = $('duView'), d = dvFind(DV); if (!el) return;
  if (!d) { el.innerHTML = '<h2 class="cxh">Duel</h2><p class="cxnote">This duel is over.</p>'; return; }
  var nm = esc(frName(d.f)), u = api.find(d.f), lt = u && !u.priv ? tankOf(u.entries, u.th) : 0, h;
  if (d.pend) {
    h = '<h2 class="cxh">You vs ' + nm + '</h2><div class="fduel"><div class="fdrow"><div class="fdside">' + frTank(tankOf(E), true, 96, 148) + '<b>You</b></div><div class="fdmid"><span class="fdvs">VS</span></div><div class="fdside">' + frTank(lt, false, 96, 148) + '<b>' + nm + '</b></div></div>' +
      '<p class="fdlead">' + (d.pend === 'in' ? nm + ' challenges you' : 'Waiting for ' + nm + ' to accept') + '</p></div>' +
      '<div class="dvkv"><span>What counts</span><b>' + esc(DS[d.st][0]) + '</b></div><div class="dvkv"><span>Length</span><b>' + esc(durTxt(d)) + '</b></div><div class="dvkv"><span>Starts</span><b>When they accept</b></div>' +
      (CLOUD ? '<div class="lnbt">' + (d.pend === 'in' ? '<button type="button" class="go" data-da="' + d.cid + '">Accept</button><button type="button" data-dd="' + d.cid + '">Decline</button>' : '<button type="button" data-dc="' + d.cid + '">Cancel challenge</button>') + '</div>' : '');
    el.innerHTML = h; return;
  }
  var v = frDuelVals(d), mine = E.filter(function (x) { return x.t >= d.a && x.t <= d.b; }), their = u && !u.priv ? (u.entries || []).filter(function (x) { return x.t >= d.a && x.t <= d.b; }) : [];
  var tot = Math.max(1, d.b - d.a), pg = Math.max(0, Math.min(100, (Date.now() - d.a) / tot * 100));
  h = '<h2 class="cxh">You vs ' + nm + '</h2>' + frDuelBig(d) +
    '<div class="dvbar"><i style="width:' + pg.toFixed(1) + '%"></i></div><div class="dvbl"><span>Started ' + dvDate(d.a) + '</span><span>Ends ' + dvDate(d.b) + '</span></div>' +
    '<div class="dvkv"><span>What counts</span><b>' + esc(DS[d.st][0]) + '</b></div>' +
    '<div class="dvgrid"><div><small>You</small><b>' + dfmt(d.st, v.me) + '</b><span>' + mine.length + (mine.length === 1 ? ' session' : ' sessions') + ', ' + mine.filter(function (x) { return x.rel; }).length + ' released</span></div><div><small>' + nm + '</small><b>' + (u && !u.priv ? dfmt(d.st, v.th) : '?') + '</b><span>' + (u && !u.priv ? their.length + (their.length === 1 ? ' session' : ' sessions') + ', ' + their.filter(function (x) { return x.rel; }).length + ' released' : 'Stats are private') + '</span></div></div>' +
    '<p class="cxnote c">Every session you log counts in all your duels and tanks at once. Win and you get an award with ' + nm + '’s name on it.</p>';
  el.innerHTML = h;
}
function dvOpen(id) { DV = id; cmpOpen('duView'); dvRender(); }
setInterval(function () { var el = $('duView'); if (!el || el.hidden || $('cmpOv').hidden) return; var b = el.querySelectorAll('[data-end]'); for (var i = 0; i < b.length; i++) b[i].textContent = cdTxt(+b[i].getAttribute('data-end') - Date.now()); }, 1000);
$('duView').addEventListener('click', function (e) {
  var b = e.target.closest ? e.target.closest('[data-da],[data-dd],[data-dc]') : null; if (!b || !CLOUD) return;
  var da = b.getAttribute('data-da'), dd = b.getAttribute('data-dd'), dc = b.getAttribute('data-dc'), done = function () { cmpClose(); return refreshSocial().then(render); };
  if (da) sb.rpc('respond_duel', {duel_id: +da, accept: true}).then(done);
  else if (dd) sb.rpc('respond_duel', {duel_id: +dd, accept: false}).then(done);
  else if (dc) { MINEC[dc] = 1; sb.rpc('cancel_duel', {duel_id: +dc}).then(done); }
});

