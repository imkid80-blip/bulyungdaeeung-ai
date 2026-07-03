# 통계조사 불응대응 AI 시스템

방문형 통계조사의 불응 가구를 사전 예측(응답/거절/부재/접촉불가 4분류)하고,
방문차수·간격·시간대별 재접촉 전략을 최적화하는 AI 지원 시스템.

- PRD: [prd.md](prd.md)
- Plan: [docs/01-plan/features/불응대응.plan.md](docs/01-plan/features/)
- Design: [docs/02-design/features/불응대응.design.md](docs/02-design/features/)

## 배포된 URL

- **프론트엔드**: https://frontend-sooty-delta-dvp7j5nyay.vercel.app
- **백엔드 API**: https://bulyungdaeeung-backend-production.up.railway.app (Swagger: /docs)
- 데모 관리자 계정: admin@example.com / admin1234! (DEV_INMEMORY_DB=1 모드)


## 기술 스택

| 구성 | 기술 |
|---|---|
| ML | XGBoost 4분류 (Top-2 정확도 75.6%), scikit-learn, pandas |
| Backend | FastAPI + Supabase(PostgreSQL), JWT 인증 |
| Frontend | React + TypeScript + Vite + TailwindCSS + Recharts |
| 배포 | Vercel(프론트) + Railway(백엔드, Dockerfile) |

## 로컬 실행 (데모 모드 — Supabase 불필요)

```bash
# 1. 백엔드 (인메모리 DB + 시드 데이터 자동 생성)
.venv/Scripts/python.exe -m pip install -r backend/requirements.txt
DEV_INMEMORY_DB=1 .venv/Scripts/python.exe -m uvicorn backend.app.main:app --port 8000

# 2. 프론트엔드 (별도 터미널, /api는 8000번으로 프록시됨)
cd frontend && npm install && npm run dev
# http://localhost:5173 접속
```

데모 관리자 계정: `admin@example.com` / `admin1234!`

## 테스트

```bash
.venv/Scripts/python.exe -m pytest backend/tests/ --cov=backend/app
# 31 passed, 커버리지 82% (핵심 로직: prediction 96% / optimization 92%)
```

## 합성 데이터 재생성 + 모델 재학습 (시드 고정 = 재현 가능)

```bash
.venv/Scripts/python.exe data/generator/synthetic_generator.py --households 10000 --visits 30000
.venv/Scripts/python.exe -m backend.app.ml.train
```

## 배포

### 백엔드 (Railway)

1. Railway 프로젝트 생성 → 이 저장소 연결 (루트의 `Dockerfile` 자동 감지)
2. 환경변수 설정: `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `JWT_SECRET`
   - Supabase 없이 데모로 띄우려면 `DEV_INMEMORY_DB=1` 만 설정
3. 빌드 시 합성 데이터 생성 + 모델 학습이 자동 수행됨 (시드 42)

### 프론트엔드 (Vercel)

1. `frontend/` 디렉토리를 Vercel 프로젝트로 연결
2. 환경변수 `VITE_API_URL` = Railway 백엔드 URL
3. 백엔드 CORS: Railway 쪽 `FRONTEND_ORIGIN` = Vercel URL

### 실 DB 전환 (Supabase)

1. Supabase SQL Editor에서 `backend/migrations/001_init.sql` 실행 (4개 테이블)
2. `users` 테이블에 관리자 계정 삽입 (비밀번호는 bcrypt 해시):
   ```python
   from backend.app.core.security import hash_password
   print(hash_password("새비밀번호"))  # 이 해시를 INSERT
   ```
3. `DEV_INMEMORY_DB` 환경변수 제거

## 3분 데모 시나리오 (PRD Phase 4 리허설)

| # | 시간 | 행동 | 확인 포인트 |
|---|---|---|---|
| 1 | 0:00 | 로그인 화면에서 관리자 계정 입력 | 오입력 시 빨간 에러 배너 |
| 2 | 0:20 | "합성 데이터 생성" 클릭 | 100건 예측 테이블 렌더링 (2초 내) |
| 3 | 0:50 | 응답확률 열 클릭 정렬 → 최저 가구 행 클릭 | 우측 패널: 근거 특성 Top3 + 대응 화법 |
| 4 | 1:30 | "결과 다운로드" 클릭 | 예측 확률 포함 CSV 저장 |
| 5 | 1:50 | "재접촉 최적화 대시보드" 탭 이동 | 한계효용 곡선 + 히트맵 자동 로딩 |
| 6 | 2:20 | 예산 상한 30000 입력 → 재계산 | 권장 방문차수·기대응답률·예상비용 즉시 갱신 |
| 7 | 2:40 | 조기중단 권장 리스트 확인 → 다운로드 | 낮은 응답확률 + 접촉 피로 가구 목록 CSV |

## 프로젝트 구조

```
backend/app/     auth/ prediction/ optimization/ (router+service+schema)
                 ml/ (XGBoost 학습·추론)  db/ (Supabase·인메모리)  core/ (설정·보안·에러)
backend/tests/   pytest 31건 (L1 API + L3 여정, 인메모리 DB로 실행)
data/generator/  합성 데이터 생성기 (규칙 기반 로짓 + 노이즈, 시드 고정)
frontend/src/    features/{auth,prediction,optimization}/  services/api/  i18n/ko.ts
```

> 참고: 백엔드 소스는 영문 키만 반환하고 한글 표시 문자열은 전부
> `frontend/src/i18n/ko.ts`에서 매핑합니다 (i18n 구조).
