# 오늘의 운세 뽑기

하루에 한 장, 레트로 게임기에서 다정한 운세 카드를 뽑는 모바일 웹앱이에요.

주소: https://lokid8191-svg.github.io/fortune-gacha/

## 규칙

- 카드 150종: N 45, R 40, SR 35, SSR 30
- 확률: N 50%, R 30%, SR 15%, SSR 5%
- SSR이 10번 연속 나오지 않으면 다음 뽑기는 SSR 확정
- 무료 뽑기는 하루 한 번, 기기 시간으로 자정에 다시 열림
- 기록은 브라우저의 localStorage에만 저장

## 고치는 법

`docs/`는 빌드 결과물이고 GitHub Pages가 이 폴더를 보여 줘요. `src/`를 고친 뒤 다시 빌드해서 올리면 돼요.

```sh
pip install fonttools brotli
./build.sh
```

| 파일 | 내용 |
| --- | --- |
| `src/cards.txt` | 카드 문구. 앞 여섯 칸이 `이름\|운세\|키워드\|럭키 컬러\|색상값\|미션`이고 나머지 칸은 쓰지 않음 |
| `src/icons.json` | 카드별 픽셀 아이콘 (24 x 24칸) |
| `src/app.js` | 뽑기, 저장, 도감, 연출 |
| `src/pixel.js` | 픽셀 그림과 테두리 |
| `src/style.css`, `src/index.html` | 화면 모양과 뼈대 |
| `web/`, `web_icons.py`, `deploy.py` | 앱 아이콘, 공유 미리보기, 홈 화면 추가, 오프라인 실행 |

## 시험

크롬(`google-chrome`)이 필요해요.

```sh
pip install playwright
python3 tests/test_app.py
```

## 글꼴

Galmuri11과 IBM Plex Sans KR을 쓰는 글자만 담아 넣었어요. 둘 다 SIL Open Font License 1.1이고, 전문은 `fonts/`에 있어요.
