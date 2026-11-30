"""Plays every game once in test mode (?test: no sound, fast bots, fresh save) and checks for errors.

Usage (Playwright in a scratch venv, Edge):  python Tools/test_app.py [screenshot folder]
Screenshots: desktop 1366x768 + phone portrait, key states only.
"""
import http.server, os, socketserver, sys, threading, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8766
OUT = sys.argv[1] if len(sys.argv) > 1 else None

# reads the prompt shown on screen and works out the right answer
SOLVE = """(sel) => { const el=document.querySelector(sel); if(!el) return null;
  const inf=el.querySelector('b').textContent, pp=el.querySelector('.pp').textContent;
  const em=el.querySelector('em'), bt=el.querySelectorAll('b');
  const v=VERBS.find(x=>x.inf===inf), p=CORE.PERS.indexOf(pp);
  let t = em ? Object.keys(CORE.T_SHORT).find(k=>CORE.T_SHORT[k]===em.textContent)
             : Object.keys(CORE.T_NAME).find(k=>CORE.T_NAME[k]===bt[bt.length-1].textContent);
  return CORE.conj(v,t,p); }"""


def serve():
    class H(http.server.SimpleHTTPRequestHandler):
        def __init__(s, *a, **k): super().__init__(*a, directory=ROOT, **k)
        def log_message(s, *a): pass
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.TCPServer(('127.0.0.1', PORT), H)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


def modal(pg): return pg.locator('.modal').count() > 0


def shot(pg, name):
    if OUT: pg.screenshot(path=os.path.join(OUT, name))


def type_answer(pg, ans):
    pg.fill('#inp', ans)
    pg.press('#inp', 'Enter')


def play_tarjetas(pg):
    pg.evaluate("APP.launch('tarjetas', {tenses:['pret','subj','plus'], verbs:'irr', n:3})")
    for _ in range(40):
        if modal(pg): return True
        ans = pg.evaluate(
            """() => { const inf=document.querySelector('.fhead .inf').textContent, a=document.querySelector('.ask');
               const p=CORE.PERS.indexOf(a.querySelector('.pp').textContent), tn=a.querySelector('b').textContent;
               const t=Object.keys(CORE.T_NAME).find(k=>CORE.T_NAME[k]===tn); return CORE.conj(VERBS.find(v=>v.inf===inf),t,p); }""")
        type_answer(pg, ans)
        pg.press('#inp', 'Enter')
    return modal(pg)


def play_tres(pg, shoot=None):
    pg.evaluate("APP.launch('tres', {tenses:['pres','pret'], verbs:'all', diff:'easy'})")
    for i in range(200):
        if modal(pg): return True
        if i == 6 and shoot: shoot()
        q = pg.locator('#qq .q')
        if q.count():
            type_answer(pg, pg.evaluate(SOLVE, '#qq .q'))
        else:
            free = pg.locator('.cell:not(.own-X):not(.own-O)')
            msg = pg.inner_text('#msg')
            if free.count() and ('elige' in msg.lower() or 'Te toca' in msg or 'Empiezas' in msg):
                free.first.click()
        time.sleep(0.05)
    return modal(pg)


def play_bomba(pg, shoot=None):
    pg.evaluate("APP.launch('bomba', {tenses:['pres'], verbs:'all', diff:'hard', bots:2})")
    shot_done = False
    t0 = time.time()
    while time.time() - t0 < 90:
        if modal(pg): return True
        if 'Te toca' in pg.inner_text('#bq') or 'Otra' in pg.inner_text('#bq'):
            if shoot and not shot_done: shoot(); shot_done = True
            try: type_answer(pg, pg.evaluate(SOLVE, '#bq .q'))
            except Exception: pass
        time.sleep(0.03)
    return modal(pg)


def play_rellena(pg, mode):
    pg.evaluate(f"APP.launch('rellena', {{topic:'mix', mode:'{mode}'}})")
    for _ in range(12):
        if modal(pg): return True
        if mode == 'pick':
            pg.locator('.opt').first.click(); pg.locator('.opt').first.click()
        else:
            type_answer(pg, 'xx')
        pg.click('#nx')
    return modal(pg)


