/* ===================== v3 home (A) ===================== */
(function () {
  var home = document.querySelector('#homeView .stack.home'), hero = home.querySelector('.card.hero');
  var a = document.createElement('section'); a.id = 'hmA'; a.className = 'v3';
  a.innerHTML = '<div class="hmk v3k">Time since last load</div><div class="hmt v3big" id="hmT">–</div><div class="hmtk" id="hmTkW"></div><div class="hms" id="hmS"></div>';
  home.insertBefore(a, hero);
  var tk = $('tank'); tk.classList.remove('tank'); $('hmTkW').appendChild(tk);
  var vis = document.createElement('div'); vis.id = 'hmTk'; tk.appendChild(vis);
  var act = hero.querySelector('.hact'); a.appendChild(act);
  a.appendChild($('rxHome'));
  var ch = $('dchCard'); ch.classList.add('hmrow'); a.appendChild(ch);
  var last = document.createElement('div'); last.className = 'hmlast'; last.innerHTML = '<span id="hmLast"></span><button type="button" id="hmAll">See all</button>'; a.appendChild(last);
  $('hmAll').addEventListener('click', function () { entFilter = ''; entMax = 50; tab('stats'); });
})();
var HM = {k: '', sz: 0};
function hmSize() { var h = Math.max(190, Math.min(300, Math.round(window.innerHeight * 0.33))); return [Math.round(h * 0.65), h]; }
function hmSync() {
  if (!uid || !$('hmA')) return;
  var rel = E.filter(function (x) { return x.rel; }), l = lastOf(rel), le = lastOf(E);
  $('hmT').innerHTML = l ? v3since(l.t, true) : 'NONE YET';
  var lv = tankOf(E), ms = tankHrs() * 3600000, el = l ? Date.now() - l.t : ms, sz = hmSize();
  if (TKHOLD > Date.now()) return;
  var key = Math.round(lv * 200) + ':' + sz[1];
  if (key !== HM.k) {
    HM.k = key;
    $('hmTk').innerHTML = '<div class="v3tk">' + frTank(lv, true, sz[0], sz[1]) + '<div class="v3tkl"><b style="font-size:' + Math.round(sz[1] * .22) + 'px">' + Math.floor(lv * 100) + '%</b></div></div>';
  }
  var st = curStreak(E), fz = G.fz || 0;
  $('hmS').innerHTML = '<b>' + (lv >= 1 ? 'Full' : 'Full in ' + fmtGap(ms - el)) + '</b><small>' + (st ? 'Streak ' + st + (st === 1 ? ' day' : ' days') : 'No streak yet') + (fz ? ' · ' + fz + (fz === 1 ? ' freeze' : ' freezes') : '') + '</small>';
  $('hmLast').textContent = le ? 'Last: ' + fmtDate(le.t) + ', ' + hm(new Date(le.t - le.dur * 60000)) + ' · ' + fmtMin(le.dur) + ' · ' + le.rate + '/10' : 'Nothing logged yet';
  $('hmAll').hidden = !E.length;
}
(function () { var o = tankShow; tankShow = function () { var r = o.apply(this, arguments); try { hmSync(); } catch (e) {} return r; }; })();
setInterval(function () { if (!$('homeView').hidden && uid && !document.hidden) { var l = lastOf(E.filter(function (x) { return x.rel; })); if (l) $('hmT').innerHTML = v3since(l.t, true); } }, 1000);
window.addEventListener('resize', function () { HM.k = ''; hmSync(); });
/* daily challenge: no currency wording, rewards count for the locker instead */
(function () {
  var o = renderHomeCh; renderHomeCh = function () {
    var r = o.apply(this, arguments), pk = dayPick();
    $('dchSum').textContent = pk ? 'Locked in for today. Tap to see progress.' : 'Pick one for today. Tap to choose.';
    var d = $('dch'); if (d) { d.innerHTML = d.innerHTML.replace(/\+\s?\d+\s*LDs?/g, '').replace(/(\d+)\s*LDs?/g, '').replace(/\bLDs?\b/g, ''); }
    return r;
  };
})();

