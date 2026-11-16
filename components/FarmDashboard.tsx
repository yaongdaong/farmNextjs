"use client";
import React, { useState, useEffect } from "react";
import { Calendar, Scale, TrendingUp } from "lucide-react";

interface AnalysisData {
  success: boolean;
  harvest_info: {
    status_message: string;
    target_harvest_date: string;
    progress_percent: number;
    current_accumulated_temp: number;
    target_accumulated_temp: number;
  };
  yield_info: {
    growth_condition: string;
    cultivation_area_pyeong: number;
    expected_total_yield_kg: number;
    yield_per_pyeong_kg: number;
  };
  market_info: {
    recommended_timing: string;
    immediate_sell_price: number;
    stored_sell_price: number;
  };
}

export default function FarmCoreDashboard() {
  const [farmCrops, setFarmCrops] = useState<string[]>([]);
  const [selectedCrop, setSelectedCrop] = useState("한지형 마늘");
  const [analysisData, setAnalysisData] = useState<AnalysisData | null>(null);
  const [loading, setLoading] = useState(false);

  //   // 1. 로그인한 사용자의 소유/관리 농장 ID를 세션 또는 유저 정보 API에서 조회
  //   useEffect(() => {
  //     async function fetchUserFarmId() {
  //       try {
  //         // 예: 현재 로그인한 사용자의 정보를 반환하는 백엔드 API (세션 기반)
  //         const res = await fetch("/api/auth/me");
  //         const data = await res.json();

  //         if (data && data.farmId) {
  //           setFarmId(data.farmId);
  //         } else {
  //           console.error("로그인된 유저의 농장 ID를 찾을 수 없습니다.");
  //         }
  //       } catch (err) {
  //         console.error("유저 정보 조회 실패:", err);
  //       }
  //     }
  //     fetchUserFarmId();
  //   }, []);

  //   // 2. 로그인 유저의 farmId가 확정되면 해당 농장의 핵심 분석 API 호출
  //   useEffect(() => {
  //     async function fetchAnalysis() {
  //       setLoading(true);
  //       try {
  //         const res = await fetch(`/api/harvest-core-analysis?cropName=${encodeURIComponent(selectedCrop)}&areaPyeong=300&plantDate=2025-10-15`);
  //         const data = await res.json();
  //         if (data.success) {
  //           setAnalysisData(data);
  //         }
  //       } catch (err) {
  //         console.error("데이터 로드 실패:", err);
  //       } finally {
  //         setLoading(false);
  //       }
  //     }
  //     fetchAnalysis();
  //   }, [farmId, selectedCrop]);
const fetchAnalysis = async () => {
  try {
    const res = await fetch("/api/analyze-crop", {
      method: "POST", // 1. POST 메서드 명시
      headers: {
        "Content-Type": "application/json", // 2. JSON 헤더 설정
      },
      body: JSON.stringify({
        crop_name: selectedCrop?.name || "오이", // 현재 선택된 작물명
        address_str: selectedSigungu, // 현재 선택된 지역 (예: "전주시")
        status_type: "growing", // 재배 중("growing") 또는 식재 계획("planned")
        area_pyeong: 100, // 재배 면적 (평)
        recent_weather: [], // 필요시 최근 날씨 데이터 배열
        farming_logs: [], // 필요시 영농일지 배열
      }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error(`서버 에러 발생: ${res.status}`, errorText);
      return;
    }

    const data = await res.json();
    console.log("작물 분석 데이터 수신 성공:", data);
    // TODO: 받아온 데이터 상태값(State)에 반영
  } catch (err) {
    console.error("작물 분석 API 통신 실패:", err);
  }
};
  // 1. 컴포넌트 마운트 시 농장 작물 목록 조회
  useEffect(() => {
    async function fetchFarmCrops() {
      try {
        const response = await fetch("/api/crops/list");
        if (!response.ok) {
          console.error(`서버 에러 발생: ${response.status}`);
          return;
        }

        // 💡 stream 소모 문제를 방지하기 위해 곧바로 JSON으로 파싱합니다.
        const data = await response.json();

        if (data.success && data.crops.length > 0) {
          setFarmCrops(data.crops);
          setSelectedCrop((prev) => (prev && data.crops.includes(prev) ? prev : data.crops[0]));
        } else {
          console.log("등록된 작물이 없습니다. DB를 확인해 주세요.");
        }
      } catch (err) {
        console.error("농장 작물 목록 조회 통신 실패:", err);
      }
    }
    fetchFarmCrops();
  }, []);
    
  // 2. selectedCrop이 바뀔 때마다 해당 작물에 맞는 분석 데이터 API 호출
    useEffect(() => {
        if (!selectedCrop) return;
        async function fetchAnalysis() {
            setLoading(true);
      try {
        // 1. 농장 작물 목록 조회
        const res = await fetch(`/api/analyze-crop`);
        if (!res.ok) {
          console.error(`서버 에러 발생: ${res.status}`);
        }
        const data = await res.json();
        if (data.success) {
            setAnalysisData(data);
        } else {
          console.log("분석 데이터를 불러오지 못했습니다.");
        }
      } catch (err) {
        console.error("데이터 로드 통신 실패:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchAnalysis();
  }, [selectedCrop]);

  return (
    <section className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-6">
      {/* 헤더 및 작물 선택 탭 */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-xl font-black text-slate-900">🌾 스마트 농장 핵심 경영 분석</h2>
          <p className="text-xs text-slate-500">파종일·기상청 적산온도·도매시장 빅데이터 기반 AI 분석 솔루션</p>
        </div>
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-2xl overflow-x-auto max-w-full">
          {farmCrops.map((crop) => (
            <button key={crop} onClick={() => setSelectedCrop(crop)} className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-all whitespace-nowrap ${selectedCrop === crop ? "bg-white text-emerald-600 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}>
              🌱 {crop}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="py-12 text-center text-xs text-slate-400 font-bold">농장 환경 및 시세 데이터를 연산 중입니다...</div>
      ) : analysisData ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
          {/* 1. 언제 수확해야 하는가? */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-emerald-600" /> 1. 최적 수확 시기
                </span>
                <span className="bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full text-[10px]">{analysisData.harvest_info.status_message}</span>
              </div>
              <p className="text-slate-600 leading-relaxed">파종일 기준 적산온도 누적 분석 결과, 생육이 원활하게 진행되고 있습니다.</p>
              <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-1.5 font-bold">
                <div className="flex justify-between text-slate-500">
                  <span>목표 달성 예정일:</span>
                  <span className="text-slate-900 text-sm">{analysisData.harvest_info.target_harvest_date}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>적산온도 달성률:</span>
                  <span className="text-emerald-600">
                    {analysisData.harvest_info.progress_percent}% ({analysisData.harvest_info.current_accumulated_temp}℃ / {analysisData.harvest_info.target_accumulated_temp}℃)
                  </span>
                </div>
              </div>
            </div>
            <div className="text-[11px] text-slate-400 font-medium">💡 기상청 10일 예보 자동 반영 중</div>
          </div>

          {/* 2. 얼마나 수확할 수 있는가? */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
                  <Scale className="w-4 h-4 text-indigo-600" /> 2. 예상 수확량
                </span>
                <span className="bg-indigo-100 text-indigo-800 font-bold px-2 py-0.5 rounded-full text-[10px]">{analysisData.yield_info.growth_condition}</span>
              </div>
              <p className="text-slate-600 leading-relaxed">현재 재배 면적({analysisData.yield_info.cultivation_area_pyeong}평)과 생육 지수를 바탕으로 산출한 예상 총 수확량입니다.</p>
              <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-1.5 font-bold">
                <div className="flex justify-between text-slate-500">
                  <span>예상 총 수확량:</span>
                  <span className="text-indigo-600 text-sm font-black">{analysisData.yield_info.expected_total_yield_kg.toLocaleString()} kg</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>평당 예상 수확량:</span>
                  <span className="text-slate-800">약 {analysisData.yield_info.yield_per_pyeong_kg} kg / 평</span>
                </div>
              </div>
            </div>
            <div className="text-[11px] text-slate-400 font-medium">💡 면적 및 품종 표준 수확량 기준</div>
          </div>

          {/* 3. 언제 팔아야 가장 비싸게 파는가? */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-amber-600" /> 3. 최고가 출하 타이밍
                </span>
                <span className="bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full text-[10px]">수익 극대화 추천</span>
              </div>
              {/* <p className="text-slate-600 leading-relaxed">{analysisData.market_info.recommended_timing}</p> */}
              <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-1.5 font-bold">
                <div className="flex justify-between text-slate-500">
                  <span>수확 직후 출하 단가:</span>
                  {/* <span className="text-slate-500">{analysisData.market_info.immediate_sell_price.toLocaleString()} 원/kg</span> */}
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>저장 후 출하 단가:</span>
                  {/* <span className="text-emerald-600 text-sm">{analysisData.market_info.stored_sell_price.toLocaleString()} 원/kg (▲ 24%↑)</span> */}
                </div>
              </div>
            </div>
            <div className="text-[11px] text-slate-400 font-medium">💡 KAMIS 도매시장 3개년 월별 시세 패턴 분석</div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
