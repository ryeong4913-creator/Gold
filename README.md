# 내 금 통장

현물 금 적립 관리 앱. 네이버 증권의 국내 금(KRX 금현물) 1g 가격을 1시간마다 받아 기준가로 쓰고,
한국금거래소 살 때/팔 때 가격은 기준가 × 배율(앱에서 보정)로 계산합니다.

- `index.html` — 앱 (폰에서 열고 "홈 화면에 추가")
- `fetch-prices.mjs` — 시세 수집 (`node fetch-prices.mjs`)
- `prices.json` — 최신 시세 + 최근 기록 (GitHub Actions가 매시 갱신)
- `.github/workflows/prices.yml` — 매시 실행 설정

## 올리는 법
1. GitHub에 새 저장소를 만들고 이 폴더 내용을 올립니다.
2. Settings → Pages → Branch: `main` / root 로 GitHub Pages를 켭니다.
3. Actions 탭에서 "금 시세 업데이트"를 한 번 수동 실행(Run workflow)합니다.
4. `https://<아이디>.github.io/<저장소>/` 를 폰에서 열고 홈 화면에 추가합니다.

## 아이폰 위젯 (Scriptable)
1. App Store에서 **Scriptable** 설치
2. Scriptable → **+** → `widget/gold-widget.js` 내용을 붙여넣고 이름을 "금 시세"로 저장
3. 홈 화면 길게 누르기 → **+** → Scriptable → 중간 크기 위젯 추가
4. 위젯 길게 누르기 → 위젯 편집 → Script: "금 시세", Parameter: `보유g,원금,살때배율,팔때배율,그래프기간` (예: `48.75,13630000,114,95.8,21`)
   - 그래프기간(거래일 수): 5=1주, 21=1개월(기본), 63=3개월, 250=1년
   - 작은/중간/큰 위젯 모두 지원 (중간: 시세+트렌드 그래프+보유, 큰: 그래프 크게)

## Windows 바탕화면 위젯

### A. Rainmeter (Claude 없이 동작)
1. https://www.rainmeter.net 에서 Rainmeter 설치
2. `desktop/rainmeter/GoldWidget.rmskin` 다운로드 → 더블클릭 → Install
   - 안 되면 `GoldWidget.zip` 을 받아 압축을 풀고 `GoldWidget` 폴더를 `문서\Rainmeter\Skins\` 에 넣은 뒤,
     작업 표시줄 Rainmeter 아이콘 우클릭 → Refresh all → Skins → GoldWidget → GoldWidget.ini → Load
3. 위젯 우클릭 → Custom skin actions → "설정 바꾸기" → `Settings.inc`의 `HoldG`(보유 g), `Cost`(원금), `RB`/`RS`(배율), `Days`(그래프 기간), `BgAlpha`(배경 진하기 0~255), `Scale`(글자 크기 배율) 수정 → 저장 → 위젯 우클릭 → Refresh skin
   - 새 버전을 다시 설치해도 `Settings.inc` 값은 유지됩니다.
   - 흐릿하면: 위젯 우클릭 → Settings → Transparency → 0%, On hover → Do nothing
4. 위젯을 클릭하면 앱이 열리고, 우클릭 → "지금 시세 새로고침"으로 바로 갱신

### B. Claude 데스크톱 앱
Claude 데스크톱 앱에서 '내 금 통장' 아티팩트를 열고 "PC 앱으로 설치" → 앱 안의 "위젯 모드로 띄우기"(항상 위 작은 창),
"작업 표시줄에 시세 표시"(트레이), "1시간마다 최신 시세 받기"(GitHub 시세 사용, 컴퓨터 접근 권한 필요).
