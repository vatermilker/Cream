/* ===================== v4: PIN lock look, settings copy, friends activity in the inbox ===================== */
/* PIN lock: chrome plate instead of the word */
(function () { var l = document.querySelector('#pinLock .pl-logo'); if (l) { l.innerHTML = v3plate('plp'); l.setAttribute('aria-label', 'Creamer'); } })();

/* Common questions: current features only */
(function () {
  var c = $('faqCard'); if (!c) return;
  var Q = [
    ['What is Creamer?', 'A private tracker. You log sessions with a rating, a time and optional tags. Creamer turns them into stats, streaks, awards, duels and crew tanks. It stores numbers and times only.'],
    ['How do I add a session?', 'On Home tap Start now to time one live, or Log past for one that already happened.'],
    ['How do I edit or remove a session?', 'Open Profile, then Stats, then All sessions. Tap the session to edit it, or tap Delete this session.'],
    ['What is the tank?', 'Your tank refills as time passes and empties when you log. You set how long a full refill takes under Logging.'],
    ['How do duels work?', 'Challenge a friend by username. Pick what counts and how long it runs. Whoever is ahead at the end wins an award with the other name on it.'],
    ['What is a crew tank?', 'One shared tank for up to 30 people. The creator picks a name, a goal in loads, sessions or minutes, and an optional deadline. Only the creator adds or removes members. Fill it and everyone gets a trophy with its name. You can be in up to 3 at a time.'],
    ['Does one session count everywhere?', 'Yes. A session counts in every duel and every crew tank you are in at that moment.'],
    ['Where are my notifications?', 'Tap the bell at the top. Invites and requests that need your answer are at the top, then updates and what your friends are up to.'],
    ['What are surprise events?', 'Up to twice a month a surprise event goes live for one day, right at the top of Home. Meet its rule while it is live to get a secret 3D award or a liquid colour you cannot get any other way.'],
    ['What is the Locker?', 'Liquid colours, splashes, sounds and titles. They unlock as you log, win duels and fill tanks. Nothing to buy. Open Rewards, then Locker.'],
    ['Who can see my stats?', 'Only you, unless you pick My friends under Privacy. Then your accepted friends see your numbers.'],
    ['I forgot my password', 'Log out, tap Log in, then Forgot password. A reset link arrives by email.'],
    ['How do I erase my data or delete my account?', 'Both are under Help and data. Each needs a second tap to confirm.']
  ];
  var h = c.querySelector('h2'); c.innerHTML = ''; if (h) c.appendChild(h);
  Q.forEach(function (q) { var d = document.createElement('details'); d.innerHTML = '<summary>' + esc(q[0]) + '</summary><p>' + esc(q[1]) + '</p>'; c.appendChild(d); });
  c.addEventListener('toggle', function (e) { if (e.target.open) Array.prototype.forEach.call(c.querySelectorAll('details[open]'), function (d) { if (d !== e.target) d.open = false; }); }, true);
})();

/* Released? row: label and switch on one line */
(function () { var r = $('dRel'), l = $('dRelLab'); if (r && l && l.parentNode) l.parentNode.appendChild(r); })();

/* slider fill */
function rngSync() { Array.prototype.forEach.call(document.querySelectorAll('#settingsView input[type="range"]'), function (r) { var a = +r.min || 0, b = +r.max || 100, v = +r.value; r.style.setProperty('--rp', ((v - a) / ((b - a) || 1) * 100) + '%'); }); }
document.addEventListener('input', function (e) { if (e.target && e.target.type === 'range') rngSync(); });

