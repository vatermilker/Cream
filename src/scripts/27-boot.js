/* ===== v3 loading screen: fills while loading, holds a second when ready, fades ===== */
var BOOT = {fin: false, t0: Date.now()};
(function () {
  var bt = $('boot'); if (!bt) return;
  var pc = $('bootPct'), lq = bt.querySelector('.bliq');
  var iv = setInterval(function () { if (!lq || bt.hidden) { clearInterval(iv); return; } var w = lq.getBoundingClientRect().width, W = lq.parentNode.getBoundingClientRect().width || 1; pc.textContent = Math.min(100, Math.round(w / W * 100)) + '%'; }, 60);
  function finish() {
    if (BOOT.fin) return; BOOT.fin = true;
    bt.hidden = false;
    var since = (window.performance && performance.now) ? performance.now() : 0, wait = Math.max(0, 1300 - since);
    setTimeout(function () {
      bt.classList.add('done'); var cap = bt.querySelector('.bcap'); if (cap) cap.textContent = 'Full';
      setTimeout(function () { pc.textContent = '100%'; setTimeout(function () { bt.classList.add('out'); setTimeout(function () { bt.hidden = true; bt.classList.remove('out'); clearInterval(iv); }, 380); }, 1000); }, 450);
    }, wait);
  }
  var o = appShow; appShow = function () { var r = o.apply(this, arguments); if (!BOOT.fin) finish(); return r; };
  if (bt.hidden && !BOOT.fin) finish();
})();

