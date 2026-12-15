// lib/api.ts

const API_BASE_URL = "";

// 공통 에러 핸들러
async function handleResponse(response: Response) {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || `API 요청 실패 (상태 코드: ${response.status})`);
  }
  return response.json();
}

// 1. 농장 및 영농 정보 목록 조회
export async function getFarmList() {
  const res = await fetch(`${API_BASE_URL}/api/farm-list`, { cache: "no-store" });
  return handleResponse(res);
}

// 2. 경작 면적 기반 비료/관수량 계산
export async function calculateFertilizer(area: number) {
  const res = await fetch(`${API_BASE_URL}/api/crops/calculator`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ area }),
  });
  return handleResponse(res);
}

// 3. 수확 D-7 예약 및 팝업 연동
export async function scheduleHarvest(data: { farmId?: string; cropName: string; harvestDate: string; expectedKg: number; expectedRevenue: number }) {
  const res = await fetch(`${API_BASE_URL}/api/harvest/schedule`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse(res);
}

// 4. 작물 생장 및 GDD 분석 요청
export async function analyzeCrop(payload: { crop_name: string; area_pyeong: number; status_type: string; location_str: string; target_gdd: number; plant_date: string; base_temp: number; recent_weather?: Record<string, unknown>[]; farming_logs?: Record<string, unknown>[]; previous_expected_harvest_date?: string }) {
  const res = await fetch(`${API_BASE_URL}/api/analyze-crop`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

// 5. AI 비전 병해충 진단 업로드
export async function diagnosePest(file: File) {
  const formData = new FormData();
  formData.append("image", file);

  const res = await fetch(`${API_BASE_URL}/api/pest-diagnosis`, {
    method: "POST",
    body: formData,
  });
  return handleResponse(res);
}

// 6. 기상 재해 알림톡 구독 신청
export async function subscribeNotification(phoneNumber: string, sigungu: string) {
  const res = await fetch(`${API_BASE_URL}/api/notifications/subscribe`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phoneNumber, sigungu }),
  });
  return handleResponse(res);
}

// 7. 수확 사전 예약 문자 일괄/개별 발송
export async function sendHarvestNoticeSMS(payload: { receiver_phone: string; crop_name: string; expected_harvest_date: string; expected_yield_kg: number; d_day?: number }) {
  const res = await fetch(`${API_BASE_URL}/api/sms/send-harvest-notice`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

// 파종 추천 작물 조회
export async function getCropRecommendations(sigungu: string) {
  const res = await fetch(`${API_BASE_URL}/api/crops/recommendations?sigungu=${encodeURIComponent(sigungu)}`, { cache: "no-store" });
  return handleResponse(res);
}

// AI 출하 시세 예측 조회
export async function getMarketPricePrediction(cropName: string, estimatedHarvestDate?: string, expectedYieldKg?: number) {
  const params = new URLSearchParams({
    crop_name: cropName,
  });

  if (estimatedHarvestDate) {
    params.set("estimated_harvest_date", estimatedHarvestDate);
  }

  if (expectedYieldKg != null) {
    params.set("expected_yield_kg", String(expectedYieldKg));
  }

  const res = await fetch(`${API_BASE_URL}/api/market/price-prediction?${params.toString()}`, { cache: "no-store" });

  return handleResponse(res);
}

// 실시간 기상 재해 분석 리포트 조회
export async function getWeatherHazards(sigungu: string) {
  try {
    const res = await fetch(`${API_BASE_URL}/api/weather/hazards?sigungu=${encodeURIComponent(sigungu)}`, {
      method: "GET",
      cache: "no-store",
    });

    return handleResponse(res);
  } catch (error) {
    console.error("기상 재해 API 연결 실패:", {
      API_BASE_URL,
      sigungu,
      error,
    });

    throw error;
  }
}