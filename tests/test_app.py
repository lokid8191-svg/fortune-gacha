import json,pathlib,shutil,sys
from playwright.sync_api import sync_playwright
U=(pathlib.Path(__file__).parents[1]/'index.html').resolve().as_uri();OUT=pathlib.Path(__file__).parent/'shots';OUT.mkdir(exist_ok=True);failed=[];errs=[];reqs=[]
def ck(n,c,x=''):
    print('OK ' if c else 'FAIL',n,x)
    if not c:failed.append(n)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=shutil.which('google-chrome'))
    def ctx(w,h,**k):
        c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=1.5,locale='ko-KR',timezone_id='Asia/Seoul',has_touch=True,**k);g=c.new_page()
        g.on('pageerror',lambda e:errs.append(str(e)));g.on('console',lambda m:m.type=='error' and errs.append(m.text));g.on('request',lambda r:r.url.startswith(('data:','blob:')) or reqs.append(r.url));return c,g
    st=lambda g:json.loads(g.evaluate("localStorage.getItem('fortune-gacha-v1')"))
    c,g=ctx(390,844);g.clock.install(time='2026-12-22T23:50:00+09:00');g.goto(U);g.wait_for_timeout(200)
    g.screenshot(path=OUT/f't1.png')
    r=g.evaluate("""()=>{const n={N:0,R:0,SR:0,SSR:0},N=400000;for(let i=0;i<N;i++)n[draw(0).card.grade]++;let p=0,run=0,mx=0;for(let i=0;i<200000;i++){const r=draw(p);if(r.card.grade==='SSR')run=0;else mx=Math.max(mx,++run);p=r.pity}
      const s=new Set();for(let i=0;i<20000;i++)s.add(draw(0).card.no);return{n:Object.values(n).map(v=>(v/N*100).toFixed(2)),mx,all:s.size,sure:Array.from({length:500},()=>draw(10)).every(r=>r.card.grade==='SSR'&&r.pity===0)}}""");print(r)
    ck('10회 연속 실패 뒤 확정',r['mx']==10 and r['sure']);ck('150장 모두 나옴',r['all']==150)
    # 테스트 뽑기 격리
    b0=st(g);g.click('#test')
    for t,n in((350,'a1'),(550,'a2'),(620,'a3')):
        g.clock.run_for(t);g.wait_for_timeout(60);g.screenshot(path=OUT/f'{n}.png')
    g.clock.run_for(1500);ck('연출 끝',g.evaluate("dlg.className")=='done');g.click('#acts .main');g.clock.run_for(200);g.click('#stage');ck('눌러서 건너뛰기',g.evaluate("dlg.className")=='done')
    g.click('#acts button:first-child');ck('테스트는 기록 안 남음',st(g)==b0);ck('창 닫힘',not g.evaluate('dlg.open'))
    g.evaluate("Math.random=()=>.3");g.click('#draw');s=st(g);ck('뽑는 즉시 저장',s['last']['date']=='2026-12-22' and s['pity']==1,s)
    g.clock.run_for(2500);g.wait_for_timeout(500);g.screenshot(path=OUT/f't2.png');g.go_back();g.wait_for_timeout(100);ck('뒤로 가기로 닫힘',not g.evaluate('dlg.open'))
    ck('하루 1회 잠김',g.is_disabled('#draw'));g.check('#mission input');g.reload();ck('새로고침 후 유지',g.is_disabled('#draw') and g.is_checked('#mission input'));g.evaluate('drawToday()');ck('강제로도 한 번뿐',st(g)==s|{'mission':True})
    g.screenshot(path=OUT/f't3.png');g.clock.run_for(11*60*1000);ck('자정 지나면 다시 열림',g.is_enabled('#draw'),g.inner_text('#date'))
    g.evaluate("st.pity=10;save();renderHome()");print(g.inner_text('.gmsg'));g.click('#draw');s=st(g);ck('천장이면 SSR, 0으로',s['pity']==0 and s['last']['no']>120);g.click('#stage');print(g.inner_text('#cheer'),'/',g.inner_text('#subcheer'));g.click('#acts .main');print(g.inner_text('.gmsg'));c.close()
    # 도감과 큰 상태
    own={str(i):1 for i in range(1,151,3)};own['121']=1
    c,g=ctx(390,844);g.add_init_script("if(!localStorage.getItem('fortune-gacha-v1'))localStorage.setItem('fortune-gacha-v1',JSON.stringify({owned:%s,pity:0,last:{date:(()=>{const d=new Date;return[d.getFullYear(),d.getMonth()+1,d.getDate()].map(v=>String(v).padStart(2,'0')).join('-')})(),no:121},mission:false}))"%json.dumps(own));g.goto(U);g.wait_for_timeout(200);g.screenshot(path=OUT/f't4.png')
    g.click('nav [data-t=book]');g.wait_for_timeout(3500);g.screenshot(path=OUT/f't5.png');print(g.inner_text('#pct'),g.inner_text('#sum'))
    g.click('#chips [data-g=R]');g.wait_for_timeout(2500);g.screenshot(path=OUT/f't6.png');g.click('section:not([hidden]) .cell:not(:disabled)');g.wait_for_timeout(300);ck('도감 카드 열림',g.evaluate('dlg.open'));g.keyboard.press('Escape');ck('Esc 닫힘',not g.evaluate('dlg.open'))
    g.evaluate("localStorage.setItem('fortune-gacha-v1','{깨짐')");g.reload();ck('깨진 기록 복구',g.is_enabled('#draw'));c.close()
    c,g=ctx(390,844);g.goto(U)
    for no,n in((121,'r1'),(100,'r2'),(145,'r3'),(24,'r4')):
        g.evaluate("n=>reveal(CARDS[n-1],{animate:true,party:true,title:CHEER[CARDS[n-1].grade],acts:[['도감 구경',0,later(closeShow)],['잘 받았어요',1,later(closeShow)]]})",no);g.wait_for_timeout(3300);g.screenshot(path=OUT/f'{n}.png')
    c.close()
    # 폭별 넘침, 모든 카드 글자
    for w,h in((320,568),(360,640),(390,664),(430,932),(1280,800)):
        c,g=ctx(w,h,reduced_motion='reduce');g.goto(U);g.wait_for_timeout(150);g.screenshot(path=OUT/f'w{w}.png')
        o=g.evaluate("""()=>{const bad=[],W=document.body.clientWidth;const x=()=>document.documentElement.scrollWidth>innerWidth;if(x())bad.push('home');for(const c of CARDS){const e=document.createElement('div');}
          st.owned=Object.fromEntries(CARDS.map(c=>[c.no,1]));go('book');if(x())bad.push('book');for(const k of cells)if(k.el.scrollHeight>150||k.el.scrollWidth>k.el.clientWidth+1)bad.push('cell'+k.c.no);
          go('home');peek(CARDS[0]);const f=document.querySelector('.card');let mh=0;for(const c of CARDS){f.querySelector('.say h2').textContent=c.name;f.querySelector('.say p').textContent=c.msg;const d=f.querySelectorAll('dd');d[0].textContent=c.kw;d[1].lastChild.textContent=c.cn;d[2].textContent=c.ms;if(d[0].offsetHeight>28||d[1].offsetHeight>28)bad.push('wrap'+c.no);for(const e of f.querySelectorAll('dd,h2,p'))if(e.scrollWidth>e.clientWidth+1)bad.push('card'+c.no);mh=Math.max(mh,dlg.scrollHeight)}return{bad,mh}}""");ck(f'폭 {w} 넘침 없음',not o['bad'],o);c.close()
    # 저장 막힘
    c,g=ctx(390,844);g.add_init_script("Storage.prototype.setItem=()=>{throw 1}");g.goto(U);g.click('#draw');g.click('#stage');g.click('#acts .main');ck('저장 막혀도 동작',g.is_disabled('#draw') and g.is_visible('#nosave'));c.close()
    b.close()
print('오류',errs,'외부 요청',[r for r in reqs if r!=U])
if failed or errs or [r for r in reqs if r!=U]:sys.exit(1)
