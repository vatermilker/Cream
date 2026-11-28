/* ===================== surprise events =====================
   One or two a month, on random days (the same days for everyone, local time).
   Each one lasts the whole day and has one rule. Meet it while it is live and you get
   either a secret 3D award or a liquid colour you can only get from events. */
var EVENTS = [
  {id: 'perfect', n: 'Perfect Pour', d: 'Rate a session 8 or higher.', c: function (x) { return x.rate >= 8; }},
  {id: 'slow', n: 'Slow Drip', d: 'A session of 20 minutes or more.', c: function (x) { return x.dur >= 20; }},
  {id: 'quick', n: 'Quick Splash', d: 'A session under 6 minutes.', c: function (x) { return x.dur < 6; }},
  {id: 'midnight', n: 'Midnight Ooze', d: 'A session that ends between 21:00 and midnight.', c: function (x) { return new Date(x.t).getHours() >= 21; }},
  {id: 'dew', n: 'Morning Dew', d: 'A session that starts between 6:00 and 11:00.', c: function (x) { var h = new Date(x.t - x.dur * 60000).getHours(); return h >= 6 && h < 11; }},
  {id: 'lunch', n: 'Lunch Break', d: 'A session that starts between 12:00 and 14:00.', c: function (x) { var h = new Date(x.t - x.dur * 60000).getHours(); return h >= 12 && h < 14; }},
  {id: 'afterwork', n: 'After Work', d: 'A session that starts between 17:00 and 20:00.', c: function (x) { var h = new Date(x.t - x.dur * 60000).getHours(); return h >= 17 && h < 20; }},
  {id: 'release', n: 'Full Release', d: 'A session that ends in a release.', c: function (x) { return x.rel; }},
  {id: 'hold', n: 'Hold It', d: 'A session with no release.', c: function (x) { return !x.rel; }},
  {id: 'lucky7', n: 'Lucky Seven', d: 'Rate a session exactly 7.', c: function (x) { return x.rate === 7; }},
  {id: 'ten', n: 'Ten Out of Ten', d: 'A session you rate 10.', c: function (x) { return x.rate === 10; }},
  {id: 'double', n: 'Double Trouble', d: 'Log two sessions in one day.', c: function (x) { var k = dstart(x.t); return E.filter(function (e) { return dstart(e.t) === k; }).length >= 2; }},
  {id: 'haul', n: 'Long Haul', d: 'A session of 30 minutes or more.', c: function (x) { return x.dur >= 30; }},
  {id: 'tag', n: 'Tag Team', d: 'Log a session with at least one tag.', c: function (x) { return (x.tags || []).length > 0; }},
  {id: 'round', n: 'Round Number', d: 'A session lasting a multiple of 5 minutes.', c: function (x) { return x.dur % 5 === 0; }},
  {id: 'pal', n: 'Mirror Mirror', d: 'End a session at a mirror time like 12:21.', c: function (x) { var g = String(x.to || '').replace(':', ''); return g.length === 4 && g.charAt(0) === g.charAt(3) && g.charAt(1) === g.charAt(2); }},
  {id: 'mid', n: 'Middle Ground', d: 'Rate a session 4, 5 or 6.', c: function (x) { return x.rate >= 4 && x.rate <= 6; }},
  {id: 'early', n: 'Early Bird', d: 'A session that starts before 8:00.', c: function (x) { var h = new Date(x.t - x.dur * 60000).getHours(); return h >= 4 && h < 8; }},
  {id: 'sync', n: 'Synchro Splash', d: 'A session that ends exactly on the hour, like 22:00.', c: function (x) { return /:00$/.test(x.to || ''); }}
];
var EVM = {}; EVENTS.forEach(function (e) { EVM[e.id] = e; });
/* liquids that only events give out */
var EV_DROPS = ['sl_ev_synchro', 'sl_ev_ink', 'sl_ev_chrome', 'sl_ev_gold', 'sl_ev_rose', 'sl_ev_cherry'];
SHOP.push(
  {id: 'sl_ev_synchro', kind: 'slime', name: 'Synchro red', cost: 1, ev: 1, f: '#ff4d6d', b: 'linear-gradient(180deg,#ff8aa2,#ff2d55 45%,#9d0f30)', e: '#7d0c26', c: '#ff6b88'},
  {id: 'sl_ev_ink', kind: 'slime', name: 'Midnight ink', cost: 1, ev: 1, f: '#3a3a48', b: 'linear-gradient(180deg,#6a6a7c,#2a2a36 50%,#0b0b0e)', e: '#14141a', c: '#5a5a6a'},
  {id: 'sl_ev_chrome', kind: 'slime', name: 'Liquid chrome', cost: 1, ev: 1, f: '#d7dade', b: 'linear-gradient(180deg,#ffffff,#c9ccd3 40%,#6b6f78)', e: '#5b5e66', c: '#ffffff'},
  {id: 'sl_ev_gold', kind: 'slime', name: 'Molten gold', cost: 1, ev: 1, f: '#f2c14e', b: 'linear-gradient(180deg,#fff1b8,#f2c14e 45%,#a26a12)', e: '#8a5a0c', c: '#ffe08a'},
  {id: 'sl_ev_rose', kind: 'slime', name: 'Rose quartz', cost: 1, ev: 1, f: '#ffc2d4', b: 'linear-gradient(180deg,#fff0f5,#ffc2d4 50%,#d97a98)', e: '#b85c7a', c: '#ffd9e5'},
  {id: 'sl_ev_cherry', kind: 'slime', name: 'Black cherry', cost: 1, ev: 1, f: '#5a0a1e', b: 'linear-gradient(180deg,#a3173a,#5a0a1e 50%,#1a0308)', e: '#2a0410', c: '#c8103a'}
);
SHOP.forEach(function (i) { SMAP[i.id] = i; });

