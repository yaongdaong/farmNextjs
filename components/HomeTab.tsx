"use client";
import React, { useRef } from "react";
import { MapPin, Settings, Calendar, Wallet, Sun, Mic, Camera, Plus, Trash2, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { Crop, FarmLog, AccountItem } from "../types/farm";
import { WORK_CATEGORIES, GROWTH_STAGE_OPTIONS, INCOME_CATEGORY_OPTIONS, EXPENSE_CATEGORY_OPTIONS } from "../constants/farmData";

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
  handleAccountItemChange: <K extends keyof AccountItem>(id: string, field: K, value: AccountItem[K]) => void;
  handleAiVoiceInput: () => void;
  handleAiPhotoInput: (id: string, e: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
  handleSaveLog: (e: React.FormEvent) => void;
  incomeByCategory: Record<string, number>;
  expenseByCategory: Record<string, number>;
  guide: {
    term: string;
    name: string;
    summary: string;
    recommendation: string;
  };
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
  // 💡 사진 스캔 버튼을 파일 인풋과 안전하게 연결하기 위한 ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCameraBtnClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-10">
      {/* 1. 내 농장 정보 카드 */}
      <section className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-6">
        <div className="flex justify-between items-center border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-emerald-600" />
            <h2 className="text-xl font-bold text-slate-900">내 농장 정보</h2>
            <span className="text-xs bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full font-bold border border-emerald-200">
              {selectedSido} {selectedSigungu} (총 {totalPyung.toLocaleString()}평)
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500 font-medium hidden sm:inline">{farmName}</span>
            <button onClick={handleOpenFarmModal} className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer">
              <Settings className="w-3.5 h-3.5 text-emerald-600" /> 농장 정보 수정
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {crops.map((crop) => {
            const gddProgress = Math.min(100, Math.round((crop.currentGdd / crop.targetGdd) * 100));
            return (
              <div key={crop.id} className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 space-y-3">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="text-base font-extrabold text-slate-900">{crop.name}</span>
                    <span className="text-[10px] bg-blue-50 text-blue-700 border border-blue-200 font-bold px-2 py-0.5 rounded-md">
                      {crop.facilityType === "노지" && "🏞️ 노지"}
                      {crop.facilityType === "비닐하우스" && "🏠 비닐하우스"}
                      {crop.facilityType === "유리온실" && "🏛️ 유리온실"}
                      {crop.facilityType === "스마트팜" && "🤖 스마트팜"}
                    </span>
                  </div>
                  <span className="text-xs bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full font-bold">{crop.stage}</span>
                </div>

                <div className="text-xs text-slate-600 space-y-1">
                  <p>
                    🌱 재배 면적: <strong className="text-slate-800">{crop.area.toLocaleString()}평</strong>
                  </p>
                  {crop.cultivationMethod === "DIRECT_SEEDING" ? (
                    <p>📅 파종/정식일: {crop.plantDate}</p>
                  ) : (
                    <>
                      <p>🌱 파종일: {crop.plantDate || "미등록"}</p>
                      <p>🌿 정식일: {crop.transplantDate || "미등록"}</p>
                    </>
                  )}
                  <p>🌸 개화 예상/확인일: {crop.bloomDate}</p>
                </div>

                <div className="space-y-1 pt-1">
                  <div className="flex justify-between text-[11px] font-bold">
                    <span className="text-slate-500">적산온도 목표 달성률</span>
                    <span className="text-emerald-700">
                      {gddProgress}% ({crop.currentGdd} / {crop.targetGdd} ℃)
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div className="bg-emerald-500 h-full transition-all duration-500" style={{ width: `${gddProgress}%` }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. 대시보드 요약 카드 */}
      <section className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-emerald-50/80 border border-emerald-200 rounded-3xl p-5 space-y-2 shadow-sm">
          <div className="text-xs font-bold text-emerald-900 flex justify-between">
            <span>🔬 AI 병해충 예보 지수</span>
            <span className="text-[10px] bg-emerald-200 text-emerald-900 font-extrabold px-2 py-0.5 rounded-full">관심</span>
          </div>
          <p className="text-sm font-black text-emerald-950">잎고라병·탄저병 주의</p>
          <p className="text-[11px] text-emerald-800 leading-tight">현재 습도 55% 조건 유지 중. 마늘 영양생장기 필수 예방 방제약 살포를 권장합니다.</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-5 space-y-2 shadow-sm">
          <div className="text-xs font-bold text-slate-500 flex justify-between">
            <span>최근 작업 기록</span>
            <Calendar className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-sm font-black text-slate-900">산딸기 1차 수확 완료</p>
          <p className="text-[11px] text-slate-500">최근 3일 내 총 2건의 일지 등록</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-5 space-y-2 shadow-sm">
          <div className="text-xs font-bold text-slate-500 flex justify-between">
            <span>현재 경영 순이익</span>
            <Wallet className="w-4 h-4 text-emerald-600" />
          </div>
          <p className={`text-xl font-black ${netProfit >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
            {netProfit >= 0 ? "+" : ""}
            {netProfit.toLocaleString()} 원
          </p>
          <p className="text-[11px] text-slate-400">
            수입 +{totalIncome.toLocaleString()}원 / 지출 -{totalExpense.toLocaleString()}원
          </p>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-3xl p-5 space-y-2">
          <div className="text-xs font-bold text-blue-900 flex justify-between">
            <span>24절기 농사 가이드</span>
            <Sun className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-sm font-black text-blue-950">
            {guide.term} - {guide.name}
          </p>
          <p className="text-[11px] text-blue-800">{guide.recommendation}</p>
        </div>
      </section>

      {/* 3. 영농일지 + 가계부 작성 폼 */}
      <section className="bg-white border border-emerald-300 rounded-3xl p-6 shadow-md space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">✏️ 영농일지 & 가계부 실시간 즉시 작성</h2>
            <p className="text-xs text-slate-500 mt-0.5">별도 버튼 클릭 없이 화면에서 바로 작성할 수 있습니다.</p>
          </div>

          <div className="flex gap-2">
            <button type="button" onClick={handleAiVoiceInput} className="px-3.5 py-2 bg-blue-50 text-blue-700 border border-blue-200 rounded-xl text-xs font-bold hover:bg-blue-100 transition flex items-center gap-1.5 cursor-pointer">
              <Mic className="w-4 h-4" /> 음성 인식 자동입력
            </button>

            {/* 💡 사진 스캔 버튼과 숨겨진 파일 인풋 연결 */}
            <button type="button" onClick={handleCameraBtnClick} className="px-3.5 py-2 bg-purple-50 text-purple-700 border border-purple-200 rounded-xl text-xs font-bold hover:bg-purple-100 transition flex items-center gap-1.5 cursor-pointer">
              <Camera className="w-4 h-4" /> 사진 스캔 자동입력
            </button>
            <input type="file" ref={fileInputRef} accept="image/*" className="hidden" onChange={(e) => handleAiPhotoInput("new_log", e)} />
          </div>
        </div>

        <form onSubmit={handleSaveLog} className="space-y-6 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1">작성 일자</label>
              <input type="date" value={logDate} onChange={(e) => setLogDate(e.target.value)} className="w-full p-2.5 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500" required />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">대상 작물 선택</label>
              <select value={logCrop} onChange={(e) => setLogCrop(e.target.value)} className="w-full p-2.5 border border-slate-200 rounded-xl font-bold text-emerald-800 bg-white outline-none focus:ring-2 focus:ring-emerald-500">
                {crops.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name} ({c.area}평 - {c.facilityType})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">현재 생장 단계 선택</label>
              <select value={logGrowthStage} onChange={(e) => setLogGrowthStage(e.target.value)} className="w-full p-2.5 border border-slate-200 rounded-xl bg-white font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500">
                <option value="">-- 현재 생장 단계 선택 --</option>
                {GROWTH_STAGE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-3">
            <label className="block font-bold text-slate-700">작업 세부 항목 선택 (복수 선택 가능)</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
              {WORK_CATEGORIES.map((cat) => (
                <div key={cat.id} className="space-y-2">
                  <div className="font-extrabold text-slate-800 text-[11px] border-b border-slate-200 pb-1">{cat.title}</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {cat.tasks.map((task) => (
                      <label key={task} className="flex items-center gap-1.5 cursor-pointer text-slate-700 hover:text-slate-900 font-medium">
                        <input type="checkbox" checked={selectedTasks.includes(task)} onChange={() => toggleTask(task)} className="accent-emerald-600 rounded w-3.5 h-3.5" />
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
            <textarea rows={3} placeholder="오늘 수행한 농작업 세부 내용이나 생육 상태를 입력하세요." value={logContent} onChange={(e) => setLogContent(e.target.value)} className="w-full p-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500" required />
          </div>

          {/* 가계부 다중 항목 추가 세부 섹션 */}
          <div className="bg-emerald-50/70 p-4 rounded-2xl border border-emerald-200 space-y-3">
            <div className="flex justify-between items-center">
              <span className="font-bold text-emerald-900 text-xs">💰 가계부 정산 내역 (수입 및 지출 세부 분류)</span>
              <button type="button" onClick={handleAddAccountItem} className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-[11px] flex items-center gap-1 shadow-sm transition cursor-pointer">
                <Plus className="w-3.5 h-3.5" /> 항목 추가
              </button>
            </div>

            <div className="space-y-2.5">
              {accountItems.map((accItem, idx) => (
                <div key={accItem.id} className="p-3 bg-white border border-emerald-100 rounded-xl space-y-2 shadow-sm">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-1.5">
                    <span className="font-bold text-[11px] text-slate-700">항목 #{idx + 1}</span>
                    <div className="flex items-center gap-4">
                      <div className="flex gap-3 text-[11px] font-bold">
                        <label className="flex items-center gap-1 cursor-pointer text-emerald-700">
                          <input type="radio" name={`calcType_${accItem.id}`} checked={accItem.calcType === "income"} onChange={() => handleAccountItemChange(accItem.id, "calcType", "income")} className="accent-emerald-600" /> 수입 (+)
                        </label>
                        <label className="flex items-center gap-1 cursor-pointer text-rose-700">
                          <input type="radio" name={`calcType_${accItem.id}`} checked={accItem.calcType === "expense"} onChange={() => handleAccountItemChange(accItem.id, "calcType", "expense")} className="accent-rose-600" /> 지출 (-)
                        </label>
                        <label className="flex items-center gap-1 cursor-pointer text-slate-600">
                          <input type="radio" name={`calcType_${accItem.id}`} checked={accItem.calcType === "none"} onChange={() => handleAccountItemChange(accItem.id, "calcType", "none")} /> 해당없음
                        </label>
                      </div>

                      {accountItems.length > 1 && (
                        <button type="button" onClick={() => handleRemoveAccountItem(accItem.id)} className="text-rose-500 hover:text-rose-700 transition cursor-pointer">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {accItem.calcType !== "none" && (
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                      {accItem.calcType === "income" ? (
                        <select value={accItem.category || "직거래/DTC"} onChange={(e) => handleAccountItemChange(accItem.id, "category", e.target.value)} className="p-2 border border-slate-200 rounded-lg outline-none text-xs font-semibold bg-emerald-50 text-emerald-900">
                          {INCOME_CATEGORY_OPTIONS.map((cat) => (
                            <option key={cat.value} value={cat.value}>
                              {cat.label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <select value={accItem.category || "포장재료비"} onChange={(e) => handleAccountItemChange(accItem.id, "category", e.target.value)} className="p-2 border border-slate-200 rounded-lg outline-none text-xs font-semibold bg-rose-50 text-rose-900">
                          {EXPENSE_CATEGORY_OPTIONS.map((cat) => (
                            <option key={cat.value} value={cat.value}>
                              {cat.label}
                            </option>
                          ))}
                        </select>
                      )}

                      <input type="text" placeholder="품목명 (예: 산딸기 판매 / 박스)" value={accItem.item} onChange={(e) => handleAccountItemChange(accItem.id, "item", e.target.value)} className="p-2 border border-slate-200 rounded-lg outline-none text-xs" />
                      <input type="text" placeholder="수량 (예: 10kg, 50개)" value={accItem.quantity} onChange={(e) => handleAccountItemChange(accItem.id, "quantity", e.target.value)} className="p-2 border border-slate-200 rounded-lg outline-none text-xs" />
                      <input type="number" placeholder="금액 입력 (원)" value={accItem.amount || ""} onChange={(e) => handleAccountItemChange(accItem.id, "amount", Number(e.target.value))} className="p-2 border border-slate-200 rounded-lg outline-none text-xs" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <button type="submit" className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl shadow-md transition cursor-pointer">
            영농일지 및 가계부 실시간 저장
          </button>
        </form>
      </section>

      {/* 수입 & 지출 요약 및 히스토리 섹션 */}
      <section className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <ArrowUpRight className="w-5 h-5 text-emerald-600" /> 농업 수입 및 매출 요약
          </h2>
          <span className="text-xs font-black text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">총 수입액: {totalIncome.toLocaleString()} 원</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <div className="bg-emerald-50/50 border border-emerald-200 rounded-2xl p-3.5 space-y-1">
            <div className="text-emerald-900 font-bold">🛒 직거래/DTC 매출</div>
            <div className="text-emerald-950 font-black text-sm">{(incomeByCategory["직거래/DTC"] || 0).toLocaleString()}원</div>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-1">
            <div className="text-slate-600 font-bold">📈 도매/유통사 출하</div>
            <div className="text-slate-900 font-black text-sm">{(incomeByCategory["도매출하"] || 0).toLocaleString()}원</div>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-1">
            <div className="text-slate-600 font-bold">🍓 가공/체험관광 (6차)</div>
            <div className="text-slate-900 font-black text-sm">{(incomeByCategory["가공/체험관광"] || 0).toLocaleString()}원</div>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-1">
            <div className="text-slate-600 font-bold">💰 정부 보조금/지원금</div>
            <div className="text-slate-900 font-black text-sm">{(incomeByCategory["정부보조금"] || 0).toLocaleString()}원</div>
          </div>
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <ArrowDownRight className="w-5 h-5 text-rose-600" /> 자재 구매 지출 및 경영비 요약
          </h2>
          <span className="text-xs font-black text-rose-600 bg-rose-50 px-3 py-1 rounded-full border border-rose-200">총 구매 지출액: {totalExpense.toLocaleString()} 원</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 text-xs">
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-center space-y-1">
            <div className="text-slate-500 font-bold">🌱 모종/씨앗</div>
            <div className="text-slate-900 font-black text-sm">{(expenseByCategory["모종/씨앗"] || 0).toLocaleString()}원</div>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-center space-y-1">
            <div className="text-slate-500 font-bold">🧪 비료/영양제</div>
            <div className="text-slate-900 font-black text-sm">{(expenseByCategory["비료/영양제"] || 0).toLocaleString()}원</div>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-center space-y-1">
            <div className="text-slate-500 font-bold">🚜 농약/방제비</div>
            <div className="text-slate-900 font-black text-sm">{(expenseByCategory["농약/방제비"] || 0).toLocaleString()}원</div>
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 text-center space-y-1">
            <div className="text-amber-800 font-bold">📦 포장재료비</div>
            <div className="text-amber-900 font-black text-sm">{(expenseByCategory["포장재료비"] || 0).toLocaleString()}원</div>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-center space-y-1">
            <div className="text-slate-500 font-bold">👨‍🌾 인건비</div>
            <div className="text-slate-900 font-black text-sm">{(expenseByCategory["인건비"] || 0).toLocaleString()}원</div>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-center space-y-1">
            <div className="text-slate-500 font-bold">🛠️ 기타자재</div>
            <div className="text-slate-900 font-black text-sm">{(expenseByCategory["기타자재"] || 0).toLocaleString()}원</div>
          </div>
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">📋 등록된 최근 영농일지 히스토리 ({logs.length}건)</h2>

        <div className="space-y-3">
          {logs.map((log) => (
            <div key={log.id} className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-2 text-xs">
              <div className="flex justify-between items-center border-b border-slate-200/60 pb-2">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">{log.targetCrop}</span>
                  <span className="bg-slate-200 text-slate-700 font-bold px-2 py-0.5 rounded-full">{log.growthStage}</span>
                </div>
                <span className="text-slate-400 font-medium">{log.date}</span>
              </div>

              <div className="flex justify-between items-start gap-4">
                <div className="space-y-1.5">
                  <div className="flex gap-1 flex-wrap">
                    {log.selectedTasks.map((t, idx) => (
                      <span key={idx} className="bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded font-semibold text-[11px]">
                        {t}
                      </span>
                    ))}
                  </div>
                  <p className="text-slate-800 font-medium">{log.memo}</p>
                </div>

                <div className="text-right shrink-0 space-y-1">
                  {log.accountItems.map((aItem) => (
                    <div key={aItem.id} className="text-[11px]">
                      {aItem.calcType === "income" && (
                        <span className="text-emerald-600 font-bold block">
                          [{aItem.category || "수입"}] {aItem.item} {aItem.quantity && `(${aItem.quantity})`}: +{aItem.amount.toLocaleString()}원
                        </span>
                      )}
                      {aItem.calcType === "expense" && (
                        <span className="text-rose-600 font-bold block">
                          [{aItem.category || "지출"}] {aItem.item} {aItem.quantity && `(${aItem.quantity})`}: -{aItem.amount.toLocaleString()}원
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
