"use client";

import React, { useMemo, useRef } from "react";
import {
  MapPin,
  Settings,
  Calendar,
  Wallet,
  Sun,
  Mic,
  Camera,
  Plus,
  Trash2,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { Crop, FarmLog, AccountItem } from "../types/farm";
import {
  WORK_CATEGORIES,
  GROWTH_STAGE_OPTIONS,
  INCOME_CATEGORY_OPTIONS,
  EXPENSE_CATEGORY_OPTIONS,
} from "../constants/farmData";

// 24절기 가이드 Props에서 재사용하는 타입
interface SolarTermGuide {
  term: string;
  name: string;
  summary: string;
  recommendation: string;
}

interface HomeTabProps {
  farmName: string;
  selectedSido: string;
  selectedSigungu: string;
  totalPyung: number;
  crops: Crop[];
  handleOpenFarmModal: () => void;
  netProfit: number;
  totalIncome: number;
  totalExpense: number;
  logs: FarmLog[];
  logDate: string;
  setLogDate: (date: string) => void;
  logCrop: string;
  setLogCrop: (crop: string) => void;
  logGrowthStage: string;
  setLogGrowthStage: (stage: string) => void;
  selectedTasks: string[];
  toggleTask: (task: string) => void;
  logContent: string;
  setLogContent: (content: string) => void;
  accountItems: AccountItem[];
  handleAddAccountItem: () => void;
  handleRemoveAccountItem: (id: string) => void;
  handleAccountItemChange: <K extends keyof AccountItem>(
    id: string,
    field: K,
    value: AccountItem[K]
  ) => void;
  handleAiVoiceInput: () => void;
  handleAiPhotoInput: (
    id: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => Promise<void>;
  handleSaveLog: (e: React.FormEvent) => void;
  incomeByCategory: Record<string, number>;
  expenseByCategory: Record<string, number>;
  guide: SolarTermGuide;
}

// 숫자 데이터가 null, undefined, NaN으로 들어오는 경우를 방어
const toSafeNumber = (value: unknown): number => {
  const numberValue = Number(value ?? 0);
  return Number.isFinite(numberValue) ? numberValue : 0;
};

const formatNumber = (value: unknown): string =>
  toSafeNumber(value).toLocaleString("ko-KR");

// 날짜가 유효하지 않은 기록은 정렬 시 뒤로 보냄
const getDateTimestamp = (date: unknown): number => {
  if (typeof date !== "string" || !date.trim()) return Number.NEGATIVE_INFINITY;
  const timestamp = new Date(date).getTime();
  return Number.isFinite(timestamp) ? timestamp : Number.NEGATIVE_INFINITY;
}
  export default function HomeTab({
    farmName,
    selectedSido,
    selectedSigungu,
    totalPyung,
    crops,
    handleOpenFarmModal,
    netProfit,
    totalIncome,
    totalExpense,
    logs,
    logDate,
    setLogDate,
    logCrop,
    setLogCrop,
    logGrowthStage,
    setLogGrowthStage,
    selectedTasks,
    toggleTask,
    logContent,
    setLogContent,
    accountItems,
    handleAddAccountItem,
    handleRemoveAccountItem,
    handleAccountItemChange,
    handleAiVoiceInput,
    handleAiPhotoInput,
    handleSaveLog,
    incomeByCategory,
    expenseByCategory,
    guide,
  }: HomeTabProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);

    // 최신 기록을 API 정렬 순서에 의존하지 않고 날짜 기준으로 계산
    const recentLog = useMemo(() => {
      if (!Array.isArray(logs) || logs.length === 0) return undefined;

      return [...logs].sort(
        (a, b) => getDateTimestamp(b.date) - getDateTimestamp(a.date)
      )[0];
    }, [logs]);

    const safeCrops = Array.isArray(crops) ? crops : [];
    const safeLogs = Array.isArray(logs) ? logs : [];
    const safeAccountItems = Array.isArray(accountItems) ? accountItems : [];
    const safeSelectedTasks = Array.isArray(selectedTasks) ? selectedTasks : [];
    const safeIncomeByCategory = incomeByCategory ?? {};
    const safeExpenseByCategory = expenseByCategory ?? {};

    const handleCameraBtnClick = () => {
      if (!fileInputRef.current) return;

      // 같은 사진을 다시 선택해도 onChange가 실행되도록 입력값 초기화
      fileInputRef.current.value = "";
      fileInputRef.current.click();
    };

    const handlePhotoChange = async (
      event: React.ChangeEvent<HTMLInputElement>
    ) => {
      const inputElement = event.currentTarget;
      try {
        await handleAiPhotoInput("new_log", event);
      } finally {
        // 업로드 성공/실패와 관계없이 동일 파일 재선택 가능
        inputElement.value = "";
      }
    };

    return (
      <div className="space-y-10">
        {/* 1. 내 농장 정보 카드 */}
        <section className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-6">
          <div className="flex justify-between items-center border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2 flex-wrap">
              <MapPin className="w-5 h-5 text-emerald-600" />
              <h2 className="text-xl font-bold text-slate-900">내 농장 정보</h2>
              <span className="text-xs bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full font-bold border border-emerald-200">
                {selectedSido || "지역 미등록"} {selectedSigungu} (총 {formatNumber(totalPyung)}평)
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-500 font-medium hidden sm:inline">
                {farmName || "농장명 미등록"}
              </span>
              <button
                type="button"
                onClick={handleOpenFarmModal}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5 text-emerald-600" /> 농장 정보 수정
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {safeCrops.length > 0 ? (
              safeCrops.map((crop) => {
                const currentGdd = toSafeNumber(crop.currentGdd);
                const targetGdd = toSafeNumber(crop.targetGdd);
                const gddProgress =
                  targetGdd > 0
                    ? Math.max(
                      0,
                      Math.min(100, Math.round((currentGdd / targetGdd) * 100))
                    )
                    : 0;

                return (
                  <div
                    key={crop.id}
                    className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 space-y-3"
                  >
                    <div className="flex justify-between items-center gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-base font-extrabold text-slate-900">
                          {crop.name || "작물명 미등록"}
                        </span>
                        <span className="text-[10px] bg-blue-50 text-blue-700 border border-blue-200 font-bold px-2 py-0.5 rounded-md">
                          {crop.facilityType === "노지" && "🏞️ 노지"}
                          {crop.facilityType === "비닐하우스" && "🏠 비닐하우스"}
                          {crop.facilityType === "유리온실" && "🏛️ 유리온실"}
                          {crop.facilityType === "스마트팜" && "🤖 스마트팜"}
                          {!crop.facilityType && "재배시설 미등록"}
                          {crop.facilityType &&
                            !["노지", "비닐하우스", "유리온실", "스마트팜"].includes(
                              crop.facilityType
                            ) && crop.facilityType}
                        </span>
                      </div>
                      <span className="text-xs bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full font-bold shrink-0">
                        {crop.stage || "생장 단계 미등록"}
                      </span>
                    </div>

                    <div className="text-xs text-slate-600 space-y-1">
                      <p>
                        🌱 재배 면적: <strong className="text-slate-800">{formatNumber(crop.area)}평</strong>
                      </p>
                      {crop.cultivationMethod === "DIRECT_SEEDING" ? (
                        <p>📅 파종/정식일: {crop.plantDate || "미등록"}</p>
                      ) : (
                        <>
                          <p>🌱 파종일: {crop.plantDate || "미등록"}</p>
                          <p>🌿 정식일: {crop.transplantDate || "미등록"}</p>
                        </>
                      )}
                      <p>🌸 개화 예상/확인일: {crop.bloomDate || "미등록"}</p>
                    </div>

                    <div className="space-y-1 pt-1">
                      <div className="flex justify-between text-[11px] font-bold gap-2">
                        <span className="text-slate-500">적산온도 목표 달성률</span>
                        <span className="text-emerald-700 text-right">
                          {gddProgress}% ({formatNumber(currentGdd)} / {formatNumber(targetGdd)} ℃)
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-emerald-500 h-full transition-all duration-500"
                          style={{ width: `${gddProgress}%` }}
                        />
                      </div>
                      {targetGdd <= 0 && (
                        <p className="text-[10px] text-amber-600">
                          적산온도 목표값이 등록되지 않았습니다.
                        </p>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="md:col-span-3 text-sm text-slate-500 text-center py-8 bg-slate-50 rounded-2xl border border-dashed border-slate-300">
                등록된 작물이 없습니다. 농장 정보를 수정하여 작물을 등록해 주세요.
              </div>
            )}
          </div>
        </section>

        {/* 2. 대시보드 요약 카드 */}
        <section className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-emerald-50/80 border border-emerald-200 rounded-3xl p-5 space-y-2 shadow-sm">
            <div className="text-xs font-bold text-emerald-900 flex justify-between">
              <span>🔬 AI 병해충 예보 지수</span>
              <span className="text-[10px] bg-slate-200 text-slate-600 font-extrabold px-2 py-0.5 rounded-full">
                예측 대기
              </span>
            </div>
            <p className="text-sm font-black text-emerald-950">
              병해충 예측 데이터가 없습니다.
            </p>
            <p className="text-[11px] text-emerald-800 leading-tight">
              병해충 예측 API가 연결되면 등록된 작물과 실제 농장 환경을 기준으로 예측 결과를 표시합니다.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-3xl p-5 space-y-2 shadow-sm">
            <div className="text-xs font-bold text-slate-500 flex justify-between">
              <span>최근 작업 기록</span>
              <Calendar className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="text-sm font-black text-slate-900">
              {recentLog
                ? `${recentLog.targetCrop || "작물 미지정"} ${(recentLog.selectedTasks ?? []).join(", ") || "작업 항목 미등록"}`
                : "등록된 작업 기록이 없습니다."}
            </p>
            <p className="text-[11px] text-slate-500">
              최근 영농일지 {safeLogs.length.toLocaleString("ko-KR")}건 등록
              {recentLog?.date ? ` · ${recentLog.date}` : ""}
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-3xl p-5 space-y-2 shadow-sm">
            <div className="text-xs font-bold text-slate-500 flex justify-between">
              <span>현재 경영 순이익</span>
              <Wallet className="w-4 h-4 text-emerald-600" />
            </div>
            <p
              className={`text-xl font-black ${toSafeNumber(netProfit) >= 0 ? "text-emerald-600" : "text-rose-600"}`}
            >
              {toSafeNumber(netProfit) >= 0 ? "+" : ""}
              {formatNumber(netProfit)} 원
            </p>
            <p className="text-[11px] text-slate-400">
              수입 +{formatNumber(totalIncome)}원 / 지출 -{formatNumber(totalExpense)}원
            </p>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-3xl p-5 space-y-2">
            <div className="text-xs font-bold text-blue-900 flex justify-between">
              <span>24절기 농사 가이드</span>
              <Sun className="w-4 h-4 text-blue-600" />
            </div>
            <p className="text-sm font-black text-blue-950">
              {guide?.term || "절기 정보 없음"} {guide?.name ? `- ${guide.name}` : ""}
            </p>
            <p className="text-[11px] text-blue-800">
              {guide?.recommendation || "등록된 농사 가이드가 없습니다."}
            </p>
          </div>
        </section>

        {/* 3. 영농일지 + 가계부 작성 폼 */}
        <section className="bg-white border border-emerald-300 rounded-3xl p-6 shadow-md space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                ✏️ 영농일지 & 가계부 실시간 즉시 작성
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                별도 버튼 클릭 없이 화면에서 바로 작성할 수 있습니다.
              </p>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleAiVoiceInput}
                className="px-3.5 py-2 bg-blue-50 text-blue-700 border border-blue-200 rounded-xl text-xs font-bold hover:bg-blue-100 transition flex items-center gap-1.5 cursor-pointer"
              >
                <Mic className="w-4 h-4" /> 음성 인식 자동입력
              </button>
              <button
                type="button"
                onClick={handleCameraBtnClick}
                className="px-3.5 py-2 bg-purple-50 text-purple-700 border border-purple-200 rounded-xl text-xs font-bold hover:bg-purple-100 transition flex items-center gap-1.5 cursor-pointer"
              >
                <Camera className="w-4 h-4" /> 사진 스캔 자동입력
              </button>
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                className="hidden"
                onChange={handlePhotoChange}
              />
            </div>
          </div>

          <form onSubmit={handleSaveLog} className="space-y-6 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1">작성 일자</label>
                <input
                  type="date"
                  value={logDate}
                  onChange={(e) => setLogDate(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">대상 작물 선택</label>
                <select
                  value={safeCrops.some((crop) => crop.name === logCrop) ? logCrop : ""}
                  onChange={(e) => setLogCrop(e.target.value)}
                  disabled={safeCrops.length === 0}
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-bold text-emerald-800 bg-white outline-none focus:ring-2 focus:ring-emerald-500 disabled:bg-slate-100 disabled:text-slate-400"
                >
                  {safeCrops.length > 0 ? (
                    safeCrops.map((crop) => (
                      <option key={crop.id} value={crop.name}>
                        {crop.name} ({formatNumber(crop.area)}평 - {crop.facilityType || "시설 미등록"})
                      </option>
                    ))
                  ) : (
                    <option value="">등록된 작물 없음</option>
                  )}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">현재 생장 단계 선택</label>
                <select
                  value={logGrowthStage}
                  onChange={(e) => setLogGrowthStage(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-xl bg-white font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">-- 현재 생장 단계 선택 --</option>
                  {GROWTH_STAGE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-3">
              <label className="block font-bold text-slate-700">작업 세부 항목 선택 (복수 선택 가능)</label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                {WORK_CATEGORIES.map((category) => (
                  <div key={category.id} className="space-y-2">
                    <div className="font-extrabold text-slate-800 text-[11px] border-b border-slate-200 pb-1">
                      {category.title}
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {category.tasks.map((task) => (
                        <label
                          key={task}
                          className="flex items-center gap-1.5 cursor-pointer text-slate-700 hover:text-slate-900 font-medium"
                        >
                          <input
                            type="checkbox"
                            checked={safeSelectedTasks.includes(task)}
                            onChange={() => toggleTask(task)}
                            className="accent-emerald-600 rounded w-3.5 h-3.5"
                          />
                          <span>{task}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">상세 작업 내용 및 메모</label>
              <textarea
                rows={3}
                placeholder="오늘 수행한 농작업 세부 내용이나 생육 상태를 입력하세요."
                value={logContent}
                onChange={(e) => setLogContent(e.target.value)}
                className="w-full p-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>

            {/* 가계부 다중 항목 추가 세부 섹션 */}
            <div className="bg-emerald-50/70 p-4 rounded-2xl border border-emerald-200 space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-bold text-emerald-900 text-xs">💰 가계부 정산 내역 (수입 및 지출 세부 분류)</span>
                <button
                  type="button"
                  onClick={handleAddAccountItem}
                  className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-[11px] flex items-center gap-1 shadow-sm transition cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> 항목 추가
                </button>
              </div>

              <div className="space-y-2.5">
                {safeAccountItems.length > 0 ? (
                  safeAccountItems.map((accountItem, index) => {
                    const incomeDefault = INCOME_CATEGORY_OPTIONS[0]?.value ?? "";
                    const expenseDefault = EXPENSE_CATEGORY_OPTIONS[0]?.value ?? "";

                    return (
                      <div
                        key={accountItem.id}
                        className="p-3 bg-white border border-emerald-100 rounded-xl space-y-2 shadow-sm"
                      >
                        <div className="flex justify-between items-center border-b border-slate-100 pb-1.5">
                          <span className="font-bold text-[11px] text-slate-700">항목 #{index + 1}</span>
                          <div className="flex items-center gap-4">
                            <div className="flex gap-3 text-[11px] font-bold flex-wrap">
                              <label className="flex items-center gap-1 cursor-pointer text-emerald-700">
                                <input
                                  type="radio"
                                  name={`calcType_${accountItem.id}`}
                                  checked={accountItem.calcType === "income"}
                                  onChange={() => handleAccountItemChange(accountItem.id, "calcType", "income")}
                                  className="accent-emerald-600"
                                />
                                수입 (+)
                              </label>
                              <label className="flex items-center gap-1 cursor-pointer text-rose-700">
                                <input
                                  type="radio"
                                  name={`calcType_${accountItem.id}`}
                                  checked={accountItem.calcType === "expense"}
                                  onChange={() => handleAccountItemChange(accountItem.id, "calcType", "expense")}
                                  className="accent-rose-600"
                                />
                                지출 (-)
                              </label>
                              <label className="flex items-center gap-1 cursor-pointer text-slate-600">
                                <input
                                  type="radio"
                                  name={`calcType_${accountItem.id}`}
                                  checked={accountItem.calcType === "none"}
                                  onChange={() => handleAccountItemChange(accountItem.id, "calcType", "none")}
                                />
                                해당없음
                              </label>
                            </div>

                            {safeAccountItems.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleRemoveAccountItem(accountItem.id)}
                                className="text-rose-500 hover:text-rose-700 transition cursor-pointer"
                                aria-label={`항목 ${index + 1} 삭제`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {accountItem.calcType !== "none" && (
                          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                            {accountItem.calcType === "income" ? (
                              <select
                                value={accountItem.category || incomeDefault}
                                onChange={(e) => handleAccountItemChange(accountItem.id, "category", e.target.value)}
                                className="p-2 border border-slate-200 rounded-lg outline-none text-xs font-semibold bg-emerald-50 text-emerald-900"
                              >
                                {INCOME_CATEGORY_OPTIONS.map((category) => (
                                  <option key={category.value} value={category.value}>
                                    {category.label}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <select
                                value={accountItem.category || expenseDefault}
                                onChange={(e) => handleAccountItemChange(accountItem.id, "category", e.target.value)}
                                className="p-2 border border-slate-200 rounded-lg outline-none text-xs font-semibold bg-rose-50 text-rose-900"
                              >
                                {EXPENSE_CATEGORY_OPTIONS.map((category) => (
                                  <option key={category.value} value={category.value}>
                                    {category.label}
                                  </option>
                                ))}
                              </select>
                            )}

                            <input
                              type="text"
                              placeholder="품목명"
                              value={accountItem.item ?? ""}
                              onChange={(e) => handleAccountItemChange(accountItem.id, "item", e.target.value)}
                              className="p-2 border border-slate-200 rounded-lg outline-none text-xs"
                            />
                            <input
                              type="text"
                              placeholder="수량 (예: 10kg, 50개)"
                              value={accountItem.quantity ?? ""}
                              onChange={(e) => handleAccountItemChange(accountItem.id, "quantity", e.target.value)}
                              className="p-2 border border-slate-200 rounded-lg outline-none text-xs"
                            />
                            <input
                              type="number"
                              min="0"
                              placeholder="금액 입력 (원)"
                              value={accountItem.amount ?? ""}
                              onChange={(e) => handleAccountItemChange(accountItem.id, "amount", e.target.value === "" ? 0 : Number(e.target.value))}
                              className="p-2 border border-slate-200 rounded-lg outline-none text-xs"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <p className="text-xs text-slate-500 text-center py-3">
                    가계부 항목이 없습니다. 항목 추가를 눌러 수입 또는 지출을 입력해 주세요.
                  </p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={safeCrops.length === 0}
              className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-extrabold rounded-xl shadow-md transition cursor-pointer"
            >
              {safeCrops.length === 0 ? "작물 등록 후 영농일지를 저장할 수 있습니다." : "영농일지 및 가계부 실시간 저장"}
            </button>
          </form>
        </section>

        {/* 4. 수입 & 지출 요약 */}
        <section className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3 gap-2 flex-wrap">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <ArrowUpRight className="w-5 h-5 text-emerald-600" /> 농업 수입 및 매출 요약
            </h2>
            <span className="text-xs font-black text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              총 수입액: {formatNumber(totalIncome)} 원
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            {INCOME_CATEGORY_OPTIONS.map((category) => (
              <div
                key={category.value}
                className="bg-emerald-50/50 border border-emerald-200 rounded-2xl p-3.5 space-y-1"
              >
                <div className="text-emerald-900 font-bold">{category.label}</div>
                <div className="text-emerald-950 font-black text-sm">
                  {formatNumber(safeIncomeByCategory[category.value])}원
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3 gap-2 flex-wrap">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <ArrowDownRight className="w-5 h-5 text-rose-600" /> 자재 구매 지출 및 경영비 요약
            </h2>
            <span className="text-xs font-black text-rose-600 bg-rose-50 px-3 py-1 rounded-full border border-rose-200">
              총 구매 지출액: {formatNumber(totalExpense)} 원
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 text-xs">
            {EXPENSE_CATEGORY_OPTIONS.map((category) => (
              <div
                key={category.value}
                className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-center space-y-1"
              >
                <div className="text-slate-500 font-bold">{category.label}</div>
                <div className="text-slate-900 font-black text-sm">
                  {formatNumber(safeExpenseByCategory[category.value])}원
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 5. 최근 영농일지 히스토리 */}
        <section className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
            📋 등록된 최근 영농일지 히스토리 ({safeLogs.length}건)
          </h2>

          <div className="space-y-3">
            {safeLogs.length > 0 ? (
              [...safeLogs]
                .sort((a, b) => getDateTimestamp(b.date) - getDateTimestamp(a.date))
                .map((log) => (
                  <div
                    key={log.id}
                    className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-2 text-xs"
                  >
                    <div className="flex justify-between items-center border-b border-slate-200/60 pb-2 gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-extrabold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                          {log.targetCrop || "작물 미지정"}
                        </span>
                        <span className="bg-slate-200 text-slate-700 font-bold px-2 py-0.5 rounded-full">
                          {log.growthStage || "생장 단계 미등록"}
                        </span>
                      </div>
                      <span className="text-slate-400 font-medium shrink-0">{log.date || "날짜 미등록"}</span>
                    </div>

                    <div className="flex justify-between items-start gap-4 flex-wrap">
                      <div className="space-y-1.5 min-w-0 flex-1">
                        <div className="flex gap-1 flex-wrap">
                          {(log.selectedTasks ?? []).map((task, index) => (
                            <span
                              key={`${log.id}-${task}-${index}`}
                              className="bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded font-semibold text-[11px]"
                            >
                              {task}
                            </span>
                          ))}
                        </div>
                        <p className="text-slate-800 font-medium whitespace-pre-wrap">
                          {log.memo || "작성된 메모가 없습니다."}
                        </p>
                      </div>

                      <div className="text-right shrink-0 space-y-1">
                        {(log.accountItems ?? []).map((accountItem) => (
                          <div key={accountItem.id} className="text-[11px]">
                            {accountItem.calcType === "income" && (
                              <span className="text-emerald-600 font-bold block">
                                [{accountItem.category || "수입"}] {accountItem.item || "품목 미입력"}{" "}
                                {accountItem.quantity && `(${accountItem.quantity})`}: +
                                {formatNumber(accountItem.amount)}원
                              </span>
                            )}
                            {accountItem.calcType === "expense" && (
                              <span className="text-rose-600 font-bold block">
                                [{accountItem.category || "지출"}] {accountItem.item || "품목 미입력"}{" "}
                                {accountItem.quantity && `(${accountItem.quantity})`}: -
                                {formatNumber(accountItem.amount)}원
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))
            ) : (
              <p className="text-sm text-slate-500 text-center py-8">
                등록된 영농일지가 없습니다. 첫 영농일지를 작성해 보세요.
              </p>
            )}
          </div>
        </section>
      </div>
    );
  }
