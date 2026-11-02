// 1. 생육 단계 타입 정의 (작물의 현재 재배 상태를 나타내는 문자열 유니온 타입)
export type GrowthStage = "PLANNED" | "GROWING" | "HARVESTING" | "COMPLETED" | "파종" | "생장" | "수확";

// 2. 비료 / 농약 투입 스케줄 인터페이스 (시기별 자재 투입 계획)
export interface FertilizerScheduleItem {
  stage: string; // 투입 시기 또는 생육 단계명 (예: "개화기", "비대기")
  date: string; // 권장 투입 일자 (YYYY-MM-DD)
  type: string; // 투입 자재 분류 (예: "비료", "농약", "영양제")
  amount: string; // 투입 권장량 (예: "5kg/100평", "200ml")
  fertilizer_name?: string; // 구체적인 비료 또는 농약 제품명 (선택 사항)
}

// 3. AI 종합 정밀 분석 리포트 인터페이스 (AI 진단 결과 데이터 구조)
export interface AICropReport {
  cropName: string; // 분석 대상 작물명
  category: string; // 작물 분류 (예: "과채류", "엽채류")
  accuracy: number; // AI 진단 정확도 (%)
  accumulatedTemp: number; // 현재 측정된 누적 적산온도(℃)
  targetTemp: number; // 수확을 위해 채워야 하는 목표 적산온도(℃)
  environmentCorrection?: string; // 재배 환경 보정 요인 (예: "비닐하우스 가온 재배")
  expectedHarvestDate: string; // AI가 예측한 정밀 수확 예정일 (YYYY-MM-DD)
  daysRemaining: number; // 수확일까지 남은 예상 일수 (D-Day)
  shippingBuffer?: string; // 유통 및 출하를 위한 준비 기간 버퍼
  expectedYield: number; // 예상 총 수확량 (kg)
  fertilizerSchedule: FertilizerScheduleItem[]; // 단계별 맞춤 비료/농약 스케줄 배열
}

// 4. 개별 작물 상세 모델 인터페이스 (농장에 등록된 각 작물의 모든 정보)
export interface FarmCropItem {
  id: string; // 고유 식별 번호 (UUID 또는 타임스탬프)
  cropName: string; // 작물 이름 (예: "산딸기", "사과")
  location?: string; // 세부 재배 구역 (예: "1번 비닐하우스", "A지구 노지")
  areaSize: number; // 재배 면적 (평 단위)

  // 핵심 일정 관련 필드
  plantDate: string; // 파종일 또는 정식일 (YYYY-MM-DD)
  bloomDate?: string; // 개화 확인일 (YYYY-MM-DD, 선택 사항)
  expectedHarvestDate?: string; // 예상 수확일 (YYYY-MM-DD, 선택 사항)

  // 상태 구분 필드
  statusType: "GROWING" | "PLANNED" | "HARVESTING"; // 시스템 내부 상태 구분 코드
  growthStatus: GrowthStage; // 화면에 표시될 한글/영문 생육 단계
  facilityType?: "outdoor" | "vinyl" | "glass" | string; // 재배 시설 형태 (노지, 비닐하우스 등)

  // 적산온도(GDD) 및 기상 계산 환경 필드
  accumulatedTemp: number; // 현재까지 누적된 적산온도(℃)
  targetGDD: number; // 수확 목표 적산온도치
  baseTemp: number; // 작물별 생육 기준 최저 온도(℃)
  avgTempRecent: number; // 최근 평균 기온(℃)
  recent7DaysAvg: number; // 최근 7일간의 평균 기온(℃)
  standardPlantDensity: number; // 평당 표준 재배 주수 (밀도)
  standardGradeA: number; // 상급 품과(A급) 판정 비율 (%)

  // UI 렌더링용 보조 텍스트 필드
  accumulatedTempText?: string; // 적산온도 관련 설명 텍스트
  expectedHarvestText?: string; // 수확 시기 관련 설명 텍스트

  // 수확량 및 AI 분석 연동 필드
  expectedYield?: number; // 예상 수확량 (kg)
  analysisResult?: string; // 기타 분석 결과 메모
  isEditing?: boolean; // 현재 편집 모드 활성화 여부
  aiReport?: AICropReport; // 내장된 AI 정밀 분석 리포트 객체
}

// 5. 농장 전체 요약 정보 인터페이스 (전체 농가 대시보드 상태 구조)
export interface FarmInfo {
  location: string; // 농장 전체 위치 주소 (예: "경상북도 의성군 안계면")
  totalArea: number; // 농장 총 재배 면적 (평)
  crops: FarmCropItem[]; // 농장에 등록된 개별 작물들의 배열 리스트
}

// 6. 스마트 영농일지 & 자동 가계부 항목 인터페이스
export interface FarmLogEntry {
  id: string; // 일지 고유 ID
  date: string; // 일지 작성일 (YYYY-MM-DD)
  cropId?: string; // 연관된 작물 고유 ID (선택 사항)
  cropName: string; // 대상 작물명
  workType: string; // 수행한 영농 작업 내용 (예: "비료 살포", "수확 판매")
  type: "income" | "expense" | "none"; // 가계부 성격 (수입, 지출, 단순 작업일지)
  item: string; // 거래 품목명 또는 작업 명칭 (예: "산딸기 직거래 판매")
  quantity?: string; // 수량 및 단위 (예: "10kg", "5포대")
  amount: number; // 금액 (수입 또는 지출 금액, 단위: 원)
  memo?: string; // 추가 상세 메모 사항
  aiAutoDetected?: boolean; // AI 텍스트 분석으로 개화일/파종일 등이 자동 추출되었는지 여부
}

// 7. 유틸리티 계산 결과 타입 (적산온도 및 재무 시뮬레이션용)
export interface TimingCalculations {
  daysElapsed: number; // 파종/개화 이후 경과한 총 일수
  currentGDD: number; // 현재까지 계산된 적산온도 총합
  targetGDD: number; // 목표 적산온도 총합
  progressPercent: number; // 적산온도 달성 진행률 (%)
  estHarvestDate: string; // 예측된 최종 수확일 (YYYY-MM-DD)
  daysRemaining: number; // 수확까지 남은 예상 일수 (D-Day)
  dailyRate: number; // 하루 동안 누적되는 GDD 증가 속도
  tempAdjustment: number; // 시설 형태(하우스 등)에 따른 온도 보정값
  currentStage: number; // 단계별 진행 인덱스 번호 (1~4단계)
}

export interface YieldCalculations {
  totalPlants: number; // 재배 면적 기반 총 심은 작물 개체 수 (주수)
  estTotalYieldKg: number; // 예상 총 생산량 (kg)
  gradeARate: number; // 예상 상품화(A급) 비율 (%)
  estMarketableYieldKg: number; // 실제 판매 가능한 상품화 수확량 (kg)
  remainingYieldKg: number; // 아직 수확하지 않은 잔여 수확량 (kg)
  minYield: number; // 수확량 변동 하한치 (예상치의 90%)
  maxYield: number; // 수확량 변동 상한치 (예상치의 110%)
  estimatedGrossRevenue: number; // 예상 총 매출액 (원)
  totalInputCosts: number; // 총 투입 비용 (비료 + 농약 + 광열비 등, 원)
  estimatedNetMargin: number; // 예상 순이익 (총 매출액 - 총 투입 비용, 원)
  netMarginPercent: number; // 순이익률 (%)
  pestDamageRate: number; // 병해충 피해 예상 비율 (%)
}
