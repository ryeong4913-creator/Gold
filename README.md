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
