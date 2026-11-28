/* ===================== v3 friend page (V) ===================== */
function v3friendHtml(u) {
  var n = openF, es = u.entries || [], c = ctxOf(es), dn = nickOf(n) || dispOf(n) || '', since = new Date((FR[n] && FR[n].since) || 0);
  var h = '<div class="v3 v3pf">';
  if (fMoreOn) {
    h += '<div class="v3card pfmenu"><button type="button" data-fv="nick">Set a nickname</button><button type="button" data-fv="tank">Add to a tank</button><button type="button" id="fMute">' + (S.muteN && S.muteN[n] ? 'Unmute their nudges' : 'Mute their nudges') + '</button><button type="button" class="dn" data-fv="rm">' + (FV.rm ? 'Tap again to remove' : 'Remove friend') + '</button></div>';
  }
  h += '<div style="display:flex;flex-direction:column;align-items:center;text-align:center;gap:4px">' + v3av(n, 66) +
    '<div class="v3big" style="font-size:36px;margin-top:4px">' + esc((dn || n).toUpperCase()) + '</div><div class="pfu">@' + esc(n) + (u.bio ? ' · ' + esc(u.bio) : '') + '</div></div>';
  if (u.priv) {
    h += '<div class="v3card" style="padding:18px;text-align:center;color:#b9b9c7">' + esc(fn(n)) + ' keeps their stats private.</div>';
  } else {
    h += v3sinceBlock(es, u.th, 'their', 170, 250, true);
  }
  var cn = canNudge(n), nudged = S.nudged && S.nudged[n] === socDK();
  h += '<div class="pfact"><button type="button" class="v3btn red" data-fv="duel">CHALLENGE<small>start a duel</small></button>' +
    '<button type="button" class="v3btn ' + (cn ? 'chrome' : 'ghost') + '"' + (cn ? ' data-nudge="' + esc(n) + '"' : ' disabled') + '>' + (nudged ? 'NUDGED' : 'NUDGE') + '<small>' + (nudged ? 'again tomorrow' : cn ? 'sends your message' : 'when their tank is full') + '</small></button></div>';
  if (!u.priv) h += '<div class="v3card pfn3"><div><div class="v3big">' + v3weekCount(es) + '</div><small>this week</small></div><div><div class="v3big">' + avgOf(c.sum, c.n) + '</div><small>avg rating</small></div><div><div class="v3big" style="color:#ff6b88">' + curStreak(es) + '</div><small>day streak</small></div></div>';
  var ds = (G.du || []).filter(function (d) { return d.f === n && d.done && d.res; }).sort(function (a, b) { return (a.b || a.cid || 0) - (b.b || b.cid || 0); });
  var w = ds.filter(function (d) { return d.res === 'w'; }).length, l = ds.filter(function (d) { return d.res === 'l'; }).length;
  var live = (G.du || []).filter(function (d) { return d.f === n && !d.done && !d.pend; })[0];
  var tanks = (typeof CREWS !== 'undefined' ? CREWS.list : []).filter(function (cr) { return (cr.members || []).some(function (m) { return m.n === n && m.st === 'in'; }); }).map(function (cr) { return cr.name; });
  h += '<div class="v3card pfh2h"><div class="v3sec"><span class="v3k">You vs ' + esc((dn || n)) + '</span><small>' + ds.length + (ds.length === 1 ? ' duel' : ' duels') + '</small></div>' +
    (ds.length ? '<div class="h2hs"><div><div class="v3big">' + w + '</div><small>you won</small></div><span class="v3big" style="font-size:30px;color:#6b6b78">:</span><div><div class="v3big" style="color:#ff6b88">' + l + '</div><small>they won</small></div></div>' +
      '<div class="h2hr">' + ds.slice(-8).map(function (d) { return '<i class="' + (d.res === 'w' ? 'w' : '') + '">' + (d.res === 'w' ? 'W' : d.res === 'l' ? 'L' : 'D') + '</i>'; }).join('') + '</div>' : '<p class="v3note" style="margin-top:8px">No duels yet. Win one and you get an award with their name on it.</p>') +
    (live ? '<div class="h2hf"><span>Live now</span><b>' + esc(DS[live.st][0]) + ' · ends in ' + fmtGap(live.b - Date.now()) + '</b></div>' : '') +
    (tanks.length ? '<div class="h2hf"><span>Tanks together</span><b>' + esc(tanks.join(' · ')) + '</b></div>' : '') + '</div>';
  var ps = (u.pins || []).filter(function (p) { return p && p.des; }).slice(0, 6);
  if (ps.length) h += '<div class="v3sec"><span class="v3k">Showcase</span></div><div class="pfaw">' + ps.map(function (p) { var x = {des: p.des, name: p.name || undefined, wk: p.sub || undefined}, k = awKey(x), src = AWC[k]; return '<div class="awt"><span class="awi" data-k="' + esc(k) + '">' + (src ? '<img alt="" src="' + src + '">' : '') + '</span><b>' + esc(p.n || '') + '</b></div>'; }).join('') + '</div>';
  return h + '</div>';
}
var FV = {rm: false};
(function () {
  var o = renderFriendView;
  renderFriendView = function () {
    var r = o.apply(this, arguments);
    if (openF && !$('fDetail').hidden) {
      var u = api.find(openF);
      if (u) { $('fBody').innerHTML = v3friendHtml(u); setTimeout(awThumbs, 30); }
    } else FV.rm = false;
    return r;
  };
})();
$('fBody').addEventListener('click', function (e) {
  var b = e.target.closest ? e.target.closest('[data-fv]') : null; if (!b) return;
  e.stopPropagation();
  var a = b.getAttribute('data-fv');
  if (a === 'duel') { cmpOpen('duCard', openF); return; }
  if (a === 'nick') { fMoreOn = true; renderFriendView(); setTimeout(function () { try { $('fNick').focus(); } catch (x) {} }, 30); return; }
  if (a === 'tank') { if (typeof CX !== 'undefined') { CX.mem = [openF]; CX.q = ''; } fMoreOn = false; lnOpenCrew('new'); return; }
  if (a === 'rm') {
    if (!FV.rm) { FV.rm = true; renderFriendView(); return; }
    FV.rm = false; var rb = document.createElement('button'); rb.id = 'fRemove'; rb.type = 'button'; rb.style.display = 'none'; $('fBody').appendChild(rb); rb.click();
  }
}, true);

