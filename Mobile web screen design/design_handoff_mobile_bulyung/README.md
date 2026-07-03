# Handoff: 통계조사 불응대응 AI 시스템 — 모바일 웹 3화면

## Overview
지방자치단체 통계조사 관리자를 위한 불응가구 예측·재접촉 최적화 도구의 **모바일 웹** 버전입니다. PRD(`prd.md`, 프로젝트 루트)의 화면 정의 S-001~S-003을 모바일 폭(≤480px)에 맞춰 재설계했습니다. 기존 코드베이스(`frontend/` — React + TypeScript + TailwindCSS + Recharts, `backend/` — FastAPI)에 통합하는 것을 전제로 만들었습니다.

## About the Design Files
`통계조사 불응대응 AI - Mobile.dc.html`은 **디자인 레퍼런스**로 만든 HTML 프로토타입입니다. 이 파일 자체를 그대로 배포하지 마세요. 목표는 이 디자인을 **기존 `frontend/` 코드베이스(React + TS + Tailwind + Recharts)의 패턴 그대로** 재구현하는 것입니다:
- 기존 `src/features/auth`, `src/features/prediction`, `src/features/optimization` 폴더 구조와 컴포넌트 분리 방식을 그대로 따르세요.
- 기존 `src/i18n/ko.ts`의 문자열 키를 그대로 재사용하세요 (신규 문구 없음 — 아래 참고).
- 차트는 프로토타입에서 순수 SVG로 그렸지만, 실제 구현은 기존 스택인 **Recharts**로 만드세요 (데스크톱 `MarginalUtilityChart.tsx`와 동일 라이브러리, 모바일 폭에 맞게 사이즈만 축소).
- 데이터는 백엔드 미연동 상태라 클라이언트에서 PRD 9장의 규칙 기반 합성 로직으로 생성했습니다. 실제로는 기존 `services/api/*.ts`의 API 호출로 교체하세요.

## Fidelity
**High-fidelity.** 색상·타이포·간격·인터랙션이 최종안입니다. 기존 데스크톱 코드(`LoginForm.tsx`, `PredictionPage.tsx`, `OptimizationPage.tsx` 등)의 색상 팔레트(blue-600 등)를 그대로 계승했고, 레이아웃만 모바일 전용으로 새로 짰습니다. 그대로 픽셀 단위로 재현하면 됩니다.

## Screens / Views

### S-001 로그인
- **목적:** 관리자 인증
- **레이아웃:** 화면 전체 세로/가로 중앙 정렬. 흰 카드(`max-width:340px`, `border-radius:20px`, `padding:36px 24px`, `box-shadow:0 1px 3px rgba(0,0,0,.08)`).
- **구성요소:**
  - 상단 아이콘 배지: 52×52px, `border-radius:14px`, 배경 `#2563eb`, 흰색 체크/그래프 아이콘
  - 제목 "관리자 로그인" 18px/700/`#1e293b`, 부제 "통계조사 불응대응 AI 시스템" 12px/`#94a3b8`
  - 에러 배너(조건부): `border:1px solid #fca5a5; background:#fef2f2; color:#991b1b; border-radius:10px; padding:12px 14px; font-size:13px`, 문구 "이메일 또는 비밀번호가 올바르지 않습니다" (i18n 키 `LOGIN_INVALID_CREDENTIALS`)
  - 이메일/비밀번호 입력: label 13px/500/`#475569`, input `border:1px solid #cbd5e1; border-radius:10px; padding:12px 14px; font-size:15px`
  - 제출 버튼: 풀폭, `background:#2563eb`(hover `#1d4ed8`), 흰 텍스트, `border-radius:10px`, `padding:13px`, 15px/600. 로딩 중 문구 "로그인 중..." (`login.loading`)
  - 하단 힌트: "데모 계정 · admin@stat.go.kr / admin1234" — 개발용, 실제 배포 시 제거
- **동작:** 유효 시 로그인 상태로 전환 → S-002로 이동. 무효 시 에러 배너 표시.

