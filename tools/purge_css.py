#!/usr/bin/env python3
"""Find and remove CSS rules whose selectors can never match.

A selector is dead when one of its required class or id names appears nowhere in the
markup or scripts. Names ending in digits also count as used when their stem appears,
to allow for class names built in code. Names of 1-2 characters are always kept.
Usage: python3 tools/purge_css.py [--apply]
"""
import json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = lambda *p: os.path.join(ROOT, 'src', *p)
man = json.load(open(S('manifest.json')))
corpus = open(S('head.html')).read() + open(S('body.html')).read() + open(S('3d', 'awards3d.module.js')).read()
corpus += ''.join(open(S('scripts', f)).read() for f in man['scripts'])
for f in os.listdir(ROOT):
    if f.endswith('.html') and f != 'index.html': corpus += open(os.path.join(ROOT, f)).read()
_seen = {}
def used(tok):
    if tok in _seen: return _seen[tok]
    ok = len(tok) <= 2 or re.search(r'(?<![\w-])' + re.escape(tok) + r'(?![\w-])', corpus) is not None
    if not ok:
        st = re.sub(r'\d+$', '', tok)
        if st != tok and len(st) >= 1 and re.search(r'(?<![\w-])' + re.escape(st), corpus): ok = True
    _seen[tok] = ok
    return ok

def strip_optional(sel):
    # tokens inside :not() / :is() / :where() are optional for matching
    out, i = '', 0
    while i < len(sel):
        m = re.match(r':(not|is|where)\(', sel[i:])
        if m:
            d, j = 1, i + len(m.group(0))
            while j < len(sel) and d:
                d += {'(': 1, ')': -1}.get(sel[j], 0); j += 1
            i = j; continue
        out += sel[i]; i += 1
    return out

def sel_dead(sel):
    core = strip_optional(sel)
    core = re.sub(r'\[[^\]]*\]', '', core)
    for t in re.findall(r'[.#]([A-Za-z_][\w-]*)', core):
        if not used(t): return True
    return False

def split_sel(s):
    out, d, cur = [], 0, ''
    for c in s:
        if c in '([': d += 1
        elif c in ')]': d -= 1
        if c == ',' and d == 0: out.append(cur); cur = ''
        else: cur += c
    out.append(cur)
    return out

def parse(css):
    """Yield (kind, prelude, body or None, raw) at top level; nested blocks as text."""
    i, n, items = 0, len(css), []
    while i < n:
        j, q, d = i, None, 0
        # read until { or ; at depth 0
        while j < n:
            c = css[j]
            if css.startswith('/*', j):
                k = css.find('*/', j + 2); j = (k + 2) if k >= 0 else n; continue
            if q:
                if c == '\\': j += 2; continue
                if c == q: q = None
            elif c in '"\'': q = c
            elif c == '{' or c == ';': break
            j += 1
        if j >= n: items.append(('raw', css[i:], None)); break
        if css[j] == ';': items.append(('raw', css[i:j + 1], None)); i = j + 1; continue
        k, d, q = j + 1, 1, None
        while k < n and d:
            c = css[k]
            if css.startswith('/*', k):
                m = css.find('*/', k + 2); k = (m + 2) if m >= 0 else n; continue
            if q:
                if c == '\\': k += 2; continue
                if c == q: q = None
            elif c in '"\'': q = c
            elif c == '{': d += 1
            elif c == '}': d -= 1
            k += 1
        items.append(('block', css[i:j], css[j + 1:k - 1]))
        i = k
    return items

def purge(css, stats):
    out = []
    for kind, pre, body in parse(css):
        if kind == 'raw': out.append(pre); continue
        p = pre.strip()
        lead = pre[:len(pre) - len(pre.lstrip())]
        if p.startswith('@media') or p.startswith('@supports'):
            if 'min-width:99999px' in p.replace(' ', ''): stats['media'] += 1; out.append(lead.split('/*')[0] if '/*' not in lead else lead); continue
            inner = purge(body, stats)
            if inner.strip(): out.append(pre + '{' + inner + '}')
            else: stats['rules'] += 1
            continue
        if p.startswith('@'): out.append(pre + '{' + body + '}'); continue
        # strip leading comments from prelude for selector analysis
        sel = re.sub(r'/\*.*?\*/', '', p, flags=re.S).strip()
        parts = split_sel(sel)
        live = [s for s in parts if not sel_dead(s)]
        if not live: stats['rules'] += 1; continue
        if len(live) < len(parts):
            stats['sels'] += len(parts) - len(live)
            cm = ''.join(re.findall(r'/\*.*?\*/', p, flags=re.S))
            out.append(lead + cm + ','.join(x.strip() for x in live) + '{' + body + '}')
        else: out.append(pre + '{' + body + '}')
    return ''.join(out)

if __name__ == '__main__':
    tot = {'rules': 0, 'sels': 0, 'media': 0}; before = after = 0
    for f in man['styles']:
        css = open(S('styles', f)).read(); st = {'rules': 0, 'sels': 0, 'media': 0}
        new = purge(css, st); before += len(css); after += len(new)
        for k in tot: tot[k] += st[k]
        print(f'{f}: -{st["rules"]} rules, -{st["sels"]} selectors, -{st["media"]} dead media blocks, {len(css)} -> {len(new)}')
        if '--apply' in sys.argv: open(S('styles', f), 'w').write(new)
    print('total', tot, before, '->', after)
