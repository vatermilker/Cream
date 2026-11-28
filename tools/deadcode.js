// Lists top-level functions and variables in the app scripts that nothing reads.
// Usage: node tools/deadcode.js            -> report
//        node tools/deadcode.js --apply    -> delete them from src/scripts (repeat until nothing is left)
const fs = require('fs'), path = require('path');
const espree = require('espree'), scope = require('eslint-scope');
const ROOT = path.join(__dirname, '..'), S = (...p) => path.join(ROOT, 'src', ...p);
const man = JSON.parse(fs.readFileSync(S('manifest.json'), 'utf8'));
const files = man.scripts.map(f => ({f, text: fs.readFileSync(S('scripts', f), 'utf8')}));
let off = 0; files.forEach(x => { x.start = off; off += x.text.length; });
const code = files.map(x => x.text).join('');
const html = fs.readFileSync(S('body.html'), 'utf8') + fs.readFileSync(S('head.html'), 'utf8') + fs.readFileSync(S('3d', 'awards3d.module.js'), 'utf8');
const ast = espree.parse(code, {ecmaVersion: 2022, range: true, sourceType: 'script'});
const sm = scope.analyze(ast, {ecmaVersion: 2022, sourceType: 'script'});
const g = sm.globalScope;
let v_writes;
// globals the html or the 3D module use by name, or names used through window.X / strings
const textUse = name => new RegExp('(?<![\\w$])' + name.replace(/\$/g, '\\$') + '(?![\\w$])').test(html) || code.includes("'" + name + "'") || code.includes('"' + name + '"') || code.includes('window.' + name);
// in script mode, uses of top-level names stay unresolved, so collect them from the global scope's "through" list
const readNames = new Set(g.through.filter(r => r.isRead()).map(r => r.identifier.name));
v_writes = {}; g.through.filter(r => r.isWrite()).forEach(r => { (v_writes[r.identifier.name] = v_writes[r.identifier.name] || []).push(r); });
const KEEP = new Set(['crErr']);  // kept on purpose for later use
const dead = [];
for (const v of g.variables) {
  if (KEEP.has(v.name) || v.references.some(r => r.isRead()) || readNames.has(v.name)) continue;
  if (textUse(v.name)) continue;
  for (const d of v.defs) {
    const n = d.type === 'FunctionName' ? d.node : (d.type === 'Variable' && d.parent.declarations.length === 1 ? d.parent : null);
    if (!n) continue;
    // only top-level statements
    if (!ast.body.includes(n)) continue;
    dead.push({name: v.name, range: n.range});
  }
  // assignments like  name = function(){}  at top level are also dead when nobody reads the name
  for (const r of v.references.concat(v_writes[v.name] || [])) {
    if (!r.isWrite()) continue;
    const st = ast.body.find(s => s.type === 'ExpressionStatement' && s.expression.type === 'AssignmentExpression' && s.expression.left === r.identifier);
    if (st) dead.push({name: v.name + ' (reassigned)', range: st.range});
  }
}
dead.sort((a, b) => b.range[0] - a.range[0]);
console.log(dead.length + ' unused top-level definitions');
console.log(dead.map(d => d.name).sort().join(' '));
if (process.argv.includes('--apply') && dead.length) {
  let out = code;
  for (const d of dead) { let [a, b] = d.range; if (out[b] === '\n') b++; out = out.slice(0, a) + out.slice(b); }
  // split back into files by recomputing the cut offsets
  const cuts = files.map(x => x.start);
  const shift = p => dead.filter(d => d.range[1] <= p).reduce((s, d) => s + (d.range[1] - d.range[0]) + (code[d.range[1]] === '\n' ? 1 : 0), 0);
  files.forEach((x, i) => {
    const a = x.start - shift(x.start), b = (i + 1 < files.length ? files[i + 1].start : code.length) - shift(i + 1 < files.length ? files[i + 1].start : code.length);
    fs.writeFileSync(S('scripts', x.f), out.slice(a, b));
  });
  console.log('removed');
}
