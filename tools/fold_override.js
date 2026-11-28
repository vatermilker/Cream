// Fold a function that a later file fully replaces into a single definition.
// node tools/fold_override.js NAME FILE   (FILE = the script that does `NAME = function ...` without calling the old one)
// Removes the original declaration, earlier reassignments and pure wrapper IIFEs of NAME in every earlier file,
// and turns the replacement into a plain function declaration.
const fs = require('fs'), path = require('path'), espree = require('espree');
const ROOT = path.join(__dirname, '..'), S = (...p) => path.join(ROOT, 'src', ...p);
const [name, target] = process.argv.slice(2);
const man = JSON.parse(fs.readFileSync(S('manifest.json'), 'utf8'));
const ti = man.scripts.indexOf(target); if (ti < 0) throw new Error('no such file ' + target);
const isAssign = (st, n) => st && st.type === 'ExpressionStatement' && st.expression.type === 'AssignmentExpression' && st.expression.left.type === 'Identifier' && st.expression.left.name === n;
function wrapperOnly(st, n) {
  // (function () { var o = NAME; NAME = function () { ... }; })();
  if (st.type !== 'ExpressionStatement' || st.expression.type !== 'CallExpression') return false;
  const f = st.expression.callee; if (!f || f.type !== 'FunctionExpression' || st.expression.arguments.length) return false;
  const b = f.body.body; let reads = false, writes = false;
  for (const s of b) {
    if (s.type === 'VariableDeclaration' && s.declarations.every(d => d.init && d.init.type === 'Identifier' && d.init.name === n)) { reads = true; continue; }
    if (isAssign(s, n) && s.expression.right.type === 'FunctionExpression') { writes = true; continue; }
    return false;
  }
  return reads && writes;
}
let report = [];
for (let i = 0; i <= ti; i++) {
  const f = man.scripts[i], p = S('scripts', f); let code = fs.readFileSync(p, 'utf8');
  const ast = espree.parse(code, {ecmaVersion: 2022, range: true});
  const cuts = [], reps = [];
  for (const st of ast.body) {
    if (i < ti) {
      if (st.type === 'FunctionDeclaration' && st.id.name === name) cuts.push(st.range);
      else if (isAssign(st, name)) cuts.push(st.range);
      else if (wrapperOnly(st, name)) cuts.push(st.range);
    } else if (isAssign(st, name) && st.expression.right.type === 'FunctionExpression' && !reps.length) {
      const fn = st.expression.right, params = code.slice(fn.params.length ? fn.params[0].range[0] : 0, fn.params.length ? fn.params[fn.params.length - 1].range[1] : 0);
      reps.push([st.range, 'function ' + name + '(' + params + ') ' + code.slice(...fn.body.range)]);
    }
  }
  if (i < ti) {
    // anything else in earlier files that still mentions NAME = ... is left for a human
    const left = [...code.matchAll(new RegExp('(?<![\\w$.])' + name + ' = function', 'g'))].length - cuts.filter(r => /= function/.test(code.slice(...r))).length;
    if (left > 0) report.push(f + ': ' + left + ' other reassignment(s) of ' + name + ' kept (inside a bigger block)');
  }
  const all = cuts.map(r => [r, '']).concat(reps).sort((a, b) => b[0][0] - a[0][0]);
  for (const [[a, b], t] of all) { let e = b; if (!t && code[e] === '\n') e++; code = code.slice(0, a) + t + code.slice(e); }
  if (all.length) { fs.writeFileSync(p, code); report.push(f + ': ' + cuts.length + ' removed' + (reps.length ? ', replacement folded' : '')); }
}
console.log(name + '\n  ' + report.join('\n  '));
