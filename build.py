"""src의 파일을 합쳐 외부 요청이 없는 index.html 하나를 만든다. 사용법: python3 build.py"""
import base64, io, pathlib
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

root = pathlib.Path(__file__).parent
src, fonts, out = root / 'src', root / 'fonts', root / 'index.html'
read = lambda n: (src / n).read_text('utf-8')
js = '\n'.join(read(n) for n in ('engine.js', 'props.js', 'scenes.js', 'app.js'))
html, css, cards = read('index.html'), read('style.css'), read('cards.txt')
chars = set(html + js + cards) | {chr(c) for c in range(32, 127)}


def woff2(font):
    opt = subset.Options(flavor='woff2', layout_features=['kern'], hinting=False)
    s = subset.Subsetter(opt)
    s.populate(text=''.join(chars))
    s.subset(font)
    buf = io.BytesIO()
    font.flavor = 'woff2'
    font.save(buf)
    print(len(buf.getvalue()) // 1024, 'KB')
    return base64.b64encode(buf.getvalue()).decode()


faces = ''
for name, weight, font in (
    ('Jua', 400, TTFont(fonts / 'Jua-Regular.ttf')),
    ('Noto Sans KR', 500, instantiateVariableFont(TTFont(fonts / 'NotoSansKR-VF.ttf'), {'wght': 500})),
):
    faces += f"@font-face{{font-family:'{name}';font-weight:{weight};font-display:block;src:url(data:font/woff2;base64,{woff2(font)}) format('woff2')}}\n"
for key, val in (('/*FONTS*/', faces), ('/*CSS*/', css), ('/*CARDS*/', cards), ('/*JS*/', '"use strict";\n' + js)):
    assert html.count(key) == 1
    html = html.replace(key, val)
out.write_text(html, 'utf-8')
print(out, len(html.encode()) // 1024, 'KB')
