"""홈 화면 아이콘을 그린다. 사용법: python3 web_icons.py <앱 index.html> <결과 폴더>"""
import pathlib, shutil, sys
from playwright.sync_api import sync_playwright
app, out = pathlib.Path(sys.argv[1]).resolve(), pathlib.Path(sys.argv[2])
JS = """([S,u])=>{const w=19*u,o=Math.floor((S-w)/2)+u;document.body.innerHTML='<style>body{margin:0!important;max-width:none!important;min-height:0!important}</style>'+
 svg(S,S,rect(0,0,S,S,CR)+dots(ART.clover,{a:'#2C9152',b:'#8CC79A',d:GRN,k:K,p:'#F48FA6'},u,o,o,K))}"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=shutil.which('google-chrome'))
    # 이름, 크기, 점 하나의 크기. maskable은 동그랗게 잘려도 남도록 작게
    for n, s, u in (('icon-192', 192, 8), ('icon-512', 512, 21), ('icon-maskable-512', 512, 18), ('apple-touch-icon', 180, 7)):
        g = b.new_page(viewport={'width': s, 'height': s})
        g.goto(app.as_uri())
        g.evaluate(JS, [s, u])
        g.wait_for_timeout(100)
        g.screenshot(path=str(out / f'{n}.png'))
