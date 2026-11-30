/* ===================== friend page (F1) and its manage sheet (F4) =====================
   Hero with a quoted bio, their tank, Duel / Invite to tank / Nudge, what they have live (each person shown only as their
   own setting allows), their loads by week, month or all, you vs them, and their rewards. The ··· button opens the sheet. */
var FPR = 'w', FINFO = {}, FLIVE = {}, FPAT = {}, FPM = {rm: false, bl: false, rep: false, nick: false};
function fpId(n) { return FR[n] && FR[n].id; }
function fpLoad(n) {
  if (!n || (FPAT[n] && Date.now() - FPAT[n] < 60000)) return;
  FPAT[n] = Date.now();
  if (!CLOUD) { fpDemo(n); return; }
  var id = fpId(n); if (!id) return;
  Promise.all([sb.rpc('friend_info', {other: id}), sb.rpc('friend_live', {other: id})]).then(function (r) {
    var i = r[0].data && r[0].data[0];
    FINFO[n] = i ? {friends: i.friends, since: i.since ? Date.parse(i.since) : 0, joined: i.joined ? Date.parse(i.joined) : 0, hid: !!i.hidden_by_me, dw: i.duel_wins, ft: i.full_tanks} : {err: !!r[0].error};
    FLIVE[n] = r[1].error ? [] : fpGroup(r[1].data || []);
    if (openF === n) renderFriendView();
  }, function () {});
}
/* rows from friend_live -> one item per duel or tank */
function fpGroup(rows) {
  var by = {}, out = [];
  rows.forEach(function (x) {
    var k = x.kind + ':' + x.item_id, it = by[k];
    if (!it) { it = by[k] = {kind: x.kind, id: x.item_id, title: x.title || '', st: x.stat, unit: x.unit, goal: x.goal, total: x.total, a: x.starts_at ? Date.parse(x.starts_at) : 0, b: x.ends_at ? Date.parse(x.ends_at) : 0, ppl: [], priv: 0, me: false}; out.push(it); }
    if (x.is_me) it.me = true;
    if (x.username == null) { it.priv++; return; }
    it.ppl.push({n: x.username, dn: x.display_name || '', them: !!x.is_them, me: !!x.is_me, v: x.val == null ? null : +x.val});
  });
  return out;
}
/* demo: build the same from what this browser knows */
function fpDemo(n) {
  var u = api.find(n), out = [];
  FINFO[n] = {friends: 2 + n.length % 4, since: Date.now() - (9 + n.length) * 864e5, joined: Date.now() - 60 * 864e5, hid: !!(S.hideFrom || {})[n], dw: 0, ft: 0};
  (G.du || []).forEach(function (d) {
    if (d.f !== n || d.done || d.pend) return;
    out.push({kind: 'duel', id: d.id, st: d.st, a: d.a, b: d.b, me: true, priv: 0, ppl: [{n: P.name || 'you', me: true, v: dval(d.st, E, d.a, d.b)}, {n: n, them: true, v: u && !u.priv ? dval(d.st, u.entries, d.a, d.b) : null}]});
  });
  if (DUELING_DEMO[n] && u && !u.priv) { var a = Date.now() - 864e5, b = Date.now() + 2 * 864e5; out.push({kind: 'duel', id: 'demo-' + n, st: 'l', a: a, b: b, me: false, priv: 1, ppl: [{n: n, them: true, v: dval('l', u.entries, a, b)}]}); }
  (CREWS.list || []).forEach(function (c) {
    var ins = cxIn(c); if (!cxSt(c).live || !ins.some(function (m) { return m.n === n; })) return;
    var it = {kind: 'tank', id: c.id, title: c.name, unit: c.unit, goal: c.goal, total: cxTot(c), a: c.st, b: c.dl, me: true, priv: 0, ppl: []};
    ins.forEach(function (m) { if (m.hid) it.priv++; else it.ppl.push({n: m.me ? P.name || 'you' : m.n, dn: m.dn || '', them: m.n === n, me: !!m.me, v: m.me ? cxMine(c) : m.c}); });
    out.push(it);
  });
  FLIVE[n] = out;
}
function fpWho(p) { return p.me ? 'You' : F.indexOf(p.n) >= 0 ? frName(p.n) : p.dn || p.n; } // your nickname for a friend wins over their display name
function fpLive(n) {
  var L = FLIVE[n] || []; if (!L.length) return '';
  return '<div class="v3sec fpsec"><span class="v3k">Live now</span><small>' + L.length + (L.length === 1 ? ' running' : ' running') + '</small></div><div class="fplive">' + L.map(function (it) {
    var left = it.b ? '<span data-end="' + it.b + '">' + cdTxt(it.b - Date.now()) + '</span> left' : 'no deadline', open = it.me ? ' data-fpl="' + it.kind + ':' + esc(String(it.id)) + '" role="button" tabindex="0"' : '';
    if (it.kind === 'duel') {
      var a = it.ppl.filter(function (p) { return p.them; })[0], b = it.ppl.filter(function (p) { return !p.them; })[0], f = function (p) { return p && p.v != null ? dfmt(it.st, p.v) : '–'; };
      return '<div class="fplc"' + open + '><div class="fplt"><span class="fplp"><i></i>Live duel</span><small>' + esc(DS[it.st] ? DS[it.st][0] : '') + ' · ' + left + '</small></div>' +
        '<div class="fpld"><b>' + esc(a ? fpWho(a) : 'Private') + '</b><span class="v3big">' + f(a) + '<i>:</i>' + f(b) + '</span><b>' + (b ? esc(fpWho(b)) : '<em>Private</em>') + '</b></div></div>';
    }
    var lv = Math.min(1, (it.total || 0) / Math.max(1, it.goal || 1)), ppl = it.ppl.slice().sort(function (x, y) { return (y.v || 0) - (x.v || 0); });
    return '<div class="fplc"' + open + '><div class="fplt"><span class="fplp"><i></i>Crew tank</span><small>' + esc(CXU[it.unit] ? CXU[it.unit][0] : '') + ' · ' + left + '</small></div>' +
      '<div class="fplk"><b>' + esc(it.title) + '</b><span class="v3big">' + cxFmt(Math.min(it.total || 0, it.goal), it.unit) + '<em>/' + cxFmt(it.goal, it.unit) + '</em></span></div>' +
      '<div class="fplb"><i style="width:' + Math.round(lv * 100) + '%"></i></div>' +
      '<div class="fplm">' + ppl.map(function (p) { return '<span' + (p.them ? ' class="t"' : '') + '>' + esc(fpWho(p)) + ' <b>' + (p.v == null ? '–' : cxFmt(p.v, it.unit)) + '</b></span>'; }).join('') + (it.priv ? '<span class="pv">+' + it.priv + ' private</span>' : '') + '</div></div>';
  }).join('') + '</div>';
}
function fpLoads(n, es) {
  var now = Date.now(), cut = FPR === 'w' ? now - 7 * 864e5 : FPR === 'm' ? now - 30 * 864e5 : 0, w = lwForms();
  var list = es.filter(function (x) { return x.t >= cut; }).sort(function (a, b) { return b.t - a.t; }), lim = 40, h = '';
  h += '<div class="v3sec fpsec"><span class="v3k">Their loads</span><span class="fpseg" role="tablist">' + [['w', 'Week'], ['m', 'Month'], ['a', 'All']].map(function (s) { return '<button type="button" data-fpr="' + s[0] + '" aria-pressed="' + (FPR === s[0]) + '">' + s[1] + '</button>'; }).join('') + '</span></div>';
  if (!list.length) return h + '<div class="v3card fpnone">' + (FPR === 'a' ? 'Nothing logged yet.' : 'Nothing in the last ' + (FPR === 'w' ? '7' : '30') + ' days.') + '</div>';
  var day = '', open = false;
  h += '<div class="fploads">';
  list.slice(0, lim).forEach(function (x) {
    var d = hxDay(x.t);
    if (d !== day) { if (open) h += '</div>'; day = d; h += '<div class="fpday">' + esc(d) + '</div><div class="v3card hxl2">'; open = true; }
    h += hxRow(x, w);
  });
  if (open) h += '</div>';
  h += '</div>';
  if (list.length > lim) h += '<button type="button" class="fpall" data-fv="hist">See all ' + list.length + ' in their history</button>';
  return h;
}
function v3friendHtml(u) {
  var n = openF; fpLoad(n);
  var es = u.entries || [], c = ctxOf(es), dn = nickOf(n) || dispOf(n) || '', inf = FINFO[n] || {};
  var sub = '@' + esc(n) + (inf.friends != null ? ' · ' + inf.friends + (inf.friends === 1 ? ' friend' : ' friends') : '') + (inf.since ? ' · friends since ' + new Date(inf.since).toLocaleDateString('en-GB', {month: 'short', year: 'numeric'}) : '');
  var h = '<div class="v3 v3pf fp1"><div class="fphero">' + v3av(n, 96) + '<div class="fpnm">' + esc(dn || n) + '</div><div class="fpsub">' + sub + '</div></div>';
  if (u.bio) h += '<div class="fpbio"><span aria-hidden="true">&#8220;</span><p>' + esc(u.bio) + '</p></div>';
  if (u.priv) h += '<div class="v3card fppriv">' + v3i('locker', 20) + '<span>' + esc(fn(n)) + ' keeps their stats private.</span></div>';
  else {
    var l = es.slice().sort(function (a, b) { return b.t - a.t; })[0], lv = tankOf(es, u.th);
    h += '<div class="fptank"><div class="fptk" data-fv="hist" role="button" tabindex="0" aria-label="Their history">' + frTank(lv, false, 108, 166) + '</div><div class="fptx"><div class="v3k">Since their last load</div><div class="v3big">' + (l ? v3since(l.t) : 'NONE YET') + '</div><small>' + (lv >= 1 ? 'Tank full' : 'Tank ' + Math.floor(lv * 100) + '%') + (l ? ' · last one ' + l.rate + '/10, ' + fmtMin(l.dur) : '') + '</small></div></div>';
  }
  var cn = canNudge(n), nudged = S.nudged && S.nudged[n] === socDK();
  h += '<div class="pfact fpact"><button type="button" class="fpb red" data-fv="duel">Duel</button><button type="button" class="fpb" data-fv="tank">Invite to tank</button>' +
    '<button type="button" class="fpb ic' + (nudged ? ' done' : '') + '"' + (cn ? ' data-nudge="' + esc(n) + '"' : ' disabled') + ' aria-label="' + (nudged ? 'Nudged today' : cn ? 'Nudge' : 'Nudge works when their tank is full') + '" title="' + (nudged ? 'Nudged today' : cn ? 'Nudge' : 'Nudge works when their tank is full') + '">' + v3i('bell', 20) + '</button></div>';
  if (!u.priv) h += '<div class="v3card pfn3"><div><div class="v3big">' + v3weekCount(es) + '</div><small>this week</small></div><div><div class="v3big">' + avgOf(c.sum, c.n) + '</div><small>avg rating</small></div><div><div class="v3big">' + curStreak(es) + '</div><small>day streak</small></div></div>';
  h += fpLive(n);
  if (!u.priv) h += fpLoads(n, es);
  var ds = (G.du || []).filter(function (d) { return d.f === n && d.done && d.res; }).sort(function (a, b) { return (a.b || a.cid || 0) - (b.b || b.cid || 0); });
  var w = ds.filter(function (d) { return d.res === 'w'; }).length, lo = ds.filter(function (d) { return d.res === 'l'; }).length;
  var tanks = (CREWS.list || []).filter(function (cr) { return (cr.members || []).some(function (m) { return m.n === n && m.st === 'in'; }); }).length;
  h += '<div class="v3card fph2h"><div><div class="v3k">You vs ' + esc(dn || n) + '</div><div class="fph2hs"><span class="v3big">' + w + '<i>:</i>' + lo + '</span><small>' + ds.length + (ds.length === 1 ? ' duel' : ' duels') + (tanks ? ' · ' + tanks + (tanks === 1 ? ' tank' : ' tanks') + ' together' : '') + '</small></div></div>' +
    (ds.length ? '<div class="h2hr">' + ds.slice(-6).map(function (d) { return '<i class="' + (d.res === 'w' ? 'w' : '') + '">' + (d.res === 'w' ? 'W' : d.res === 'l' ? 'L' : 'D') + '</i>'; }).join('') + '</div>' : '') + '</div>';
  var got = fpAwards(n, u).length;
  h += '<button type="button" class="v3card fprw" data-fv="aw">' + v3i('rewards', 22) + '<span><b>Rewards</b><small>' + (u.priv ? 'Only their showcase' : got + (got === 1 ? ' award earned' : ' awards earned')) + '</small></span>' + v3i('chev', 18) + '</button>';
  return h + '</div>';
}
/* their awards: milestones worked out from their loads, plus duel wins and full tanks from the server, plus their showcase */
function fpAwards(n, u) {
  if (u.priv) return [];
  var inf = FINFO[n] || {}, c = ctxOf(u.entries || []);
  c.dw = inf.dw || 0; c.crw = inf.ft || 0; c.og = !!(inf.joined && inf.joined < Date.UTC(2027, 0, 1));
  var top = {};
  BADGES.forEach(function (b) { if (b.own && b.fam !== 'tags' && b.fam !== 'puzzle') return; try { if (b.f(c) && (!top[b.fam] || b.sec || top[b.fam].tier < b.tier)) top[b.sec ? b.id : b.fam] = b; } catch (e) {} });
  return Object.keys(top).map(function (k) { return top[k]; });
}
var FV = {};
(function () {
  var o = renderFriendView;
  renderFriendView = function () {
    var r = o.apply(this, arguments);
    if (openF && !$('fDetail').hidden) {
      var u = api.find(openF);
      if (u) { $('fBody').innerHTML = v3friendHtml(u); setTimeout(awThumbs, 30); }
      var st = $('fStar');
      if (!st) { st = document.createElement('button'); st.type = 'button'; st.id = 'fStar'; st.innerHTML = v3i('star', 20); $('fMore').parentNode.insertBefore(st, $('fMore')); st.addEventListener('click', function () { if (openF) favSet(openF, !isFav(openF)); }); }
      favSync(); var on = isFav(openF); st.setAttribute('aria-pressed', on ? 'true' : 'false'); st.setAttribute('aria-label', on ? 'Remove from favorites' : 'Add to favorites'); st.title = on ? 'Favorite' : 'Add to favorites';
    } else fpClose();
    return r;
  };
})();
$('fBody').addEventListener('click', function (e) {
  var t = e.target.closest ? e.target : null; if (!t) return;
  var r = t.closest('[data-fpr]'); if (r) { e.stopPropagation(); FPR = r.getAttribute('data-fpr'); renderFriendView(); return; }
  var lc = t.closest('[data-fpl]');
  if (lc) { e.stopPropagation(); var k = lc.getAttribute('data-fpl').split(':'); if (k[0] === 'tank') lnOpenCrew(k[1]); else { var d = (G.du || []).filter(function (x) { return !x.done && (String(x.cid || x.id) === k[1] || String(x.id) === k[1]); })[0]; if (d) dvOpen(String(d.cid || d.id)); } return; }
  var b = t.closest('[data-fv]'); if (!b) return;
  e.stopPropagation();
  var a = b.getAttribute('data-fv');
  if (a === 'duel') { cmpOpen('duCard', openF); return; }
  if (a === 'hist') { hxOpen(openF, false); return; }
  if (a === 'tank') { fpSheet('tank'); return; }
  if (a === 'aw') { fpSheet('aw'); return; }
}, true);
$('fBody').addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.getAttribute && (e.target.getAttribute('data-fpl') || e.target.getAttribute('data-fv'))) { e.preventDefault(); e.target.click(); } });