### S-002 가구 예측 조회
- **목적:** 조사대상 가구 리스트의 불응 유형 예측 결과 표시 (모바일에서는 테이블 대신 **카드 리스트**로 표현)
- **상단 고정 헤더:** 흰 배경, 하단 보더 `#e2e8f0`, 타이틀 15px/700 + 현재 탭명 11px/`#94a3b8`, 우측 "로그아웃" 버튼(아웃라인)
- **액션 영역:** 가로 2분할 버튼 — "CSV 업로드"(`#2563eb`), "합성 데이터 생성"(`#059669`), 각각 아이콘 포함, `border-radius:10px`, `padding:12px 8px`, 13px/600, 흰 텍스트. 아래 전폭 "결과 다운로드" 아웃라인 버튼(데이터 없을 시 비활성 `#cbd5e1`)
- **빈 상태:** 점선 보더(`#cbd5e1`) 카드, `border-radius:14px`, `padding:44px 20px`, 중앙 정렬 문구 "업로드된 데이터가 없습니다. CSV를 업로드하거나 합성 데이터를 생성하세요" (`prediction.empty`)
- **필터 칩(가로 스크롤):** 전체/낮음(35%↓)/중간/높음(65%↑) — 알약형(`border-radius:999px`), 활성 시 `#2563eb` 배경 + 흰 텍스트, 비활성 `#eef2f6` 배경 + `#64748b` 텍스트
- **정렬 칩(가로 스크롤):** 응답/거절/부재/접촉불가 각 확률 필드, 활성 시 `↑/↓` 화살표 표시, 보더 `#2563eb` + 배경 `#eff6ff` + 텍스트 `#1d4ed8`
- **결과 카운트 텍스트:** 11.5px/`#94a3b8`, "N건 표시 · 카드를 탭하면 예측 근거가 표시됩니다"
- **결과 카드(리스트):** 흰 배경, `border-radius:14px`, `padding:13px 14px`, 기본 보더 `#e2e8f0` / 선택 시 `1.5px solid #2563eb`
  - 상단: 가구 ID(모노스페이스, 11.5px, `#64748b`) + 최다예측 클래스 뱃지(알약형, 클래스색 배경/텍스트)
  - 하위: 4개 확률(응답/거절/부재/접촉불가) 각각 라벨(46px 폭) + 얇은 바(6px 높이, 배경 `#f1f5f9`, 최댓값 클래스만 색상 채움, 나머지 `#cbd5e1`) + 퍼센트(38px 폭, 우측정렬)
  - 클래스 색상: 응답 `#2563eb`/`#eff6ff`, 거절 `#dc2626`/`#fef2f2`, 부재 `#d97706`/`#fffbeb`, 접촉불가 `#64748b`/`#f1f5f9`
- **상세 바텀시트(카드 탭 시):** 화면 하단에서 슬라이드업, `border-radius:20px 20px 0 0`, `max-height:82vh`, 배경 오버레이 `rgba(15,23,42,.5)`
  - 헤더: "예측 상세" 14px/700 + 가구ID(모노스페이스) + 닫기(X) 버튼
  - 4개 확률 바(위 카드보다 큰 8px 높이 버전, 라벨 72px 폭, 13px)
  - "예측 근거 상위 특성" 섹션: 11px/700/uppercase/`#94a3b8` 라벨 + 순위·특성명·중요도% 3행
  - 가구 속성 요약 라인: "가구주 연령대: X / 주거형태: Y / 방문 시간대: Z" 11.5px/`#94a3b8`
  - "권장 대응 화법" 섹션: `background:#fffbeb`, `border-radius:10px`, `padding:12px 14px`, 13.5px/1.6, PRD의 4가지 화법 문구 중 최다클래스 대응 문구 표시

### S-003 재접촉 최적화 대시보드
- **목적:** 재접촉 횟수·간격·시간대 최적 조합 분석, 조기중단 대상 도출
- **빈 상태:** S-002와 동일 스타일 카드, 문구 "예측 결과가 없습니다. 먼저 가구 예측 조회에서 예측을 수행하세요" (`optimization.empty`)
- **카드 1 — 방문차수별 응답률·한계효용:** 흰 카드(`border:1px solid #e2e8f0; border-radius:14px; padding:16px`), 라인차트(누적응답률 `#2563eb`, 한계응답률 `#f59e0b`, 두께 2.5px), x축 1~7 방문차수, 4단 그리드라인 `#e2e8f0`, 하단 범례(색상 점 + 라벨)
- **카드 2 — 방문 간격 × 시간대 응답률:** 4행(1/3/7/14일) × 3열(오전/저녁/교차) 히트맵, 셀은 `border-radius:8px`로 채워진 사각형, 응답률에 비례한 파란색 명도(옅음→진함), 셀 안에 퍼센트 텍스트
- **카드 3 — 예산 시나리오:** "예산 상한(원/가구)" 숫자 입력 + "재계산" 버튼(`#2563eb`). 결과 3분할 그리드: 권장 방문차수(파랑 `#eff6ff`/`#1d4ed8`), 기대 응답률(초록 `#ecfdf5`/`#047857`), 예상 비용(호박 `#fffbeb`/`#b45309`) — 각 10px 라벨 + 15~19px 볼드 값
- **카드 4 — 조기중단 권장 가구:** 헤더 우측 "리스트 다운로드" 버튼(비어있으면 비활성). 항목별: 가구ID(모노) + "응답확률 N%"(빨강 `#dc2626`) + "연령대 · 주거형태 · 이전접촉 N회" + 사유 텍스트. 비어있을 시 "조기중단 권장 대상이 없습니다"

