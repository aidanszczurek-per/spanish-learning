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
# the big Bomba prompt: person | infinitive | tense
SOLVE_BIG = """() => { const el=document.querySelector('#bq .bigq'); if(!el) return null;
  const v=VERBS.find(x=>x.inf===el.querySelector('.bv').textContent), p=CORE.PERS.indexOf(el.querySelector('.bp').textContent);
  const t=Object.keys(CORE.T_SHORT).find(k=>CORE.T_SHORT[k]===el.querySelector('.bt').textContent); return CORE.conj(v,t,p); }"""
# the Tarjetas prompt
SOLVE_CARD = """() => { const inf=document.querySelector('.fhead .inf').textContent, a=document.querySelector('.ask');
   const p=CORE.PERS.indexOf(a.querySelector('.pp').textContent), tn=a.querySelector('b').textContent;
   const t=Object.keys(CORE.T_NAME).find(k=>CORE.T_NAME[k]===tn); return [CORE.conj(VERBS.find(v=>v.inf===inf),t,p), t]; }"""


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


def play_tarjetas(pg, name='', fails=None):
    pg.evaluate("APP.launch('tarjetas', {tenses:['pret','subj','plus'], verbs:'irr', n:3})")
    for i in range(40):
        if modal(pg): return True
        type_answer(pg, pg.evaluate(SOLVE_CARD)[0])
        if i == 0 and fails is not None:  # example sentences after the first answer
            if pg.locator('.exs p').count() != 3: fails.append(f'{name}: tarjetas shows no 3 example sentences')
            if not fits(pg): fails.append(f'{name}: tarjetas with examples scrolls')
            shot(pg, f'{name}-tarjetas-ejemplos.png')
            pg.click('#tview')
            if pg.locator('.ctab').count() != 1: fails.append(f'{name}: tarjetas table toggle broken')
            if not fits(pg): fails.append(f'{name}: tarjetas with table scrolls')
            pg.click('#tview')
            pg.focus('#inp')
        pg.press('#inp', 'Enter')
    return modal(pg)


def play_tres(pg, shoot=None):
    pg.evaluate("APP.launch('tres', {tenses:['pres','pret'], verbs:'all', diff:'easy'})")
    for i in range(200):
        if modal(pg): return True
        if i == 6 and shoot:
            shoot()
            if not fits(pg): print('WARN tres scrolls')
        q = pg.locator('#qq .q')
        if q.count():
            type_answer(pg, pg.evaluate(SOLVE, '#qq .q'))
        else:
            free = pg.locator('.cell:not(.own-X):not(.own-O)')
            msg = pg.inner_text('#msg')
            if free.count() and ('elige' in msg.lower()):
                free.first.click()
        time.sleep(0.05)
    return modal(pg)


def play_bomba(pg, shoot=None, view='row', bots=2):
    pg.evaluate(f"APP.launch('bomba', {{tenses:['pres'], verbs:'all', diff:'hard', bots:{bots}, view:'{view}'}})")
    shot_done = False
    t0 = time.time()
    while time.time() - t0 < 90:
        if modal(pg): return True
        if 'Tienes la bomba' in pg.inner_text('#bq') or 'Otra' in pg.inner_text('#bq'):
            if shoot and not shot_done:
                shoot(); shot_done = True
                if not fits(pg): print('WARN bomba scrolls')
            try: type_answer(pg, pg.evaluate(SOLVE_BIG))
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


def play_habla(pg, name):
    pg.evaluate("APP.launch('habla', {topic:'medico'})")
    for j in range(7):
        if modal(pg): return True
        type_answer(pg, 'Te recomiendo que vayas al médico y que descanses' if j % 2 else 'no sé')
        if j == 0 and OUT: shot(pg, f'{name}-habla.png')
        pg.press('#inp', 'Enter')
    return modal(pg)


def play_quees(pg, name, mode):
    pg.evaluate(f"APP.launch('quees', {{topic:'ciudad', mode:'{mode}'}})")
    if OUT: shot(pg, f'{name}-quees.png')
    for j in range(12):
        if modal(pg): return True
        if mode == 'pick':
            pg.locator('#opts .opt').first.click(); pg.locator('#opts .opt').first.click()
        else:
            type_answer(pg, 'xx')
        if pg.locator('#pc:not([hidden]) .opt').count():
            pg.locator('#pc .opt').first.click(); pg.locator('#pc .opt').first.click()
            if j == 0 and OUT: shot(pg, f'{name}-quees-pc.png')
        pg.click('#nx')
    return modal(pg)


