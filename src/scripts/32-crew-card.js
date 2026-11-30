/* ===================== live crew tank card: bigger tank, bigger name, people and their counts ===================== */
function lnTankCard(c) {
  var s = cxSt(c), lv = Math.min(1, s.tot / c.goal), ins = cxIn(c);
  var rows = ins.map(function (m) { return {m: m, c: m.me ? cxMine(c) : m.c}; }).sort(function (a, b) { return (b.c - a.c) || (a.m.me ? -1 : b.m.me ? 1 : 0); });
  var max = rows.length > 5 ? 4 : 5;
  return '<div class="lnc" data-lnt="' + c.id + '" role="button" tabindex="0" aria-label="Open ' + esc(c.name) + '"><div class="fduel lncr tc2"><div class="fdtop"><span class="fdlive"><i></i>Crew tank</span><span class="fdst">' + esc(CXU[c.unit][0]) + '</span></div>' +
    '<div class="fdend"><span>' + (c.dl ? 'left' : 'deadline') + '</span><b' + (c.dl ? ' data-end="' + c.dl + '" data-togo="' + Math.max(0, c.goal - s.tot) + '">' + cdTxt(c.dl - Date.now()) : '>No') + '</b></div>' +
    '<div class="tcw"><div class="cxtk lntk tctk">' + frTank(lv, true, 128, 212) + '<div class="cxtkl"><b>' + cxFmt(Math.min(s.tot, c.goal), c.unit) + '<em>/' + cxFmt(c.goal, c.unit) + '</em></b></div></div>' +
    '<div class="tci"><b class="tcn">' + esc(c.name) + '</b><div class="tcl">' +
    rows.slice(0, max).map(function (x) { var nm = x.m.me ? 'You' : (x.m.dn || cxName(x.m.n)); return '<div class="tcm' + (x.m.me ? ' me' : '') + '">' + v3av(x.m.me ? (P.name || 'Y') : x.m.n, 28) + '<b>' + esc(nm) + '</b><em>' + (x.m.hid ? '&#8212;' : cxFmt(x.c, c.unit)) + '</em></div>'; }).join('') +
    (rows.length > max ? '<div class="tcmore">+' + (rows.length - max) + ' more</div>' : '') + '</div></div></div>' + lvBar(c.st || 0, c.dl) + '</div></div>';
}


