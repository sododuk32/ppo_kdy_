# Portfolio (static site)

소프트웨어 엔지니어 포트폴리오 정적 사이트. GitHub Pages로 배포됩니다.

- 진입점: `index.html` (웹 풀스택 편성, `index-fs.html`과 같은 내용) · 인쇄본 `print.html`
- 콘텐츠/렌더: `portfolio-data-fs.js` (데이터) · `i18n-fs.js` (문구) · `portfolio-app.js` (렌더러)
- 프론트엔드 편성(index-fe·기존 portfolio-data.js)은 2026-12-21 삭제
- 이력서: `resume.html`
- 검색 노출 차단: `robots.txt` + `<meta robots noindex>`

> 이 레포는 배포용 스냅샷입니다. 정본 작업은 별도 private 레포에서 관리합니다.

## 배포
`main` 푸시 시 `.github/workflows/pages.yml` 이 자동 배포합니다.
Settings → Pages → Source = **GitHub Actions** 로 1회 설정 필요.

- `style.css` — 전체 스타일. 상자·뱃지 없이 크기와 여백으로 나누고, 색은 핵심 판단에만 쓴다
- `pf-arch.js` — 큰 아키텍처 맵(직접 배치)
- `fonts/` — Pretendard(OFL, `fonts/OFL.txt`)
