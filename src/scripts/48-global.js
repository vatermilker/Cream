/* ===================== Global tab =====================
   The world tank (a globe filled with cream; no goal yet), world totals, the world leaderboard, records,
   Discover search and public profiles. Totals count everyone anonymously; names only for people who allow it. */
var GL = {range: 'a', metric: 'l', period: 'w', stats: null, board: {}, rec: null, at: 0, more: false};
var GL_DEMO_PPL = [['kai_m', 12, .3, 'Here for the leaderboard.'], ['marco.v', 9, .55, 'Keeping it simple.'], ['velvet_rush', 7, .8, 'Slow mornings, fast evenings.'], ['lena_k', 5, .65, 'Quiet but consistent.'], ['nightowl88', 4, 1, 'Night shifts.']];
function glNum(n) { return n == null ? '–' : Number(n).toLocaleString('en-US'); }
function glLv(last, hrs) { if (!last) return 0; var ms = (+hrs > 0 ? +hrs : 24) * 3600000; return Math.max(0, Math.min(1, (Date.now() - last) / ms)); }
function glShow() { glRender(); if (Date.now() - GL.at > 30000) glLoad(); }
async function glLoad() {
  GL.at = Date.now();
  if (!CLOUD) { glDemo(); glRender(); return; }
  var k = GL.metric + GL.period;
  try {
    var r = await Promise.all([sb.rpc('global_stats'), sb.rpc('global_board', {p_metric: GL.metric, p_period: GL.period}), sb.rpc('global_records')]);
    if (r[0].error) { GL.err = true; glRender(); return; }
    GL.err = false; GL.stats = r[0].data && r[0].data[0];
    GL.board[k] = (r[1].data || []).map(function (x) { return {rk: x.rnk, of: x.of_n, n: x.username, dn: x.display_name || '', v: +x.val, lv: glLv(x.last_rel ? Date.parse(x.last_rel) : 0, x.tank_hrs), duel: !!x.in_duel, me: !!x.is_me}; });
    GL.rec = r[2].data && r[2].data[0];
  } catch (e) { GL.err = true; }
  glRender();
}
async function glBoard() {
  var k = GL.metric + GL.period; if (GL.board[k] || !CLOUD) { if (!CLOUD) glDemo(); glRender(); return; }
  var r = await sb.rpc('global_board', {p_metric: GL.metric, p_period: GL.period});
  GL.board[k] = (r.data || []).map(function (x) { return {rk: x.rnk, of: x.of_n, n: x.username, dn: x.display_name || '', v: +x.val, lv: glLv(x.last_rel ? Date.parse(x.last_rel) : 0, x.tank_hrs), duel: !!x.in_duel, me: !!x.is_me}; });
  glRender();
}
/* demo: a made-up world so the page can be seen without the backend */
function glDemo() {
  var mine = E.filter(function (x) { return x.rel; }), wk = Date.now() - 7 * 864e5;
  GL.stats = {people: 12840, active_now: 312, loads_all: 1482306 + mine.length, loads_week: 26905, loads_today: 4210, live_duels: 41, live_tanks: 18};
  var f = {l: 1, s: .9, w: .25, r: .7}[GL.metric] * (GL.period === 'm' ? 3.6 : 1), mv = GL.metric === 'l' ? mine.filter(function (x) { return x.t > wk; }).length * (GL.period === 'm' ? 3 : 1) : GL.metric === 's' ? curStreak(E) : GL.metric === 'r' ? 6.8 : 0;
  var rows = GL_DEMO_PPL.map(function (p, i) { return {n: p[0], dn: '', v: GL.metric === 'r' ? +(9.1 - i * .4).toFixed(1) : Math.round(p[1] * f), lv: p[2], duel: i === 1, me: false}; });
  rows.forEach(function (r, i) { r.rk = i + 1; });
  GL.board[GL.metric + GL.period] = rows.concat([{rk: 412, of: 2290, n: P.name || 'you', v: mv, lv: tankOf(E), me: true}]);
  GL.rec = {streak_user: 'nightowl88', streak_days: 64, tank_goal: 500, tank_unit: 'l', tank_people: 22};
}
/* the world tank: a chrome globe with cream inside */
function glGlobe(size) {
  var lv = .6, y = 186 - lv * 172, id = 'gw' + Math.random().toString(36).slice(2, 7);
  var mer = [20, 44, 66].map(function (rx) { return '<ellipse cx="100" cy="100" rx="' + rx + '" ry="86"/>'; }).join(''), lat = [-52, -26, 0, 26, 52].map(function (dy) { var w = Math.sqrt(86 * 86 - dy * dy); return '<path d="M' + (100 - w) + ' ' + (100 + dy) + 'Q100 ' + (100 + dy + dy * .12 + 6) + ' ' + (100 + w) + ' ' + (100 + dy) + '"/>'; }).join('');
  return '<svg class="glglobe" viewBox="0 0 200 200" width="' + size + '" height="' + size + '" aria-hidden="true"><defs>' +
    '<linearGradient id="' + id + 'r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#9ea2aa"/><stop offset=".5" stop-color="#3b3e45"/><stop offset=".7" stop-color="#d7dade"/><stop offset="1" stop-color="#6b6f78"/></linearGradient>' +
    '<linearGradient id="' + id + 'm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf7"/><stop offset="1" stop-color="#d9d1c2"/></linearGradient>' +
    '<radialGradient id="' + id + 'g" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#2a2a33"/><stop offset="1" stop-color="#060608"/></radialGradient>' +
    '<clipPath id="' + id + 'c"><circle cx="100" cy="100" r="86"/></clipPath></defs>' +
    '<circle cx="100" cy="100" r="97" fill="url(#' + id + 'r)"/><circle cx="100" cy="100" r="88" fill="url(#' + id + 'g)"/>' +
    '<g clip-path="url(#' + id + 'c)"><g class="glwave"><path fill="url(#' + id + 'm)" d="M-200 ' + y + ' q25 -9 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 V220 H-200 Z"/></g>' +
    '<g class="glgrid" fill="none">' + mer + lat + '<path d="M100 14V186"/></g>' +
    '<ellipse cx="70" cy="52" rx="34" ry="18" fill="#fff" opacity=".1" transform="rotate(-28 70 52)"/></g>' +
    '<circle cx="100" cy="100" r="88" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="1.5"/></svg>';
}
function glRender() {
  var box = $('glBody'); if (!box) return;
  var st = GL.stats || {}, rng = {a: ['All time', st.loads_all], w: ['This week', st.loads_week], t: ['Today', st.loads_today]}[GL.range];
  var h = '<div class="v3 glp"><div class="glhd"><div class="v3big gltitle">Global</div><button type="button" class="glib" data-gl="find" aria-label="Find people">' + v3i('search', 20) + '</button></div>';
  h += '<div class="glhero"><div class="glk">The world tank</div><div class="glgl">' + glGlobe(230) + '</div>' +
    '<div class="glbig">' + (GL.stats ? glNum(rng[1]) : '<span class="glsk"></span>') + '</div><div class="glsub">loads logged by everyone on Creamer' + (GL.range === 'a' ? '' : ' · ' + rng[0].toLowerCase()) + '</div>' +
    '<div class="glseg" role="group" aria-label="World tank period">' + [['t', 'Today'], ['w', 'This week'], ['a', 'All time']].map(function (x) { return '<button type="button" data-glr="' + x[0] + '" aria-pressed="' + (GL.range === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div></div>';
  h += '<div class="v3card gl3"><div><b>' + glNum(st.people) + '</b><small>people</small></div><div><b><i class="gldot"></i>' + glNum(st.active_now) + '</b><small>active in the last hour</small></div><div><b>' + (GL.stats ? glNum((st.live_duels || 0) + (st.live_tanks || 0)) : '–') + '</b><small>live duels and tanks</small></div></div>';
  if (GL.err) h += '<div class="v3card glerr">The world numbers need the latest database update. Run sql/global.sql in Supabase.</div>';
  var rows = GL.board[GL.metric + GL.period] || [], me = rows.filter(function (r) { return r.me; })[0], top = rows.filter(function (r) { return !r.me || r.rk <= 50; });
  var unit = {l: function (v) { return v + (v === 1 ? ' load' : ' loads'); }, s: function (v) { return v + (v === 1 ? '-day streak' : '-day streak'); }, w: function (v) { return v + (v === 1 ? ' duel won' : ' duels won'); }, r: function (v) { return v.toFixed(1) + ' avg rating'; }}[GL.metric];
  var per = GL.metric === 's' ? 'right now' : GL.period === 'm' ? 'last 30 days' : 'this week';
  h += '<div class="v3sec glsec"><span class="v3k">World leaderboard</span><span class="glseg sm">' + [['w', 'Week'], ['m', 'Month']].map(function (x) { return '<button type="button" data-glp="' + x[0] + '" aria-pressed="' + (GL.period === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</span></div>';
  h += '<div class="glchips">' + [['l', 'Most loads'], ['s', 'Longest streak'], ['w', 'Duel wins'], ['r', 'Best rating']].map(function (x) { return '<button type="button" data-glm="' + x[0] + '" aria-pressed="' + (GL.metric === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>';
  var shown = top.filter(function (r) { return !r.me || r.rk <= (GL.more ? 50 : 10); }).slice(0, GL.more ? 50 : 10);
  if (!rows.length) h += '<div class="v3card glnone">' + (GL.stats || !CLOUD ? 'Nobody on the board yet. Set your stats to Everyone to show up here.' : 'Loading…') + '</div>';
  else {
    h += '<div class="glbd">' + shown.map(function (r) {
      var nm = r.me ? 'You' : F.indexOf(r.n) >= 0 ? frName(r.n) : (r.dn || r.n);
      return '<div class="glr' + (r.me ? ' me' : '') + '"' + (r.me ? '' : ' data-glu="' + esc(r.n) + '" role="button" tabindex="0"') + '><span class="glrk' + (r.rk === 1 ? ' g' : '') + '">' + r.rk + '</span>' + frTank(r.lv, r.me, 32, 50) +
        '<span class="glrt"><b>' + esc(nm) + '</b><small>' + unit(r.v) + ' · ' + per + '</small></span>' + (r.duel ? '<span class="ftag duel"><i></i>In a duel</span>' : '') + '</div>';
    }).join('') + '</div>';
    if (top.filter(function (r) { return !r.me; }).length > 10) h += '<button type="button" class="glmore" data-gl="more">' + (GL.more ? 'Show top 10' : 'Show top 50') + '</button>';
    if (me && (me.rk > 10 || !GL.more)) {
      var pct = me.of ? Math.max(1, Math.round(me.rk / me.of * 100)) : 0, above = rows.filter(function (r) { return !r.me && r.rk === me.rk - 1; })[0];
      h += '<div class="v3card glme"><span class="glrk g">' + me.rk + '</span><span class="glrt"><b>You</b><small>' + unit(me.v) + ' · ' + per + (pct ? ' · top ' + pct + '%' : '') + '</small></span>' + (visOf() === 'everyone' ? '' : '<small class="glmn">Only you see your row</small>') + '</div>';
    }
  }
  h += '<p class="glnote">Only people set to Everyone appear by name. Your own place is always shown to you.</p>';
  var rc = GL.rec || {};
  if (rc.streak_days || rc.tank_goal) h += '<div class="v3sec glsec"><span class="v3k">Records this month</span></div><div class="gltiles">' +
    (rc.streak_days ? '<div class="v3card"><small>Longest streak</small><b>' + rc.streak_days + ' days</b><small>' + esc(rc.streak_user || '') + '</small></div>' : '') +
    (rc.tank_goal ? '<div class="v3card"><small>Biggest crew tank</small><b>' + glNum(rc.tank_goal) + '</b><small>' + esc(CXU[rc.tank_unit] ? CXU[rc.tank_unit][1] : '') + ' · ' + (rc.tank_people || 0) + ' people</small></div>' : '') + '</div>';
  if (!CLOUD) h += '<p class="glnote">Demo: the world numbers and names here are made up.</p>';
  box.innerHTML = h + '</div>';
}
$('glBody').addEventListener('click', function (e) {
  var t = e.target.closest ? e.target : null; if (!t) return;
  var b;
  if ((b = t.closest('[data-glr]'))) { GL.range = b.getAttribute('data-glr'); glRender(); return; }
  if ((b = t.closest('[data-glp]'))) { GL.period = b.getAttribute('data-glp'); glBoard(); return; }
  if ((b = t.closest('[data-glm]'))) { GL.metric = b.getAttribute('data-glm'); glBoard(); return; }
  if ((b = t.closest('[data-gl="more"]'))) { GL.more = !GL.more; glRender(); return; }
  if ((b = t.closest('[data-gl="find"]'))) { glFind(); return; }
  if ((b = t.closest('[data-glu]'))) { glPerson(b.getAttribute('data-glu')); }
});
$('glBody').addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.getAttribute && e.target.getAttribute('data-glu')) { e.preventDefault(); e.target.click(); } });

/* ---------- Discover (search) and public profiles, in a sheet ---------- */
var GLF = {q: '', rows: null, t: 0};
function glSheet(html) {
  var s = $('glSheet');
  if (!s) {
    s = document.createElement('div'); s.id = 'glSheet'; s.className = 'fpsh'; s.hidden = true; s.setAttribute('role', 'dialog'); s.setAttribute('aria-modal', 'true');
    s.innerHTML = '<div class="fpshbg" data-glx></div><div class="fpshc v3 glsh"><div class="fpshg" aria-hidden="true"></div><div id="glShB"></div></div>';
    document.body.appendChild(s); s.addEventListener('click', glSheetClick);
    s.addEventListener('input', function (e) { if (e.target.id !== 'glQ') return; GLF.q = e.target.value.trim(); clearTimeout(GLF.t); GLF.t = setTimeout(glSearch, 300); });
  }
  $('glShB').innerHTML = html; s.hidden = false; document.documentElement.classList.add('fpshopen');
}
function glClose() { var s = $('glSheet'); if (s && !s.hidden) { s.hidden = true; document.documentElement.classList.remove('fpshopen'); } }
function glRelBtn(n, rel) {
  if (rel === 'friend') return '<button type="button" class="gladd on" data-glopen="' + esc(n) + '">Friends</button>';
  if (rel === 'sent') return '<button type="button" class="gladd off" disabled>Requested</button>';
  if (rel === 'incoming') return '<button type="button" class="gladd" data-gladd="' + esc(n) + '">Accept</button>';
  return '<button type="button" class="gladd" data-gladd="' + esc(n) + '">+ Add</button>';
}
function glFind() {
  glSheet('<div class="fpshk">Find people</div><div class="glsrch">' + v3i('search', 18) + '<input id="glQ" type="search" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Search by username" value="' + esc(GLF.q) + '"></div><div id="glRes"></div><button type="button" class="fpcancel" data-glx>Close</button>');
  setTimeout(function () { var i = $('glQ'); if (i) i.focus(); }, 60);
  glSearch();
}
async function glSearch() {
  var out = $('glRes'); if (!out) return;
  var rows;
  if (!CLOUD) {
    var q = GLF.q.toLowerCase();
    rows = GL_DEMO_PPL.map(function (p) { return {username: p[0], bio: p[3], friends: 3 + p[0].length % 5, week: p[1], visible: true, last_rel: Date.now() - p[2] * 864e5, tank_hrs: 24, rel: 'none'}; })
      .concat(F.map(function (n) { var u = api.find(n) || {}; return {username: n, bio: u.bio || '', friends: 3, week: null, visible: !u.priv, rel: 'friend'}; }))
      .filter(function (r) { return !q || r.username.indexOf(q) === 0; });
  } else {
    out.innerHTML = '<p class="glnote">Searching…</p>';
    var r = await sb.rpc('discover', {q: GLF.q}); if (!$('glRes')) return;
    if (r.error) { out.innerHTML = '<p class="glnote">Search needs the latest database update.</p>'; return; }
    rows = r.data || [];
  }
  GLF.rows = rows;
  out.innerHTML = rows.length ? '<div class="fpgrp gllist">' + rows.map(function (x) {
    var lv = glLv(x.last_rel ? (typeof x.last_rel === 'number' ? x.last_rel : Date.parse(x.last_rel)) : 0, x.tank_hrs);
    return '<div class="glpr"><span class="glpa" data-glu="' + esc(x.username) + '" role="button" tabindex="0">' + v3av(x.username, 44) + '<span class="glpt"><b>' + esc(x.display_name || x.username) + '</b>' + (x.bio ? '<small>' + esc(x.bio) + '</small>' : '') +
      '<small class="glpm">' + (x.week != null ? x.week + ' this week · ' : '') + (x.friends || 0) + (x.friends === 1 ? ' friend' : ' friends') + '</small></span></span>' + (x.visible ? frTank(lv, false, 28, 44) : '') + glRelBtn(x.username, x.rel) + '</div>';
  }).join('') + '</div>' : '<p class="glnote">' + (GLF.q ? 'Nobody found. People only show up here if they turned on Show me in Discover, or if you type their exact username.' : 'Nobody has turned on Show me in Discover yet.') + '</p>';
}
async function glPerson(n) {
  if (F.indexOf(n) >= 0) { glClose(); goTab('friends'); openF = n; renderFriendView(); window.scrollTo(0, 0); return; }
  var x;
  if (!CLOUD) { var p = GL_DEMO_PPL.filter(function (q) { return q[0] === n; })[0]; if (!p) return; x = {username: n, bio: p[3], friends: 3 + n.length % 5, visible: true, loads_all: p[1] * 31, loads_week: p[1], avg_rating: 7.6, streak: p[1] % 6, last_rel: Date.now() - p[2] * 864e5, tank_hrs: 24, rel: 'none', joined: Date.now() - 50 * 864e5}; }
  else {
    var r = await sb.rpc('public_profile', {name: n});
    x = r.data && r.data[0]; if (!x) { toast('That profile is not available.'); return; }
  }
  var lv = glLv(x.last_rel ? (typeof x.last_rel === 'number' ? x.last_rel : Date.parse(x.last_rel)) : 0, x.tank_hrs);
  var h = '<div class="glpp">' + v3av(n, 84) + '<div class="fpnm">' + esc(x.display_name || n) + '</div><div class="fpsub">@' + esc(n) + ' · ' + (x.friends || 0) + (x.friends === 1 ? ' friend' : ' friends') + (x.joined ? ' · joined ' + new Date(typeof x.joined === 'number' ? x.joined : Date.parse(x.joined)).toLocaleDateString('en-GB', {month: 'short', year: 'numeric'}) : '') + '</div></div>';
  if (x.bio) h += '<div class="fpbio"><span aria-hidden="true">&#8220;</span><p>' + esc(x.bio) + '</p></div>';
  if (x.visible) h += '<div class="glppst">' + frTank(lv, false, 74, 114) + '<div class="gl3 v3card"><div><b>' + glNum(x.loads_all) + '</b><small>all time</small></div><div><b>' + glNum(x.loads_week) + '</b><small>this week</small></div><div><b>' + (x.avg_rating != null ? Number(x.avg_rating).toFixed(1) : '–') + '</b><small>avg rating</small></div></div></div>';
  else h += '<div class="v3card fppriv">' + v3i('locker', 20) + '<span>' + esc(n) + ' keeps their stats private.</span></div>';
  h += '<div class="glppa">' + glRelBtn(n, x.rel).replace('class="gladd', 'class="gladd big') + '</div><button type="button" class="fpcancel" data-glx>Close</button>';
  glSheet('<div class="fp1">' + h + '</div>');
}
async function glSheetClick(e) {
  var t = e.target.closest ? e.target : null; if (!t) return;
  if (t.closest('[data-glx]')) { glClose(); return; }
  var b = t.closest('[data-gladd]');
  if (b) {
    var n = b.getAttribute('data-gladd'); b.disabled = true; b.textContent = '…';
    if (!CLOUD) { b.textContent = 'Requested'; b.className = 'gladd off'; toast('Friend request sent to @' + n + ' (demo).'); return; }
    var r = await sb.rpc('send_friend_request', {name: n});
    var m = {sent: 'Friend request sent.', accepted: 'You are now friends.', exists: 'You are already friends.', pending: 'Request already sent.'}[r.data] || 'Could not send the request.';
    toast(m); b.textContent = r.data === 'accepted' || r.data === 'exists' ? 'Friends' : r.data === 'sent' || r.data === 'pending' ? 'Requested' : '+ Add'; b.className = 'gladd off';
    if (r.data === 'accepted') { refreshSocial().then(render); }
    return;
  }
  if ((b = t.closest('[data-glopen]'))) { glPerson(b.getAttribute('data-glopen')); return; }
  if ((b = t.closest('[data-glu]'))) glPerson(b.getAttribute('data-glu'));
}
document.addEventListener('keydown', function (e) { var s = $('glSheet'); if (e.key === 'Escape' && s && !s.hidden) glClose(); });
