/* ===================== end screens: a duel or a crew tank just finished =====================
   Each finished duel or full crew tank is queued once (G.endq) and shown full screen the next time the app is open.
   Duel: win (claim the award), loss, draw. Crew tank: podium of who filled it, claim the crew award. */
function endPush(x) { G.endq = (G.endq || []).filter(function (q) { return q.id !== x.id; }).concat([x]).slice(-5); saveG(); setTimeout(endTry, 700); }
function endSpan(a, b) { if (!a || !b || b <= a) return ''; var d = Math.round((b - a) / 864e5); return d >= 1 ? d + (d === 1 ? ' day' : ' days') : Math.max(1, Math.round((b - a) / 36e5)) + 'h'; }

/* queue: duels when they settle */
(function () {
  var o = duelSettle; duelSettle = function () {
    var open = (G && G.du || []).filter(function (d) { return !d.done && !d.pend; });
    var r = o.apply(this, arguments);
    open.forEach(function (d) { if (d.done) endPush({id: 'd:' + (d.cid || d.f + ':' + d.a), k: 'd', f: d.f, st: d.st, my: d.my, th: d.th, res: d.res, a: d.a, b: d.b}); });
    return r;
  };
})();
/* queue: crew tanks when they fill */
(function () {
  var o = crewCheck; crewCheck = function () {
    var before = Object.assign({}, G && G.crdone);
    var r = o.apply(this, arguments);
    (CREWS.list || []).forEach(function (c) {
      var key = 'c' + c.id + ':' + c.name; if (!(G.crdone || {})[key] || before[key]) return;
      if (c.done && Date.now() - c.done > 3 * 864e5) return;
      var rows = cxIn(c).filter(function (m) { return !m.hid; }).map(function (m) { return {n: m.me ? 'You' : (m.dn || cxName(m.n)), me: !!m.me, c: m.me ? cxMine(c) : m.c}; }).sort(function (a, b) { return (b.c - a.c) || (a.me ? -1 : b.me ? 1 : 0); });
      endPush({id: 'c:' + key, k: 'c', name: c.name || 'Your crew', goal: c.goal, unit: c.unit, a: c.st || 0, b: Date.now(), rows: rows, priv: cxIn(c).filter(function (m) { return m.hid; }).length});
    });
    return r;
  };
})();

