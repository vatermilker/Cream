/* ===================== live duels and crew tanks: a card on Home, a dot on Friends, a time bar on each live card ===================== */
function lvLeft(a, b) { var n = Date.now(); return b > a ? Math.max(0, Math.min(1, (b - n) / (b - a))) : 1; }
function lvBar(a, b) { return '<i class="fdtime"' + (b ? ' data-ta="' + a + '" data-tb="' + b + '"' : '') + ' style="--left:' + (b ? (lvLeft(a, b) * 100).toFixed(1) : 100) + '%;--left-n:' + (b ? lvLeft(a, b).toFixed(3) : 1) + '"></i>'; }
function lvItems() {
  if (!uid || !G) return [];
  var out = [];
  (G.du || []).forEach(function (d) { if (!d.done && !d.pend) out.push({d: d}); });
  cxLive().forEach(function (c) { out.push({c: c}); });
  return out;
}
function lvRow(x) {
  if (x.d) {
    var d = x.d, v = frDuelVals(d), lead = v.me > v.th ? 'you lead' : v.me < v.th ? 'you trail' : 'all square';
    return '<button type="button" class="lvr" data-lvd="' + esc(String(d.cid || d.id)) + '"><span class="lvtk">' + frTank(v.lm, true, 24, 38) + frTank(v.lt, false, 24, 38) + '</span>' +
      '<span class="lvtx"><b>Duel with ' + esc(frName(d.f)) + '</b><small>' + esc(DS[d.st][0]) + ' · <span data-end="' + d.b + '">' + cdTxt(d.b - Date.now()) + '</span> left · ' + lead + '</small></span>' +
      '<span class="lvsc">' + dfmt(d.st, v.me) + ':' + dfmt(d.st, v.th) + '</span><span class="lvch" aria-hidden="true">&#8250;</span></button>';
  }
  var c = x.c, s = cxSt(c), lv = Math.min(1, s.tot / c.goal);
  return '<button type="button" class="lvr" data-lvt="' + c.id + '"><span class="lvtk">' + frTank(lv, true, 24, 38) + '</span>' +
    '<span class="lvtx"><b>' + esc(c.name) + ' · crew tank</b><small>' + esc(CXU[c.unit][0]) + ' · ' + cxFmt(Math.min(s.tot, c.goal), c.unit) + ' of ' + cxFmt(c.goal, c.unit) + (c.dl ? ' · <span data-end="' + c.dl + '">' + cdTxt(c.dl - Date.now()) + '</span> left' : '') + '</small></span>' +
    '<span class="lvsc">' + Math.floor(lv * 100) + '%</span><span class="lvch" aria-hidden="true">&#8250;</span></button>';
}
function hmLive() {
  var a = document.querySelector('#hmA .hact'); if (!a) return;
  var box = $('hmLive');
  if (!box) {
    box = document.createElement('div'); box.id = 'hmLive'; box.className = 'lvhome'; box.hidden = true; a.parentNode.insertBefore(box, a.nextSibling);
    box.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-lvd],[data-lvt]') : null; if (!b) return;
      if (b.hasAttribute('data-lvd')) dvOpen(b.getAttribute('data-lvd')); else lnOpenCrew(b.getAttribute('data-lvt'));
    });
  }
  var L = lvItems(); document.documentElement.classList.toggle('haslive', !!L.length);
  if (!L.length) { box.hidden = true; box.innerHTML = ''; box._k = ''; return; }
  var h = '<div class="lvhd"><i></i>Live now<small>' + L.length + ' running</small></div>' + L.map(lvRow).join('');
  if (h !== box._k) { box._k = h; box.innerHTML = h; }
  box.hidden = false;
}
(function () {
  var hs = hmSync; hmSync = function () { var r = hs.apply(this, arguments); hmLive(); return r; };
  var fe = frE; frE = function () { var r = fe.apply(this, arguments); hmLive(); lvFinal(); return r; };
})();
/* the final hour: the clock gets big, counts seconds, and the pill says so */
var FH = 3600000;
function lvFinal() {
  var now = Date.now();
  document.querySelectorAll('#frE .lnc .fduel [data-end]').forEach(function (el) {
    var ms = +el.getAttribute('data-end') - now, card = el.closest('.fduel'), fh = ms > 0 && ms < FH;
    if (!card || card.classList.contains('fh') === fh) return;
    card.classList.toggle('fh', fh);
    var lab = el.parentNode.querySelector('span'), pill = card.querySelector('.fdlive'), go = el.getAttribute('data-togo');
    if (lab) { if (!lab.hasAttribute('data-was')) lab.setAttribute('data-was', lab.textContent); lab.textContent = fh ? 'Final hour' + (go && +go > 0 ? ' · ' + go + ' to go' : '') : lab.getAttribute('data-was'); }
    if (pill && pill.lastChild) { if (!pill.hasAttribute('data-was')) pill.setAttribute('data-was', pill.lastChild.textContent); pill.lastChild.textContent = fh ? 'Final hour' : pill.getAttribute('data-was'); }
  });
}
setInterval(function () {
  var now = Date.now();
  document.querySelectorAll('#hmLive [data-end]').forEach(function (el) { el.textContent = cdTxt(+el.getAttribute('data-end') - now); });
  lvFinal();
}, 1000);
setInterval(function () {
  document.querySelectorAll('#frE .fdtime[data-tb]').forEach(function (el) { var f = lvLeft(+el.getAttribute('data-ta'), +el.getAttribute('data-tb')); el.style.setProperty('--left', (f * 100).toFixed(1) + '%'); el.style.setProperty('--left-n', f.toFixed(3)); });
}, 15000);
