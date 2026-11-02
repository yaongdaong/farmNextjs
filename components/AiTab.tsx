// components/AiTab.tsx

import React, { useState } from "react";
import { CloudLightning, BellRing, Camera, Sparkles, BarChart3, Send } from "lucide-react";

interface AiTabProps {
  selectedSigungu: string;
}

export default function AiTab({ selectedSigungu }: AiTabProps) {
  const [scannerResult, setScannerResult] = useState<boolean>(false);
  const [fertArea, setFertArea] = useState<number>(1200);

  return (
    <div className="space-y-10">
      {/* [신규 1] 기상 재해 사전 예보 스마트 알림 */}
      <section className="bg-white bg-gradient-to-r from-amber-500/10 via-rose-500/5 to-amber-500/10 border-2 border-amber-400 rounded-3xl p-6 shadow-sm space-y-5">
        <div className="flex items-center justify-between border-b border-amber-200/80 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center font-extrabold text-lg shadow-md">
              <CloudLightning className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black text-slate-900">🌤️ 기상 재해 사전 예보 스마트 알림</h2>
                <span className="bg-rose-500 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full animate-bounce">서리·냉해 주의</span>
              </div>
              <p className="text-xs text-slate-600">AI가 기상청 단기 예보 및 농장 미기후를 분석하여 농작물 피해 대처법을 사전에 제안합니다.</p>
            </div>
          </div>
          <button onClick={() => alert("기상 재해 긴급 SMS & 카카오 알림톡 서비스가 켜졌습니다.")} className="hidden sm:flex px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl transition items-center gap-1.5 shadow-sm cursor-pointer">
            <BellRing className="w-4 h-4" /> 재해 알림톡 신청
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="bg-white/95 backdrop-blur p-4 rounded-2xl border border-amber-200 space-y-2 shadow-sm">
            <div className="flex justify-between items-center text-amber-900 font-extrabold">
              <span>❄️ 내일 새벽 서리·냉해 특보</span>
              <span className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">최저 1.8℃</span>
            </div>
            <p className="text-slate-700 leading-relaxed">
              <strong>한지형 마늘 / 고추 모종:</strong> 저온 피해 가능성 85%. 오늘 저녁 미세살수 관수 또는 부직포 피복 처리를 권장합니다.
            </p>
          </div>

          <div className="bg-white/95 backdrop-blur p-4 rounded-2xl border border-blue-200 space-y-2 shadow-sm">
            <div className="flex justify-between items-center text-blue-900 font-extrabold">
              <span>💨 모레 강풍 예보 (최대 14m/s)</span>
              <span className="text-[10px] bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">시설 점검</span>
            </div>
            <p className="text-slate-700 leading-relaxed">
              <strong>비닐하우스 (청양고추):</strong> 하우스 개폐기 고정 상태 확인 및 측창 밀폐 처리로 하우스 펄럭임 및 파손을 예방하세요.
            </p>
          </div>

          <div className="bg-white/95 backdrop-blur p-4 rounded-2xl border border-emerald-200 space-y-2 shadow-sm">
            <div className="flex justify-between items-center text-emerald-900 font-extrabold">
              <span>🌧️ 주말 강수량 40mm 예측</span>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">스마트 관수</span>
            </div>
            <p className="text-slate-700 leading-relaxed">
              <strong>토양 수분 자동 조정:</strong> 주말 비 예보에 따라 금일 예정된 관수량을 기존 6,000L에서 2,000L로 축소 조정을 추천합니다.
            </p>
          </div>
        </div>
      </section>

      {/* STEP 1: 파종 단계 */}
      <section className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-5">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-extrabold text-lg">🌱</div>
          <div>
            <h2 className="text-lg font-black text-slate-900">1. 파종 단계 (Seeding & Planting)</h2>
            <p className="text-xs text-slate-500">{selectedSigungu} 토양 및 일조량 데이터 기반 고수익 기대 작물 추천 및 적기 캘린더</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 space-y-2">
            <span className="text-[10px] font-extrabold bg-emerald-200 text-emerald-900 px-2 py-0.5 rounded-full">추천 1위</span>
            <h3 className="font-extrabold text-slate-900 text-base">샤인머스캣 (포도)</h3>
            <p className="text-xs text-slate-600">지역 일조량 최적화. 초기 파종/묘목 수배 및 파종적기 4월 중순.</p>
            <div className="text-xs font-bold text-emerald-700 bg-white p-2 rounded-xl border border-emerald-100 flex justify-between">
              <span>파종 D-Day</span>
              <span>D-12 (4월 15일 예정)</span>
            </div>
          </div>

          <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 space-y-2">
            <span className="text-[10px] font-extrabold bg-emerald-200 text-emerald-900 px-2 py-0.5 rounded-full">추천 2위</span>
            <h3 className="font-extrabold text-slate-900 text-base">참두릅 (봄나물)</h3>
            <p className="text-xs text-slate-600">소비자 직거래 단가가 높은 귀한 임산물. 노지 및 경사지 재배 적합.</p>
            <div className="text-xs font-bold text-emerald-700 bg-white p-2 rounded-xl border border-emerald-100 flex justify-between">
              <span>파종 D-Day</span>
              <span>D-18 (4월 21일 예정)</span>
            </div>
          </div>

          <div className="bg-slate-900 text-white rounded-2xl p-4 space-y-2 flex flex-col justify-between">
            <div>
              <span className="text-xs text-emerald-400 font-bold">파종 알림 캘린더</span>
              <h3 className="font-bold text-sm mt-1">지금 묘목/씨앗 준비 필요 작물</h3>
              <p className="text-xs text-slate-300 mt-1">다음 주 기온 상승에 맞춰 고추 모종 이식 준비를 권장합니다.</p>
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
            <p className="text-xs text-slate-600">작물 잎의 이상 현상 사진을 카메라로 촬영하면 AI가 질병 종류와 처방 약제를 안내합니다.</p>

            <div onClick={() => setScannerResult(true)} className="border-2 border-dashed border-blue-300 rounded-2xl p-6 text-center cursor-pointer hover:bg-blue-50/50 transition space-y-2">
              <Camera className="w-8 h-8 text-blue-500 mx-auto" />
              <p className="text-xs font-bold text-slate-700">작물 사진을 올리거나 촬영버튼을 누르세요</p>
              <button className="px-3 py-1.5 bg-blue-600 text-white text-xs font-bold rounded-xl shadow cursor-pointer">스캔 시뮬레이션 시작</button>
            </div>

            {scannerResult && (
              <div className="bg-white p-4 rounded-xl border border-rose-200 space-y-2 text-xs animate-fade-in">
                <div className="flex justify-between items-center text-rose-600 font-bold">
                  <span>⚠️ 진단 결과: 마늘 잎고라병 (92% 확률)</span>
                  <span className="bg-rose-100 text-rose-800 text-[10px] px-2 py-0.5 rounded">주의</span>
                </div>
                <p className="text-slate-600">초기 발병 상태입니다. 피해 잎을 제거하고 다이센M-45 수화제를 1,000배 희석하여 살포하세요.</p>
              </div>
            )}
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-emerald-600" /> 맞춤 처방 비료·관수 계산기
            </h3>
            <p className="text-xs text-slate-600">농장 면적(평수)에 맞춘 질소/인산/가리 최적 배합량을 자동 산출합니다.</p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">경작 면적 입력 (평)</label>
                <input type="number" value={fertArea} onChange={(e) => setFertArea(Number(e.target.value))} className="w-full p-2.5 border border-slate-200 rounded-xl bg-white" />
              </div>

              <div className="bg-emerald-50 p-4 rounded-xl text-emerald-900 space-y-2 border border-emerald-200">
                <div className="flex justify-between font-bold">
                  <span>추천 복합비료 투입량:</span>
                  <strong className="text-emerald-700">
                    {Math.round((fertArea / 1000) * 24)} kg ({((fertArea / 1000) * 1.2).toFixed(1)}포)
                  </strong>
                </div>
                <div className="flex justify-between font-bold">
                  <span>추천 관수량:</span>
                  <strong className="text-emerald-700">{Math.round((fertArea / 1000) * 5000).toLocaleString()} L</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STEP 3: 출하 시세 예측 */}
      <section className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-5">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="w-10 h-10 rounded-2xl bg-indigo-100 text-indigo-800 flex items-center justify-center font-extrabold text-lg">
            <BarChart3 className="w-6 h-6 text-indigo-600" />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900">3. AI 출하 적기 및 최고가 시세 예측 (Price Prediction)</h2>
            <p className="text-xs text-slate-500">전국 도매시장 출하량 데이터와 기상 조건을 AI 분석하여 최고 수익 출하 시점을 추천합니다.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3">
            <div className="flex justify-between items-center">
              <span className="font-extrabold text-slate-900 text-sm">🍇 산딸기 최적 출하 시기 분석</span>
              <span className="bg-indigo-100 text-indigo-800 font-bold px-2.5 py-0.5 rounded-full text-[11px]">3일 조기 출하 권장</span>
            </div>
            <p className="text-slate-600 leading-relaxed">
              다음 주 주요 산지(밀양, 김해 등)의 수확 출하량이 40% 이상 급증할 예정입니다. 시세 하락 전 <strong>10월 28일~29일 조기 수확 출하</strong> 시 약 12% 높은 단가를 확보할 수 있습니다.
            </p>
            <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-1 font-bold">
              <div className="flex justify-between text-slate-500">
                <span>예상 최고가 도매 시세:</span>
                <span className="text-emerald-600">21,500 원 / kg (10/28 기준)</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>다음 주 예상 시세:</span>
                <span className="text-rose-500">18,200 원 / kg (▼ 15.3% 감소)</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3">
            <div className="flex justify-between items-center">
              <span className="font-extrabold text-slate-900 text-sm">🧄 한지형 마늘 저장 및 수확 타이밍</span>
              <span className="bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full text-[11px]">정상 수확 추천</span>
            </div>
            <p className="text-slate-600 leading-relaxed">
              현재 전국 마늘 재고량이 평년 대비 8% 적은 상태입니다. 굳이 조기 출하하지 않고 <strong>적정 적산온도(1,500℃)를 달성한 후 출하</strong>하는 것이 구 비대에 유리하여 수익이 극대화됩니다.
            </p>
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
            <p className="text-xs text-slate-500">수확 일주일 전 단골 고객에게 수확 예고 문자를 보내고 직거래 쇼핑몰 메인 팝업을 연동합니다.</p>
          </div>
        </div>

        <div className="bg-gradient-to-r from-amber-500/10 to-orange-500/5 border-2 border-amber-400 rounded-3xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
            <div className="space-y-1">
              <div className="text-xs font-bold text-amber-800">대상 작물: 산딸기 (재배면적 1,500평)</div>
              <h3 className="text-xl font-black text-slate-900">예상 수확일: 2026년 10월 31일 (7일 후)</h3>
              <p className="text-xs text-slate-600">
                AI 예측 수확량: <strong>약 1,200 kg</strong> (직거래 예상 매출: 약 22,200,000원)
              </p>
            </div>

            <button onClick={() => alert("수확 D-7 단골 예약 SMS 발송 및 직거래 쇼핑몰 메인 팝업 노출이 등록되었습니다!")} className="px-5 py-3 bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-xs rounded-2xl shadow-md transition flex items-center gap-2 cursor-pointer">
              <Send className="w-4 h-4" /> D-7 SMS 자동 예약 & 쇼핑몰 팝업 연동
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