/* ---------- friends activity in the inbox ---------- */
var ACTN = 8;
function actSeen() { var v = localStorage.getItem(ukey('actSeen')); if (v == null && uid) { v = String(Date.now()); try { localStorage.setItem(ukey('actSeen'), v); } catch (e) {} } return +(v || 0); }
function actSeenSet() { try { localStorage.setItem(ukey('actSeen'), String(Date.now())); } catch (e) {} }
function actItems() {
  if (!uid || GUEST) return [];
  var it = []; try { it = feedItems(); } catch (e) {}
  var wk = Date.now() - 7 * 86400000, mute = S.muteN || {};
  (typeof SOCR !== 'undefined' ? SOCR : []).forEach(function (r) { if (r.kind === 'nudge' && r.to === P.name && r.from !== P.name && r.at > wk && !mute[r.from]) it.push({k: 'nudge', who: r.from, t: r.at, msg: r.msg}); });
  var ma = S.muteA || {};
  return it.filter(function (x) { return !ma[x.who]; }).sort(function (a, b) { return b.t - a.t; });
}
function actHtml(x, seen) {
  var h;
  if (x.k === 'nudge') {
    var live = x.t > (S.nSeen || 0);
    h = '<div class="fitem">' + avatar(x.who, true) + '<div class="fitx"><div class="fitt"><b>' + esc(fn(x.who)) + '</b> nudged you</div><div class="fitm">' + esc(x.msg ? x.msg : 'Your tank is full. Time to log?') + ' · ' + sinceLabel(x.t, true) + '</div>' + (live ? '<div class="ibnlog"><button type="button" class="go" data-nlog="' + x.t + '">Log now</button><button type="button" data-nx="' + x.t + '">Not now</button></div>' : '') + '</div></div>';
  } else h = feedHtml(x);
  return x.t > seen ? h.replace('class="fitem"', 'class="fitem new"') : h;
}
(function () {
  var oR = ibRender; ibRender = function () {
    oR.apply(this, arguments);
    var it = actItems(), seen = +(document.getElementById('ibx').getAttribute('data-seen') || actSeen()), b = $('ibBody');
    if (!b || GUEST) return;
    var h = it.length ? '<div class="v3sec"><span class="v3k">Friends</span></div><div class="v3card ibl ibact">' + it.slice(0, ACTN).map(function (x) { return actHtml(x, seen); }).join('') + (it.length > ACTN ? '<button type="button" class="ibmore" id="ibMore">Show ' + Math.min(20, it.length - ACTN) + ' more</button>' : '') + '</div>' : '';
    if (!h && !b.children.length) h = '<div class="ibnone">' + v3i('bell', 30) + '<b>All quiet</b><small>Awards, duels, crew tanks and friend news show up here.</small></div>';
    b.insertAdjacentHTML('beforeend', h);
  };
  var oB = bellSync; bellSync = function () {
    oB.apply(this, arguments);
    var b = $('bell'); if (!b || !uid || GUEST) return;
    var bd = b.querySelector('.bdg'), base = +(bd.hidden ? 0 : (bd.textContent === '9+' ? 10 : bd.textContent)) || 0, s = actSeen();
    var n = base + actItems().filter(function (x) { return x.t > s; }).length;
    bd.hidden = !n; bd.textContent = n > 9 ? '9+' : n; b.setAttribute('aria-label', n ? 'Inbox, ' + n + ' new' : 'Inbox');
  };
  var oO = ibOpen, bl = $('bell'); if (bl) { bl.removeEventListener('click', oO); bl.addEventListener('click', function () { ibOpen(); }); }
  ibOpen = function () { ACTN = 8; var x = $('ibx'); if (x) x.setAttribute('data-seen', String(actSeen())); var r = oO.apply(this, arguments); setTimeout(function () { actSeenSet(); bellSync(); }, 1200); return r; };
  var oC = ibClose; ibClose = function () { actSeenSet(); var x = $('ibx'); if (x) x.removeAttribute('data-seen'); return oC.apply(this, arguments); };
  var oS = renderSocial; renderSocial = function () { var r = oS.apply(this, arguments); try { var x = $('ibx'); if (x && !x.hidden) ibRender(); bellSync(); } catch (e) {} return r; };
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('#ibx [data-nlog], #ibx #ibMore') : null; if (!t) return;
    if (t.id === 'ibMore') { ACTN += 20; ibRender(); return; }
    ibClose();
  }, true);
})();


