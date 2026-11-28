#!/usr/bin/env python3
"""Run the visual-test flows with JS coverage on and list functions in the main script that never ran.
Usage: python3 tools/coverage.py > coverage.txt"""
import asyncio, os, sys, json, re
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'tests'))
import smoke, visual
from playwright.async_api import async_playwright

RAN = {}
async def run():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        orig = visual.newpage
        sessions = []
        async def np(b_, w, h):
            pg, errs = await orig(b_, w, h)
            cdp = await pg.context.new_cdp_session(pg)
            await cdp.send('Profiler.enable'); await cdp.send('Profiler.startPreciseCoverage', {'callCount': True, 'detailed': False})
            sessions.append((pg, cdp))
            orig_close = pg.close
            async def close():
                r = await cdp.send('Profiler.takePreciseCoverage')
                for sc in r['result']:
                    if 'index.html' not in sc['url']: continue
                    for fn in sc['functions']:
                        rg = fn['ranges'][0]
                        k = (fn['functionName'], rg['startOffset'])
                        RAN[k] = RAN.get(k, 0) + rg['count']
                await orig_close()
            pg.close = close
            return pg, errs
        visual.newpage = np
        import tempfile
        await visual.capture(tempfile.mkdtemp())
        await b.close()

asyncio.run(run())
dead = sorted({k[0] for k, v in RAN.items() if v == 0 and k[0]} - {k[0] for k, v in RAN.items() if v > 0})
print(len(dead), 'named functions never ran')
print('\n'.join(dead))
