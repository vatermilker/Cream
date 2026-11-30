#!/usr/bin/env python3
"""Smoke tests for Creamer in demo mode. The Supabase client is blocked, so tests never reach the real backend.

Run: python3 tests/smoke.py            (builds first, serves the repo, runs every check)
Env: VENDOR=/path   folder with three/ and @fontsource/ to serve CDN files offline (optional)
     SHOTS=1        save screenshots to tests/shots/
Exit code 1 if any check fails.
"""
import asyncio, os, sys, threading, http.server, functools, subprocess, mimetypes
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = int(os.environ.get('PORT', '8799'))
VENDOR = os.environ.get('VENDOR')
SHOTS = os.environ.get('SHOTS')
FAILS = []

def check(ok, what):
    print(('  ok   ' if ok else '  FAIL ') + what)
    if not ok: FAILS.append(what)

def serve():
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    h = functools.partial(Q, directory=ROOT)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv

async def vendor_route(route):
    u = route.request.url
    if '@supabase/supabase-js' in u or 'supabase.co' in u:
        return await route.fulfill(body='', content_type='text/javascript')  # always demo mode, never touch the real backend
    if VENDOR and '/__vendor/' in u:
        p = os.path.join(VENDOR, u.split('/__vendor/', 1)[1])
        if os.path.exists(p): return await route.fulfill(path=p, content_type=mimetypes.guess_type(p)[0] or 'application/octet-stream')
    if VENDOR and 'cdn.jsdelivr.net/npm/three@' in u:
        rel = u.split('/npm/three@', 1)[1].split('/', 1)[1].replace('three.module.min.js', 'three.module.js')
        p = os.path.join(VENDOR, 'three', rel)
        if os.path.exists(p): return await route.fulfill(path=p, content_type='text/javascript')
    if VENDOR and 'fonts.googleapis.com' in u:
        css = ''.join(open(os.path.join(VENDOR, '@fontsource', f)).read().replace('./files/', f'/__vendor/@fontsource/{f.split("/")[0]}/files/') for f in ['bebas-neue/400.css', 'barlow-condensed/500.css', 'barlow-condensed/600.css', 'barlow-condensed/700.css', 'barlow-condensed/800.css'] if os.path.exists(os.path.join(VENDOR, '@fontsource', f)))
        return await route.fulfill(body=css, content_type='text/css')
    if VENDOR and ('cdn.jsdelivr.net' in u or 'fonts.gstatic' in u):
        return await route.fulfill(body='', content_type='text/javascript')
    await route.continue_()

SETUP = """()=>{ const now=Date.now(); for(let i=0;i<14;i++){ const t=now-i*20*3600000-1800000; E.push({id:t,t:t,from:'20:00',to:'20:10',dur:10+i*3,rate:5+(i%5),rel:i%3!==1,tags:i%2?['late night']:[]}); } saveE(); F.push('soft_harbor','quiet_fox','dusk_wren'); saveF();
 G.du=[{id:now-1,f:'soft_harbor',st:'l',a:now-3600000,b:now+2*86400000,mins:4320,k:0,done:false},{id:now-5,f:'soft_harbor',st:'n',a:now-9*86400000,b:now-6*86400000,done:true,res:'w',my:5,th:3}]; saveG();
 cxDemoPut([{id:11,name:'The Boys',desc:'',unit:'l',goal:10,dl:now+3*86400000,st:now-86400000,members:['soft_harbor','quiet_fox']}]); crewAt=0; render(); }"""

async def page(b, w=390, h=844):
    pg = await b.new_page(viewport={'width': w, 'height': h})
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.route('**/*', vendor_route)
    return pg, errs

async def shot(pg, name):
    if SHOTS:
        os.makedirs(os.path.join(ROOT, 'tests', 'shots'), exist_ok=True)
        await pg.screenshot(path=os.path.join(ROOT, 'tests', 'shots', name + '.png'))

