/* ===================== desktop: bigger hero tank ===================== */
(function () {
  function big() { var t = $('auTk'); if (!t || window.innerWidth < 960) return; var h = Math.round(Math.max(320, Math.min(500, window.innerHeight * .58))); t.innerHTML = '<div class="v3tk">' + frTank(.66, true, Math.round(h * .62), h) + '</div>'; }
  big(); window.addEventListener('resize', big);
})();

