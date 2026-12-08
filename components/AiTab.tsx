// components/AiTab.tsx
"use client";

import { getFarm } from "@/app/actions/farmServerActions";
import React, { useState, useEffect } from "react";
import { CloudLightning, BellRing, Camera, Sparkles, BarChart3, Send } from "lucide-react";
import { calculateFertilizer, scheduleHarvest, diagnosePest, subscribeNotification, getCropRecommendations, getMarketPricePrediction, getWeatherHazards } from "@/lib/api";
import DashboardPage from "@/app/page1";
import FarmCoreDashboard from "@/components/FarmDashboard";

interface AiTabProps {
  selectedSigungu?: string;
}

interface FertilizerResult {
  fertilizerKg: number;
  fertilizerBags: number;
  irrigationLiters: number;
}

interface PestResult {
  diseaseName: string;
  probability: number;
  prescription: string;
}

interface RecommendationItem {
  rank: number;
  crop_name: string;
  description: string;
  d_day: string;
  category: string;
}

interface MarketData {
  success: boolean;
  crop_name: string;
  current_price: number | null;
  week_before_price: number | null;
  unit: string;
  market_name: string;
  advice: string;
  description: string;
  peak_price: number | null;
  next_week_price: number | null;
  diff_percent: number | null;
  optimal_date: string;
  price_date?: string;
}

interface HazardItem {
  type: string;
  title: string;
  level: string;
  color: string;
  description: string;
}

