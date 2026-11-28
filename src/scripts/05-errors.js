/* ===== error reporting: real errors go to the client_errors table (signed-in users only, 5 per visit) ===== */
var crErr = (function () {
  var sent = 0, seen = {};
  function report(msg, stack, where) {
    try {
      msg = String(msg || 'Unknown error').slice(0, 500); where = String(where || '').slice(0, 300);
      var key = msg + '|' + where; if (seen[key] || sent >= 5) return; seen[key] = 1;
      if (typeof console !== 'undefined') console.error('[creamer]', msg, where);
      if (typeof CLOUD === 'undefined' || !CLOUD || typeof sb === 'undefined' || !sb || typeof uid === 'undefined' || !uid) return;
      sent++;
      sb.from('client_errors').insert({msg: msg, stack: String(stack || '').slice(0, 2000), src: where, url: location.pathname + location.search.slice(0, 80), ua: String(navigator.userAgent || '').slice(0, 300)}).then(function () {}, function () {});
    } catch (e) {}
  }
  window.addEventListener('error', function (e) { if (!e.message) return; report(e.message, e.error && e.error.stack, (e.filename || '').split('/').pop() + ':' + (e.lineno || 0) + ':' + (e.colno || 0)); });
  window.addEventListener('unhandledrejection', function (e) { var r = e.reason || {}; report(r.message || String(r), r.stack, 'promise'); });
  return report;
})();
