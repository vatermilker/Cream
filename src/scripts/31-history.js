/* ===================== tank history: tap any person's tank to see every session, newest first ===================== */
var HX = {n: null, me: false, lim: 40};
function hxEntries(n, me) { if (me) return E.slice(); var u = api.find(n); return u && !u.priv ? (u.entries || []).slice() : null; }
function hxClock(t) { var d = new Date(t), h = d.getHours(), m = ('0' + d.getMinutes()).slice(-2); if (S.h24 !== false) return ('0' + h).slice(-2) + ':' + m; return ((h % 12) || 12) + ':' + m + (h < 12 ? ' am' : ' pm'); }
function hxDay(t) {
  var d = new Date(t), a = new Date(), d0 = new Date(t); a.setHours(0, 0, 0, 0); d0.setHours(0, 0, 0, 0); var diff = Math.round((a - d0) / 86400000);
  if (diff === 0) return 'Today'; if (diff === 1) return 'Yesterday';
  return d.toLocaleDateString('en-US', {weekday: 'short', month: 'short', day: 'numeric', year: d.getFullYear() === a.getFullYear() ? undefined : 'numeric'});
}
function hxRow(x, w) {
  var st = x.t - (x.dur || 0) * 60000, tags = (x.tags || []).filter(Boolean), r = Math.max(0, Math.min(10, +x.rate || 0));
  return '<div class="hxr' + (x.rel ? '' : ' nr') + '"><div class="hxtm"><b>' + hxClock(x.t) + '</b><small>' + (x.dur ? 'from ' + hxClock(st) : '') + '</small></div>' +
    '<div class="hxmid"><div class="hxl"><b>' + (x.rel ? esc(w[0].charAt(0).toUpperCase() + w[0].slice(1)) : 'Not released') + '</b><span>' + (x.dur ? fmtMin(x.dur) : '') + '</span></div>' +
    (tags.length ? '<div class="hxtg">' + tags.map(function (g) { return '<i>' + esc(g) + '</i>'; }).join('') + '</div>' : '') + '</div>' +
    '<div class="hxrt" aria-label="Rating ' + r + ' out of 10"><b>' + r + '</b><small>/10</small><span><i style="width:' + r * 10 + '%"></i></span></div></div>';
}
function hxRender() {
  var es = hxEntries(HX.n, HX.me), w = lwForms(), box = $('hxBody');
  var dn = HX.me ? (cleanName(P.dname) || P.name || 'You') : (nickOf(HX.n) || dispOf(HX.n) || HX.n);
  $('hxHd').innerHTML = (HX.me ? v3av(P.name || 'Y', 46) : v3av(HX.n, 46)) + '<span class="hxnm"><span class="v3big">' + esc(String(dn).toUpperCase()) + '</span><small>' + (HX.me ? 'Your history' : '@' + esc(HX.n) + ' · history') + '</small></span>';
  if (!es) { box.innerHTML = '<div class="v3card hxempty">' + esc(fn(HX.n)) + ' keeps their stats private.</div>'; return; }
  es.sort(function (a, b) { return b.t - a.t; });
  var rel = es.filter(function (x) { return x.rel; }), wk = Date.now() - 7 * 86400000, rs = es.filter(function (x) { return x.rate; });
  var avg = rs.length ? (rs.reduce(function (s, x) { return s + (+x.rate || 0); }, 0) / rs.length).toFixed(1).replace(/\.0$/, '') : '–';
  var tc = {}; es.forEach(function (x) { (x.tags || []).forEach(function (g) { if (g) tc[g] = (tc[g] || 0) + 1; }); });
  var top = Object.keys(tc).sort(function (a, b) { return tc[b] - tc[a]; })[0];
  var h = '<div class="v3card hxsum"><div><b class="v3big">' + rel.length + '</b><small>' + esc(w[1]) + '</small></div><div><b class="v3big">' + rel.filter(function (x) { return x.t > wk; }).length + '</b><small>last 7 days</small></div><div><b class="v3big">' + avg + '</b><small>avg rating</small></div><div><b class="v3big hxtop">' + (top ? esc(top) : '–') + '</b><small>top tag</small></div></div>';
  if (!es.length) h += '<div class="v3card hxempty">Nothing logged yet.</div>';
  var day = '', open = false;
  es.slice(0, HX.lim).forEach(function (x) {
    var d = hxDay(x.t);
    if (d !== day) { if (open) h += '</div>'; day = d; h += '<div class="v3sec"><span class="v3k">' + esc(d) + '</span></div><div class="v3card hxl2">'; open = true; }
    h += hxRow(x, w);
  });
  if (open) h += '</div>';
  if (es.length > HX.lim) h += '<button type="button" class="hxmore" id="hxMore">Show older (' + (es.length - HX.lim) + ' more)</button>';
  else if (es.length) h += '<p class="hxend">That is everything' + (HX.me ? '' : ' ' + esc(fn(HX.n)) + ' has logged') + '.</p>';
  box.innerHTML = h;
}
function hxOpen(n, me) { HX.n = n; HX.me = !!me; HX.lim = 40; hxRender(); var o = $('hx'); o.hidden = false; o.querySelector('.hxs').scrollTop = 0; document.documentElement.classList.add('awlock'); }
function hxClose() { $('hx').hidden = true; if ($('ibx') && $('ibx').hidden && $('awOv') && $('awOv').hidden) document.documentElement.classList.remove('awlock'); }
(function () {
  var d = document.createElement('div'); d.id = 'hx'; d.hidden = true; d.className = 'v3'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'History');
  d.innerHTML = '<div class="hxs"><div class="ibg"></div><div class="hxtop2"><div id="hxHd" class="hxhd"></div><button type="button" class="ibx" id="hxX" aria-label="Close">' + v3i('x', 18) + '</button></div><div id="hxBody"></div></div>';
  document.body.appendChild(d);
  d.addEventListener('click', function (e) {
    if (e.target === d || (e.target.closest && e.target.closest('#hxX'))) { hxClose(); return; }
    if (e.target.closest && e.target.closest('#hxMore')) { HX.lim += 60; hxRender(); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !d.hidden) hxClose(); });
  /* any tank that belongs to a person opens their history */
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !uid) return;
    var t = e.target.closest('.flr > .fqtk, .pfsince .v3tk, [data-hx]'); if (!t) return;
    var n, me;
    if (t.hasAttribute('data-hx')) { n = t.getAttribute('data-hx'); me = n === '@me'; }
    else if (t.closest('.flr')) { var r = t.closest('.flr'); me = r.classList.contains('me'); n = r.getAttribute('data-open'); }
    else if (t.closest('#fBody')) { n = openF; me = false; }
    else { me = true; }
    e.preventDefault(); e.stopPropagation();
    if (!me && !n) return;
    hxOpen(me ? null : n, me); buzz && buzz(10);
  }, true);
})();
/* friend page: last sessions card right under their tank */
function hxCard(n, me) {
  var es = hxEntries(n, me); if (!es) return '';
  es.sort(function (a, b) { return b.t - a.t; });
  var w = lwForms();
  return '<div class="v3card hxc" data-hx="' + (me ? '@me' : esc(n)) + '" role="button" tabindex="0"><div class="v3sec"><span class="v3k">History</span><small>' + (es.length ? 'see all ' + es.length + ' ›' : '') + '</small></div>' +
    (es.length ? es.slice(0, 3).map(function (x) { return '<div class="hxday">' + esc(hxDay(x.t)) + '</div>' + hxRow(x, w); }).join('') : '<div class="hxempty">Nothing logged yet.</div>') + '</div>';
}
(function () {
  var o = v3friendHtml; v3friendHtml = function (u) {
    var h = o.apply(this, arguments);
    if (u && !u.priv) { var i = h.indexOf('<div class="pfact">'); if (i > 0) h = h.slice(0, i) + '<p class="hxhint">Tap the tank for every ' + esc(lwForms()[0]) + ', newest first</p>' + h.slice(i); var j = h.indexOf('<div class="v3card pfh2h">'); if (j > 0) h = h.slice(0, j) + hxCard(openF, false) + h.slice(j); }
    return h;
  };
})();