def play_empareja(pg, emode, shoot=None):
    pg.evaluate(f"APP.launch('empareja', {{topic:'ciudad', emode:'{emode}'}})")
    if shoot: shoot()
    for _ in range(5):
        if modal(pg): return True
        words = pg.eval_on_selector_all('.mb[data-s="L"]:not(.done)', 'els=>els.map(e=>e.dataset.w)')
        for w in words:
            pg.locator(f'.mb[data-s="L"][data-w="{w}"]').click()
            pg.locator(f'.mb[data-s="R"][data-w="{w}"]').click()
        time.sleep(0.2)
    return modal(pg)


def fits(pg):
    return pg.evaluate("(()=>{const m=document.querySelector('.main');return m.scrollHeight<=m.clientHeight+1})()")


def main():
    from playwright.sync_api import sync_playwright
    srv = serve()
    fails, errors = [], []
    with sync_playwright() as p:
        br = p.chromium.launch(channel='msedge')
        for name, ctx_args in [('desk', dict(viewport={'width': 1366, 'height': 768})),
                               ('phone', dict(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=2))]:
            pg = br.new_context(**ctx_args).new_page()
            pg.on('pageerror', lambda e: errors.append(f'{name}: {e}'))
            pg.on('console', lambda m: m.type == 'error' and errors.append(f'{name} console: {m.text}'))
            pg.goto(f'http://127.0.0.1:{PORT}/index.html?test&seed=3&fuse=1500')
            pg.wait_for_selector('.plan')
            if not fits(pg): fails.append(f'{name}: home scrolls')
            shot(pg, f'{name}-home.png')
            if not play_tarjetas(pg): fails.append(f'{name}: tarjetas did not finish')
            if name == 'phone':
                pg.evaluate("APP.launch('tarjetas', {tenses:['subj'], verbs:'all', n:4})")
                shot(pg, 'phone-tarjetas.png')
            if not play_tres(pg, (lambda: shot(pg, f'{name}-tres.png'))): fails.append(f'{name}: tres did not finish')
            if not play_bomba(pg, (lambda: shot(pg, 'phone-bomba.png')) if name == 'phone' else None): fails.append(f'{name}: bomba did not finish')
            if not play_rellena(pg, 'pick' if name == 'phone' else 'type'): fails.append(f'{name}: rellena did not finish')
            if name == 'phone':
                pg.evaluate("APP.launch('rellena', {topic:'subj-deseos', mode:'pick'})")
                pg.locator('.opt').first.click()
                shot(pg, 'phone-rellena.png')
            if not play_empareja(pg, 'pic' if name == 'phone' else 'en', (lambda: shot(pg, 'phone-empareja.png')) if name == 'phone' else None):
                fails.append(f'{name}: empareja did not finish')
            # plan: finish all 4 of day 1, then move to day 2
            pg.evaluate("APP.home()")
            st = pg.evaluate("APP.S.plan")
            if st['done'] != [] and st['done'] is not None and any(st['done']): fails.append(f'{name}: plan marked done without plan launch')
            pg.evaluate("APP.S.plan.done=[true,true,true,true]; APP.home()")
            if pg.locator('#nextDay').count() != 1: fails.append(f'{name}: no next-day button')
            pg.click('#nextDay')
            if pg.evaluate("APP.S.plan.day") != 2: fails.append(f'{name}: day did not advance')
            # progress + settings + move-progress code round trip
            pg.evaluate("APP.progress()")
            if name == 'desk': shot(pg, 'desk-progress.png')
            ok = pg.evaluate("""(async()=>{const c=await APP.exportCode(); const o=await APP.importCode(c);
                 return JSON.stringify(o)===JSON.stringify(APP.S) && c.length})()""")
            if not ok: fails.append(f'{name}: progress code round trip failed')
            else: print(f'{name}: progress code is {ok} characters')
            pg.evaluate("APP.settings()")
            pg.close()
        br.close()
    srv.shutdown()
    for e in errors[:10]: print('ERROR', e)
    for f in fails: print('FAIL', f)
    print('OK: all games played on desktop and phone' if not (fails or errors) else f'{len(fails)} fail(s), {len(errors)} error(s)')
    sys.exit(1 if fails or errors else 0)


if __name__ == '__main__':
    main()