## Interactions & Behavior
- **탭 전환:** 하단 고정 탭바(가구 예측 조회 / 재접촉 최적화), 활성 탭 아이콘·라벨 `#2563eb`, 비활성 `#94a3b8`. `position: sticky; bottom: 0`
- **CSV 업로드 / 합성 데이터 생성:** 클릭 시 350ms 로딩 상태("예측 중...") 후 결과 렌더. 실제 구현에서는 `services/api/prediction.ts`의 `uploadCsv` / `generateSynthetic` 호출로 교체
- **필터/정렬:** 클라이언트 사이드 즉시 반영, 같은 정렬 필드 재클릭 시 오름/내림차순 토글
- **카드 탭 → 상세 시트:** 오버레이 클릭 또는 X 버튼으로 닫힘. 시트 내부 클릭은 전파 차단(오버레이 닫힘 방지)
- **예산 재계산:** 입력값 검증(양수 아니면 에러 배너 "입력값이 올바르지 않습니다"), 유효 시 즉시 3개 지표 갱신
- **다운로드:** CSV 클라이언트 생성 후 즉시 다운로드(BOM 포함 UTF-8). 실제 구현은 백엔드 다운로드 엔드포인트로 교체
- **애니메이션:** 시트 등장 `sheetUp`(0.2s, translateY 24px→0 + opacity), 오버레이 `fadeIn`(0.15s)

## State Management
- `loggedIn`, `loginEmail/Password/Error`
- `tab`: 'prediction' | 'optimization'
- `predictions[]` (가구 특성 + 4개 확률 + top3 특성 + topClass), `selectedId`, `filter`, `sortField/sortAsc`, `predLoading/predError`
- `optData` (marginal utility curve + heatmap cells, predictions로부터 파생), `budgetInput`, `budgetScenario`, `optError`
- 실제 연동 시 `predictions`/`optData`는 서버 응답으로, 로컬 합성 로직은 제거

## Design Tokens
- **색상:** primary blue `#2563eb`(hover `#1d4ed8`) / emerald `#059669`(`#047857`) / amber `#f59e0b`(`#b45309`,`#fffbeb`) / red `#dc2626`(`#991b1b`,`#fef2f2`,`#fca5a5`) / slate `#1e293b,#334155,#475569,#64748b,#94a3b8,#cbd5e1,#e2e8f0,#f1f5f9,#f8fafc`
- **타이포:** 시스템 폰트 스택 `-apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif`. 제목 18px/700, 섹션 헤더 13.5~15px/700, 본문 13~15px, 보조 텍스트 11~12px, 모노스페이스(가구ID) `ui-monospace, monospace`
- **radius:** 카드 14px, 버튼 8~10px, 필터칩 999px(pill), 시트 상단 20px, 입력창 9~10px
- **간격:** 화면 패딩 16~18px, 카드 내부 패딩 13~16px, 카드 간 gap 10~14px

## Assets
아이콘은 모두 인라인 SVG(stroke 기반, lucide 스타일 심플 라인 아이콘)로, 별도 아이콘 폰트/이미지 자산 없음. 실제 구현 시 프로젝트에 이미 있다면 동일 라이브러리(e.g. lucide-react)로 교체 가능.

## Files
- `통계조사 불응대응 AI - Mobile.dc.html` — 3화면 전체가 포함된 인터랙티브 프로토타입(로그인 → 예측조회 → 최적화 대시보드), 브라우저에서 바로 열어 확인 가능
- `prd.md` — 원본 제품 요구사항 문서 (화면 정의 07장 참고)
