/* ===================== v3 rewards: trophy wall + locker (no currency) ===================== */
function lkCtx() {
  var c = ctxOf(E), rel = E.filter(function (x) { return x.rel; }).length, min = 0, r10 = 0, h60 = 0, rs = 0;
  E.forEach(function (x) { min += x.dur; if (x.rate === 10) r10++; if (x.dur >= 60) h60++; rs += x.rate; });
  var aw = 0; try { aw = awItems().filter(function (x) { return x.on; }).length; } catch (e) {}
  var dw = (G.st && G.st.dw) || 0, dp = (G.du || []).filter(function (d) { return d.done && d.res; }).length;
  return {n: E.length, rel: rel, best: c.streak, min: min, r10: r10, h60: h60, avg: E.length ? rs / E.length : 0, aw: aw, dw: dw, dp: dp, tanks: G.crw || 0, fr: F.length, crew: typeof CREWS !== 'undefined' ? CREWS.list.length : 0};
}
var LKG = {
  sl_vanilla: ['Log 10 sessions', 'n', 10], sl_straw: ['Reach a 7-day streak', 'best', 7], sl_matcha: ['25 loads', 'rel', 25], sl_glitter: ['Win 3 duels', 'dw', 3], sl_gold: ['Fill 3 crew tanks', 'tanks', 3], sl_galaxy: ['Log 100 sessions', 'n', 100], sl_rainbow: ['Reach a 30-day streak', 'best', 30],
  sp_cherry: ['Rate a session 10', 'r10', 1], sp_mint: ['Have 5 friends', 'fr', 5], sp_ocean: ['10 hours logged', 'min', 600], sp_gold: ['Earn 10 awards', 'aw', 10], sp_lico: ['Win 10 duels', 'dw', 10],
  po_rise: ['Log 20 sessions', 'n', 20], po_splat: ['50 loads', 'rel', 50], po_rain: ['Log 200 sessions', 'n', 200],
  fx_sprinkles: ['Reach a 3-day streak', 'best', 3], fx_bubbles: ['Log 15 sessions', 'n', 15], fx_stars: ['Earn 20 awards', 'aw', 20],
  dr_ooze: ['One session of an hour or more', 'h60', 1], dr_jelly: ['Play 5 duels', 'dp', 5], dr_rain: ['Log 150 sessions', 'n', 150],
  snd_bubble: ['Log 5 sessions', 'n', 5], snd_pop: ['Win a duel', 'dw', 1], snd_jelly: ['Join a crew tank', 'crew', 1], snd_deep: ['Log 50 sessions', 'n', 50],
  t_cream: ['10 loads', 'rel', 10], t_sage: ['Average 8+ over 20 sessions', 'sage', 1], t_scholar: ['Log 50 sessions', 'n', 50], t_royal: ['Win 5 duels', 'dw', 5], t_legend: ['Log 365 sessions', 'n', 365]
};
var LKK = [['slime', 'Liquid colour'], ['splash', 'Splash colour'], ['pour', 'Save effect'], ['fx', 'Burst'], ['drip', 'Drips'], ['snd', 'Sound'], ['title', 'Title']];
function lkProg(it, c) {
  if (!it.cost) return 1;
  var g = LKG[it.id]; if (!g) return 0;
  if (g[1] === 'sage') return c.n >= 20 && c.avg >= 8 ? 1 : Math.min(.99, c.n / 20 * (c.avg / 8));
  return Math.min(1, (c[g[1]] || 0) / g[2]);
}
function lkSync() {
  if (!uid || !G) return 0;
  var c = lkCtx(), nw = 0; G.owned = G.owned || {}; G.lkNew = G.lkNew || {};
  SHOP.forEach(function (it) { if (!it.cost || it.kind === 'use' || it.kind === 'theme' || G.owned[it.id]) return; if (lkProg(it, c) >= 1) { G.owned[it.id] = 1; G.lkNew[it.id] = 1; nw++; } });
  if (nw) { saveG(); notify({id: 'lk:' + Date.now(), title: nw === 1 ? 'New in your Locker' : nw + ' new things in your Locker', text: 'Open Rewards, then Locker to use them.', go: function () { RWV = 'lk'; goTab('rewards'); }}); }
  return Object.keys(G.lkNew).length;
}
/* streak freezes are earned now: one for every 7 days of streak, up to 3 */
function fzSync() { if (!uid || !G) return; var st = curStreak(E), got = Math.floor(st / 7); G.fzE = G.fzE || 0; if (st < 7) { G.fzE = 0; return; } if (got > G.fzE) { var add = got - G.fzE; G.fzE = got; G.fz = Math.min(3, (G.fz || 0) + add); saveG(); } }
var RWV = 'rw';
function rwNewest() {
  var L = awItems().filter(function (x) { return x.on; }), best = null, bt = 0;
  L.forEach(function (x) { var t = x.p ? x.p.t : x.t || (G.awt && G.awt[x.id]) || 0; if (t >= bt) { bt = t; best = x; } });
  return best ? {x: best, t: bt} : null;
}
function lkSw(it) {
  var bg = it.kind === 'slime' ? (/gradient/.test(it.b) ? it.b : it.f) : it.kind === 'splash' ? 'radial-gradient(circle,' + it.rim + ',' + it.plus + ')' : 'linear-gradient(160deg,#2b2d33,#0b0b0e)';
  var ic = it.kind === 'snd' ? '&#9835;' : it.kind === 'title' ? 'Aa' : it.kind === 'fx' ? '&#10022;' : it.kind === 'pour' ? '&#8675;' : it.kind === 'drip' ? '&#8226;' : '';
  return '<span class="lksw"><span style="background:' + bg + '">' + ic + '</span></span>';
}
function renderRewards() {
  var el = $('rw'); if (!el || !uid) return;
  el.className = 'v3 v3rw sgrid';
  var nNew = lkSync();
  if (RWV === 'lk') { el.innerHTML = lkHtml(); return; }
  var L = awItems(), got = L.filter(function (x) { return x.on; }).length, tot = L.length, nb = rwNewest();
  var h = '<div class="rwhd"><span class="v3big">REWARDS</span><button type="button" class="lkb" data-rw="lk">' + v3i('locker', 22) + 'Locker' + (nNew ? '<span class="bdg">' + nNew + '</span>' : '') + '</button></div>';
  if (nb) { var k = awKey(nb.x), src = AWC[k]; h += '<button type="button" class="v3hero rwnew awt" data-aw="' + esc(nb.x.key) + '"><span class="awi" data-k="' + esc(k) + '">' + (src ? '<img alt="" src="' + src + '">' : '') + '</span><span><span class="v3k">Newest</span><span class="v3big" style="display:block;margin-top:2px">' + esc(nb.x.n.toUpperCase()) + '</span><small>' + esc(nb.x.d || '') + (nb.t ? ' · ' + fmtDate(nb.t) : '') + '</small><em>Tap to spin it</em></span></button>'; }
  else h += '<div class="v3hero" style="padding:18px;text-align:center"><span class="v3big" style="font-size:28px">YOUR FIRST AWARD IS ONE SESSION AWAY</span><p class="v3note" style="margin-top:6px">Log a session to earn your first award.</p></div>';
  h += '<div class="rwpr"><span class="v3cbar"><span><i style="width:' + Math.round(got / Math.max(1, tot) * 100) + '%"></i></span></span><span class="rwct">' + got + ' of ' + tot + ' earned</span></div>';
  h += '<div class="awcase">' + awCase() + '</div>';
  el.innerHTML = h;
  setTimeout(awThumbs, 30);
}
function lkHtml() {
  var c = lkCtx(), owned = 0, all = 0, cur = SMAP[eqOf('slime')], sp = SMAP[eqOf('splash')];
  var h = '<div class="v3lk"><div class="lkhd"><button type="button" class="stbk v3card" data-rw="rw" aria-label="Back to rewards" style="width:44px;height:44px;border-radius:14px;display:flex;align-items:center;justify-content:center">' + v3i('back', 18) + '</button><span class="v3big">LOCKER</span></div>';
  var body = '';
  LKK.forEach(function (k) {
    var items = SHOP.filter(function (it) { return it.kind === k[0]; }); if (!items.length) return;
    body += '<div class="v3card lkg"><span class="v3k">' + k[1] + '</span>' + items.map(function (it) {
      all++; var has = !it.cost || (G.owned && G.owned[it.id]), on = eqOf(it.kind) === it.id, p = lkProg(it, c), g = LKG[it.id];
      if (has) owned++;
      var goal = !it.cost ? 'Starter' : has ? (g ? 'Unlocked: ' + g[0].charAt(0).toLowerCase() + g[0].slice(1) : 'Yours') : (g ? g[0] : 'Locked');
      if (it.ev) goal = has ? 'From a surprise event' : 'Only from surprise events';
      var right = on ? '<button type="button" class="lkbt on" disabled>ON</button>' : has ? '<button type="button" class="lkbt" data-lkeq="' + it.id + '">USE</button>' : '<span class="lkpc">' + Math.floor(p * 100) + '%</span>';
      if (it.ev && !has) right = '<span class="lkpc ev">EVENT</span>';
      if ((it.kind === 'snd' || it.kind === 'pour') && has && !on) right = '<button type="button" class="lkbt" data-prev="' + it.id + '">TRY</button>' + right;
      return '<div class="lkr' + (has ? '' : ' lk') + '">' + lkSw(it) + '<span class="lkt"><b>' + esc(it.name) + (G.lkNew && G.lkNew[it.id] ? '<span class="lknew">NEW</span>' : '') + '</b><small>' + esc(goal) + '</small>' + (has || it.ev ? '' : '<span class="v3bar red"><i style="width:' + Math.round(p * 100) + '%"></i></span>') + '</span><span style="display:flex;gap:6px;align-items:center">' + right + '</span></div>';
    }).join('') + '</div>';
  });
  h += '<div class="v3hero lkpv">' + v3tank(.64, 84, 128, '', '') + '<div><span class="v3k">Your look</span><div class="v3big" style="margin-top:2px">' + esc((cur ? cur.name : 'Cream').toUpperCase()) + '<br>' + esc((sp ? sp.name : 'Classic').toUpperCase()) + ' SPLASH</div><p class="v3note" style="margin-top:4px">' + owned + ' of ' + all + ' unlocked. Nothing to buy: you unlock by doing.</p></div></div>';
  if (G.lkNew) { G.lkNew = {}; saveG(); }
  return h + body + '</div>';
}
$('rw').addEventListener('click', function (e) {
  var m = e.target.closest ? e.target.closest('[data-awmore]') : null;
  if (m) { e.stopPropagation(); AWMORE = !AWMORE; m.setAttribute('aria-expanded', AWMORE ? 'true' : 'false'); var g = m.nextElementSibling; if (g) g.hidden = !AWMORE; if (AWMORE) setTimeout(awThumbs, 30); return; }
  var b = e.target.closest ? e.target.closest('[data-rw],[data-lkeq]') : null; if (!b) return;
  e.stopPropagation();
  var v = b.getAttribute('data-rw');
  if (v) { RWV = v; renderRewards(); window.scrollTo(0, 0); return; }
  var id = b.getAttribute('data-lkeq'); if (id) { equip(id); applyEq(); RWV = 'lk'; renderRewards(); }
}, true);
(function () { var o = render; render = function () { var r = o.apply(this, arguments); try { fzSync(); if (!$('rewardsView').hidden) { } lkSync(); } catch (e) {} return r; }; })();
/* auto-claim finished challenges silently: there is no currency to collect any more */
(function () {
  var busy = false;
  var o = render; render = function () {
    var r = o.apply(this, arguments);
    if (!busy && uid && G) { try { var cl = claimables(); if (cl.length) { busy = true; var ot = toast; toast = function () {}; try { claim('all'); } catch (e) {} toast = ot; busy = false; } } catch (e) { busy = false; } }
    return r;
  };
})();

