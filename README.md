# 오늘의 운세 뽑기

하루에 한 장, 고양이와 강아지가 건네는 다정한 운세 카드를 뽑는 모바일 웹앱이에요.
`index.html` 하나로 동작하고 외부 요청이 없어서, 파일을 브라우저로 열거나 아무 웹 호스팅에 올리면 바로 쓸 수 있어요.

## 규칙

- 카드 150종: N 45, R 40, SR 35, SSR 30
- 확률: N 50%, R 30%, SR 15%, SSR 5%
- SSR이 10번 연속 나오지 않으면 다음 뽑기는 SSR 확정
- 무료 뽑기는 하루 한 번, 기기 시간으로 자정에 다시 열림
- 테스트 뽑기는 도감, 천장, 오늘 기록에 남지 않음
- 기록은 브라우저의 localStorage에만 저장

## 고치는 법

루트의 `index.html`은 빌드 결과물이라 직접 고치지 않고 `src/`를 고친 뒤 다시 빌드해요.

```sh
pip install fonttools brotli
python3 build.py
```

| 파일 | 내용 |
| --- | --- |
| `src/cards.txt` | 카드 문구. 한 줄에 `이름\|운세\|키워드\|럭키 컬러\|색상값\|미션\|소품\|배치 배경\|그림 속 글자` |
| `src/app.js` | 뽑기, 저장, 도감, 연출 |
| `src/engine.js` | 손그림 선과 캐릭터 |
| `src/props.js`, `src/scenes.js` | 카드별 소품과 장면 |
| `src/style.css`, `src/index.html` | 화면 모양과 뼈대 |

## 시험

크롬(`google-chrome`)이 필요해요.

```sh
pip install playwright
python3 tests/test_app.py
```

## 글꼴

Jua와 Noto Sans KR을 쓰는 글자만 담아 넣었어요. 둘 다 SIL Open Font License 1.1이고, 전문은 `fonts/`에 있어요.