function endBusy() {
  return ['ov', 'cmpOv', 'awOv', 'auth', 'hx', 'ibx', 'onb'].some(function (id) { var e = $(id); return e && !e.hidden; }) || document.hidden;
}
function endTry() {
  if (!uid || !G || !(G.endq || []).length) return;
  var ov = $('endOv'); if (ov && !ov.hidden) return;
  if (endBusy()) return;
  endShow(G.endq[0]);
}
function endDone(id) { G.endq = (G.endq || []).filter(function (q) { return q.id !== id; }); saveG(); }
function endClose(next) {
  var ov = $('endOv'); if (!ov) return;
  var id = ov.getAttribute('data-id'); endDone(id); ov.hidden = true; ov.innerHTML = '';
  document.documentElement.classList.remove('endopen');
  if (next) next(); else setTimeout(endTry, 400);
}
function endThumb(img, design, name, t) {
  var go = function () { AW3D.thumb(design, {size: 520, name: String(name).toUpperCase(), sub: awShort(t).toUpperCase()}).then(function (u) { img.src = u; img.classList.add('in'); }, function () {}); };
  if (window.AW3D) go(); else { window.addEventListener('aw3d', go, {once: true}); if (window.AW3Dload) AW3Dload(); }
}
function endShow(x) {
  var ov = $('endOv');
  if (!ov) {
    ov = document.createElement('div'); ov.id = 'endOv'; ov.className = 'endov'; ov.hidden = true;
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); document.body.appendChild(ov);
    ov.addEventListener('click', endClick);
  }
  ov.setAttribute('data-id', x.id); ov.innerHTML = x.k === 'd' ? endDuel(x) : endTank(x);
  ov.className = 'endov ' + (x.k === 'd' ? 'r' + x.res : 'rc'); ov.hidden = false;
  document.documentElement.classList.add('endopen');
  var img = ov.querySelector('img[data-aw]');
  if (img) endThumb(img, img.getAttribute('data-aw'), img.getAttribute('data-nm'), +img.getAttribute('data-t'));
  if (x.k === 'c' || x.res === 'w') { try { buzz([30, 40, 30, 40, 80]); } catch (e) {} }
  setTimeout(function () { var b = ov.querySelector('.endbtn'); if (b) b.focus({preventScroll: true}); }, 60);
}
function endFit(t) { var n = String(t).length; return n > 14 ? ' xs' : n > 9 ? ' s' : ''; }
function endBy(t) { return t ? ' · ' + t : ''; }
function endDuel(x) {
  var nm = frName(x.f), hi = Math.max(x.my, x.th) || 1, sc = dfmt(x.st, x.my) + ' : ' + dfmt(x.st, x.th);
  var h = '<button type="button" class="endx" data-end-x aria-label="Close">' + v3i('x', 18) + '</button>' +
    '<div class="endk">Duel over · ' + esc(DS[x.st][0]) + '</div>';
  if (x.res === 'w') return h + '<h2 class="endt">You won</h2><div class="endsc">' + sc + '</div><p class="ends">against ' + esc(nm) + endBy(endSpan(x.a, x.b)) + '</p>' +
    '<img class="endaw" alt="" data-aw="pduel" data-nm="' + esc(nickOf(x.f) || x.f) + '" data-t="' + x.b + '">' +
    '<p class="endcap"><b>Duel award · ' + esc(nm) + '</b><small>Goes to your Rewards with their name on it.</small></p><div class="endgrow"></div>' +
    '<button type="button" class="endbtn" data-end-claim>Claim award</button><div class="endrow"><button type="button" class="end2" data-end-re>Rematch</button><button type="button" class="end2" data-end-share>Share</button></div>';
  var tk = '<div class="endtks"><div class="' + (x.res === 'l' ? 'dim' : '') + '">' + frTank(Math.max(.06, x.my / hi), true, 96, 148) + '<b>You · ' + dfmt(x.st, x.my) + '</b></div><div class="' + (x.res === 'l' ? 'lit' : '') + '">' + frTank(Math.max(.06, x.th / hi), false, 96, 148) + '<b>' + esc(nm) + ' · ' + dfmt(x.st, x.th) + '</b></div></div>';
  if (x.res === 'l') return h + '<h2 class="endt' + endFit(nm + ' won') + '">' + esc(nm) + ' won</h2><div class="endsc">' + sc + '</div><p class="ends">You lost by ' + dfmt(x.st, Math.abs(x.th - x.my)) + endBy(endSpan(x.a, x.b)) + '</p>' + tk +
    '<div class="endnote"><img alt="" data-aw="pduel" data-nm="' + esc(P.name || 'you') + '" data-t="' + x.b + '"><span><b>They got the award with your name on it</b><small>Win the rematch to take one with theirs.</small></span></div><div class="endgrow"></div>' +
    '<button type="button" class="endbtn" data-end-re>Rematch</button><button type="button" class="end2 wide" data-end-x>Close</button>';
  return h + '<h2 class="endt">All square</h2><div class="endsc">' + sc + '</div><p class="ends">against ' + esc(nm) + endBy(endSpan(x.a, x.b)) + '</p>' + tk +
    '<p class="ends">Nobody takes the award. Settle it?</p><div class="endgrow"></div><button type="button" class="endbtn" data-end-re>Rematch</button><button type="button" class="end2 wide" data-end-x>Close</button>';
}
function endTank(x) {
  var rows = x.rows || [], top = rows.slice(0, 3), max = Math.max(1, top.length ? top[0].c : 1), order = top.length === 3 ? [1, 0, 2] : top.length === 2 ? [1, 0] : [0];
  var pod = order.map(function (i) {
    var r = top[i], first = i === 0;
    return '<div class="endpod p' + (i + 1) + '">' + (first ? '<span class="endmvp"><i></i>MVP</span>' : '') + frTank(Math.max(.08, r.c / max), r.me, first ? 74 : 60, first ? 112 : 92) +
      '<b>' + esc(r.n) + '</b><small>' + cxFmt(r.c, x.unit) + ' ' + cxUnitTxt(x.unit, r.c) + '</small><div class="endblk">' + (i + 1) + '</div></div>';
  }).join('');
  var rest = rows.slice(3, 6).map(function (r, k) { return '<div class="endrest">' + v3av(r.me ? (P.name || 'Y') : r.n, 30) + '<span><b>' + esc(r.n) + '</b><small>' + cxFmt(r.c, x.unit) + ' ' + cxUnitTxt(x.unit, r.c) + ' · ' + (k + 4) + 'th</small></span></div>'; }).join('');
  return '<button type="button" class="endx" data-end-x aria-label="Close">' + v3i('x', 18) + '</button>' +
    '<div class="endk">' + esc(x.name) + ' · tank full</div><h2 class="endt sm">Filled together</h2>' +
    '<p class="ends">' + cxFmt(x.goal, x.unit) + ' ' + cxUnitTxt(x.unit, x.goal) + (endSpan(x.a, x.b) ? ' in ' + endSpan(x.a, x.b) : '') + ' · ' + (rows.length + (x.priv || 0)) + (rows.length + (x.priv || 0) === 1 ? ' member' : ' members') + '</p>' +
    '<div class="endpods">' + pod + '</div>' + (rest ? '<div class="endrests">' + rest + (rows.length > 6 ? '<small>+' + (rows.length - 6) + ' more</small>' : '') + '</div>' : '') +
    (x.priv ? '<p class="ends">+' + x.priv + ' who keep their stats private</p>' : '') +
    '<p class="ends">Everyone in the crew gets the award.</p><div class="endgrow"></div>' +
    '<button type="button" class="endbtn" data-end-claim>Claim crew award</button><button type="button" class="end2 wide" data-end-new>Start a new tank</button>';
}
function endClick(e) {
  var t = e.target.closest ? e.target.closest('button') : null; if (!t) return;
  var ov = $('endOv'), id = ov.getAttribute('data-id'), x = (G.endq || []).filter(function (q) { return q.id === id; })[0]; if (!x) { endClose(); return; }
  if (t.hasAttribute('data-end-x')) return endClose();
  if (t.hasAttribute('data-end-claim')) {
    var key = x.k === 'd' ? 'pa:d:' + String(x.f).toLowerCase() : 'pa:c:' + String(x.name).toLowerCase();
    return endClose(function () { if (awItem(key)) { goTab('rewards'); setTimeout(function () { awOpen(key); }, 250); } else goTab('rewards'); });
  }
  if (t.hasAttribute('data-end-re')) return endClose(function () { goTab('friends'); cmpOpen('duCard', x.f); var s = $('duS'); if (s) { s.value = x.st; chipAll(); } });
  if (t.hasAttribute('data-end-new')) return endClose(function () { goTab('friends'); lnOpenCrew('new'); });
  if (t.hasAttribute('data-end-share')) {
    var txt = 'I beat ' + frName(x.f) + ' ' + dfmt(x.st, x.my) + ' to ' + dfmt(x.st, x.th) + ' on Creamer.';
    if (navigator.share) navigator.share({text: txt, url: location.origin}).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(txt + ' ' + location.origin).then(function () { toast('Copied.'); }, function () {});
  }
}
document.addEventListener('keydown', function (e) { var ov = $('endOv'); if (e.key === 'Escape' && ov && !ov.hidden) endClose(); });
document.addEventListener('visibilitychange', function () { if (!document.hidden) setTimeout(endTry, 800); });
setInterval(endTry, 4000);
