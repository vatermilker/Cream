#!/usr/bin/env python3
"""Visual regression: screenshots of many app states with a frozen clock and no animations.

python3 tests/visual.py capture DIR     save screenshots to DIR
python3 tests/visual.py compare A B     report screens that differ between two capture folders
"""
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import smoke
from playwright.async_api import async_playwright

FIXED = '2026-11-28T18:00:00+02:00'
INIT = """
(() => { let s = 42; Math.random = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  const st = () => { const e = document.createElement('style'); e.textContent = '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}#toast,.toast{visibility:hidden!important}'; document.documentElement.appendChild(e); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', st); else st(); })();
"""
SETUP2 = smoke.SETUP

async def newpage(b, w, h):
    pg, errs = await smoke.page(b, w, h)
    await pg.clock.set_fixed_time(FIXED)
    await pg.add_init_script(INIT)
    return pg, errs

async def snap(pg, d, name):
    await pg.wait_for_timeout(350)
    await pg.evaluate("document.fonts.ready.then(()=>1)")
    await pg.screenshot(path=os.path.join(d, name + '.png'))

async def app(pg):
    await pg.goto(f'http://127.0.0.1:{smoke.PORT}/index.html'); await pg.wait_for_timeout(3600)
    await pg.evaluate("document.querySelector('[data-au=\"up\"]').click()"); await pg.wait_for_timeout(300)
    await pg.fill('#aUser', 'test_user'); await pg.fill('#aEmail', 't@e.st'); await pg.fill('#aPass', 'password123')
    await pg.click('#auAge'); await pg.click('#aGo'); await pg.wait_for_timeout(1500)
    await pg.evaluate("onbClose()"); await pg.evaluate(SETUP2); await pg.wait_for_timeout(900)
    await pg.evaluate("if(!$('awOv').hidden) awClose()")

async def capture(d):
    os.makedirs(d, exist_ok=True)
    srv = smoke.serve()
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        for W, H, tag in [(390, 844, 'm'), (1440, 900, 'd')]:
            pg, errs = await newpage(b, W, H)
            await pg.goto(f'http://127.0.0.1:{smoke.PORT}/index.html'); await pg.wait_for_timeout(3600)
            await snap(pg, d, tag + '_land0')
            await pg.evaluate("document.querySelectorAll('#auth .lds').forEach(s=>s.classList.add('in')); document.querySelector('.ldaw').scrollIntoView()")
            try: await pg.wait_for_function("document.querySelectorAll('.ldawi.ok').length===4", timeout=90000)
            except Exception: print('3D thumbs did not finish')
            n = await pg.evaluate("Math.ceil($('auth').scrollHeight/innerHeight)")
            for k in range(1, min(n, 14)):
                await pg.evaluate(f"$('auth').scrollTop={k}*innerHeight"); await snap(pg, d, f'{tag}_land{k}')
            await pg.evaluate("$('auth').scrollTop=0; document.querySelector('[data-au=\"up\"]').click()"); await snap(pg, d, tag + '_sheet_up')
            await pg.evaluate("auOpen('in')"); await snap(pg, d, tag + '_sheet_in')
            await pg.close()
            pg, errs = await newpage(b, W, H); await app(pg)
            for t in ['home', 'friends', 'rewards', 'profile']:
                await pg.evaluate(f"goTab('{t}'); window.scrollTo(0,0)"); await pg.wait_for_timeout(700); await snap(pg, d, f'{tag}_{t}')
                await pg.evaluate("window.scrollTo(0, 900)"); await snap(pg, d, f'{tag}_{t}_2')
            if tag == 'm':
                await pg.evaluate("goTab('rewards'); RWV='lk'; renderRewards(); window.scrollTo(0,0)"); await snap(pg, d, 'm_locker')
                await pg.evaluate("RWV='rw'; tab('stats'); window.scrollTo(0,0)"); await snap(pg, d, 'm_stats')
                await pg.evaluate("window.scrollTo(0,900)"); await snap(pg, d, 'm_stats_2')
                await pg.evaluate("goFriend('soft_harbor'); window.scrollTo(0,0)"); await pg.wait_for_timeout(500); await snap(pg, d, 'm_friend')
                await pg.evaluate("window.scrollTo(0,800)"); await snap(pg, d, 'm_friend_2')
                await pg.evaluate("hxOpen('soft_harbor', false)"); await snap(pg, d, 'm_history'); await pg.evaluate("hxClose()")
                await pg.evaluate("goTab('home'); $('bell').click()"); await snap(pg, d, 'm_inbox'); await pg.evaluate("ibClose()")
                await pg.evaluate("openSet()"); await snap(pg, d, 'm_set')
                for g in ['acct', 'priv', 'log', 'feel', 'help']:
                    await pg.evaluate(f"SETOPEN='{g}'; setSync(); document.querySelector('#settingsView .sbox').scrollTop=0"); await snap(pg, d, 'm_set_' + g)
                    await pg.evaluate("document.querySelector('#settingsView .sbox').scrollTop=600"); await snap(pg, d, 'm_set_' + g + '_2')
                await pg.evaluate("SETOPEN=''; closeSet(); $('pinSet').click()"); await snap(pg, d, 'm_pin'); await pg.evaluate("$('pinCancel').click()")
                await pg.evaluate("goTab('home'); $('add').click()"); await snap(pg, d, 'm_log'); await pg.evaluate("$('cancel').click()")
                await pg.evaluate("goTab('friends'); cmpOpen('duCard')"); await snap(pg, d, 'm_duel_new')
                await pg.evaluate("cmpClose(); goTab('friends')")
            await pg.close()
        await b.close()
    srv.shutdown()

def compare(a, b):
    from PIL import Image, ImageChops
    names = sorted(set(os.listdir(a)) | set(os.listdir(b)))
    bad = 0
    for n in names:
        pa, pb = os.path.join(a, n), os.path.join(b, n)
        if not (os.path.exists(pa) and os.path.exists(pb)): print('missing', n); bad += 1; continue
        ia, ib = Image.open(pa).convert('RGB'), Image.open(pb).convert('RGB')
        if ia.size != ib.size: print('size', n, ia.size, ib.size); bad += 1; continue
        df = ImageChops.difference(ia, ib).convert('L').point(lambda v: 255 if v > 24 else 0)
        r = sum(df.histogram()[255:]) / (ia.size[0] * ia.size[1])
        if r > 0.002: print(f'diff {n} {r*100:.2f}%'); bad += 1
    print(f'{len(names)} screens, {bad} differ')
    return bad

if __name__ == '__main__':
    if sys.argv[1] == 'capture': asyncio.run(capture(sys.argv[2]))
    else: sys.exit(1 if compare(sys.argv[2], sys.argv[3]) else 0)
