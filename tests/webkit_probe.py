import asyncio, os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
import smoke
from playwright.async_api import async_playwright
OUT = 'probe'; os.makedirs(OUT, exist_ok=True)
SIZES = [(1025, 625), (1280, 720), (1512, 860), (1728, 980), (2048, 1100)]
M = """()=>{const r=s=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect(),c=getComputedStyle(e);return {w:Math.round(b.width),x:Math.round(b.x),cols:c.gridTemplateColumns,disp:c.display,maxw:c.maxWidth}};
return {iw:innerWidth,cls:document.documentElement.className,auth:r('#auth'),v3au:r('#auth .v3au'),v4ld:r('#auth .v4ld'),lds:r('#auth .v4ld .lds:not(.ldintro)'),dev:r('#auth .v4ld .lddev'),mq960:matchMedia('(min-width:960px)').matches,mq1100:matchMedia('(min-width:1100px)').matches}}"""
async def main():
    srv = smoke.serve()
    async with async_playwright() as p:
        for name in ['webkit', 'chromium']:
            b = await getattr(p, name).launch()
            for w, h in SIZES:
                ctx = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1)
                pg = await ctx.new_page(); errs = []
                pg.on('pageerror', lambda e: errs.append(str(e)))
                await pg.route('**/*', smoke.vendor_route)
                await pg.goto(f'http://127.0.0.1:{smoke.PORT}/index.html'); await pg.wait_for_timeout(4000)
                await pg.screenshot(path=f'{OUT}/{name}_{w}_a.png')
                await pg.evaluate("document.querySelectorAll('#auth .v4ld .lds').forEach(e=>e.classList.add('in'))")
                await pg.evaluate("document.querySelector('#auth .v4ld .lds:nth-of-type(3)')?.scrollIntoView()"); await pg.wait_for_timeout(800)
                await pg.screenshot(path=f'{OUT}/{name}_{w}_b.png')
                print(name, w, json.dumps(await pg.evaluate(M)), errs)
                await pg.evaluate("$('auth').scrollTop=0")
                try:
                    await smoke.signup(pg)
                    await pg.screenshot(path=f'{OUT}/{name}_{w}_home.png')
                    await pg.evaluate("goTab('friends')"); await pg.wait_for_timeout(700)
                    await pg.screenshot(path=f'{OUT}/{name}_{w}_friends.png')
                    print('  app', await pg.evaluate("[document.documentElement.className, getComputedStyle(document.querySelector('nav.tabs')).width, getComputedStyle(document.querySelector('.wrap')).marginLeft]"), errs)
                except Exception as e: print('  app failed', e, errs)
                await ctx.close()
            await b.close()
    srv.shutdown()
asyncio.run(main())