async def signup(pg):
    await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(3600)
    await pg.evaluate("document.querySelector('[data-au=\"up\"]').click()"); await pg.wait_for_timeout(400)
    await pg.fill('#aUser', 'test_user'); await pg.fill('#aEmail', 't@e.st'); await pg.fill('#aPass', 'password123')
    await pg.click('#auAge'); await pg.click('#aGo'); await pg.wait_for_timeout(1500)
    await pg.evaluate("onbClose()"); await pg.evaluate(SETUP); await pg.wait_for_timeout(900)
    await pg.evaluate("if(!$('awOv').hidden) awClose()")

async def main():
    srv = serve()
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        print('landing')
        pg, errs = await page(b)
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(3600)
        check(await pg.evaluate("!$('auth').hidden"), 'landing shows for a new visitor')
        try: await pg.wait_for_function("$('boot').hidden || getComputedStyle($('boot')).display==='none'", timeout=12000); gone = True
        except Exception: gone = False
        check(gone, 'loading screen goes away')
        await pg.click('#auth .aumore'); await pg.wait_for_timeout(1300)
        check(await pg.evaluate("$('auth').scrollTop>300"), '"What it is" scrolls to the new page')
        check(await pg.evaluate("document.querySelectorAll('#auth .v4ld .lds').length>=10"), 'landing has all chapters')
        await shot(pg, 'landing')
        check(not errs, 'no page errors on landing ' + '; '.join(errs)); await pg.close()

        print('sign-up and tabs')
        pg, errs = await page(b)
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(3600)
        await pg.evaluate("document.querySelector('[data-au=\"up\"]').click()"); await pg.wait_for_timeout(400)
        await pg.fill('#aUser', 'test_user'); await pg.fill('#aEmail', 't@e.st'); await pg.fill('#aPass', 'password123')
        await pg.click('#aGo'); await pg.wait_for_timeout(400)
        check(not await pg.evaluate("!!uid"), 'sign-up blocked without the 18+ tick')
        await pg.click('#auAge'); await pg.click('#aGo'); await pg.wait_for_timeout(1500)
        check(await pg.evaluate("!!uid"), 'sign-up works with the 18+ tick')
        await pg.evaluate("onbClose()"); await pg.evaluate(SETUP); await pg.wait_for_timeout(900)
        await pg.evaluate("if(!$('awOv').hidden) awClose()")
        for t in ['home', 'friends', 'rewards', 'profile']:
            await pg.evaluate(f"goTab('{t}')"); await pg.wait_for_timeout(900); await shot(pg, 'tab_' + t)
            check(await pg.evaluate(f"!$('{t}View').hidden"), f'{t} tab opens')
        await pg.evaluate("goTab('home')"); await pg.wait_for_timeout(400)
        check(await pg.evaluate("!!document.querySelector('#hmTk svg, #hmTk .fqtk')"), 'home tank renders')
        await pg.evaluate("goTab('friends')"); await pg.wait_for_timeout(900)
        n = await pg.evaluate("document.querySelectorAll('#lnRow .lnc[data-lnt], #lnRow .lnc:not([data-lnt]):not(:has(.lnempty))').length")
        check(n >= 2, f'live duel and tank cards on Friends ({n})')
        check(await pg.evaluate("!document.querySelector('#frE .fbar')"), 'weekly league bar is gone')
        check(await pg.evaluate("getComputedStyle($('feedWrap')).display==='none'"), 'activity feed is not on Friends')
        await pg.click('.flr:not(.me) >> nth=0 >> .fqtk'); await pg.wait_for_timeout(500)
        check(await pg.evaluate("!$('hx').hidden && document.querySelectorAll('#hx .hxr').length>0"), 'tapping a friend tank opens their history')
        await pg.evaluate("hxClose()")
        await pg.evaluate("$('bell').click()"); await pg.wait_for_timeout(500)
        check(await pg.evaluate("!$('ibx').hidden && !!document.querySelector('#ibx .ibact')"), 'inbox opens with friends activity')
        await shot(pg, 'inbox'); await pg.evaluate("ibClose()")
        await pg.evaluate("openSet()"); await pg.wait_for_timeout(500)
        for g in ['priv', 'log', 'feel', 'help']:
            await pg.evaluate(f"SETOPEN='{g}'; setSync()"); await pg.wait_for_timeout(150)
        check(await pg.evaluate("document.querySelectorAll('#faqCard details').length>=10"), 'settings FAQ is the new one')
        await pg.evaluate("closeSet()")
        await pg.evaluate("$('pinSet').click()"); await pg.wait_for_timeout(300)
        check(await pg.evaluate("!$('pinLock').hidden && !!document.querySelector('#pinLock .pl-logo svg')"), 'PIN screen opens in the new look')
        await pg.evaluate("$('pinCancel').click()")
        await pg.evaluate("localStorage.setItem('creamer:evtest','sync'); goTab('home'); evTick()"); await pg.wait_for_timeout(400)
        check(await pg.evaluate("!$('evTop').hidden && /SYNCHRO SPLASH/.test($('evTop').textContent)"), 'live surprise event shows at the top of Home')
        got = await pg.evaluate("(()=>{const t=new Date(); t.setHours(20,0,0,0); const x={id:Date.now(),t:t.getTime(),from:'19:50',to:'20:00',dur:10,rate:7,rel:true,tags:[]}; E.push(x); saveE(); const m=evAward(x); render(); return m})()")
        check('secret award' in got and await pg.evaluate("awItems().some(x=>x.id==='ev' && x.on)"), 'meeting the rule gives the secret award')
        check(await pg.evaluate("$('evTop').classList.contains('done')"), 'event card switches to done')
        await pg.evaluate("localStorage.removeItem('creamer:evtest'); EVSEC='x'; evTick()")
        await pg.evaluate("goTab('home'); $('add').click()"); await pg.wait_for_timeout(500)
        check(await pg.evaluate("!$('ov').hidden"), 'log sheet opens')
        await pg.evaluate("$('cancel').click()"); await pg.wait_for_timeout(300)
        await pg.reload(); await pg.wait_for_timeout(3800)
        check(await pg.evaluate("!!uid && $('auth').hidden && !$('homeView').hidden"), 'reload keeps you logged in on Home')
        check(await pg.evaluate("!!document.querySelector('#hmA') && !!document.querySelector('.v3dock')"), 'redesigned home and dock after reload')
        check(not errs, 'no page errors in the app ' + '; '.join(errs)); await pg.close()

        print('returning visitor')
        pg, errs = await page(b)
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.evaluate("localStorage.setItem('creamer:had','1')")
        await pg.reload(); await pg.wait_for_timeout(3800)
        check(await pg.evaluate("!$('auSh').hidden && AU.m==='in'"), 'returning visitor gets the log-in sheet')
        await pg.evaluate("auClose()"); await pg.click('#auth .aumore'); await pg.wait_for_timeout(1300)
        check(await pg.evaluate("$('auth').scrollTop>300"), '"What it is" works for a returning visitor')
        check(not errs, 'no page errors for a returning visitor ' + '; '.join(errs)); await pg.close()

        print('live duels and tanks')
        pg, errs = await page(b)
        await signup(pg)
        check(await pg.evaluate("!$('hmLive').hidden && $('hmLive').querySelectorAll('.lvr').length === lvItems().length && lvItems().length > 0"), 'Home shows a live card with one row per running duel or tank')
        check(await pg.evaluate("document.documentElement.classList.contains('haslive')"), 'Friends tab gets a live dot')
        await pg.evaluate("goTab('friends')"); await pg.wait_for_timeout(400)
        check(await pg.evaluate("document.querySelectorAll('#frE .lnc .fdtime').length > 0"), 'live cards carry a time bar')
        check(await pg.evaluate("[...document.querySelectorAll('#frE .flr')].filter(r=>r.querySelector('.ftag.duel')).map(r=>r.textContent).join('|').includes('dusk_wren')"), 'friends in a duel with someone else show the red In a duel pill')
        await pg.evaluate("goTab('home'); document.querySelector('#hmLive [data-lvd]').click()"); await pg.wait_for_timeout(500)
        check(await pg.evaluate("!$('cmpOv').hidden && !$('duView').hidden"), 'tapping a live duel on Home opens it')
        check(not errs, 'no page errors with live items ' + '; '.join(errs)); await pg.close()

        print('final hour and end screens')
        pg, errs = await page(b)
        await signup(pg)
        await pg.evaluate("(()=>{const d=G.du.find(x=>!x.done&&!x.pend); d.b=Date.now()+40*60000; goTab('friends'); FRE_K=''; frE();})()"); await pg.wait_for_timeout(1300)
        check(await pg.evaluate("/^\\d\\d:\\d\\d$/.test(document.querySelector('#frE .fduel.fh .fdend b').textContent)"), 'final hour: live card switches to a big mm:ss clock')
        await pg.evaluate("(()=>{const d=G.du.find(x=>!x.done&&!x.pend); d.b=Date.now()-1000; duelSettle();})()"); await pg.wait_for_timeout(900); await pg.evaluate("endTry()"); await pg.wait_for_timeout(400)
        check(await pg.evaluate("!$('endOv').hidden && !!$('endOv').querySelector('.endt')"), 'a finished duel opens its end screen')
        await pg.evaluate("document.querySelector('#endOv [data-end-x]').click()"); await pg.wait_for_timeout(300)
        check(await pg.evaluate("$('endOv').hidden && !(G.endq||[]).length"), 'closing the end screen clears it')
        await pg.evaluate("(()=>{const x={id:'c:t',k:'c',name:'Crew',goal:10,unit:'l',a:Date.now()-864e5,b:Date.now(),rows:[{n:'You',me:true,c:6},{n:'a',c:3},{n:'b',c:1}]}; G.endq=[x]; endTry();})()"); await pg.wait_for_timeout(300)
        check(await pg.evaluate("$('endOv').querySelectorAll('.endpod').length === 3"), 'a full crew tank shows the podium')
        check(not errs, 'no page errors on end screens ' + '; '.join(errs)); await pg.close()

        print('privacy levels')
        pg, errs = await page(b)
        await signup(pg)
        await pg.evaluate("openSet(); SETOPEN='priv'; setSync()"); await pg.wait_for_timeout(300)
        res = []
        for v in ['everyone', 'me', 'friends']:
            await pg.evaluate("v => document.querySelector('#visSeg [data-vis=' + v + ']').click()", v); await pg.wait_for_timeout(100)
            res.append(await pg.evaluate("[P.vis, P.pub, document.querySelector('#visSeg [aria-pressed=true]').getAttribute('data-vis')]"))
        check(res == [['everyone', True, 'everyone'], ['me', False, 'me'], ['friends', True, 'friends']], 'stats visibility has Everyone, Friends and Only me ' + str(res))
        check(await pg.evaluate("P.discover === false && $('tFind').getAttribute('aria-checked') === 'false'"), 'Show me in Discover starts off')
        check(not errs, 'no page errors in privacy settings ' + '; '.join(errs)); await pg.close()

        print('friend page')
        pg, errs = await page(b)
        await signup(pg)
        await pg.evaluate("goTab('friends'); openF='soft_harbor'; renderFriendView()"); await pg.wait_for_timeout(500)
        check(await pg.evaluate("!!document.querySelector('#fBody .fpbio') && !!document.querySelector('#fBody .fptank') && document.querySelectorAll('#fBody .fpact .fpb').length===3"), 'friend page: bio, tank and Duel / Invite / Nudge')
        check(await pg.evaluate("document.querySelectorAll('#fBody .fplc').length>=1"), 'friend page: their live duels and tanks')
        await pg.evaluate("document.querySelector('#fBody .fplc[data-fpl^=duel]').click()"); await pg.wait_for_timeout(400)
        check(await pg.evaluate("!$('cmpOv').hidden && !$('duView').hidden && !/This duel is over/.test($('duView').textContent)"), 'tapping a live duel on a friend page opens that duel')
        await pg.evaluate("cmpClose()"); await pg.wait_for_timeout(300)
        await pg.evaluate("document.querySelector('[data-fpr=a]').click()"); await pg.wait_for_timeout(200)
        check(await pg.evaluate("FPR==='a' && document.querySelectorAll('#fBody .fploads .hxr').length>0"), 'friend page: loads switch between week, month and all')
        await pg.evaluate("$('fMore').click()"); await pg.wait_for_timeout(300)
        check(await pg.evaluate("!$('fpSheet').hidden && document.querySelectorAll('#fpSheet .fpr').length===6"), 'the ··· sheet has nickname, mute, hide, remove, block and report')
        await pg.evaluate("document.querySelector('[data-fpa=mute]').click()"); await pg.wait_for_timeout(100)
        check(await pg.evaluate("!!(S.muteA||{}).soft_harbor"), 'mute their activity')
        await pg.evaluate("fpClose(); document.querySelector('[data-fv=aw]').click()"); await pg.wait_for_timeout(300)
        check(await pg.evaluate("document.querySelectorAll('#fpSheet .fpawg .awt').length>0"), 'their rewards open in a sheet')
        await pg.evaluate("fpClose(); openF='quiet_fox'; renderFriendView(); $('fMore').click()"); await pg.wait_for_timeout(200)
        await pg.evaluate("document.querySelector('[data-fpa=block]').click()"); await pg.wait_for_timeout(100)
        await pg.evaluate("document.querySelector('[data-fpa=block]').click()"); await pg.wait_for_timeout(400)
        check(await pg.evaluate("F.indexOf('quiet_fox')<0 && !!(S.blocked||{}).quiet_fox && !openF"), 'block asks twice, then removes them')
        check(not errs, 'no page errors on the friend page ' + '; '.join(errs)); await pg.close()

        print('favorites')
        pg, errs = await page(b)
        await signup(pg)
        await pg.evaluate("goTab('friends')"); await pg.wait_for_timeout(400)
        check(await pg.evaluate("F.every(isFav)"), 'first friends become favorites automatically')
        await pg.evaluate("favSet('quiet_fox', false)"); await pg.wait_for_timeout(300)
        check(await pg.evaluate("![...document.querySelectorAll('#frE .fst')].some(x=>x.dataset.open==='quiet_fox') && ![...document.querySelectorAll('#frE .flr')].some(x=>x.dataset.open==='quiet_fox') && !!document.querySelector('#frE .frall [data-open=quiet_fox]')"), 'a non-favorite leaves the circles and leaderboard and shows under All friends')
        await pg.evaluate("document.querySelector('#frE [data-fav=quiet_fox]').click()"); await pg.wait_for_timeout(300)
        check(await pg.evaluate("isFav('quiet_fox') && !document.querySelector('#frE .frall')"), 'the star brings them back')
        check(not errs, 'no page errors with favorites ' + '; '.join(errs)); await pg.close()

        print('global tab')
        pg, errs = await page(b)
        await signup(pg)
        await pg.evaluate("$('tGlobal').click()"); await pg.wait_for_timeout(600)
        check(await pg.evaluate("!$('globalView').hidden && !!document.querySelector('#glBody .glglobe') && /\\d/.test(document.querySelector('#glBody .glbig').textContent)"), 'Global tab: the world tank globe with the all-time total')
        await pg.evaluate("document.querySelector('[data-glr=t]').click()"); await pg.wait_for_timeout(100)
        check(await pg.evaluate("GL.range==='t' && /today/.test(document.querySelector('#glBody .glsub').textContent)"), 'world tank switches to today')
        await pg.evaluate("document.querySelector('[data-glm=s]').click()"); await pg.wait_for_timeout(200)
        check(await pg.evaluate("GL.metric==='s' && document.querySelectorAll('#glBody .glr').length>0 && !!document.querySelector('#glBody .glme')"), 'world leaderboard switches metric and shows your own place')
        await pg.evaluate("document.querySelector('[data-gl=find]').click()"); await pg.wait_for_timeout(500)
        check(await pg.evaluate("!$('glSheet').hidden && document.querySelectorAll('#glRes .glpr').length>0"), 'find people lists Discover results')
        await pg.evaluate("document.querySelector('#glRes .glpr [data-glu]').click()"); await pg.wait_for_timeout(400)
        check(await pg.evaluate("!!document.querySelector('#glShB .glpp') && !!document.querySelector('#glShB .gladd')"), 'a public profile opens with an Add button')
        check(not errs, 'no page errors on the Global tab ' + '; '.join(errs)); await pg.close()

        # compete pages: full page on phone, two columns on desktop, nothing clipped
        for W, H in [(390, 844), (1440, 900)]:
            cp, ce = await page(b, W, H); await signup(cp)
            await cp.evaluate("goTab('friends'); lnOpenCrew(CREWS.list[0].id)"); await cp.wait_for_timeout(500)
            r = await cp.evaluate("(()=>{var c=document.querySelector('#cmpOv>.card').getBoundingClientRect(),t=document.querySelector('#crewCard .cxbig').getBoundingClientRect();return [c.top,t.top,getComputedStyle(document.querySelector('#crewCard .cxpg')).display]})()")
            check(r[1] >= r[0], f'tank page is not clipped at the top ({W}px) {r}')
            check(r[2] == ('grid' if W > 900 else 'flex'), f'tank page uses the right layout ({W}px) {r}')
            await cp.evaluate("cmpClose()"); await cp.wait_for_timeout(400)
            await cp.evaluate("var d=G.du.find(x=>!x.done&&!x.pend); dvOpen(String(d.cid||d.id))"); await cp.wait_for_timeout(500)
            t = await cp.evaluate("document.getElementById('duView').innerText")
            check('is over' not in t and 'VS' in t.upper(), f'duel page renders ({W}px)')
            check(not ce, f'no page errors on the compete pages ({W}px) ' + '; '.join(ce)); await cp.close()
        print('first visit')
        pg, errs = await page(b)
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(3600)
        await pg.evaluate("document.querySelector('[data-au=\"up\"]').click()"); await pg.wait_for_timeout(400)
        await pg.fill('#aUser', 'new_user'); await pg.fill('#aEmail', 'n@e.st'); await pg.fill('#aPass', 'password123')
        await pg.click('#auAge'); await pg.click('#aGo'); await pg.wait_for_timeout(1500)
        check(await pg.evaluate("document.documentElement.classList.contains('fresh') && $('onb').hidden !== false"), 'new account gets the quiet home and no tour')
        check(await pg.evaluate("[...document.querySelectorAll('#hmA button')].filter(b=>b.offsetParent).length===1"), 'new account home has one button')
        await pg.evaluate("goTab('rewards')"); await pg.wait_for_timeout(500)
        check(await pg.evaluate("$('rw').querySelector('.awlk').hidden && (document.querySelector('[data-awmore]').click(), !$('rw').querySelector('.awlk').hidden)"), 'locked awards fold into one line and open on tap')
        await pg.evaluate("goTab('home'); INB.length = 0; $('bell').click()"); await pg.wait_for_timeout(300)
        check(await pg.evaluate("!!document.querySelector('#ibx .ibnone')"), 'empty inbox shows one calm message')
        check(not errs, 'no page errors on first visit ' + '; '.join(errs)); await pg.close()

        print('desktop')
        pg, errs = await page(b, 1440, 900)
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(3600)
        check(await pg.evaluate("getComputedStyle(document.querySelector('#auth .v3au')).display==='grid'"), 'two-column hero on desktop')
        await signup(pg)
        check(await pg.evaluate("getComputedStyle(document.querySelector('nav.v3dock .dk')).flexDirection==='column' && document.querySelector('nav.v3dock').getBoundingClientRect().left<40"), 'desktop app has the sidebar')
        check(await pg.evaluate("getComputedStyle($('hmA')).display==='grid'"), 'desktop Home is two columns')
        await pg.evaluate("goFriend('soft_harbor')"); await pg.wait_for_timeout(600)
        check(await pg.evaluate("document.querySelectorAll('#fBody .dsplit>.dcol').length===2"), 'desktop friend page is two columns')
        await pg.evaluate("logout()"); await pg.wait_for_timeout(1500)
        check(await pg.evaluate("document.querySelector('#auth .v4ld').getBoundingClientRect().width>1000"), 'landing after log-out uses the full desktop width')
        await shot(pg, 'desktop_landing')
        check(not errs, 'no page errors on desktop ' + '; '.join(errs)); await pg.close()

        print('small laptop window')
        pg, errs = await page(b, 1024, 640)
        await signup(pg)
        check(await pg.evaluate("document.documentElement.classList.contains('dsk') && getComputedStyle($('hmA')).display==='grid'"), '1024px window gets the sidebar and two columns')
        check(not errs, 'no page errors at 1024px ' + '; '.join(errs)); await pg.close()

        print('3D awards')
        pg, errs = await page(b)
        await signup(pg)
        ok = await pg.evaluate("""() => new Promise(r => { const go = () => AW3D.thumb('ten', {size: 120}).then(u => r(!!u)).catch(() => r(false)); window.AW3D ? go() : addEventListener('aw3d', go, {once: true}); setTimeout(() => r(false), 60000); })""")
        check(ok, '3D award renders')
        fams = await pg.evaluate("""async () => { const bad = []; for (const d of ['droplet.4.500','egg.0.1','tally.3.365','coins.2.100','cap.1.7','lava.4.500','liquid.3.50','neon.1.1','melt.4.25','tags.2.25','ring.4.25','tank.3.5','spoon.2.1','puzzle.4.50','cup.4.25','shatter.4.5','patina.3.5','tk.ny27','tk.ev','key.0','key.1','ruby','first','pduel']) { try { const u = await AW3D.thumb(d, {size: 96, name: 'DEX', sub: 'NOV 26'}); if (!u) bad.push(d); } catch (e) { bad.push(d + ': ' + e); } } return bad; }""")
        check(not fams, 'every award design renders in 3D, old names too ' + '; '.join(fams))
        st = await pg.evaluate("(()=>{var L=awItems(), fam={}; BADGES.forEach(b=>{if(b.stat)fam[b.fam]=1}); var h=awCase(); return [Object.keys(fam).length, BADGES.filter(b=>b.stat).length, L.filter(x=>x.on).length>0, /Next to unlock/.test(h), AW3D.parse('first').f, AW3D.parse('ruby').f]})()")
        check(st[0] == 16 and st[1] == 69 and st[2] and st[3] and st[4] == 'droplet' and st[5] == 'ruby', f'award catalog: 16 levelled designs, 69 levels, earned awards and next to unlock {st}')
        tl = await pg.evaluate("(()=>{ var k=awItems().filter(x=>x.on)[0].key; awOpen(k); return new Promise(r=>setTimeout(()=>{ var ok=!!$('awStage').querySelector('canvas'); awClose(); r(ok); },1500)); })()")
        check(tl, 'an earned award opens in the 3D viewer')
        check(not errs, 'no page errors with 3D ' + '; '.join(errs)); await pg.close()
        await b.close()
    srv.shutdown()
    print('\n' + ('ALL PASSED' if not FAILS else f'{len(FAILS)} FAILED'))
    sys.exit(1 if FAILS else 0)

if __name__ == '__main__':
    if '--no-build' not in sys.argv: subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'build.py')], check=True)
    asyncio.run(main())