function evRng(seed) { var h = 1779033703 ^ seed.length; for (var i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } return function () { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; }
/* the month's events: 1 or 2 days, at least 6 days apart */
function evMonth(y, m) {
  var key = y + '-' + ('0' + (m + 1)).slice(-2), r = evRng('creamer-ev-v2:' + key), days = new Date(y, m + 1, 0).getDate();
  var n = r() < 0.3 ? 1 : 2, out = [], used = {};
  for (var k = 0; k < n; k++) {
    var day = 0;
    for (var tries = 0; tries < 20; tries++) { var d = 1 + Math.floor(r() * days); if (out.every(function (o) { return Math.abs(o.day - d) >= 6; })) { day = d; break; } }
    if (!day) continue;
    var pool = EVENTS.filter(function (e) { return !used[e.id]; }), ev = pool[Math.floor(r() * pool.length)]; used[ev.id] = 1;
    var a = new Date(y, m, day).getTime(), b = new Date(y, m, day + 1).getTime();
    out.push({ev: ev, day: day, key: key + '-' + ('0' + day).slice(-2) + ':' + ev.id, a: a, b: b, rw: r() < 0.5 ? 'aw' : 'lk', dr: Math.floor(r() * EV_DROPS.length)});
  }
  return out;
}
function evNow(t) {
  t = t || Date.now();
  var d = new Date(t), list = evMonth(d.getFullYear(), d.getMonth());
  try { var f = localStorage.getItem('creamer:evtest'); if (f && EVM[f.split(':')[0]]) { var a = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); list = [{ev: EVM[f.split(':')[0]], key: 'test:' + f, a: a, b: a + 86400000, rw: f.split(':')[1] === 'lk' ? 'lk' : 'aw', dr: 0}]; } } catch (e) {}
  return list.filter(function (o) { return t >= o.a && t < o.b; });
}
function evGot(o) { return (G.evd || {})[o.key]; }
/* which liquid an event drops: its own pick, or the next one you do not own yet */
function evDrop(o) { for (var i = 0; i < EV_DROPS.length; i++) { var id = EV_DROPS[(o.dr + i) % EV_DROPS.length]; if (!(G.owned && G.owned[id])) return id; } return ''; }
function evReward(o) { return o.rw === 'lk' && evDrop(o) ? 'lk' : 'aw'; }
/* called when a session is saved: returns a line for the save message */
function evAward(x) {
  if (!x || !uid) return '';
  var out = [];
  evNow(Date.now()).forEach(function (o) {
    if (evGot(o) || x.t < o.a || x.t >= o.b || !o.ev.c(x)) return;
    G.evd = G.evd || {}; G.evlog = G.evlog || {};
    var rw = evReward(o), rec = {t: Date.now(), id: o.ev.id, n: o.ev.n, rw: rw};
    if (rw === 'lk') { var id = evDrop(o); rec.item = id; G.owned = G.owned || {}; G.lkNew = G.lkNew || {}; G.owned[id] = 1; G.lkNew[id] = 1; }
    G.evd[o.key] = rec; G.evlog[o.key] = {id: o.ev.id, n: 1, got: 0};
    var what = rw === 'lk' ? SMAP[rec.item].name + ', a liquid only events give' : 'a secret award: ' + o.ev.n;
    out.push(o.ev.n + ' done: you got ' + what);
    notify({id: 'evd:' + o.key, title: rw === 'lk' ? 'Event drop: ' + SMAP[rec.item].name : 'Secret award: ' + o.ev.n, text: rw === 'lk' ? 'A liquid you can only get from events. It is in your Locker.' : 'Unlocked in your trophy wall.', go: function () { if (rw === 'lk') RWV = 'lk'; goTab('rewards'); }});
  });
  if (out.length) saveG();
  return out.join(' · ');
}
/* awards won at events, for the trophy wall */
function evAwards() {
  var d = G.evd || {}, out = [];
  Object.keys(d).forEach(function (k) { var r = d[k]; if (r.rw !== 'aw') return; var dt = new Date(r.t); out.push({key: 'ev:' + k, id: 'ev', des: 'ev', name: r.n.toUpperCase(), wk: dt.toLocaleDateString('en-US', {month: 'short'}).toUpperCase() + ' ' + String(dt.getFullYear()).slice(2), n: r.n, d: 'Secret award from the ' + r.n + ' surprise event.', sub: awShort(r.t), on: true, p: {t: r.t}}); });
  out.sort(function (a, b) { return b.p.t - a.p.t; });
  out.push({key: 'ev:secret', id: 'evq', des: 'ev', name: '?', wk: '? ? ?', n: 'Secret award', d: 'Appears during a surprise event. Meet its rule while it is live to reveal it', sub: 'Appears during an event', on: false});
  return out;
}