/* ---------- the sheet: manage (F4), invite to a tank, their rewards ---------- */
function fpSheetEl() {
  var s = $('fpSheet');
  if (!s) {
    s = document.createElement('div'); s.id = 'fpSheet'; s.className = 'fpsh'; s.hidden = true; s.setAttribute('role', 'dialog'); s.setAttribute('aria-modal', 'true');
    s.innerHTML = '<div class="fpshbg" data-fpx></div><div class="fpshc v3"><div class="fpshg" aria-hidden="true"></div><div id="fpShB"></div></div>';
    document.body.appendChild(s); s.addEventListener('click', fpSheetClick); s.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.id === 'fpNick') { e.preventDefault(); fpNickSave(); } });
  }
  return s;
}
function fpSheet(mode) {
  if (!openF) return;
  var s = fpSheetEl(); s.setAttribute('data-mode', mode); FPM = mode === 'menu' ? {rm: false, bl: false, rep: false, nick: false} : FPM;
  fpSheetRender(); s.hidden = false; document.documentElement.classList.add('fpshopen');
  setTimeout(function () { var f = s.querySelector('button'); if (f) f.focus({preventScroll: true}); }, 40);
}
function fpClose() { var s = $('fpSheet'); if (s && !s.hidden) { s.hidden = true; document.documentElement.classList.remove('fpshopen'); } }
function fpRow(act, label, note, cls) { return '<button type="button" class="fpr' + (cls ? ' ' + cls : '') + '" data-fpa="' + act + '"><b>' + label + '</b>' + (note ? '<small>' + note + '</small>' : '') + '</button>'; }
function fpSheetRender() {
  var s = $('fpSheet'), n = openF, mode = s.getAttribute('data-mode'), u = api.find(n) || {}, inf = FINFO[n] || {}, dn = nickOf(n) || dispOf(n) || n, h;
  h = '<div class="fpshh">' + v3av(n, 44) + '<span><b>' + esc(dn) + '</b><small>' + (inf.since ? 'Friends since ' + new Date(inf.since).toLocaleDateString('en-GB', {month: 'short', year: 'numeric'}) : '@' + esc(n)) + '</small></span></div>';
  if (mode === 'menu') {
    var mutedA = !!(S.muteA || {})[n], hid = CLOUD ? !!inf.hid : !!(S.hideFrom || {})[n];
    h += '<div class="fpgrp">' + (FPM.nick ? '<div class="fpnick"><input type="text" id="fpNick" maxlength="24" placeholder="Nickname only you see" value="' + esc(nickOf(n)) + '"><button type="button" data-fpa="nicksave">Save</button></div>' : fpRow('nick', nickOf(n) ? 'Change nickname' : 'Set a nickname', 'only you see it')) +
      fpRow('mute', mutedA ? 'Unmute their activity' : 'Mute their activity', mutedA ? 'muted' : 'no inbox updates or nudges') +
      fpRow('hide', hid ? 'Show them my stats' : 'Hide my stats from them', hid ? 'hidden from them' : 'even if they are your friend') + '</div>';
    h += '<div class="fpgrp dn">' + fpRow('rm', FPM.rm ? 'Tap again to remove' : 'Remove friend', 'you can add them again', FPM.rm ? 'sure' : '') +
      fpRow('block', FPM.bl ? 'Tap again to block' : 'Block', 'they can’t find or add you', FPM.bl ? 'sure' : '') +
      (FPM.rep ? '<div class="fprep"><small>Why are you reporting them?</small>' + ['Spam or fake account', 'Harassment', 'Under 18', 'Something else'].map(function (x) { return '<button type="button" data-fprep="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</div>' : fpRow('report', 'Report', 'goes to us, they aren’t told')) + '</div>';
    h += '<button type="button" class="fpcancel" data-fpx>Cancel</button>';
  } else if (mode === 'tank') {
    var live = cxLive().filter(function (c) { return !(c.members || []).some(function (m) { return m.n === n && (m.st === 'in' || m.st === 'invited'); }); });
    h += '<div class="fpshk">Invite ' + esc(dn) + ' to a tank</div><div class="fpgrp">' + live.map(function (c) { var s2 = cxSt(c); return fpRow('inv:' + c.id, esc(c.name), cxFmt(Math.min(s2.tot, c.goal), c.unit) + ' of ' + cxFmt(c.goal, c.unit) + ' · ' + cxIn(c).length + ' in'); }).join('') +
      fpRow('newtank', 'Start a new tank with them', live.length ? '' : cxLive().length ? 'already in all your live tanks' : '') + '</div><button type="button" class="fpcancel" data-fpx>Cancel</button>';
  } else {
    var aw = fpAwards(n, u), ps = (u.pins || []).filter(function (p) { return p && p.des; }).slice(0, 6);
    h += '<div class="fpshk">' + esc(dn) + '’s rewards</div>';
    if (aw.length) h += '<div class="awg fpawg">' + aw.map(function (b) { var k = awKey({des: b.des, name: b.sec ? b.n.toUpperCase() : undefined}); return '<div class="awt"><span class="awi" data-k="' + esc(k) + '">' + (AWC[k] ? '<img alt="" src="' + AWC[k] + '">' : '') + '</span><b>' + esc(b.n) + '</b></div>'; }).join('') + '</div>';
    if (inf.dw || inf.ft) h += '<p class="fpawn">' + (inf.dw ? inf.dw + (inf.dw === 1 ? ' duel won' : ' duels won') : '') + (inf.dw && inf.ft ? ' · ' : '') + (inf.ft ? inf.ft + (inf.ft === 1 ? ' crew tank filled' : ' crew tanks filled') : '') + '</p>';
    if (ps.length) h += '<div class="fpshk sm">Showcase</div><div class="awg fpawg">' + ps.map(function (p) { var x = {des: p.des, name: p.name || undefined, wk: p.sub || undefined}, k = awKey(x); return '<div class="awt"><span class="awi" data-k="' + esc(k) + '">' + (AWC[k] ? '<img alt="" src="' + AWC[k] + '">' : '') + '</span><b>' + esc(p.n || '') + '</b></div>'; }).join('') + '</div>';
    if (!aw.length && !ps.length) h += '<p class="fpawn">' + (u.priv ? esc(fn(n)) + ' keeps their stats private.' : 'No awards yet.') + '</p>';
    h += '<button type="button" class="fpcancel" data-fpx>Close</button>';
    setTimeout(awThumbs, 30);
  }
  $('fpShB').innerHTML = h;
}
function fpNickSave() {
  var v = ($('fpNick') || {}).value; v = String(v || '').trim().slice(0, 24); S.nick = S.nick || {};
  if (v) S.nick[openF] = v; else delete S.nick[openF];
  saveS(); FPM.nick = false; render(); renderFriendView(); fpSheetRender(); toast(v ? 'Nickname saved' : 'Nickname removed');
}
async function fpSheetClick(e) {
  var t = e.target.closest ? e.target : null; if (!t) return;
  if (t.closest('[data-fpx]')) { fpClose(); return; }
  var rp = t.closest('[data-fprep]'), n = openF, id = fpId(n);
  if (rp) {
    var why = rp.getAttribute('data-fprep');
    if (CLOUD && id) { var r = await sb.rpc('report_user', {other: id, reason: why}); toast(r.error ? 'Could not send the report. Try again.' : r.data === 'limit' ? 'You have sent a lot of reports today. Try again tomorrow.' : 'Report sent. Thank you.'); }
    else toast('Report sent (demo).');
    fpClose(); return;
  }
  var b = t.closest('[data-fpa]'); if (!b) return;
  var a = b.getAttribute('data-fpa');
  if (a === 'nick') { FPM.nick = true; fpSheetRender(); setTimeout(function () { var i = $('fpNick'); if (i) { i.focus(); i.select(); } }, 30); return; }
  if (a === 'nicksave') { fpNickSave(); return; }
  if (a === 'mute') {
    S.muteA = S.muteA || {}; S.muteN = S.muteN || {};
    if (S.muteA[n]) { delete S.muteA[n]; delete S.muteN[n]; } else { S.muteA[n] = 1; S.muteN[n] = 1; }
    saveS(); fpSheetRender(); toast(S.muteA[n] ? 'Their activity is muted.' : 'Their activity is back on.'); return;
  }
  if (a === 'hide') {
    var inf = FINFO[n] = FINFO[n] || {}, on = !(CLOUD ? inf.hid : (S.hideFrom || {})[n]);
    if (CLOUD && id) { var r2 = await sb.rpc('set_stat_hide', {other: id, hide: on}); if (r2.error) { toast('Could not change that. Try again.'); return; } inf.hid = on; }
    else { S.hideFrom = S.hideFrom || {}; if (on) S.hideFrom[n] = 1; else delete S.hideFrom[n]; saveS(); inf.hid = on; }
    fpSheetRender(); toast(on ? 'They can’t see your stats now.' : 'They can see your stats again.'); return;
  }
  if (a === 'rm' || a === 'block') {
    var k = a === 'rm' ? 'rm' : 'bl';
    if (!FPM[k]) { FPM.rm = FPM.bl = false; FPM[k] = true; fpSheetRender(); return; }
    fpClose(); openF = '';
    if (CLOUD && id) {
      var r3 = await sb.rpc(a === 'rm' ? 'remove_friend' : 'block_user', {other: id});
      if (r3.error) toast('Could not do that. Try again.'); else toast(a === 'rm' ? 'Removed ' + fn(n) + '.' : 'Blocked ' + fn(n) + '.');
      await refreshSocial(); render(); return;
    }
    F = F.filter(function (x) { return x !== n; }); saveF();
    if (a === 'block') { S.blocked = S.blocked || {}; S.blocked[n] = 1; saveS(); }
    render(); toast(a === 'rm' ? 'Removed ' + fn(n) + '.' : 'Blocked ' + fn(n) + '.'); return;
  }
  if (a === 'report') { FPM.rep = true; fpSheetRender(); return; }
  if (a === 'newtank') { fpClose(); if (typeof CX !== 'undefined') { CX.mem = [n]; CX.q = ''; } lnOpenCrew('new'); return; }
  if (a.indexOf('inv:') === 0) {
    var cid = a.slice(4), c = cxById(cid); fpClose(); if (!c) return;
    if (!CLOUD) { cxDemoEdit(c.id, function (d) { d.members = (d.members || []).concat([n]); }); await crewLoad(); render(); toast(fn(n) + ' joined ' + c.name + ' (demo).'); return; }
    crewAct('invite_crew3', {p_crew: c.id, name: n}, 'Invite sent to @' + n + '.', function () {}); toast('Invite sent to ' + fn(n) + '.');
  }
}
document.addEventListener('keydown', function (e) { var s = $('fpSheet'); if (e.key === 'Escape' && s && !s.hidden) fpClose(); });
setInterval(function () { if ($('fDetail').hidden) return; document.querySelectorAll('#fBody .fplive [data-end]').forEach(function (el) { el.textContent = cdTxt(+el.getAttribute('data-end') - Date.now()); }); }, 1000);
