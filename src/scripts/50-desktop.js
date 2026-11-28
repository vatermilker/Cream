/* ===================== desktop: sidebar logo, live cards without sideways scrolling ===================== */
(function () {
  var dk = document.querySelector('nav.v3dock'); if (!dk) return;
  var lg = document.createElement('div'); lg.className = 'dsklogo'; lg.innerHTML = v3plate('dskplate'); dk.insertBefore(lg, dk.firstChild);
  var mq = window.matchMedia('(min-width: 1100px)');
  function sync() { document.documentElement.classList.toggle('dsk', mq.matches); requestAnimationFrame(dockSync); }
  if (mq.addEventListener) mq.addEventListener('change', sync); else mq.addListener(sync);
  sync();
})();
/* friend page and profile: two independent columns, so a tall tank never leaves gaps on the right */
function dskSplit(box, isLeft) {
  if (!box || box.classList.contains('dsplit')) return;
  if (!window.matchMedia('(min-width: 1100px)').matches) return;
  var L = document.createElement('div'), R = document.createElement('div'), top = [];
  L.className = 'dcol'; R.className = 'dcol';
  var kids = Array.prototype.slice.call(box.children);
  kids.forEach(function (c, i) { var w = isLeft(c, i); if (w === 'top') top.push(c); else (w ? L : R).appendChild(c); });
  box.classList.add('dsplit'); box.innerHTML = '';
  top.forEach(function (c) { box.appendChild(c); }); box.appendChild(L); box.appendChild(R);
}
function dskApply() {
  dskSplit(document.querySelector('#fBody>.v3pf'), function (c, i) { return i === 0 || /\b(pfsince|hxhint|pfact|pfmenu)\b/.test(c.className); });
  dskSplit(document.querySelector('#pf>.v3pf'), function (c) { return /\bv3hero\b/.test(c.className) ? 'top' : /\bpfsince\b/.test(c.className); });
}
(function () {
  var a = renderFriendView; renderFriendView = function () { var r = a.apply(this, arguments); try { dskApply(); } catch (e) {} return r; };
  var b = renderProfile; renderProfile = function () { var r = b.apply(this, arguments); try { dskApply(); } catch (e) {} return r; };
  window.addEventListener('resize', function () { if (window.innerWidth >= 1100) dskApply(); else if (document.querySelector('.dsplit')) { try { renderFriendView(); renderProfile(); } catch (e) {} } });
})();
