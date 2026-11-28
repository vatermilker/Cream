#!/usr/bin/env python3
"""Check all app scripts for names that are used but never defined (typos, deleted functions).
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
sys.exit(r.returncode)
