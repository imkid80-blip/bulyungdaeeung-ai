// Design Ref: docs/02-design/features/bulyungdaeeung.design.md #5.4 Page UI Checklist
// All Korean display strings live here. Backend returns stable English keys only
// (see backend/app/ml/model.py NOTE): this file maps keys -> Korean labels.
// NOTE: written via Bash heredoc, not the Write tool (Write corrupts Korean bytes
// on this machine). Verify with a raw UTF-8 byte scan after any edit.

export const ko: Record<string, string> = {
  // App shell
  "app.title": "통계조사 불응대응 AI 시스템",
  "app.logout": "로그아웃",
  "nav.prediction": "가구 예측 조회",
  "nav.optimization": "재접촉 최적화 대시보드",

  // S-001 Login
  "login.title": "관리자 로그인",
  "login.email": "이메일",
  "login.password": "비밀번호",
  "login.submit": "로그인",
  "login.loading": "로그인 중...",

  // S-002 Prediction
  "prediction.uploadCsv": "CSV 업로드",
  "prediction.generateSynthetic": "합성 데이터 생성",
  "prediction.download": "결과 다운로드",
  "prediction.empty": "업로드된 데이터가 없습니다. CSV를 업로드하거나 합성 데이터를 생성하세요",
  "prediction.loading": "예측 중...",
  "prediction.detailTitle": "예측 상세",
  "prediction.top3": "예측 근거 상위 특성",
  "prediction.script": "권장 대응 화법",
  "prediction.selectRow": "행을 클릭하면 예측 근거와 대응 화법이 표시됩니다",
  "prediction.householdId": "가구 ID",
  "prediction.filterLabel": "응답확률 필터",
  "prediction.filterAll": "전체",
  "prediction.filterLow": "낮음 (35% 미만)",
  "prediction.filterMid": "중간 (35~65%)",
  "prediction.filterHigh": "높음 (65% 이상)",
  "prediction.sortHint": "열 제목을 클릭하면 정렬됩니다",

  // S-003 Optimization
  "optimization.curveTitle": "방문차수별 응답률·한계효용",
  "optimization.heatmapTitle": "방문 간격 × 시간대 응답률",
  "optimization.budgetTitle": "예산 시나리오",
  "optimization.budgetLabel": "예산 상한 (원/가구)",
  "optimization.budgetApply": "재계산",
  "optimization.recommendedVisits": "권장 방문차수",
  "optimization.expectedRate": "기대 응답률",
  "optimization.expectedCost": "예상 비용",
  "optimization.earlyStopTitle": "조기중단 권장 가구",
  "optimization.earlyStopDownload": "리스트 다운로드",
  "optimization.earlyStopEmpty": "조기중단 권장 대상이 없습니다",
  "optimization.empty": "예측 결과가 없습니다. 먼저 가구 예측 조회에서 예측을 수행하세요",
  "optimization.reasonLabel": "사유",
  "optimization.priorContacts": "이전 접촉",
  "optimization.intervalDays": "간격(일)",
  "optimization.cumulative": "누적응답률",
  "optimization.marginal": "한계응답률",
  "optimization.utilityRatio": "한계효용비",
  "optimization.avgCost": "평균비용",
  "optimization.visitSeq": "방문차수",

  // Class labels
  "class.response": "응답",
  "class.refuse": "거절",
  "class.absent": "부재",
  "class.unreachable": "접촉불가",
  "prob.response": "응답확률",
  "prob.refuse": "거절확률",
  "prob.absent": "부재확률",
  "prob.unreachable": "접촉불가확률",

  // Feature names
  "feature.age_group": "가구주 연령대",
  "feature.housing_type": "주거형태",
  "feature.member_count": "가구원수",
  "feature.floor": "층수",
  "feature.region_type": "지역유형",
  "feature.visit_day": "방문요일",
  "feature.visit_time_slot": "방문 시간대",
  "feature.prior_contact_history": "이전접촉이력",

  // Category values
  "value.20s": "20대",
  "value.30s": "30대",
  "value.40s": "40대",
  "value.50s": "50대",
  "value.60s": "60대",
  "value.70plus": "70대 이상",
  "value.apartment": "아파트",
  "value.detached_house": "단독주택",
  "value.multi_household": "다세대",
  "value.officetel": "오피스텔",
  "value.urban": "도심",
  "value.rural": "외곽",
  "value.morning": "오전",
  "value.evening": "저녁",
  "value.mixed": "교차",
  "value.mon": "월",
  "value.tue": "화",
  "value.wed": "수",
  "value.thu": "목",
  "value.fri": "금",
  "value.sat": "토",
  "value.sun": "일",

  // Recommended contact scripts (backend returns these keys)
  "SCRIPT_RESPONSE_LIKELY":
    "응답 가능성이 높은 가구입니다. 방문 목적을 간단히 설명하고 바로 조사를 진행하세요.",
  "SCRIPT_REFUSE_LIKELY":
    "거절 가능성이 높습니다. 통계조사의 법적 근거와 비밀보장을 먼저 안내하고, 짧은 소요시간을 강조하세요.",
  "SCRIPT_ABSENT_LIKELY":
    "부재 가능성이 높습니다. 방문 예정 안내문을 남기고, 다른 시간대(교차 방문)로 재접촉을 계획하세요.",
  "SCRIPT_UNREACHABLE_LIKELY":
    "접촉 자체가 어려운 가구입니다. 관리사무소·경비실을 통한 사전 연락 또는 공동현관 대응 방안을 고려하세요.",

  // Early-stop reasons
  "LOW_RESPONSE_PROB_AND_CONTACT_FATIGUE": "낮은 응답확률 + 접촉 피로 누적",

  // Error codes (backend error.message keys)
  "LOGIN_INVALID_CREDENTIALS": "이메일 또는 비밀번호가 올바르지 않습니다",
  "AUTH_REQUIRED": "로그인이 필요합니다",
  "AUTH_TOKEN_INVALID": "세션이 만료되었습니다. 다시 로그인해 주세요",
  "CSV_PARSE_FAILED": "파일 형식이 올바르지 않습니다",
  "CSV_MISSING_COLUMNS": "CSV에 필수 컬럼이 없습니다",
  "CSV_EMPTY": "CSV에 데이터가 없습니다",
  "CSV_INVALID_NUMERIC": "숫자 컬럼에 잘못된 값이 있습니다",
  "HOUSEHOLD_IDS_NOT_FOUND": "존재하지 않는 가구 ID가 포함되어 있습니다",
  "PREDICTION_NOT_FOUND": "예측 결과를 찾을 수 없습니다",
  "NO_PREDICTIONS_TO_EXPORT": "다운로드할 예측 결과가 없습니다",
  "NO_VISIT_HISTORY": "방문 이력 데이터가 없습니다",
  "NO_PREDICTIONS": "예측 결과가 없습니다. 먼저 가구 예측 조회에서 예측을 수행하세요",
  "EARLY_STOP_LIST_EMPTY": "조기중단 권장 대상이 없습니다",
  "VALIDATION_FAILED": "입력값이 올바르지 않습니다",
  "INTERNAL_SERVER_ERROR": "예측 실패: 서버 오류",
  "NETWORK_ERROR": "서버에 연결할 수 없습니다",
  "error.generic": "데이터 처리 오류",
};
