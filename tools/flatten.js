// Merge simple "run the old one, then do more" wrappers into the function they wrap.
//   (function () { var o = F; F = function () { var r = o.apply(this, arguments); EXTRA; return r; }; })();
// becomes EXTRA appended to the end of `function F() {...}`, when F has no return statement of its own
// and EXTRA does not use r or o. Usage: node tools/flatten.js [--apply]
const fs = require('fs'), path = require('path'), espree = require('espree');
const ROOT = path.join(__dirname, '..'), S = (...p) => path.join(ROOT, 'src', ...p);
const man = JSON.parse(fs.readFileSync(S('manifest.json'), 'utf8'));
const apply = process.argv.includes('--apply');
const parse = c => espree.parse(c, {ecmaVersion: 2022, range: true});
function walk(n, f, inFn) { if (!n || typeof n.type !== 'string') return; f(n, inFn); for (const k in n) { if (k === 'parent') continue; const v = n[k]; const nf = inFn || /Function/.test(n.type); if (Array.isArray(v)) v.forEach(x => walk(x, f, k === 'body' && /Function/.test(n.type) ? true : nf)); else if (v && typeof v.type === 'string') walk(v, f, /Function/.test(n.type) ? true : inFn); } }
function hasOwnReturn(fnBody) {
  let found = false;
  (function w(n) { if (!n || typeof n.type !== 'string' || found) return; if (n.type === 'ReturnStatement') { found = true; return; } if (/Function/.test(n.type)) return; for (const k in n) { const v = n[k]; if (Array.isArray(v)) v.forEach(w); else if (v && typeof v.type === 'string') w(v); } })(fnBody);
  return found;
}
function usesName(node, code, names) { const t = code.slice(...node.range); return names.some(n => new RegExp('(?<![\\w$.])' + n + '(?![\\w$])').test(t)); }
function wrapperOf(st, code) {
  if (st.type !== 'ExpressionStatement' || st.expression.type !== 'CallExpression') return null;
  const fe = st.expression.callee; if (fe.type !== 'FunctionExpression' || st.expression.arguments.length || fe.params.length) return null;
  const b = fe.body.body; if (b.length !== 2) return null;
  const d = b[0], a = b[1];
  if (d.type !== 'VariableDeclaration' || d.declarations.length !== 1 || !d.declarations[0].init || d.declarations[0].init.type !== 'Identifier') return null;
  const o = d.declarations[0].id.name, F = d.declarations[0].init.name;
  if (a.type !== 'ExpressionStatement' || a.expression.type !== 'AssignmentExpression' || a.expression.left.name !== F || a.expression.right.type !== 'FunctionExpression') return null;
  const nf = a.expression.right, body = nf.body.body;
  if (body.length < 3) return null;
  const first = body[0], last = body[body.length - 1];
  const ft = code.slice(...first.range).replace(/\s+/g, ' ');
  const m = ft.match(/^var (\w+) = (\w+)\.apply\(this, arguments\);$/); if (!m || m[2] !== o) return null;
  const r = m[1];
  if (last.type !== 'ReturnStatement' || !last.argument || last.argument.name !== r) return null;
  const extra = body.slice(1, -1);
  if (extra.some(s => usesName(s, code, [r, o]) || hasOwnReturn(s))) return null;
  const vars = []; extra.forEach(s => (function w(n) { if (!n || typeof n.type !== 'string') return; if (n.type === 'VariableDeclarator' && n.id.type === 'Identifier') vars.push(n.id.name); if (/Function/.test(n.type)) return; for (const k in n) { const v = n[k]; if (Array.isArray(v)) v.forEach(w); else if (v && typeof v.type === 'string') w(v); } })(s));
  return {F, params: nf.params.map(p => p.name), vars, extra: extra.map(s => code.slice(...s.range)).join('\n  '), range: st.range};
}
// definitions: name -> {file, node}
let merged = 0, skipped = [];
for (let pass = 0; pass < 10; pass++) {
  const src = man.scripts.map(f => ({f, code: fs.readFileSync(S('scripts', f), 'utf8')}));
  const defs = {};
  src.forEach((x, i) => { x.ast = parse(x.code); x.ast.body.forEach(st => { if (st.type === 'FunctionDeclaration') defs[st.id.name] = {i, st}; }); });
  let did = false;
  for (let i = 0; i < src.length && !did; i++) {
    for (const st of src[i].ast.body) {
      const w = wrapperOf(st, src[i].code); if (!w) continue;
      const d = defs[w.F];
      if (!d || d.i > i || (d.i === i && d.st.range[0] > st.range[0])) { skipped.push(w.F + ' (no earlier declaration)'); continue; }
      // moving code from a later file into an earlier one makes it run during start-up, before that later file has set things up
      if (d.i !== i) { skipped.push(w.F + ' (wrapper is in a later file)'); continue; }
      if (hasOwnReturn(d.st.body)) { skipped.push(w.F + ' (has return)'); continue; }
      const dp = d.st.params.map(p => p.name);
      if (w.params.some((p, k) => dp[k] !== p)) { skipped.push(w.F + ' (parameter names differ)'); continue; }
      const own = []; (function wv(n) { if (!n || typeof n.type !== 'string') return; if (n.type === 'VariableDeclarator' && n.id.type === 'Identifier') own.push(n.id.name); if (n !== d.st && /Function/.test(n.type)) return; for (const k in n) { const v = n[k]; if (Array.isArray(v)) v.forEach(wv); else if (v && typeof v.type === 'string') wv(v); } })(d.st);
      if (w.vars.some(v => own.includes(v) || dp.includes(v))) { skipped.push(w.F + ' (variable names clash)'); continue; }
      if (!apply) { console.log('would merge into ' + w.F + ' (' + src[d.i].f + '):  ' + w.extra.slice(0, 90)); continue; }
      // edit: remove wrapper first if same file and later, then append to body
      const tgt = src[d.i];
      if (d.i === i) {
        let c = tgt.code; let e = w.range[1]; if (c[e] === '\n') e++;
        c = c.slice(0, w.range[0]) + c.slice(e);
        const end = d.st.body.range[1] - 1; c = c.slice(0, end) + '  ' + w.extra + '\n' + c.slice(end);
        fs.writeFileSync(S('scripts', tgt.f), c);
      } else {
        let c = src[i].code, e = w.range[1]; if (c[e] === '\n') e++;
        fs.writeFileSync(S('scripts', src[i].f), c.slice(0, w.range[0]) + c.slice(e));
        const tc = tgt.code, end = d.st.body.range[1] - 1;
        fs.writeFileSync(S('scripts', tgt.f), tc.slice(0, end) + '  ' + w.extra + '\n' + tc.slice(end));
      }
      merged++; did = true; break;
    }
  }
  if (!apply || !did) break;
  pass = did ? -1 : pass;
}
console.log(apply ? 'merged ' + merged : '');
console.log('skipped: ' + [...new Set(skipped)].join(', '));