/* ---------- the glow card at the top of Home ---------- */
function evClock(ms) { var s = Math.max(0, Math.floor(ms / 1000)); return ('0' + Math.floor(s / 3600)).slice(-2) + ':' + ('0' + Math.floor(s % 3600 / 60)).slice(-2) + ':' + ('0' + s % 60).slice(-2); }
var EVSEC = '';
function evPreview(o, got) {
  var rw = got ? got.rw : evReward(o);
  if (rw === 'lk') {
    var it = SMAP[got ? got.item : evDrop(o)] || SMAP.sl_ev_synchro;
    return '<span class="evtk" style="--tkLiq:' + it.b + ';--tkTop:' + it.c + '">' + frTank(.72, true, 52, 84) + '</span>';
  }
  var dt = got ? new Date(got.t) : null, k = awKey({des: 'ev', name: got ? got.n.toUpperCase() : '?', wk: got ? dt.toLocaleDateString('en-US', {month: 'short'}).toUpperCase() + ' ' + String(dt.getFullYear()).slice(2) : '? ? ?'}), src = AWC[k];
  return '<span class="awi evaw" data-k="' + esc(k) + '">' + (src ? '<img alt="" src="' + src + '">' : '') + '</span>' + (got ? '' : '<span class="evq">?</span>');
}
function renderEvents() {
  var box = $('evTop'); if (!box) return;
  if (!uid || GUEST) { box.hidden = true; return; }
  var o = evNow()[0];
  $('tHome').classList.toggle('dot', !!(o && !evGot(o)));
  if (!o) { box.hidden = true; box.innerHTML = ''; return; }
  var got = evGot(o), rw = got ? got.rw : evReward(o), now = Date.now();
  var reward = rw === 'lk' ? (got ? SMAP[got.item].name : 'Event-only liquid') : (got ? 'Secret award unlocked' : 'Secret award');
  box.hidden = false;
  box.className = 'evm' + (got ? ' done' : '');
  box.innerHTML = '<div class="in"><div class="top"><span class="live"><i></i>' + (got ? 'DONE' : 'LIVE') + '</span><span class="k">Surprise event</span><span class="cd" data-evend="' + o.b + '">' + evClock(o.b - now) + '</span></div>' +
    '<button type="button" class="row" data-evgo="' + rw + '"><span class="rw">' + evPreview(o, got) + '</span><span class="tx"><span class="nm">' + esc(o.ev.n.toUpperCase()) + '</span><span class="rule">' + esc(got ? 'You did it. It is yours.' : o.ev.d) + '</span><span class="rwd">' + (got ? '' : 'Reward: ') + '<b>' + esc(reward) + '</b></span></span></button></div>';
  setTimeout(awThumbs, 30);
}
function evTick() {
  if (!uid || GUEST) return;
  var o = evNow()[0], k = o ? o.key + (evGot(o) ? '+' : '') : '';
  if (k !== EVSEC) { EVSEC = k; renderEvents(); }
  if (o && !evGot(o)) {
    G.evseen = G.evseen || {};
    if (!G.evseen[o.key]) { G.evseen[o.key] = 1; var ks = Object.keys(G.evseen); if (ks.length > 40) delete G.evseen[ks[0]]; saveG(); notify({id: 'ev:' + o.key, title: 'Surprise event: ' + o.ev.n, text: o.ev.d + ' Today only. Reward: ' + (evReward(o) === 'lk' ? 'a liquid only events give.' : 'a secret award.'), go: function () { goTab('home'); }}); }
  }
}
(function () {
  var a = $('hmA'); if (!a) return;
  var d = document.createElement('div'); d.id = 'evTop'; d.hidden = true; a.insertBefore(d, a.firstChild);
  d.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-evgo]') : null; if (!b) return;
    var o = evNow()[0]; if (!o) return; var got = evGot(o);
    if (b.getAttribute('data-evgo') === 'lk') { RWV = 'lk'; goTab('rewards'); }
    else if (got) awOpen('ev:' + o.key); else awOpen('ev:secret');
  });
  setInterval(function () {
    if (document.hidden || $('homeView').hidden) return;
    var c = document.querySelector('#evTop [data-evend]'); if (c) c.textContent = evClock(+c.getAttribute('data-evend') - Date.now());
    evTick();
  }, 1000);
})();
