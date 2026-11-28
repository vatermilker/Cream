#!/usr/bin/env python3
"""Build index.html (what GitHub Pages serves) from src/. Usage: python3 tools/build.py"""
import json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = lambda *p: os.path.join(ROOT, 'src', *p)
def rd(p): return open(p, encoding='utf-8').read()
m = json.load(open(S('manifest.json')))
css = ''.join(rd(S('styles', f)) for f in m['styles'])
js = ''.join(rd(S('scripts', f)) for f in m['scripts'])
# the 3D award engine is its own file, loaded only when an award is shown
os.makedirs(os.path.join(ROOT, 'assets'), exist_ok=True)
open(os.path.join(ROOT, 'assets', 'awards3d.js'), 'w', encoding='utf-8').write(rd(S('3d', 'awards3d.module.js')))
out = (rd(S('head.html')) + rd(S('fonts.html')) +
       '<style>' + css + '</style>' + rd(S('body.html')) + '<script>' + js + '</script>' + rd(S('tail.html')))
open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8').write(out)
print('index.html', len(out.encode()), 'bytes')