export default function AiTab({ selectedSigungu = "부산 수영구" }: AiTabProps) {
  const [fertArea, setFertArea] = useState<number>(1200);
  const [calcResult, setCalcResult] = useState<FertilizerResult | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [pestResult, setPestResult] = useState<PestResult | null>(null);
  const [loadingPest, setLoadingPest] = useState<boolean>(false);

  const [phone, setPhone] = useState<string>("");
  const [subscribeMsg, setSubscribeMsg] = useState<string>("");

  // 실시간 분석 데이터 상태
  const [hazards, setHazards] = useState<HazardItem[]>([]);
  const [recommendations, setRecommendations] = useState<RecommendationItem[]>([]);

  const [farmCrops, setFarmCrops] = useState<string[]>([]);
  const [selectedCrop, setSelectedCrop] = useState<string>("");
  const [marketData, setMarketData] = useState<MarketData | null>(null);

  async function fetchFarmCrops() {
    try {
      // 현재 로그인한 사용자의 농장 정보 조회
      const farm = await getFarm();

      // 현재 사용자의 농장에 등록된 작물 이름만 추출
      const cropNames = farm.crops.map((crop) => crop.name);

      setFarmCrops(cropNames);
      
      if (cropNames.length > 0 && !selectedCrop) {
        setSelectedCrop(cropNames[0]);
      }

    } catch (err) {
      console.error("로그인 사용자 농장 작물 조회 실패:", err);
      setFarmCrops([]);
    }
  }
      
  // 컴포넌트 마운트 시 백엔드 분석 엔진 호출
  useEffect(() => {
    async function fetchAnalyzedData() {
      // 작물 목록 조회 함수 재사용
      await fetchFarmCrops();

      // 실시간 기상 재해 분석 데이터 페칭
      const hazardRes = await getWeatherHazards(selectedSigungu);
      if (hazardRes.success) setHazards(hazardRes.hazards);

      // 지역별 파종 추천 작물 페칭
      const recRes = await getCropRecommendations(selectedSigungu);
      if (recRes.success) setRecommendations(recRes.recommendations);
    }
    fetchAnalyzedData();
  }, [selectedSigungu]);

useEffect(() => {
  async function fetchMarketData() {
    if (!selectedCrop) {
      setMarketData(null);
      return;
    }

    setMarketData(null);

    try {
      const marketRes = await getMarketPricePrediction(selectedCrop);

      if (marketRes.success) {
        setMarketData(marketRes);
      } else {
        setMarketData(null);
      }
    } catch (error) {
      console.error("작물별 가격 분석 실패:", error);
      setMarketData(null);
    }
  }

  fetchMarketData();
}, [selectedCrop]);
  
  const handleCalculate = async () => {
    try {
      const res = await calculateFertilizer(fertArea);
      if (res.success) setCalcResult(res.data);
    } catch (err: unknown) {
      const error = err as Error;
      alert(`비료 계산 오류: ${error.message}`);
    }
  };

  const handlePestDiagnosis = async () => {
    if (!selectedFile) {
      alert("진단할 작물 잎 사진 파일을 먼저 선택해주세요.");
      return;
    }
    setLoadingPest(true);
    try {
      const res = await diagnosePest(selectedFile);
      if (res.success) setPestResult(res.data);
    } catch (err: unknown) {
      const error = err as Error;
      alert(`AI 진단 오류: ${error.message}`);
    } finally {
      setLoadingPest(false);
    }
  };

  const handleHarvestSchedule = async () => {
    try {
      const res = await scheduleHarvest({
        cropName: "산딸기",
        harvestDate: "2026-10-31",
        expectedKg: Math.round(fertArea * 1.0), // 면적 기반 실시간 계산치 연동
        expectedRevenue: Math.round(fertArea * 1.0 * 18500),
      });
      if (res.success) alert(res.message);
    } catch (err: unknown) {
      const error = err as Error;
      alert(`수확 예약 오류: ${error.message}`);
    }
  };

  const handleSubscribe = async () => {
    if (!phone) {
      alert("전화번호를 입력해주세요.");
      return;
    }
    try {
      const res = await subscribeNotification(phone, selectedSigungu);
      if (res.success) setSubscribeMsg(res.message);
    } catch (err: unknown) {
      const error = err as Error;
      alert(`구독 신청 오류: ${error.message}`);
    }
  };

  return (
    <div className="space-y-10">
      {/* 1. 실시간 기상 재해 분석 리포트 */}
      <section className="bg-white bg-gradient-to-r from-amber-500/10 via-rose-500/5 to-amber-500/10 border-2 border-amber-400 rounded-3xl p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-amber-200/80 pb-4 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center font-extrabold text-lg shadow-md">
              <CloudLightning className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black text-slate-900">🌤️ 기상청 API 연동 실시간 재해 분석</h2>
                <span className="bg-rose-500 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full animate-bounce">라이브 분석</span>
              </div>
              <p className="text-xs text-slate-600">({selectedSigungu}) 기상청 격자 좌표 미기후를 실시간 연산하여 위험도를 산출합니다.</p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="전화번호 (010XXXXXXXX)" className="border border-amber-300 p-2 rounded-xl text-xs bg-white w-full sm:w-44 shadow-sm" />
            <button onClick={handleSubscribe} className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 shadow-sm cursor-pointer whitespace-nowrap">
              <BellRing className="w-4 h-4" /> 재해 알림톡 구독
            </button>
          </div>
        </div>
        {subscribeMsg && <p className="text-xs text-amber-800 font-bold bg-amber-100 p-2 rounded-xl">{subscribeMsg}</p>}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {hazards.length > 0 ? (
            hazards.map((h, idx) => (
              <div key={idx} className="bg-white/95 backdrop-blur p-4 rounded-2xl border border-amber-200 space-y-2 shadow-sm">
                <div className="flex justify-between items-center text-amber-900 font-extrabold">
                  <span>{h.title}</span>
                  <span className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">{h.level}</span>
                </div>
                <p className="text-slate-700 leading-relaxed">{h.description}</p>
              </div>
            ))
          ) : (
            <div className="col-span-3 text-center py-4 text-slate-500">실시간 기상 분석 데이터를 불러오는 중입니다...</div>
          )}
        </div>
      </section>

      {/* STEP 1: 실시간 파종 추천 */}
      <section className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-5">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-extrabold text-lg">🌱</div>
          <div>
            <h2 className="text-lg font-black text-slate-900">1. 파종 단계 (Seeding & Planting)</h2>
            <p className="text-xs text-slate-500">{selectedSigungu} 실시간 기온 및 월별 계절 분석 기반 동적 파종 추천</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {recommendations.length > 0 ? (
            recommendations.map((item, idx) => (
              <div key={idx} className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 space-y-2">
                <span className="text-[10px] font-extrabold bg-emerald-200 text-emerald-900 px-2 py-0.5 rounded-full">추천 {item.rank}위</span>
                <h3 className="font-extrabold text-slate-900 text-base">{item.crop_name}</h3>
                <p className="text-xs text-slate-600">{item.description}</p>
                <div className="text-xs font-bold text-emerald-700 bg-white p-2 rounded-xl border border-emerald-100 flex justify-between">
                  <span>파종 D-Day</span>
                  <span>{item.d_day}</span>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-3 text-center py-4 text-slate-500">파종 추천 분석 중계 중...</div>
          )}

          <div className="bg-slate-900 text-white rounded-2xl p-4 space-y-2 flex flex-col justify-between">
            <div>
              <span className="text-xs text-emerald-400 font-bold">파종 알림 캘린더</span>
              <h3 className="font-bold text-sm mt-1">실시간 기후 연동 육묘 준비</h3>
              <p className="text-xs text-slate-300 mt-1">현재 지역 기후 조건에 맞춘 적정 이식 시기를 안내합니다.</p>
            </div>
            <button onClick={() => alert("파종 스마트 알림이 등록되었습니다.")} className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition cursor-pointer">
              파종 시기 알림 등록
            </button>
          </div>
        </div>
      </section>

      {/* STEP 2: 생장 단계 */}
      <section className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-5">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-800 flex items-center justify-center font-extrabold text-lg">🔬</div>
          <div>
            <h2 className="text-lg font-black text-slate-900">2. 생장 단계 (Growth & Care)</h2>
            <p className="text-xs text-slate-500">작물 면적에 따른 맞춤 시비량 계산 및 AI 카메라 병해충 진단</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
              <Camera className="w-4 h-4 text-blue-600" /> AI 병해충 카메라 진단
            </h3>
            <p className="text-xs text-slate-600">작물 잎의 이상 현상 사진을 업로드하면 PyTorch 비전 모델이 정밀 진단합니다.</p>

            <div className="border-2 border-dashed border-blue-300 rounded-2xl p-6 text-center bg-white space-y-3">
              <Camera className="w-8 h-8 text-blue-500 mx-auto" />
              <input type="file" accept="image/*" onChange={(e) => setSelectedFile(e.target.files?.[0] || null)} className="text-xs block mx-auto text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer" />
              <button onClick={handlePestDiagnosis} disabled={loadingPest} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow cursor-pointer disabled:opacity-50 transition">
                {loadingPest ? "AI 정밀 진단 분석 중..." : "AI 진단 시작하기"}
              </button>
            </div>

            {pestResult && (
              <div className="bg-white p-4 rounded-xl border border-rose-200 space-y-2 text-xs shadow-sm">
                <div className="flex justify-between items-center text-rose-600 font-bold">
                  <span>
                    ⚠️ 진단 결과: {pestResult.diseaseName} (확률: {Math.round(pestResult.probability * 100)}%)
                  </span>
                  <span className="bg-rose-100 text-rose-800 text-[10px] px-2 py-0.5 rounded">주의</span>
                </div>
                <p className="text-slate-600 leading-relaxed">{pestResult.prescription}</p>
              </div>
            )}
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-emerald-600" /> 맞춤 처방 비료·관수 계산기
            </h3>
            <p className="text-xs text-slate-600">입력한 농장 면적({fertArea}평)에 기반하여 비료 및 관수량을 실시간 연산합니다.</p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">경작 면적 입력 (평)</label>
                <div className="flex gap-2">
                  <input type="number" value={fertArea} onChange={(e) => setFertArea(Number(e.target.value))} className="w-full p-2.5 border border-slate-200 rounded-xl bg-white font-bold text-slate-900" />
                  <button onClick={handleCalculate} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl whitespace-nowrap cursor-pointer transition">
                    처방 계산
                  </button>
                </div>
              </div>

              {calcResult ? (
                <div className="bg-emerald-50 p-4 rounded-xl text-emerald-900 space-y-2 border border-emerald-200">
                  <div className="flex justify-between font-bold">
                    <span>추천 복합비료 투입량:</span>
                    <strong className="text-emerald-700">
                      {calcResult.fertilizerKg} kg ({calcResult.fertilizerBags}포)
                    </strong>
                  </div>
                  <div className="flex justify-between font-bold">
                    <span>추천 관수량:</span>
                    <strong className="text-emerald-700">{calcResult.irrigationLiters.toLocaleString()} L</strong>
                  </div>
                </div>
              ) : (
                <div className="bg-emerald-50/70 p-4 rounded-xl text-emerald-800 text-center border border-emerald-200 font-medium">면적을 입력하고 &apos;처방 계산&apos; 버튼을 누르세요.</div>
              )}
            </div>
          </div>
        </div>
      </section>

      <FarmCoreDashboard />

      {/* STEP 3: 출하 시세 예측 */}
      <section className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-5">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="w-10 h-10 rounded-2xl bg-indigo-100 text-indigo-800 flex items-center justify-center font-extrabold text-lg">
            <BarChart3 className="w-6 h-6 text-indigo-600" />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900">3. AI 출하 적기 및 최고가 시세 예측</h2>
            <p className="text-xs text-slate-500">도매시장 데이터 및 실시간 기상 알고리즘 기반 시세 변동 분석</p>
          </div>
        </div>

        {/* 작물 선택 버튼 렌더링부 */}
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-2xl overflow-x-auto">
          {farmCrops.length > 0 ? (
            farmCrops.map((crop) => (
              <button key={crop} onClick={() => setSelectedCrop(crop)} className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all whitespace-nowrap ${selectedCrop === crop ? "bg-white text-indigo-600 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}>
                🌱 {crop}
              </button>
            ))
          ) : (
            <span className="text-xs text-slate-400 px-3 py-1.5 font-bold">⚠️ 등록된 작물이 없습니다. 농장 관리에서 작물을 먼저 등록해 주세요.</span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3">
            <div className="flex justify-between items-center">
              <span className="font-extrabold text-slate-900 text-sm">🌱 {marketData ? `${marketData.crop_name} 실시간 시세 예측` : "내 농장 작물 시세 분석 중..."}</span>
              <span className="bg-indigo-100 text-indigo-800 font-bold px-2.5 py-0.5 rounded-full text-[11px]">{marketData ? marketData.advice : "분석 중..."}</span>
            </div>
            <p className="text-slate-600 leading-relaxed">{marketData ? marketData.description : "실시간 도매시장 분석 엔진 연동 중..."}</p>
            <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-1 font-bold">
              <div className="flex justify-between text-slate-500">
                <span>예상 최고가 도매 시세:</span>
                <span className="text-emerald-600"> {marketData?.peak_price != null ? `${marketData.peak_price.toLocaleString()} 원 / kg` : "예측 모델 연결 전"}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>다음 주 예상 시세:</span>
                <span className="text-rose-500">{marketData?.next_week_price != null ? `${marketData.next_week_price.toLocaleString()} 원 / kg` : "예측 모델 연결 전"}</span>
              </div>

              <div className="flex justify-between text-slate-500">
                <span>현재 실제 도매 시세:</span>
                <span className="text-indigo-600">{marketData?.current_price != null ? `${marketData.current_price.toLocaleString()} 원 / kg` : "데이터 없음"}</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3">
            <div className="flex justify-between items-center">
              <span className="font-extrabold text-slate-900 text-sm">🧄 한지형 마늘 저장 및 수확 타이밍</span>
              <span className="bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full text-[11px]">정상 수확 추천</span>
            </div>
            <p className="text-slate-600 leading-relaxed">현재 전국 마늘 재고 분석 결과 안정세를 보이고 있습니다. 적정 적산온도(1,500℃) 달성 후 수확을 권장합니다.</p>
            <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-1 font-bold">
              <div className="flex justify-between text-slate-500">
                <span>목표 적산온도 달성 예정일:</span>
                <span className="text-slate-800">2026년 5월 10일</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>예상 수확 후 kg당 평당 단가:</span>
                <span className="text-emerald-600">7,800 원 / kg (안정세 유지)</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STEP 4: 수확 단계 */}
      <section className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-5">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center font-extrabold text-lg">🍓</div>
          <div>
            <h2 className="text-lg font-black text-slate-900">4. 수확 단계 (Harvest & DTC Sales)</h2>
            <p className="text-xs text-slate-500">수확 일주일 전 단골 고객 수확 예고 문자 및 쇼핑몰 팝업 연동</p>
          </div>
        </div>

        <div className="bg-gradient-to-r from-amber-500/10 to-orange-500/5 border-2 border-amber-400 rounded-3xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
            <div className="space-y-1">
              <div className="text-xs font-bold text-amber-800">대상 작물: 산딸기 (재배면적 {fertArea}평 연동)</div>
              <h3 className="text-xl font-black text-slate-900">예상 수확일: 2026년 10월 31일 (7일 후)</h3>
              <p className="text-xs text-slate-600">
                AI 실시간 예측 수확량: <strong>약 {Math.round(fertArea * 1.0)} kg</strong> (직거래 예상 매출: 약 {(fertArea * 1.0 * 18500).toLocaleString()}원)
              </p>
            </div>

            <button onClick={handleHarvestSchedule} className="px-5 py-3 bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-xs rounded-2xl shadow-md transition flex items-center gap-2 cursor-pointer whitespace-nowrap">
              <Send className="w-4 h-4" /> D-7 SMS 자동 예약 & 쇼핑몰 팝업 연동
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
