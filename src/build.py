"""src의 파일을 합쳐 외부 요청이 없는 index.html 하나를 만든다. 사용법: python3 build.py <글꼴 폴더> <결과 파일>"""
import base64, io, pathlib, sys
from fontTools import subset
from fontTools.ttLib import TTFont

src = pathlib.Path(__file__).parent
fonts, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
read = lambda n: (src / n).read_text('utf-8')
js = 'const ICON_DATA=' + read('icons.json') + ';\n' + '\n'.join(read(n) for n in ('pixel.js', 'app.js'))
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
    ('Galmuri11', 700, TTFont(fonts / 'Galmuri11-Bold.ttf')),
    ('IBM Plex Sans KR', 400, TTFont(fonts / 'plex-Regular.ttf')),
    ('IBM Plex Sans KR', 600, TTFont(fonts / 'plex-SemiBold.ttf')),
):
    faces += f"@font-face{{font-family:'{name}';font-weight:{weight};font-display:block;src:url(data:font/woff2;base64,{woff2(font)}) format('woff2')}}\n"
for key, val in (('/*FONTS*/', faces), ('/*CSS*/', css), ('/*CARDS*/', cards), ('/*JS*/', '"use strict";\n' + js)):
    assert html.count(key) == 1
    html = html.replace(key, val)
out.write_text(html, 'utf-8')
print(out, len(html.encode()) // 1024, 'KB')
