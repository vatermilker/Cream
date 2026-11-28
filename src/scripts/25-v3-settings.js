/* ===================== v3 settings (Y): collapsible sections ===================== */
var SETOPEN = '';
var SETG = [
  ['acct', 'ACCOUNT', 'user', ['Account', 'Password', 'Profile']],
  ['priv', 'PRIVACY', 'lock', ['Privacy', 'PIN lock']],
  ['log', 'LOGGING', 'drop', ['Preferences', 'Tank', 'Tags']],
  ['feel', 'FEEL', 'star', ['Feedback']],
  ['help', 'HELP AND DATA', 'gear', ['Common questions', 'About', 'Data', 'Session']]
];
V3.ic.lock = '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>';
(function () {
  var st = document.querySelector('#settingsView .stack.home'); if (!st) return;
  var wrap = document.createElement('div'); wrap.className = 'v3 v3set'; wrap.id = 'v3set';
  var secs = {}; Array.prototype.forEach.call(st.querySelectorAll(':scope > section'), function (s) { var h = s.querySelector('h2'); if (h) secs[h.textContent.trim()] = s; });
  wrap.innerHTML = '<button type="button" class="stnm" data-sg="acct"><span id="stAv"></span><span class="t"><span class="v3big" id="stNm"></span><small>Account: username, email, password, bio</small></span>' + v3i('chev', 16) + '</button>';
  SETG.forEach(function (g) {
    var acc = document.createElement('div'); acc.className = 'v3card acc'; acc.setAttribute('data-acc', g[0]);
    acc.innerHTML = g[0] === 'acct' ? '<div class="acb"></div>' : '<button type="button" class="ach" data-sg="' + g[0] + '" aria-expanded="false"><span class="aci"><span>' + v3i(g[2], 18) + '</span></span><span class="act"><b>' + g[1] + '</b><small data-sum="' + g[0] + '"></small></span><span class="acv">' + v3i('chev', 16) + '</span></button><div class="acb"></div>';
    var body = acc.querySelector('.acb');
    g[3].forEach(function (n) { if (secs[n]) { secs[n].hidden = false; body.appendChild(secs[n]); } });
    wrap.appendChild(acc);
  });
  var sc = $('socCard'), ab = wrap.querySelector('[data-acc="acct"] .acb'); if (sc && ab) { sc.hidden = false; ab.appendChild(sc); var sh2 = document.createElement('h2'); }
  var ver = document.createElement('p'); ver.className = 'v3ver'; ver.textContent = 'Creamer · one section open at a time'; wrap.appendChild(ver);
  st.insertBefore(wrap, st.firstChild);
  wrap.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-sg]') : null; if (!b || !wrap.contains(b)) return;
    if (b.closest('.acb')) return;
    var g = b.getAttribute('data-sg'); SETOPEN = SETOPEN === g ? '' : g; setSync();
    if (SETOPEN) { var a = wrap.querySelector('[data-acc="' + g + '"]'); setTimeout(function () { try { a.scrollIntoView({block: 'start', behavior: 'smooth'}); } catch (x) {} }, 40); }
  });
})();
function setSum(g) {
  if (g === 'priv') return (P.pub ? 'Friends see your stats' : 'Only you see your stats') + ' · ' + (P.discover !== false ? 'findable' : 'hidden') + ' · ' + ($('pinOff') && !$('pinOff').hidden ? 'PIN on' : 'no PIN');
  if (g === 'log') { var w = ($('wS') && $('wS').value) || 'load', th = tankHrs(); return w.charAt(0).toUpperCase() + w.slice(1) + ' · ' + (th % 24 === 0 ? th / 24 + (th === 24 ? ' day' : ' days') : th + (th === 1 ? ' hour' : ' hours')) + ' recharge · ' + (S.dRate || 5) + ', ' + (S.dLen || 10) + ' min'; }
  if (g === 'feel') return 'Sounds ' + (S.snd === true ? 'on' : 'off') + ' · vibration ' + (S.hap !== false ? 'on' : 'off') + ' · alerts ' + (S.nt !== false ? 'on' : 'off');
  if (g === 'help') return 'Questions, your data, log out';
  return '';
}
function setSync() {
  var wrap = $('v3set'); if (!wrap) return;
  var dn = cleanName(P.dname); $('stNm').textContent = (dn || '@' + (P.name || 'guest')).toUpperCase(); $('stAv').innerHTML = v3avL(dn || P.name || 'G', 46);
  Array.prototype.forEach.call(wrap.querySelectorAll('[data-acc]'), function (a) {
    var g = a.getAttribute('data-acc'), on = SETOPEN === g, hide = GUEST && (g === 'acct' || g === 'priv');
    a.classList.toggle('open', on); a.hidden = hide; var hb = a.querySelector('.ach'); if (hb) hb.setAttribute('aria-expanded', String(on));
    var sm = a.querySelector('[data-sum]'); if (sm) sm.textContent = setSum(g);
  });
  wrap.querySelector('.stnm').hidden = GUEST;
  try { socCardFill(); } catch (e) {}
  wrap.querySelector('.stnm').classList.toggle('on', SETOPEN === 'acct');
}
setGroup = function () {
  $('setT').textContent = 'Settings';
  Array.prototype.forEach.call(document.querySelectorAll('#v3set .acb > section'), function (s) { s.hidden = false; });
  setSync();
};
(function () { var o = openSet; openSet = function () { SETOPEN = ''; var r = o.apply(this, arguments); setSync(); return r; }; })();
(function () { var o = renderSettings; renderSettings = function () { var r = o.apply(this, arguments); try { setSync(); } catch (e) {} return r; }; })();

