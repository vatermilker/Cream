/* ===================== v3 sign-up / log in: tank hero + sheet ===================== */
var AU = {m: 'up', age: false};
(function () {
  var lp = document.querySelector('#auth .lp'); if (!lp) return;
  var hero = document.createElement('section'); hero.className = 'v3 v3au';
  hero.innerHTML = '<div class="aulogo">' + v3plate('aup') + '</div>' +
    '<div class="autk" id="auTk"></div>' +
    '<h2 class="v3big">YOUR TANK.<br>YOUR NUMBERS.<br><em>YOUR BROS.</em></h2>' +
    '<p>Log sessions, watch your tank refill, duel your friends.</p>' +
    '<div class="aubt"><button type="button" class="v3btn red" data-au="up">CREATE ACCOUNT</button><button type="button" class="v3btn chrome" data-au="in">LOG IN</button><button type="button" class="autry" data-au="guest">Try it first, no account needed</button></div>' +
    '<p class="aufine">18+ only. Numbers and times, nothing else.</p>' +
    '<div class="aumore">What it is' + v3i('chev', 18).replace('<path d="M9 5l7 7-7 7"/>', '<path d="M5 9l7 7 7-7"/>') + '</div>';
  lp.insertBefore(hero, lp.firstChild);
  function tk() { var h = Math.max(170, Math.min(250, Math.round(window.innerHeight * .28))); $('auTk').innerHTML = '<div class="v3tk">' + frTank(.66, true, Math.round(h * .66), h) + '</div>'; }
  tk(); window.addEventListener('resize', tk);
  var sh = document.createElement('div'); sh.id = 'auSh'; sh.hidden = true; sh.className = 'v3';
  sh.innerHTML = '<div class="aus" role="dialog" aria-modal="true" aria-labelledby="ausT"><div class="ausg"></div><div class="aushd"><span class="v3big" id="ausT">CREATE ACCOUNT</span><button type="button" class="ausx" data-au="close" aria-label="Close">' + v3i('x', 16) + '</button></div><div id="ausBody"></div>' +
    '<div id="ausGuest" hidden><p class="v3note" style="font-size:15px;color:#d6d6e0">Everything stays on this device. Friends, duels and tanks unlock when you create an account.</p></div>' +
    '<button type="button" class="auage" id="auAge" role="checkbox" aria-checked="false"><i>&#10003;</i><span>I am 18 or older and agree to the <a href="terms.html" target="_blank">terms</a> and <a href="privacy.html" target="_blank">privacy policy</a></span></button>' +
    '<button type="button" class="v3btn red" id="ausGo" hidden style="width:100%;height:58px;font-size:26px">START</button>' +
    '<button type="button" class="ausw" id="ausSw"></button></div>';
  document.getElementById('auth').appendChild(sh);
  $('ausBody').appendChild($('authCard'));
  sh.addEventListener('click', function (e) {
    if (e.target === sh) { auClose(); return; }
    var b = e.target.closest ? e.target.closest('button') : null; if (!b) return;
    if (b.getAttribute('data-au') === 'close') { auClose(); return; }
    if (b.id === 'auAge') { if (e.target.closest('a')) return; AU.age = !AU.age; b.setAttribute('aria-checked', String(AU.age)); return; }
    if (b.id === 'ausSw') { auOpen(AU.m === 'up' ? 'in' : 'up'); return; }
    if (b.id === 'ausGo') {
      if (!AU.age) { flashAge(); return; }
      try { localStorage.setItem(AKEY, '1'); } catch (x) {}
      auClose(); startGuest();
    }
  });
})();
function flashAge() { var a = $('auAge'); a.style.color = '#ff8aa2'; a.querySelector('i').style.borderColor = '#e11d48'; setTimeout(function () { a.style.color = ''; a.querySelector('i').style.borderColor = ''; }, 1400); }
function auOpen(m) {
  AU.m = m; var g = m === 'guest';
  $('ausT').textContent = m === 'up' ? 'CREATE ACCOUNT' : m === 'in' ? 'WELCOME BACK' : m === 'reset' ? 'NEW PASSWORD' : 'TRY IT FIRST';
  $('ausBody').hidden = g; $('ausGuest').hidden = !g; $('ausGo').hidden = !g;
  $('auAge').hidden = !(m === 'up' || g);
  $('ausSw').hidden = g || m === 'reset';
  $('ausSw').innerHTML = m === 'up' ? 'Have an account? <b>Log in</b>' : 'New here? <b>Create an account</b>';
  if (!g && m !== 'reset' && authMode !== m) showAuth(m);
  if (m !== 'reset') $('aGo').textContent = m === 'up' ? "LET'S GO" : 'LOG IN';
  $('auSh').hidden = false;
  setTimeout(function () { try { (m === 'up' ? $('aUser') : m === 'in' ? $('aEmail') : $('ausGo')).focus({preventScroll: true}); } catch (x) {} }, 280);
}
function auClose() { $('auSh').hidden = true; }
document.addEventListener('click', function (e) {
  var g = e.target.closest ? e.target.closest('[data-au],[data-go]') : null; if (!g || g.closest('#auSh')) return;
  var v = g.getAttribute('data-au') || g.getAttribute('data-go'); if (!v) return;
  e.stopImmediatePropagation(); e.preventDefault();
  if (v === 'guest') { auOpen('guest'); return; }
  if ($('auth').hidden) showAuth(v === 'up' ? 'up' : 'in');
  auOpen(v === 'up' ? 'up' : 'in');
}, true);
$('auth').addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.aumore')) { var s2 = document.querySelector('#auth .wsec'); if (s2) s2.scrollIntoView({behavior: 'smooth', block: 'start'}); } });
/* age box required for sign-up; the repeat-password field mirrors the password */
$('aPass').addEventListener('input', function () { $('aConf').value = $('aPass').value; });
$('authForm').addEventListener('submit', function (e) {
  $('aConf').value = $('aPass').value;
  if (authMode === 'up' && !AU.age) { e.preventDefault(); e.stopImmediatePropagation(); amsg('Tick the 18+ box to create your account.'); flashAge(); return; }
  if (authMode === 'up') { try { localStorage.setItem(AKEY, '1'); } catch (x) {} }
}, true);
(function () {
  var o = showAuth; showAuth = function (m) {
    var r = o.apply(this, arguments);
    $('aConf').value = $('aPass').value;
    if (m === 'reset') auOpen('reset');
    else if (m === 'in' && !AU.auto && hadAcct() && $('auSh').hidden) { AU.auto = 1; setTimeout(function () { if (!$('auth').hidden) auOpen('in'); }, 60); }
    return r;
  };
})();
(function () { var o = appShow; appShow = function (on) { var r = o.apply(this, arguments); if (on) auClose(); return r; }; })();
/* the log-in screen may already be up before this file ran (no backend round trip): open the sheet for returning users now */
if (!$('auth').hidden && authMode === 'in' && hadAcct() && !AU.auto && $('auSh').hidden) { AU.auto = 1; setTimeout(function () { if (!$('auth').hidden && $('auSh').hidden) auOpen('in'); }, 60); }
/* the 18+ question now lives on the tank hero and in the sheet */
gate.hidden = true; try { lock(); } catch (e) {}
/* guests: no friend features anywhere */
(function () {
  var o = render; render = function () {
    var r = o.apply(this, arguments);
    document.documentElement.classList.toggle('v3guest', !!GUEST);
    return r;
  };
})();
/* guests skip the name and add-a-friend steps of the setup cards */
(function () { var o = onbShow; onbShow = function () {
  if (GUEST && ONB) { if (ONB.i === 0) ONB.i = 1; if (ONB.i >= 4) { onbClose(); return; } }
  var r = o.apply(this, arguments);
  if (GUEST && ONB) { document.querySelectorAll('#onb .onbc').forEach(function (c) { c.querySelectorAll('*').forEach(function (el) { if (el.children.length === 0 && /^Step \d of 5$/i.test(el.textContent.trim())) el.textContent = el.textContent.replace(/Step (\d) of 5/i, function (m, d) { return 'Step ' + (d - 1) + ' of 3'; }); }); }); var dots = $('onbDots'); if (dots && dots.children.length === 5) { dots.removeChild(dots.lastElementChild); dots.removeChild(dots.firstElementChild); } if (ONB.i === 3) $('onbNext').textContent = 'Save and finish'; }
  return r;
}; })();
(function () { var l = document.querySelector('#gjBody .gjl'); if (l) l.innerHTML = '<li>Your guest sessions carry over</li><li>Saved to your account, on any device</li><li>Friends, duels and crew tanks</li><li>Awards and the Locker</li>'; })();
(function () { var gb = $('guestBar'); if (gb) { var p = gb.querySelector('p'); if (p) p.textContent = 'Saved on this device only. Create a free account to keep your data and unlock friends, duels and crew tanks.'; } })();



