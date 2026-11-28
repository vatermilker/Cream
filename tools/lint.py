#!/usr/bin/env python3
"""Check all app scripts for names that are used but never defined (typos, deleted functions),
and for $('id') lookups of elements that exist nowhere in the markup.
Needs: npm install (eslint). Usage: python3 tools/lint.py"""
import json, os, subprocess, sys, tempfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
m = json.load(open(os.path.join(ROOT, 'src', 'manifest.json')))
js = ''.join(open(os.path.join(ROOT, 'src', 'scripts', f)).read() for f in m['scripts'])
with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False, dir=ROOT) as t: t.write(js); tmp = t.name
try:
    r = subprocess.run([os.path.join(ROOT, 'node_modules', '.bin', 'eslint'), '--no-eslintrc', '-c', os.path.join(ROOT, 'tools', 'eslint.json'), tmp])
finally:
    os.unlink(tmp)
import re
html = open(os.path.join(ROOT, 'src', 'body.html')).read() + open(os.path.join(ROOT, 'src', 'head.html')).read()
bad = []
for i in sorted(set(re.findall(r"\$\('([A-Za-z][\w-]*)'\)", js))):
    if 'id="' + i + '"' in html: continue
    rest = js.replace("$('" + i + "')", '')
    if re.search(r"(id\s*=\s*['\"]|id=\\?\"|['\"])" + re.escape(i) + r"['\"\\]", rest): continue  # created in code
    bad.append(i)
if bad: print('Element ids looked up but not in the markup or created in code:', ', '.join(bad))
# markup: every opened tag is closed in the right order
from html.parser import HTMLParser
VOID = {'html', 'head', 'body', 'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr', 'path', 'circle', 'rect', 'stop', 'use', 'ellipse', 'line', 'polyline', 'polygon'}
class P(HTMLParser):
    def __init__(s): super().__init__(); s.st = []; s.err = []
    def handle_starttag(s, t, a):
        if t not in VOID: s.st.append((t, s.getpos()[0]))
    def handle_startendtag(s, t, a): pass
    def handle_endtag(s, t):
        if t in VOID: return
        if not s.st or s.st[-1][0] != t: s.err.append('line %d: </%s> closes <%s> from line %d' % (s.getpos()[0], t, s.st[-1][0] if s.st else '-', s.st[-1][1] if s.st else 0)); return
        s.st.pop()
hp = P(); hp.feed(open(os.path.join(ROOT, 'src', 'body.html')).read())
mk = hp.err[:5]
if mk: print('Markup nesting problems in src/body.html:', *mk, sep='\n  ')
sys.exit(r.returncode or (1 if bad or mk else 0))
