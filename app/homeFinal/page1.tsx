"use client";

import React, { useState } from "react";
import { FarmInfo, FarmLogEntry, FarmCropItem } from "@/types/farm1";
import { parseLogTextForDates, calculateGDDTiming } from "@/utils/cropCalculations";

export default function HomeFinalPage() {
  // 1. 내 농장 기본 데이터 상태 (FarmCropItem 규격에 정확히 맞춤)
  const [farmInfo, setFarmInfo] = useState<FarmInfo>({
    location: "경상북도 의성군 안계면",
    totalArea: 1200,
    crops: [
      {
        id: "1",
        cropName: "산딸기",
        areaSize: 500,
        statusType: "GROWING",
        growthStatus: "생장",
        plantDate: "2026-03-01",
        bloomDate: "2026-03-20",
        targetGDD: 1200,
        accumulatedTemp: 840,
        avgTempRecent: 18,
        baseTemp: 5,
        recent7DaysAvg: 17,
        standardPlantDensity: 2.5,
        standardGradeA: 85,
        expectedYield: 450,
      },
      {
        id: "2",
        cropName: "사과",
        areaSize: 700,
        statusType: "PLANNED",
        growthStatus: "파종",
        plantDate: "2026-03-01",
        targetGDD: 2200,
        accumulatedTemp: 400,
        avgTempRecent: 15,
        baseTemp: 4,
        recent7DaysAvg: 14,
        standardPlantDensity: 1.2,
        standardGradeA: 90,
        expectedYield: 1200,
      },
    ],
  });

  // 2. 영농일지 & 가계부 상태
  const [logs, setLogs] = useState<FarmLogEntry[]>([
    {
      id: "1",
      date: "2026-03-22",
      cropName: "산딸기",
      workType: "수확 판매",
      type: "income",
      item: "산딸기 직거래 판매",
      quantity: "10kg",
      amount: 150000,
      memo: "산딸기 첫 수확 판매",
    },
    {
      id: "2",
      date: "2026-03-21",
      cropName: "산딸기",
      workType: "비료 살포",
      type: "expense",
      item: "유기농 영양 비료",
      quantity: "5kg",
      amount: 10000,
      memo: "생장기 필수 비료 살포",
    },
  ]);

  // 일지 폼 입력 상태
  const [logCrop, setLogCrop] = useState("산딸기");
  const [logWork, setLogWork] = useState("");
  const [logType, setLogType] = useState<"income" | "expense" | "none">("income");
  const [logItem, setLogItem] = useState("");
  const [logAmount, setLogAmount] = useState("");
  const [logMemo, setLogMemo] = useState("");
  const [aiAlert, setAiAlert] = useState<string | null>(null);

  // 실시간 수입/지출/순이익 자동 정산
  const totalIncome = logs.filter((l) => l.type === "income").reduce((acc, curr) => acc + curr.amount, 0);
  const totalExpense = logs.filter((l) => l.type === "expense").reduce((acc, curr) => acc + curr.amount, 0);
  const netProfit = totalIncome - totalExpense;

  // 영농일지 등록 및 AI 분석 처리 핸들러
  const handleAddLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!logItem || !logAmount) return;

    const newEntry: FarmLogEntry = {
      id: Date.now().toString(),
      date: new Date().toISOString().split("T")[0],
      cropName: logCrop,
      workType: logWork || "일반작업",
      type: logType,
      item: logItem,
      quantity: "1식",
      amount: Number(logAmount),
      memo: logMemo,
    };

    setLogs([newEntry, ...logs]);

    // AI 영농일지 키워드 추출 실행 ("오늘 딸기꽃이 폈다" 등)
    const fullText = `${logWork} ${logMemo} ${logItem}`;
    const { updatedCrops, detectedMessage } = parseLogTextForDates(fullText, farmInfo.crops);

    if (detectedMessage) {
      setFarmInfo((prev) => ({ ...prev, crops: updatedCrops }));
      setAiAlert(detectedMessage);
      setTimeout(() => setAiAlert(null), 5000);
    }

    // 폼 초기화
    setLogItem("");
    setLogAmount("");
    setLogMemo("");
    setLogWork("");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* 상단 헤더 & AI 감지 알림 배너 */}
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-emerald-700 text-white p-6 rounded-2xl shadow-lg">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">🌾 농사하나 (Nongsa-Hana)</h1>
            <p className="text-emerald-100 text-sm mt-1">파종부터 적산온도 수확 예측, 자동 가계부 및 직거래 쇼핑몰 SMS 발송까지 하나로</p>
          </div>
          <div className="flex items-center gap-3 bg-emerald-800/60 px-4 py-2 rounded-xl text-xs">
            <span>📍 {farmInfo.location}</span>
            <span className="font-semibold text-emerald-200">맑음 18.5℃</span>
          </div>
        </header>

        {aiAlert && (
          <div className="bg-amber-500 text-white p-4 rounded-xl shadow-md font-medium flex items-center justify-between animate-bounce">
            <span>🤖 AI 자동 업데이트: {aiAlert}</span>
            <button onClick={() => setAiAlert(null)} className="text-xs bg-amber-700 px-2 py-1 rounded">
              닫기
            </button>
          </div>
        )}

        {/* 1. 내 농장 현황 & 적산온도 진행률 */}
        <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              🏡 1. 내 농장 현황{" "}
              <span className="text-xs font-normal text-slate-500">
                ({farmInfo.totalArea}평 / {(farmInfo.totalArea * 3.3058).toFixed(0)}㎡)
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {farmInfo.crops.map((crop) => {
              const calc = calculateGDDTiming(crop.plantDate, crop.bloomDate, crop.facilityType || "outdoor", crop);
              return (
                <div key={crop.id} className="p-5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-bold text-slate-900">{crop.cropName}</span>
                      <span className="text-xs px-2.5 py-1 rounded-full font-medium bg-emerald-100 text-emerald-800">{crop.growthStatus} 단계</span>
                    </div>
                    <span className="text-sm font-semibold text-slate-600">{crop.areaSize}평</span>
                  </div>

                  <div className="text-xs text-slate-500 space-y-1">
                    {crop.plantDate && <p>파종일: {crop.plantDate}</p>}
                    {crop.bloomDate && (
                      <p>
                        개화일: <strong className="text-emerald-700">{crop.bloomDate}</strong>
                      </p>
                    )}
                  </div>

                  {/* 적산온도 진행률 바 */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span>적산온도 목표 달성률</span>
                      <span className="text-emerald-600">
                        {calc.progressPercent}% (D-{calc.daysRemaining})
                      </span>
                    </div>
                    <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                      <div className="bg-emerald-500 h-full transition-all duration-500" style={{ width: `${calc.progressPercent}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 2. 스마트 영농일지 & 자동 가계부 정산 */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 일지 입력 폼 */}
          <div className="lg:col-span-1 bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
            <h2 className="text-xl font-bold text-slate-900">📝 영농일지 쓰기</h2>
            <form onSubmit={handleAddLog} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-600">대상 작물</label>
                <select value={logCrop} onChange={(e) => setLogCrop(e.target.value)} className="w-full mt-1 p-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500">
                  {farmInfo.crops.map((c) => (
                    <option key={c.id} value={c.cropName}>
                      {c.cropName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600">수행 작업 (예: 오늘 딸기꽃이 폈다)</label>
                <input type="text" placeholder="작업 내용 입력" value={logWork} onChange={(e) => setLogWork(e.target.value)} className="w-full mt-1 p-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500" />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-semibold text-slate-600">수입/지출</label>
                  <select value={logType} onChange={(e) => setLogType(e.target.value as "income" | "expense" | "none")} className="w-full mt-1 p-2.5 rounded-lg border border-slate-300 text-sm">
                    <option value="income">수입 (+)</option>
                    <option value="expense">지출 (-)</option>
                    <option value="none">일반 (0)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">금액 (원)</label>
                  <input type="number" placeholder="0" value={logAmount} onChange={(e) => setLogAmount(e.target.value)} className="w-full mt-1 p-2.5 rounded-lg border border-slate-300 text-sm" />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600">품목명</label>
                <input type="text" placeholder="예: 산딸기 판매, 비료 구매" value={logItem} onChange={(e) => setLogItem(e.target.value)} className="w-full mt-1 p-2.5 rounded-lg border border-slate-300 text-sm" />
              </div>

              <button type="submit" className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow transition">
                일지 및 정산 저장
              </button>
            </form>
          </div>

          {/* 자동 가계부 대시보드 및 내역 목록 */}
          <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-6">
            <h2 className="text-xl font-bold text-slate-900">💰 자동 가계부 정산 대시보드</h2>

            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100">
                <p className="text-xs text-emerald-600 font-medium">총 수입</p>
                <p className="text-lg font-extrabold text-emerald-700">+{totalIncome.toLocaleString()}원</p>
              </div>
              <div className="p-4 bg-rose-50 rounded-xl border border-rose-100">
                <p className="text-xs text-rose-600 font-medium">총 지출</p>
                <p className="text-lg font-extrabold text-rose-700">-{totalExpense.toLocaleString()}원</p>
              </div>
              <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
                <p className="text-xs text-blue-600 font-medium">현재 순이익</p>
                <p className="text-lg font-extrabold text-blue-700">{netProfit.toLocaleString()}원</p>
              </div>
            </div>

            {/* 정산 내역 테이블 */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="bg-slate-100 text-xs text-slate-700 uppercase">
                  <tr>
                    <th className="p-3">날짜</th>
                    <th className="p-3">작물</th>
                    <th className="p-3">품목명</th>
                    <th className="p-3 text-right">금액</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50">
                      <td className="p-3 text-xs text-slate-400">{log.date}</td>
                      <td className="p-3 font-medium text-slate-800">{log.cropName}</td>
                      <td className="p-3">{log.item}</td>
                      <td className={`p-3 text-right font-bold ${log.type === "income" ? "text-emerald-650 text-emerald-600" : log.type === "expense" ? "text-rose-600" : "text-slate-600"}`}>
                        {log.type === "income" ? "+" : log.type === "expense" ? "-" : ""}
                        {log.amount.toLocaleString()}원
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* 3. 단계별 핵심 농사 지원 (파종-생장-수확) */}
        <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-6">
          <h2 className="text-xl font-bold text-slate-900">🌱 3단계 프로세스 핵심 기능</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 rounded-xl border border-blue-100 bg-blue-50/30 space-y-2">
              <span className="text-xs font-bold px-2 py-1 bg-blue-100 text-blue-800 rounded">1. 파종 단계</span>
              <h3 className="font-bold text-slate-900">고소득 작물 추천 & 파종 시기</h3>
              <p className="text-xs text-slate-600">기후 데이터 기반 지금 심기 좋은 고수득 작물 추천 및 적정 파종 D-Day 알림</p>
            </div>

            <div className="p-5 rounded-xl border border-emerald-100 bg-emerald-50/30 space-y-2">
              <span className="text-xs font-bold px-2 py-1 bg-emerald-100 text-emerald-800 rounded">2. 생장 단계</span>
              <h3 className="font-bold text-slate-900">AI 병해충 스캐너 & 비료 계산기</h3>
              <p className="text-xs text-slate-600">잎 사진 1장으로 질병 판단 및 24절기별 적정 농약·비료 투입 시기 계산</p>
            </div>

            <div className="p-5 rounded-xl border border-amber-100 bg-amber-50/30 space-y-2">
              <span className="text-xs font-bold px-2 py-1 bg-amber-100 text-amber-800 rounded">3. 수확 단계</span>
              <h3 className="font-bold text-slate-900">수확 D-7 SMS 및 쇼핑몰 팝업 연동</h3>
              <p className="text-xs text-slate-600">적산온도 기준 수확 7일 전 단골 고객에게 수확 예약 문자 자동 전송 및 쇼핑몰 공지 연동</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
