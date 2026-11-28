/* ===================== v4 landing: full redesign below the tank hero ===================== */
V3.ic.clock = '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>';
V3.ic.chart = '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>';
V3.ic.eye = '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>';
V3.ic.tag = '<path d="M3 12V3h9l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/>';
V3.ic.trash = '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>';
V3.ic.target = '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>';
V3.ic.cal = '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>';
V3.ic.users = '<circle cx="9" cy="8" r="3.5"/><circle cx="17" cy="9" r="2.5"/><path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6M16 14c3 0 6 2 6 5"/>';
V3.ic.inbox = '<path d="M3 13l3-8h12l3 8v6H3z"/><path d="M3 13h5l1 3h6l1-3h5"/>';
function ldLine(ic, t) { return '<div class="ldln"><span class="ldic"><span>' + v3i(ic, 18) + '</span></span><span>' + t + '</span></div>'; }
function ldHead(n, k, h, p) { return '<div class="ldk"><b>' + n + '</b><span>' + k + '</span></div><h3 class="ldh">' + h + '</h3><p class="ldp">' + p + '</p>'; }
function ldDev(inner, cls) { return '<div class="lddev' + (cls ? ' ' + cls : '') + '"><div class="lddi">' + inner + '</div></div>'; }
function ldTank(lv, w, h, liq, top) { return '<span class="ldtk"' + (liq ? ' style="--tkLiq:' + liq + ';--tkTop:' + top + '"' : '') + '>' + frTank(lv, true, w, h) + '</span>'; }
(function () {
  var lp = document.querySelector('#auth .lp'), hero = lp && lp.querySelector('.v3au'); if (!lp || !hero) return;
  var h = '';
  /* what it is */
  h += '<section class="lds ldintro" id="v4ld"><div class="ldk"><b>00</b><span>What it is</span></div><h3 class="ldh">A private tracker<br>with a competitive edge.</h3>' +
    '<p class="ldp">Creamer records when you finish, how long it took and how good it was. It turns that into a live tank, clear stats, 3D awards and competition with friends. No photos, no notes, no location.</p>' +
    '<div class="ldchips"><span>Numbers and times only</span><span>Friends you approve</span><span>PIN lock</span><span>18+</span></div></section>';
  /* 01 tank */
  h += '<section class="lds">' + ldHead('01', 'The tank', 'It fills while you wait.', 'Your tank empties when you log a load and refills over the time you choose, from one hour to a few days. Friends see a small version next to your name.') +
    ldDev('<div class="ldhome"><span class="ldlab">Time since last load</span><div class="ldcd" data-ldcd="' + (Date.now() - (19 * 3600 + 42 * 60) * 1000) + '"></div>' +
      '<div class="ldtkbig">' + ldTank(.62, 128, 196) + '<b class="ldpct">62%</b></div><div class="ldfull">Full in 12h 18m</div><div class="ldstreak">Streak 6 days</div>' +
      '<div class="ldbtns"><span class="ldb red"><b>&#9679; START NOW</b><small>counts live</small></span><span class="ldb dark"><b>+ LOG PAST</b><small>already happened</small></span></div></div>') +
    '<div class="ldlines">' + ldLine('clock', 'Refill time from 1 hour to several days') + ldLine('drop', 'Live wave and a countdown to full') + '</div></section>';
  /* 02 logging */
  var chips = function (a, on) { return a.map(function (x) { return '<i' + (x === on ? ' class="on"' : '') + '>' + x + '</i>'; }).join(''); };
  h += '<section class="lds">' + ldHead('02', 'Logging', 'Two taps. Done.', 'Start the live timer when you begin, or log a past session with a start and an end. Rate it, say whether it was released and add tags if you want.') +
    ldDev('<div class="ldlog"><div class="ldlh"><span class="v3big">NEW SESSION</span><span class="ldseg"><i class="on">Live</i><i>Past</i></span></div>' +
      '<span class="ldlab">Rating</span><div class="ldrt">' + chips([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 8) + '</div>' +
      '<span class="ldlab">Length</span><div class="ldlen">' + chips(['5m', '10m', '15m', '20m', '30m'], '15m') + '</div>' +
      '<div class="ldrel"><span>Released</span><span class="ldsw on"><i></i></span></div>' +
      '<span class="ldlab">Tags</span><div class="ldtags"><i class="on">late night</i><i class="on">weekend</i><i>quick</i><i>+ add</i></div>' +
      '<span class="ldsave">SAVE</span></div>') +
    '<div class="ldlines">' + ldLine('clock', 'Live timer keeps counting with the app closed') + ldLine('star', 'Rating from 1 to 10, picked by you') + ldLine('tag', 'Your own tags, kept on every session') + '</div></section>';
  /* 03 duels */
  h += '<section class="lds">' + ldHead('03', 'Duels', 'Call out a friend.', 'Type their @username, pick what counts and how long it runs. Both tanks fill live. The winner gets a 3D award with the other name engraved on it.') +
    ldDev('<div class="ldduel"><div class="ldtop"><span class="ldlive"><i></i>Live duel</span><span>Most loads</span></div><div class="ldend"><span>Ends in</span><b data-ldend="' + (Date.now() + (28 * 3600 + 12 * 60) * 1000) + '"></b></div>' +
      '<div class="ldvs"><div class="ldp1">' + ldTank(.34, 92, 140) + '<b>You</b><small>Tank 34%</small></div><div class="ldsc"><b>4<em>:</em>3</b><span class="ldcoin">VS</span></div><div class="ldp1">' + ldTank(.81, 92, 140, 'linear-gradient(180deg,#f4f5f8,#c9ccd3 40%,#8a8f98)', '#fff') + '<b>Dex</b><small>Tank 81%</small></div></div>' +
      '<div class="ldlead">You lead by 1</div></div>') +
    '<div class="ldlines">' + ldLine('swords', 'Most loads, most sessions or best rating') + ldLine('award', 'The winner gets an award with a name on it') + ldLine('chart', 'Head-to-head record on every friend page') + '</div></section>';
  /* 04 crew tanks */
  var crew = [['You', 5, 1], ['Theo', 4], ['Nico', 3], ['Ruben', 2]];
  h += '<section class="lds">' + ldHead('04', 'Crew tanks', 'Fill one tank together.', 'Up to 30 people share one tank. Set a goal in loads, sessions or minutes and add a deadline if you want. Fill it and everyone gets a trophy with the tank&rsquo;s name.') +
    ldDev('<div class="ldcrew"><div class="ldtop"><span class="ldlive"><i></i>Crew tank</span><span>Loads</span></div><div class="ldend"><span>Ends in</span><b data-ldend="' + (Date.now() + (3 * 86400 + 5 * 3600) * 1000) + '"></b></div>' +
      '<div class="ldcw"><div class="ldcwt">' + ldTank(.7, 118, 190) + '<b class="ldcnt">14<em>/20</em></b></div><div class="ldcwi"><b class="ldcn">THE NIGHT SHIFT</b>' +
      crew.map(function (m) { return '<div class="ldcm' + (m[2] ? ' me' : '') + '">' + v3av(m[0], 28) + '<b>' + m[0] + '</b><em>' + m[1] + '</em></div>'; }).join('') + '<div class="ldmore">+2 more</div></div></div></div>') +
    '<div class="ldlines">' + ldLine('users', 'Up to 30 people, up to 3 tanks at a time') + ldLine('target', 'Goal in loads, sessions or minutes') + ldLine('cal', 'Optional deadline') + '</div></section>';
  /* 05 awards */
  h += '<section class="lds ldaw">' + ldHead('05', 'Awards', 'Medals you can spin.', 'Every award is a 3D medal in chrome and enamel. Drag to spin it, tap to flip it and read the engraving on the back. Limited editions appear on special dates.') +
    '<div class="ldawg">' + [['ten', 'Perfect 10', {}], ['pduel', 'Beat Dex', {name: 'DEX'}], ['pcrew', 'The Night Shift', {name: 'NIGHT SHIFT', sub: 'WK 48'}], ['og', 'Founder', {}]].map(function (a, i) { return '<div class="ldawc"><span class="ldawi" data-ldaw="' + i + '"></span><b>' + a[1] + '</b></div>'; }).join('') + '</div></section>';
  /* 06 stats */
  var wk = [2, 1, 3, 0, 2, 4, 2], mx = 4, hrs = [0, 0, 0, 0, 0, 0, 1, 2, 1, 0, 0, 1, 1, 0, 0, 1, 1, 2, 2, 3, 4, 6, 7, 5];
  h += '<section class="lds">' + ldHead('06', 'Stats', 'Your numbers, read clearly.', 'Week, month, year or all time. Activity, streaks, the hours and weekdays you log most, ratings and your records, in one place.') +
    ldDev('<div class="ldst"><div class="ldstp"><i class="on">Week</i><i>Month</i><i>Year</i><i>All</i></div>' +
      '<div class="ldtiles"><div><small>Loads</small><b>14</b><em class="up">+3</em></div><div><small>Avg rating</small><b>7.4</b><em class="up">+0.6</em></div><div><small>Streak</small><b>6<span>days</span></b></div><div><small>Avg length</small><b>17<span>min</span></b></div></div>' +
      '<span class="ldlab">Activity</span><div class="ldbars">' + wk.map(function (v, i) { return '<div><i class="' + (i === 5 ? 'now' : '') + '" style="height:' + Math.max(6, v / mx * 100) + '%"></i><small>' + 'MTWTFSS'.charAt(i) + '</small></div>'; }).join('') + '</div>' +
      '<span class="ldlab">Rhythm</span><div class="ldhr">' + hrs.map(function (v) { return '<i style="opacity:' + (v ? .25 + v / 7 * .75 : .08) + '"></i>'; }).join('') + '</div><div class="ldhrl"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div>' +
      '<div class="ldins">Most active between 21:00 and 23:00</div></div>') + '</section>';
  /* 07 inbox and friends */
  h += '<section class="lds">' + ldHead('07', 'Friends and inbox', 'One inbox for everything.', 'Challenges, tank invites and friend requests wait at the top until you answer. Below them: your new awards, finished duels and what your friends are up to.') +
    ldDev('<div class="ldib"><div class="ldibh"><span class="v3big">INBOX</span></div><span class="ldlab">Needs you <em>2</em></span>' +
      '<div class="ldrow">' + v3av('Theo', 36) + '<span class="ldrt2"><b>Theo challenges you</b><small>Most loads · 3 days</small></span><span class="ldacts"><i class="go">Accept</i><i>Decline</i></span></div>' +
      '<div class="ldrow">' + v3av('Ruben', 36) + '<span class="ldrt2"><b>Join the tank Night Shift</b><small>Ruben invited you · 6 members</small></span><span class="ldacts"><i class="go">Join</i></span></div>' +
      '<span class="ldlab">Friends</span>' +
      '<div class="ldrow">' + v3av('Marco', 36) + '<span class="ldrt2"><b>Marco logged a load · 9/10</b><small>12 min ago · late night</small></span><span class="ldrx">' + v3i('drop', 14) + '3</span></div>' +
      '<div class="ldrow">' + v3av('Dex', 36) + '<span class="ldrt2"><b>Dex nudged you</b><small>&ldquo;Your tank is full. Time to log?&rdquo;</small></span></div></div>') +
    '<div class="ldlines">' + ldLine('inbox', 'Pending and done, so you know what needs an answer') + ldLine('eye', 'Tap a friend&rsquo;s tank to see every load, newest first') + ldLine('drop', 'React to a load or nudge a friend with your own message') + '</div></section>';
  /* 08 locker */
  var liq = [['Cream', '', '', .72], ['Cherry', 'linear-gradient(180deg,#ff6b88,#e11d48 45%,#7d0c26)', '#ff8aa2', .58], ['Chrome', 'linear-gradient(180deg,#ffffff,#c9ccd3 40%,#6b6f78)', '#fff', .85], ['Midnight', 'linear-gradient(180deg,#5a5a68,#24242c 50%,#0b0b0e)', '#7a7a88', .44]];
  h += '<section class="lds">' + ldHead('08', 'The Locker', 'Make it yours.', 'Liquid colours, splashes, sounds and titles unlock as you log, win duels and fill tanks. Nothing to buy.') +
    '<div class="ldlk">' + liq.map(function (l, i) { return '<div class="ldlki' + (i === 0 ? ' on' : '') + '">' + ldTank(l[3], 62, 100, l[1], l[2]) + '<b>' + l[0] + '</b><small>' + (i === 0 ? 'In use' : i === 3 ? 'Locked' : 'Unlocked') + '</small></div>'; }).join('') + '</div></section>';
  /* 09 private */
  h += '<section class="lds">' + ldHead('09', 'Private by design', 'Nobody sees what you don&rsquo;t share.', 'Creamer stores numbers and times. Your stats stay with you until you choose to show them to friends you accepted.') +
    ldDev('<div class="ldpin">' + v3plate('ldpp') + '<span class="v3big">ENTER YOUR PIN</span><div class="lddots"><i class="on"></i><i class="on"></i><i></i><i></i></div><div class="ldkeys">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, ''].map(function (k) { return '<i' + (k === '' ? ' class="e"' : '') + '>' + k + '</i>'; }).join('') + '</div></div>', 'ldsm') +
    '<div class="ldlines">' + ldLine('eye', 'No photos, notes or location. Ever.') + ldLine('users', 'Friends see your stats only if you allow it') + ldLine('lock', 'Lock the app with a 4-digit PIN') + ldLine('trash', 'Export or erase your data any time') + '</div></section>';
  /* final */
  h += '<section class="lds ldfin">' + v3plate('ldfp') + '<h3 class="ldh">Your tank is waiting.</h3><p class="ldp">Free. Takes a minute. 18+ only.</p>' +
    '<div class="ldfb"><button type="button" class="v3btn red" data-au="up">CREATE ACCOUNT</button><button type="button" class="v3btn chrome" data-au="in">LOG IN</button><button type="button" class="autry" data-au="guest">Try it first, no account needed</button></div></section>';
  var wrap = document.createElement('div'); wrap.className = 'v3 v4ld'; wrap.innerHTML = h;
  hero.parentNode.insertBefore(wrap, hero.nextSibling);
  /* tickers */
  function ldTick() {
    if ($('auth').hidden) return;
    var now = Date.now();
    Array.prototype.forEach.call(wrap.querySelectorAll('[data-ldcd]'), function (el) { var s = Math.floor((now - +el.getAttribute('data-ldcd')) / 1000); el.innerHTML = Math.floor(s / 3600) + 'H ' + ('0' + Math.floor(s % 3600 / 60)).slice(-2) + 'M<small>' + ('0' + s % 60).slice(-2) + '</small>'; });
    Array.prototype.forEach.call(wrap.querySelectorAll('[data-ldend]'), function (el) { var s = Math.max(0, Math.floor((+el.getAttribute('data-ldend') - now) / 1000)), d = Math.floor(s / 86400); el.textContent = (d ? d + 'D ' : '') + ('0' + Math.floor(s % 86400 / 3600)).slice(-2) + ':' + ('0' + Math.floor(s % 3600 / 60)).slice(-2) + ':' + ('0' + s % 60).slice(-2); });
  }
  ldTick(); setInterval(ldTick, 1000);
  /* reveal on scroll */
  var secs = wrap.querySelectorAll('.lds');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); if (e.target.classList.contains('ldaw')) ldAwards(); } }); }, {threshold: .12});
    Array.prototype.forEach.call(secs, function (s) { io.observe(s); });
  } else Array.prototype.forEach.call(secs, function (s) { s.classList.add('in'); });
  /* real 3D awards, rendered when the section comes into view */
  var AWD = [['ten', {}], ['pduel', {name: 'DEX'}], ['pcrew', {name: 'NIGHT SHIFT', sub: 'WK 48'}], ['og', {}]], awGo = false;
  function ldAwards() {
    if (awGo) return; awGo = true;
    var run = function () { var i = 0; (function nx() { if (i >= AWD.length) return; var a = AWD[i], el = wrap.querySelector('[data-ldaw="' + i + '"]'); i++;
      window.AW3D.thumb(a[0], Object.assign({size: 320, rx: .1, ry: -.45}, a[1])).then(function (u) { el.innerHTML = '<img alt="" src="' + u + '">'; el.classList.add('ok'); setTimeout(nx, 30); }).catch(function () { setTimeout(nx, 30); }); })(); };
    if (window.AW3D) run(); else { window.addEventListener('aw3d', run, {once: true}); if (window.AW3Dload) AW3Dload().catch(function () {}); }
  }
  /* "What it is" goes to the new page */
  $('auth').addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.aumore')) { var s = $('v4ld'); if (s) s.scrollIntoView({behavior: 'smooth', block: 'start'}); } });
})();


