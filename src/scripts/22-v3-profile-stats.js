/* ===================== v3 profile (tank first) + stats page ===================== */
var WDS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
function v3weekBars(es) {
  var now = new Date(), d0 = new Date(now); d0.setHours(0, 0, 0, 0); var dow = (d0.getDay() + 6) % 7; d0.setDate(d0.getDate() - dow);
  var c = [0, 0, 0, 0, 0, 0, 0]; es.forEach(function (x) { var i = Math.floor((dstart(x.t) - d0.getTime()) / 864e5); if (i >= 0 && i < 7) c[i]++; });
  var mx = Math.max(1, Math.max.apply(null, c));
  return '<div class="pfwk">' + c.map(function (v, i) { return '<div><i class="' + (i === dow ? 'now' : v ? '' : 'z') + '" style="height:' + Math.max(6, Math.round(v / mx * 100)) + '%"></i><span>' + WDS[i] + '</span></div>'; }).join('') + '</div>';
}
function v3weekCount(es) { var a = winOf('w').a; return es.filter(function (x) { return x.t >= a; }).length; }
function v3sinceBlock(es, th, who, w, h, other) {
  var l = lastOf(es.filter(function (x) { return x.rel; })), lv = tankOf(es, th), ms = (+th > 0 ? +th : tankHrs()) * 3600000, el = l ? Date.now() - l.t : ms, le = lastOf(es);
  return '<div class="pfsince"><span class="v3k">Since ' + who + ' last load</span><div class="v3big" data-v3since="' + (l ? l.t : '') + '">' + (l ? v3since(l.t) : 'NONE YET') + '</div>' +
    '<div class="v3tk">' + frTank(lv, !other, w, h) + '<div class="v3tkl"><b>' + Math.floor(lv * 100) + '%</b></div></div>' +
    '<div class="sub2">' + (lv >= 1 ? 'Full' : 'Full in ' + fmtGap(ms - el)) + (le ? ' · last one ' + le.rate + '/10, ' + fmtMin(le.dur) : '') + '</div></div>';
}
setInterval(function () { if (document.hidden) return; var els = document.querySelectorAll('[data-v3since]'); for (var i = 0; i < els.length; i++) { var t = +els[i].getAttribute('data-v3since'); if (t) els[i].innerHTML = v3since(t); } }, 1000);
function renderProfile() {
  if (!uid || (!CLOUD && !ACC[uid])) return;
  var c = ctxOf(E), es = earnedSet(), dn = cleanName(P.dname), nm = dn || '@' + P.name;
  var joined = new Date(CLOUD ? CUSER.created_at : ACC[uid].created).toLocaleDateString(undefined, {month: 'short', year: 'numeric'});
  var tt = SMAP[eqOf('title')], title = tt && tt.id !== 't_none' ? tt.name : '';
  var pins = pinItems();
  var h = '<div class="v3 v3pf">' +
    '<div class="v3hero" style="padding:16px"><div class="pft">' + v3avL(dn || P.name, 68) + '<div style="min-width:0;flex:1"><div class="pfn v3big" style="font-size:' + (nm.length > 16 ? 26 : nm.length > 11 ? 30 : 36) + 'px">' + esc(nm.toUpperCase()) + '</div><div class="pfu">' + (dn ? '@' + esc(P.name) + ' · ' : '') + 'since ' + esc(joined) + '</div></div></div>' +
    (P.bio ? '<p class="pfb" style="margin-top:10px">' + esc(P.bio) + '</p>' : '') +
    '<div class="pftop" style="margin-top:12px;align-items:center"><div class="pftags">' + (title ? '<span class="pftag r">' + esc(title) + '</span>' : '') + (es.og ? '<span class="pftag">Founder</span>' : '') + '<span class="pftag">' + (({everyone: 'Everyone sees stats', friends: 'Friends see stats', me: 'Stats private'})[visOf()]) + '</span></div>' +
    '<div class="pfbtns"><button type="button" class="pfic" id="pfEdit" aria-label="Edit profile">' + v3i('edit', 20) + '</button><button type="button" class="pfic" id="pfSetV3" aria-label="Settings">' + v3i('gear', 20) + '</button></div></div></div>' +
    v3sinceBlock(E, 0, 'your', 150, 230) + '<p class="pffresh">Your stats and timer show up here after your first session.</p>' +
    '<button type="button" class="v3card pfsc" id="pfStatsOpen"><div class="v3sec" style="width:100%"><span class="v3k">Your stats</span><small style="font-weight:700">Open &#8250;</small></div>' +
    '<div class="pfsc3" style="width:100%"><div><div class="v3big">' + v3weekCount(E) + '</div><small>this week</small></div><div><div class="v3big">' + curStreak(E) + '</div><small>day streak</small></div><div><div class="v3big">' + avgOf(c.sum, c.n) + '</div><small>avg rating</small></div></div>' +
    '<div style="width:100%">' + v3weekBars(E) + '</div></button>' +
    '<div class="v3sec"><span class="v3k">Showcase</span><small>' + (pins.length ? 'edit to change' : '') + '</small></div>' +
    (pins.length ? '<div class="pfaw">' + pins.map(function (x) { var k = awKey(x), src = AWC[k]; return '<button type="button" class="awt" data-aw="' + esc(x.key) + '" aria-label="' + esc(x.n) + '"><span class="awi" data-k="' + esc(k) + '">' + (src ? '<img alt="" src="' + src + '">' : '') + '</span><b>' + esc(x.n) + '</b></button>'; }).join('') + '</div>' : '<p class="v3note">Earn awards in Rewards, then pin your favourite three with the edit button.</p>') +
    '</div>';
  $('pf').innerHTML = h;
  setTimeout(awThumbs, 30);
}
document.addEventListener('click', function (e) {
  var b = e.target.closest ? e.target.closest('#pfStatsOpen,#pfSetV3') : null; if (!b) return;
  if (b.id === 'pfStatsOpen') tab('stats'); else openSet();
});
/* ---------- stats page ---------- */
var STP = 'w';
function v3range(p) {
  var now = new Date(), a, b, pa, pb, lab, vs;
  if (p === 'w') { a = new Date(now); a.setHours(0, 0, 0, 0); a.setDate(a.getDate() - (a.getDay() + 6) % 7); b = new Date(a.getTime() + 7 * 864e5); pa = new Date(a.getTime() - 7 * 864e5); pb = a; lab = 'This week'; vs = 'vs last week'; }
  else if (p === 'm') { a = new Date(now.getFullYear(), now.getMonth(), 1); b = new Date(now.getFullYear(), now.getMonth() + 1, 1); pa = new Date(now.getFullYear(), now.getMonth() - 1, 1); pb = a; lab = a.toLocaleDateString(undefined, {month: 'long'}); vs = 'vs ' + pa.toLocaleDateString(undefined, {month: 'long'}); }
  else if (p === 'y') { a = new Date(now.getFullYear(), 0, 1); b = new Date(now.getFullYear() + 1, 0, 1); pa = new Date(now.getFullYear() - 1, 0, 1); pb = a; lab = String(now.getFullYear()); vs = 'vs ' + (now.getFullYear() - 1); }
  else { var f = E.length ? Math.min.apply(null, E.map(function (x) { return x.t; })) : now.getTime(); a = new Date(f); b = new Date(now.getTime() + 1); pa = pb = null; lab = 'All time'; vs = E.length ? 'since ' + fmtDate(f) : ''; }
  return {a: a.getTime(), b: b.getTime(), pa: pa ? pa.getTime() : 0, pb: pb ? pb.getTime() : 0, lab: lab, vs: vs};
}
function v3in(a, b) { return E.filter(function (x) { return x.t >= a && x.t < b; }); }
function v3sum(es) { var n = es.length, rel = es.filter(function (x) { return x.rel; }).length, m = 0, r = 0; es.forEach(function (x) { m += x.dur; r += x.rate; }); return {n: n, rel: rel, min: m, avg: n ? r / n : 0}; }
function v3dl(cur, prev, isAvg) { if (prev === null) return ''; var d = cur - prev; if (isAvg) { if (!cur || !prev) return ''; d = Math.round(d * 10) / 10; if (!d) return ''; return '<span class="dl' + (d < 0 ? ' n' : '') + '">' + (d > 0 ? '+' : '') + d.toFixed(1) + '</span>'; } if (!d) return ''; return '<span class="dl' + (d < 0 ? ' n' : '') + '">' + (d > 0 ? '+' : '') + d + '</span>'; }
function v3bars(p, R) {
  var vals = [], labs = [], now = Date.now(), cur = -1, i;
  if (p === 'w') { for (i = 0; i < 7; i++) { var s = R.a + i * 864e5; vals.push(v3in(s, s + 864e5).length); labs.push(WDS[i]); if (now >= s && now < s + 864e5) cur = i; } }
  else if (p === 'm') { var d = new Date(R.a), mo = d.getMonth(), k = 0; while (d.getMonth() === mo) { var ws = d.getTime(), we = new Date(d); we.setDate(we.getDate() + 7); var e = Math.min(we.getTime(), R.b); vals.push(v3in(ws, e).length); labs.push('W' + (++k)); if (now >= ws && now < e) cur = k - 1; d = we; } }
  else if (p === 'y') { var y = new Date(R.a).getFullYear(); for (i = 0; i < 12; i++) { var s2 = new Date(y, i, 1).getTime(), e2 = new Date(y, i + 1, 1).getTime(); vals.push(v3in(s2, e2).length); labs.push('JFMAMJJASOND'.charAt(i)); if (now >= s2 && now < e2) cur = i; } }
  else { var y0 = new Date(R.a).getFullYear(), y1 = new Date().getFullYear(); for (i = Math.max(y0, y1 - 5); i <= y1; i++) { vals.push(v3in(new Date(i, 0, 1).getTime(), new Date(i + 1, 0, 1).getTime()).length); labs.push(String(i)); } cur = vals.length - 1; }
  var mx = Math.max(1, Math.max.apply(null, vals));
  return '<div class="stbars">' + vals.map(function (v, k) { return '<div><em>' + (v || '') + '</em><i class="' + (k === cur ? 'now' : v ? '' : 'z') + '" style="height:' + Math.max(4, Math.round(v / mx * 100)) + '%"></i><span>' + labs[k] + '</span></div>'; }).join('') + '</div>';
}
function v3best(arr) { var m = 0, i = 0; arr.forEach(function (v, k) { if (v > m) { m = v; i = k; } }); return m ? i : -1; }
function v3Stats() {
  var el = $('sg'); if (!el) return;
  el.className = 'v3 v3st'; el.style.display = 'flex';
  var R = v3range(STP), cur = v3in(R.a, R.b), S1 = v3sum(cur), S0 = R.pa ? v3sum(v3in(R.pa, R.pb)) : null, c = ctxOf(E);
  var h = '<div class="sthd"><button type="button" class="stbk" data-st="back" aria-label="Back to profile">' + v3i('back', 18) + '</button><span class="v3big">STATS</span></div>' +
    '<div class="stseg">' + [['w', 'Week'], ['m', 'Month'], ['y', 'Year'], ['a', 'All']].map(function (x) { return '<button type="button" data-st="' + x[0] + '" aria-pressed="' + (STP === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>' +
    '<div class="stlab"><span class="v3big">' + esc(R.lab.toUpperCase()) + '</span><small style="font-size:13.5px;color:#b9b9c7">' + esc(R.vs) + '</small></div>';
  if (!E.length) { el.innerHTML = h + '<div class="v3card stempty">Log your first session and your numbers show up here.</div>'; return; }
  h += '<div class="sttl">' + [['Sessions', S1.n, S0 ? v3dl(S1.n, S0.n) : ''], ['Released', S1.rel, S0 ? v3dl(S1.rel, S0.rel) : ''], ['Time', fmtMin(S1.min), ''], ['Avg rating', S1.n ? S1.avg.toFixed(1) : '–', S0 ? v3dl(S1.avg, S0.avg, true) : '']].map(function (t) { return '<div class="v3card"><div class="v3k" style="font-size:10.5px">' + t[0] + '</div><div style="display:flex;align-items:baseline;margin-top:4px"><span class="v3big">' + t[1] + '</span>' + t[2] + '</div></div>'; }).join('') + '</div>';
  h += '<div class="v3card stc"><div class="v3sec"><span class="v3k">Activity</span><small>red is now</small></div>' + v3bars(STP, R) + '</div>';
  h += '<div class="v3card st3"><div><div class="v3big">' + curStreak(E) + '</div><small>day streak</small></div><div><div class="v3big">' + c.streak + '</div><small>longest</small></div><div><div class="v3big">' + (G.fz || 0) + '</div><small>freezes left</small></div></div>';
  var src = cur.length >= 5 ? cur : E, hr = [], wd = [0, 0, 0, 0, 0, 0, 0], rt = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], i;
  for (i = 0; i < 24; i++) hr.push(0);
  src.forEach(function (x) { var s = new Date(x.t - x.dur * 60000); hr[s.getHours()]++; wd[(s.getDay() + 6) % 7]++; rt[Math.max(1, Math.min(10, x.rate)) - 1]++; });
  var ph = v3best(hr), pw = v3best(wd), hmx = Math.max(1, Math.max.apply(null, hr)), wmx = Math.max(1, Math.max.apply(null, wd)), rmx = Math.max(1, Math.max.apply(null, rt)), pr = v3best(rt);
  var WDL = ['Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays', 'Sundays'];
  h += '<div class="v3card stc"><div class="v3sec"><span class="v3k">Your rhythm</span><small>' + (src === cur ? esc(R.lab.toLowerCase()) : 'all time') + '</small></div>' +
    '<div class="sth v3big">' + (ph >= 0 ? 'MOSTLY ' + pad(ph) + ':00 TO ' + pad((ph + 1) % 24) + ':00' : '') + '</div>' +
    '<div class="sthr">' + hr.map(function (v, k) { return '<i class="' + (k === ph ? 'pk' : v ? '' : 'z') + '" style="height:' + Math.max(6, Math.round(v / hmx * 100)) + '%"></i>'; }).join('') + '</div><div class="sthl"><span>00</span><span>06</span><span>12</span><span>18</span><span>23</span></div>' +
    '<div class="sth v3big" style="margin-top:14px">' + (pw >= 0 ? WDL[pw].toUpperCase() + ' ARE YOUR DAY' : '') + '</div>' +
    '<div class="stwd">' + wd.map(function (v, k) { return '<div><i class="' + (k === pw ? 'pk' : v ? '' : 'z') + '" style="height:' + Math.max(5, Math.round(v / wmx * 100)) + '%"></i><span>' + WDS[k] + '</span></div>'; }).join('') + '</div></div>';
  var BK = [[0, 10, 'under 10 min'], [10, 20, '10 to 20 min'], [20, 30, '20 to 30 min'], [30, 60, '30 to 60 min'], [60, 1e9, 'over an hour']], bb = null;
  BK.forEach(function (k) { var a = src.filter(function (x) { return x.dur >= k[0] && x.dur < k[1]; }); if (a.length >= 3) { var av = a.reduce(function (s, x) { return s + x.rate; }, 0) / a.length; if (!bb || av > bb.av) bb = {av: av, t: k[2]}; } });
  var rl = src.filter(function (x) { return x.rel; }), hl = src.filter(function (x) { return !x.rel; }), ins = [];
  if (bb) ins.push('Your best ones last <b>' + bb.t + '</b>.');
  if (rl.length >= 3 && hl.length >= 3) { var dr = rl.reduce(function (s, x) { return s + x.rate; }, 0) / rl.length - hl.reduce(function (s, x) { return s + x.rate; }, 0) / hl.length; if (Math.abs(dr) >= 0.3) ins.push('Released ones rate <b>' + Math.abs(dr).toFixed(1) + (dr > 0 ? ' higher' : ' lower') + '</b>.'); }
  var sa = v3sum(src);
  h += '<div class="v3card stc"><div class="v3sec"><span class="v3k">Ratings</span><small>' + (src === cur ? esc(R.lab.toLowerCase()) : 'all time') + '</small></div>' +
    '<div style="display:flex;align-items:baseline;gap:10px;margin-top:6px"><span class="v3big" style="font-size:48px">' + sa.avg.toFixed(1) + '</span><span style="font-size:15px;color:#d6d6e0">average' + (pr >= 0 ? ' · mostly ' + (pr + 1) + 's' : '') + '</span></div>' +
    '<div class="strt">' + rt.map(function (v, k) { return '<div><i class="' + (k === pr ? 'pk' : v ? '' : 'z') + '" style="height:' + Math.max(4, Math.round(v / rmx * 100)) + '%"></i><span>' + (k + 1) + '</span></div>'; }).join('') + '</div>' +
    (ins.length ? '<p class="stp">' + ins.join(' ') + '</p>' : '') + '</div>';
  var lg = E.reduce(function (m, x) { return !m || x.dur > m.dur ? x : m; }, null), dmap = {}, best = null;
  E.forEach(function (x) { var k = dstart(x.t); dmap[k] = (dmap[k] || 0) + 1; if (!best || dmap[k] > best.n) best = {n: dmap[k], t: k}; });
  var rs = E.filter(function (x) { return x.rel; }).sort(function (a, b) { return a.t - b.t; }), gap = null;
  for (i = 1; i < rs.length; i++) { var g = rs[i].t - rs[i - 1].t; if (!gap || g > gap.g) gap = {g: g, t: rs[i].t}; }
  var srt = E.slice().sort(function (a, b) { return a.t - b.t; }), run = 0, br = 0, bt = 0;
  srt.forEach(function (x) { if (x.rate >= 8) { run++; if (run > br) { br = run; bt = x.t; } } else run = 0; });
  h += '<div class="v3card strec"><div style="padding:12px 14px 4px"><span class="v3k">Records</span></div>' +
    (lg ? '<div class="rr"><span>Longest session</span><span><b>' + fmtMin(lg.dur) + '</b><small>' + fmtDate(lg.t) + '</small></span></div>' : '') +
    (best ? '<div class="rr"><span>Most in one day</span><span><b>' + best.n + '</b><small>' + fmtDate(best.t) + '</small></span></div>' : '') +
    (gap ? '<div class="rr"><span>Longest gap between loads</span><span><b>' + fmtGap(gap.g) + '</b><small>ended ' + fmtDate(gap.t) + '</small></span></div>' : '') +
    (br ? '<div class="rr"><span>Rated 8+ in a row</span><span><b>' + br + '</b><small>' + fmtDate(bt) + '</small></span></div>' : '') + '</div>';
  var tg = {}; E.forEach(function (x) { (x.tags || []).forEach(function (t) { tg[t] = tg[t] || {c: 0, r: 0}; tg[t].c++; tg[t].r += x.rate; }); });
  var tk = Object.keys(tg).sort(function (a, b) { return tg[b].c - tg[a].c; }).slice(0, 5);
  if (tk.length) { var tmx = tg[tk[0]].c; h += '<div class="v3card stc"><div class="v3sec"><span class="v3k">Tags</span><small>count · avg rating</small></div><div class="sttg">' + tk.map(function (t) { return '<div><b>' + esc(t) + '</b><span class="v3bar"><i style="width:' + Math.round(tg[t].c / tmx * 100) + '%"></i></span><em>' + tg[t].c + '</em><small>' + (tg[t].r / tg[t].c).toFixed(1) + '</small></div>'; }).join('') + '</div></div>'; }
  h += '<button type="button" class="v3card stall" data-st="all"><span><b>All sessions</b><small>' + E.length + ' logged · search, edit, delete</small></span><i>&#8250;</i></button>';
  el.innerHTML = h;
}
function renderStats() { if (!$('statsView').hidden) v3Stats(); }
$('statsView').addEventListener('click', function (e) {
  var b = e.target.closest ? e.target.closest('[data-st]') : null; if (!b) return;
  var v = b.getAttribute('data-st');
  if (v === 'back') { tab('profile'); return; }
  if (v === 'all') { entFilter = ''; entMax = 50; tab('entries'); return; }
  STP = v; v3Stats();
});