def play_pasado(pg, name):
    pg.evaluate("APP.launch('pasado', {})")
    if OUT: shot(pg, f'{name}-pasado.png')
    for j in range(12):
        if modal(pg): return True
        pg.locator('#opts .opt').first.click(); pg.locator('#opts .opt').first.click()
        if j == 0 and OUT: shot(pg, f'{name}-pasado-answer.png')
        pg.click('#nx')
    return modal(pg)


def play_help(pg, name, fails):
    """help bar: stem + ending chips, multiple choice, and the Repaso window"""
    pg.evaluate("APP.S.set.help='stem'; APP.launch('tarjetas', {tenses:['pret'], verbs:'irr', n:2})")
    ans, t = pg.evaluate(SOLVE_CARD)
    sp = pg.evaluate("([a,t]) => CORE.split(a,t)", [ans, t])
    pg.locator(f'.hk[data-st="{sp["stem"]}"]').click()
    if sp['end']: pg.locator(f'.hk[data-en="{sp["end"]}"]').click()
    if name == 'phone': shot(pg, 'phone-tarjetas-stem.png')
    if not fits(pg): fails.append(f'{name}: tarjetas with stem chips scrolls')
    pg.click('#go')
    if 'Correcto' not in pg.inner_text('#msg'): fails.append(f'{name}: stem chips did not build {ans} ({pg.input_value("#inp")})')
    pg.click('#nx')
    pg.locator('.hmb[data-hm="opts"]').click()
    ans = pg.evaluate(SOLVE_CARD)[0]
    b = pg.locator(f'.hk.ho[data-op="{ans}"]')
    b.click()
    if name == 'phone': shot(pg, 'phone-tarjetas-opts.png')
    if not fits(pg): fails.append(f'{name}: tarjetas with options scrolls')
    b.click()
    if 'Correcto' not in pg.inner_text('#msg'): fails.append(f'{name}: option answer not accepted')
    pg.click('#nx')
    pg.click('#reveal'); pg.click('#no'); pg.click('#rep')
    time.sleep(0.6)  # test mode: lines appear every 30 ms
    if name == 'phone': shot(pg, 'phone-repaso.png')
    if pg.locator('.rr').count() != 6: fails.append(f'{name}: repaso did not show 6 lines')
    pg.click('#rNx')
    if modal(pg) or not pg.locator('#reveal').is_visible(): fails.append(f'{name}: repaso did not return to the question')
    if pg.locator('#inp').is_visible(): fails.append(f'{name}: text box visible in Opciones mode')
    pg.locator('.hmb[data-hm="type"]').click()
    type_answer(pg, pg.evaluate(SOLVE_CARD)[0])
    if 'Correcto' not in pg.inner_text('#msg'): fails.append(f'{name}: retry after repaso failed')
    pg.evaluate("APP.S.set.help='type'")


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
            pg.evaluate("APP.S.set.help='type'")  # the games below fill #inp; Opciones (the default) hides it
            if not fits(pg): fails.append(f'{name}: home scrolls')
            shot(pg, f'{name}-home.png')
            if not play_tarjetas(pg, name, fails): fails.append(f'{name}: tarjetas did not finish')
            if name == 'phone':
                pg.evaluate("APP.launch('tarjetas', {tenses:['subj'], verbs:'all', n:4})")
                shot(pg, 'phone-tarjetas.png')
            play_help(pg, name, fails)
            if not play_tres(pg, (lambda: shot(pg, f'{name}-tres.png'))): fails.append(f'{name}: tres did not finish')
            if not play_bomba(pg, (lambda: shot(pg, 'phone-bomba.png')) if name == 'phone' else None): fails.append(f'{name}: bomba did not finish')
            if not play_bomba(pg, (lambda: shot(pg, f'{name}-bomba-ring.png')), 'ring', 3): fails.append(f'{name}: bomba (círculo) did not finish')
            if pg.locator('.ring .pl').count() != 4: fails.append(f'{name}: círculo does not show 4 seats')
            for v in ('ring', 'row'):  # everyone: 7 bots, faces shrink so it still fits
                pg.evaluate(f"APP.launch('bomba', {{tenses:['pres'], verbs:'all', diff:'hard', bots:7, view:'{v}'}})")
                if pg.locator('#pl .pl').count() != 8: fails.append(f'{name}: bomba {v} with 7 bots does not show 8 players')
                if not fits(pg): fails.append(f'{name}: bomba {v} with 7 bots scrolls')
                shot(pg, f'{name}-bomba-{v}-8.png')
            if name == 'phone': pg.evaluate("APP.setup('bomba')"); shot(pg, 'phone-bomba-setup.png')
            if name == 'desk':  # the thrown bomb: with &anim the pass is animated even in test mode
                pg.goto(f'http://127.0.0.1:{PORT}/index.html?test&anim&seed=3&fuse=60000')
                pg.wait_for_selector('.plan')
                pg.evaluate("APP.S.set.help='type'")
                pg.evaluate("APP.launch('bomba', {tenses:['pres'], verbs:'all', diff:'hard', bots:2, view:'ring'})")
                pg.wait_for_selector('#bq .bigq')
                type_answer(pg, pg.evaluate(SOLVE_BIG))
                if pg.evaluate("document.querySelector('#bpos').getAnimations().length") < 1: fails.append('desk: bomb was not thrown')
                pg.evaluate("APP.home()")
            if not play_rellena(pg, 'pick' if name == 'phone' else 'type'): fails.append(f'{name}: rellena did not finish')
            if name == 'phone':
                pg.evaluate("APP.launch('rellena', {topic:'subj-deseos', mode:'pick'})")
                pg.locator('.opt').first.click()
                shot(pg, 'phone-rellena.png')
            if not play_empareja(pg, 'pic' if name == 'phone' else 'en', (lambda: shot(pg, 'phone-empareja.png')) if name == 'phone' else None):
                fails.append(f'{name}: empareja did not finish')
            if not play_habla(pg, name): fails.append(f'{name}: habla did not finish')
            if not play_quees(pg, name, 'pick' if name == 'phone' else 'type'): fails.append(f'{name}: quees did not finish')
            if not play_pasado(pg, name): fails.append(f'{name}: pasado did not finish')
            if not fits(pg): fails.append(f'{name}: pasado screen scrolls')
            for g in ['habla', 'quees']:
                pg.evaluate(f"APP.launch('{g}', {{topic:'casa', mode:'pick'}})")
                if not fits(pg): fails.append(f'{name}: {g} screen scrolls')
            # plan: finish all 4 of day 1, then move to day 2
            pg.evaluate("APP.home()")
            st = pg.evaluate("APP.S.plan")
            if st['done'] != [] and st['done'] is not None and any(st['done']): fails.append(f'{name}: plan marked done without plan launch')
            pg.evaluate("APP.S.plan.done=[true,true,true,true]; APP.home()")
            if pg.locator('#nextDay').count(): fails.append(f'{name}: day done with Habla still open')
            pg.evaluate("APP.S.plan.done=[true,true,true,true,true]; APP.home()")
            if pg.locator('#nextDay').count() != 1: fails.append(f'{name}: no next-day button')
            pg.click('#nextDay')
            if pg.evaluate("APP.S.plan.day") != 2: fails.append(f'{name}: day did not advance')
            # ¿Quién eres?: pick Maieta; she is never a bot, and the choice is saved
            pg.evaluate("APP.home()"); pg.click('.wc[data-me="maieta"]')
            if pg.evaluate("APP.S.me") != 'maieta': fails.append(f'{name}: character pick not saved')
            for _ in range(5):
                pg.evaluate("APP.launch('bomba', {tenses:['pres'], verbs:'all', diff:'hard', bots:3, view:'row'})")
                names = pg.locator('.pl .nm').all_inner_texts()
                if 'Maieta' in names: fails.append(f'{name}: picked character came up as a bot'); break
            pg.evaluate("APP.S.me='aidan'; APP.home()")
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
