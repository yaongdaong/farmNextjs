// components/FarmDashboard.tsx

"use client";
import React, { useState, useEffect } from "react";
import { Calendar, Scale, TrendingUp } from "lucide-react";
import { getFarm } from "@/app/actions/farmServerActions";
import type { Farm } from "@/types/farm";
import { CROP_GDD_DATABASE } from "@/lib/cropGdd";

export interface AnalysisData {
  success: boolean;
  crop_id: number;
  farm_id: number;
  crop_name: string;
  category: string;
  address: string;
  plant_date: string;
  bloom_date: string | null;

  harvest_info: {
    current_accumulated_temp: number;
    target_accumulated_temp: number;
    progress_percent: number;
    estimated_harvest_date?: string;
    [key: string]: unknown;
  };

  yield_info: {
    cultivation_area_pyeong: number;
    yield_per_pyeong_kg: number;
    expected_total_yield_kg: number;
    growth_condition: string;
  };

  market_info: {
    recommended_timing: string;
    immediate_sell_price: number;
    stored_sell_price: number;
  };
}

interface FarmCoreDashboardProps {
  onAnalysisChange?: (data: AnalysisData | null) => void;
}

export default function FarmCoreDashboard({ onAnalysisChange }: FarmCoreDashboardProps) {
  const [farmCrops, setFarmCrops] = useState<string[]>([]);
  const [selectedCrop, setSelectedCrop] = useState("");
  const [selectedSigungu, setSelectedSigungu] = useState("");
  const [analysisData, setAnalysisData] = useState<AnalysisData | null>(null);
  const [loading, setLoading] = useState(false);
  const [farmData, setFarmData] = useState<Farm | null>(null);

  // 1. 현재 로그인한 사용자의 농장 정보 조회
  useEffect(() => {
    async function fetchFarmCrops() {
      try {
        const farm = await getFarm();

        // 농장 정보가 없는 경우 처리
        if (!farm) {
          setFarmData(null);
          setFarmCrops([]);
          setSelectedCrop("");
          setSelectedSigungu("");
          setAnalysisData(null);
          return;
        }

        // 농장 전체 정보 저장
        setFarmData(farm);

        // 로그인한 사용자의 농장에 등록된 작물
        const cropNames = farm.crops.map((crop) => crop.name);
        setFarmCrops(cropNames);

        // 농장 주소 설정
        const farmAddress = `${farm.selectedSido} ${farm.selectedSigungu}`;
        setSelectedSigungu(farmAddress);

        // 첫 번째 작물 자동 선택
        if (cropNames.length > 0) {
          setSelectedCrop((prev) => (prev && cropNames.includes(prev) ? prev : cropNames[0]));
        }

        // 작물은 사용자가 드롭다운에서 직접 선택
        setSelectedCrop("");
      } catch (err) {
        console.error("로그인 사용자 농장 조회 실패:", err);
        setFarmCrops([]);
      }
    }
    fetchFarmCrops();
  }, []);

  // 2. 선택 작물 또는 지역이 바뀔 때 통합 분석 API 호출
  useEffect(() => {
    if (!selectedCrop || !selectedSigungu || !farmData) return;

    const currentFarm = farmData;

    async function fetchAnalysis() {
      setLoading(true);
      setAnalysisData(null);
      onAnalysisChange?.(null);
      try {
        // 현재 농장에 등록된 선택 작물 찾기
        const selectedCropData = currentFarm.crops.find((crop) => crop.name === selectedCrop);

        if (!selectedCropData) {
          console.error("선택된 작물 정보를 찾을 수 없습니다.");
          return;
        }

        // 통합 분석 API 호출
        const res = await fetch(`/api/crop/${selectedCropData.id}/integrated-analysis`, {
          method: "GET",
          cache: "no-store",
        });

        if (!res.ok) {
          const errorText = await res.text();
          console.error(`통합 분석 API 오류: ${res.status}`, errorText);
          return;
        }

        const data: AnalysisData = await res.json();

        console.log("========== 통합 분석 API 결과 ==========");
        console.log("응답 데이터:", data);
        console.log("수확 분석:", data.harvest_info);
        console.log("수확량 분석:", data.yield_info);
        console.log("시장 분석:", data.market_info);
        console.log("=======================================");

        if (data.success) {
          setAnalysisData(data);
          onAnalysisChange?.(data);
        } else {
          setAnalysisData(null);
          onAnalysisChange?.(null);
          console.error("통합 분석 데이터를 불러오지 못했습니다.");
        }
      } catch (err) {
        console.error("통합 분석 데이터 조회 실패:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchAnalysis();
  }, [selectedCrop, selectedSigungu, farmData]);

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

      <div className="bg-yellow-100 p-4 rounded-xl text-black">
        <p>작물 목록: {farmCrops.length}개</p>
        <p>선택 작물: {selectedCrop}</p>
        <p>선택 지역: {selectedSigungu}</p>
        <p>로딩 상태: {String(loading)}</p>
        <p>분석 데이터: {analysisData ? "있음" : "없음"}</p>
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
                <span className="bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full text-[10px]">{analysisData.harvest_info.progress_percent >= 100 ? "목표 적산온도 도달" : "목표 적산온도 미도달"}</span>
              </div>
              <p className="text-slate-600 leading-relaxed">파종일 기준 적산온도 누적 분석 결과, 생육이 원활하게 진행되고 있습니다.</p>
              <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-1.5 font-bold">
                <div className="flex justify-between text-slate-500">
                  <span>목표 적산온도 최초 도달일:</span>
                  <span className="text-slate-900 text-sm">{analysisData.harvest_info.estimated_harvest_date ?? "예정일 정보 없음"}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>적산온도 달성률:</span>
                  <span className="text-emerald-600">
                    {analysisData.harvest_info.progress_percent}% ({analysisData.harvest_info.current_accumulated_temp}℃ /{analysisData.harvest_info.target_accumulated_temp}℃ )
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
                <span className="bg-indigo-100 text-indigo-800 font-bold px-2 py-0.5 rounded-full text-[10px]">{analysisData.harvest_info.progress_percent >= 80 ? "생육 양호" : analysisData.harvest_info.progress_percent >= 40 ? "생육 진행 중" : "생육 초기"}</span>
              </div>
              <p className="text-slate-600 leading-relaxed"> 재배 면적과 작물별 평당 표준 수확량을 기준으로 계산한 예상 수확량입니다.</p>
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
              <p className="text-slate-600 leading-relaxed">{analysisData.market_info.recommended_timing ?? "출하 시기 분석 데이터 없음"}</p>
              <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-1.5 font-bold">
                <div className="flex justify-between text-slate-500">
                  <span>수확 직후 출하 단가:</span>
                  <span className="text-slate-500">{analysisData.market_info.immediate_sell_price != null ? `${analysisData.market_info.immediate_sell_price.toLocaleString()} 원/kg` : "데이터 없음"}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>저장 후 출하 단가:</span>
                  <span className="text-emerald-600 text-sm"> {analysisData.market_info.stored_sell_price != null ? `${analysisData.market_info.stored_sell_price.toLocaleString()} 원/kg` : "예측 데이터 없음"}</span>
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
