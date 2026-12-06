# 전용 점검 봇: 게임을 처음부터 족보 화면까지 끝까지 돌려 본다(화면 없이).
# 실행: env -u SSLKEYLOGFILE /d/자동화/playtest/venv/Scripts/python.exe -I tools/bot.py [판 수] [가로 세로]
import os, random, subprocess, sys, time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = r'D:\자동화\playtest\reports\sword-lineage\bot'
RUNS = int(sys.argv[1]) if len(sys.argv) > 1 and sys.argv[1].isdigit() else 2
W = int(sys.argv[2]) if len(sys.argv) > 3 and sys.argv[2].isdigit() else 1280
H = int(sys.argv[3]) if len(sys.argv) > 3 and sys.argv[3].isdigit() else 720
WIN = 'win' in sys.argv
OLD = 'old' in sys.argv
PORT = 8793
os.makedirs(OUT, exist_ok=True)

srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1'], cwd=ROOT,
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
errors, seen = [], set()
try:
    time.sleep(1)
    with sync_playwright() as p:
        br = p.chromium.launch(channel="msedge", headless=True)
        for run in range(RUNS):
            random.seed(run)
            pg = br.new_page(viewport={'width': W, 'height': H}, has_touch=True)
            pg.on('pageerror', lambda e: (errors.append('JS: ' + str(e)), print('JS 오류:', e, flush=True)))
            pg.on('console', lambda m: errors.append('콘솔: ' + m.text) if m.type == 'error' else None)
            # 체력 표시가 0 아래로 내려가는 순간이 한 번이라도 있으면 기록한다
            pg.add_init_script("""window.__neg = []; window.__zero = 0; new MutationObserver(() => {
              document.querySelectorAll('.hbar span').forEach(s => { const t = s.textContent; if (t.startsWith('-')) window.__neg.push(t); if (t.startsWith('0 /')) { window.__zero++; const f = s.parentNode.firstChild; if (f.style.width !== '0%') window.__neg.push('빈 게이지 아님 ' + f.style.width); } });
            }).observe(document, { childList: true, subtree: true });""")
            pg.goto('http://127.0.0.1:%d/index.html' % PORT)
            pg.evaluate("localStorage.setItem('dik_lowfx','1'); localStorage.setItem('dik_sound','0'); localStorage.setItem('dik_bgm','0'); localStorage.setItem('dik_help','1'); localStorage.removeItem('dik_save'); localStorage.%s" % ("setItem('dik_test','win')" if WIN else "removeItem('dik_test')"))
            pg.reload()
            done, battles, turns = False, 0, 0
            logged = False
            chap = 1; olddone = False
            for step in range(30000):
                st = pg.evaluate("""() => {
                  const q = (s) => document.querySelector(s), v = (e) => e && !e.hidden;
                  const sc = q('#scene').className;
                  if (v(q('#modal'))) return { k: 'modal', sc };
                  if (q('.scroll')) return { k: q('.scroll .cont') ? 'cont' : 'lineage', sc };
                  if (q('#hand')) return { k: 'battle', sc, busy: q('#endTurn').disabled, n: document.querySelectorAll('#hand .card:not(.no)').length,
                      over: [...document.querySelectorAll('.card,.opt,.btn,.hud,#intent,#energy')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1); }).length };
                  if (q('.skip')) return { k: 'dialog', sc };
                  if (q('.opt')) return { k: 'opt', sc, n: document.querySelectorAll('.opt').length };
                  if (q('.prow')) return { k: 'pick', sc, n: document.querySelectorAll('.prow .card').length, ok: !!q('.pfoot .btn:not(.sub):not(:disabled)'), need2: !!q('.pfoot .btn:not(.sub)') };
                  if (q('.trow')) return { k: 'title', sc };
                  return { k: '?', sc };
                }""")
                key = st['sc'].split(' ')[0] or st['k']
                tag = '%s%s-c%d-%dx%d' % (key, '-win' if WIN else '', chap, W, H)
                if st['k'] == 'battle': tag = 'g' + pg.evaluate("document.querySelector('#topInfo').textContent.slice(0,1)") + '-' + tag
                if tag not in seen and st['k'] != 'modal' and not (st['k'] == 'battle' and st.get('busy')):
                    seen.add(tag); pg.wait_for_timeout(250); pg.screenshot(path=os.path.join(OUT, tag + '.png'))
                k = st['k']
                # 대화 기록: 갈림길 직후에 한 번, 새로고침해도 남는지 확인
                if not logged and k == 'battle' and not st['busy']:
                    logged = True
                    n0 = pg.evaluate("(JSON.parse(localStorage.getItem('dik_save')).log || []).length")
                    pg.evaluate("document.querySelector('#btnLog').click()")
                    shown = pg.evaluate("document.querySelectorAll('#modal .loglist .lg').length")
                    pg.screenshot(path=os.path.join(OUT, 'log-%dx%d.png' % (W, H)))
                    pg.evaluate("document.querySelector('#modal .mrow .btn').click()")
                    pg.reload(); pg.wait_for_timeout(300)
                    pg.evaluate("document.querySelector('.trow .btn').click()"); pg.wait_for_timeout(300)
                    n1 = pg.evaluate("(JSON.parse(localStorage.getItem('dik_save')).log || []).length")
                    print('  대화 기록: 창에 %d줄, 저장 %d줄, 새로고침 뒤 %d줄' % (shown, n0, n1), flush=True)
                    if not (shown > 0 and n0 > 0 and n1 == n0): errors.append('대화 기록 확인 실패 %d/%d/%d' % (shown, n0, n1))
                    continue
                if step % 200 == 0: print('  걸음', step, st, flush=True)
                def click(sel, i=0):
                    pg.evaluate('([s,i]) => { const e = document.querySelectorAll(s)[i]; if (e) e.click(); }', [sel, i]); pg.wait_for_timeout(120)
                if k == 'lineage':
                    pg.evaluate("(() => { const e = document.querySelector('.scroll'); e.scrollTop = e.scrollHeight; })()"); pg.wait_for_timeout(200)
                    pg.screenshot(path=os.path.join(OUT, 'lineage-end-%d-%dx%d.png' % (run, W, H)))
                    done = True; break
                if k == 'cont' and OLD and not olddone and pg.evaluate("JSON.parse(localStorage.getItem('dik_save')).gen") == 4:
                    # 옛 판(2장까지만 있던 때)의 저장으로 이어 가도 되는지: 새로 생긴 칸을 지우고 새로고침
                    olddone = True
                    pg.evaluate("(() => { const s = JSON.parse(localStorage.getItem('dik_save')); delete s.spouses; delete s.side; delete s.rival; delete s.rec; delete s.aid; delete s.aidLook; (s.lineage || []).forEach(l => { delete l.trait; }); localStorage.setItem('dik_save', JSON.stringify(s)); })()")
                    pg.reload(); pg.wait_for_timeout(400); pg.evaluate("document.querySelector('.trow .btn').click()"); pg.wait_for_timeout(300); print('  옛 저장으로 바꿔 새로고침, 이어서 하기', flush=True); continue
                if k == 'cont':
                    pg.screenshot(path=os.path.join(OUT, 'lineage-c%d-%dx%d.png' % (chap, W, H))); click('.scroll .cont'); chap += 1; print('  다음 장으로 이어 감', chap, pg.evaluate("document.querySelector('#topInfo').textContent + ' | ' + JSON.parse(localStorage.getItem('dik_save')).at + ' | ' + JSON.parse(localStorage.getItem('dik_save')).gen"), flush=True)
                elif k == 'modal': click('#modal .btn')
                elif k == 'title': click('.trow .btn:last-child')
                elif k == 'dialog': click('.skip')
                elif k == 'opt': click('.opt', random.randrange(st['n']))
                elif k == 'pick':
                    if st['ok']: click('.pfoot .btn:not(.sub)')
                    else: click('.prow .card:not(.sel)')
                elif k == 'battle':
                    if st['over']: errors.append('전투 화면에서 화면 밖으로 나간 요소 %d개 (%dx%d)' % (st['over'], W, H))
                    if st['busy']: pg.wait_for_timeout(60)
                    elif pg.query_selector('#hand .card.lift:not(.no)'): click('#hand .card.lift')
                    elif st['n']: click('#hand .card:not(.no)', random.randrange(st['n']))
                    else: click('#endTurn'); turns += 1
                else: pg.wait_for_timeout(100)
            print('판 %d: %s, 턴 넘기기 %d번' % (run + 1, '족보까지 도달' if done else '끝까지 못 감(마지막 화면 %s)' % st, turns))
            if not done: errors.append('판 %d가 끝까지 가지 못함: %s' % (run + 1, st))
            neg, zero = pg.evaluate("[window.__neg.slice(0, 3), window.__zero]")
            print('  체력 0 표시 %d번, 잘못된 표시 %s' % (zero, neg), flush=True)
            if neg: errors.append('체력 표시 오류: %s' % neg)
            pg.evaluate("localStorage.removeItem('dik_test')")
            pg.close()
        br.close()
finally:
    srv.terminate()
uniq = sorted(set(errors))
print('문제 %d개' % len(uniq))
for e in uniq[:20]: print(' -', e)
print('화면 사진:', OUT)
sys.exit(1 if uniq else 0)
