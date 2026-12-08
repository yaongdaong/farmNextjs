import React from "react";
import { Settings, X } from "lucide-react";
import { Crop } from "../types/farm";
import { KOREA_SIDO, KOREA_SIGUNGU, FACILITY_TYPE_OPTIONS, GROWTH_STAGE_OPTIONS } from "../constants/farmData";

interface FarmModalProps {
  isOpen: boolean;
  onClose: () => void;
  farmName: string;
  setFarmName: (name: string) => void;
  selectedSido: string;
  setSelectedSido: (sido: string) => void;
  selectedSigungu: string;
  setSelectedSigungu: (sigungu: string) => void;
  editCrops: Crop[];
  setEditCrops: React.Dispatch<React.SetStateAction<Crop[]>>;
  handleEditCropChange: <K extends keyof Crop>(id: number, field: K, value: Crop[K]) => void;
  handleAddEditCrop: () => void;
  handleSaveFarm: (e: React.FormEvent) => void;
}

export default function FarmModal({ isOpen, onClose, farmName, setFarmName, selectedSido, setSelectedSido, selectedSigungu, setSelectedSigungu, editCrops, setEditCrops, handleEditCropChange, handleAddEditCrop, handleSaveFarm }: FarmModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-5 relative max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 cursor-pointer">
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
          <Settings className="w-5 h-5 text-emerald-600" />
          상세 농장 및 작물 정보 수정
        </h3>

        <form onSubmit={handleSaveFarm} className="space-y-5 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <div>
              <label className="block font-bold text-slate-700 mb-1">농장 이름</label>
              <input type="text" value={farmName} onChange={(e) => setFarmName(e.target.value)} className="w-full p-2.5 border border-slate-200 rounded-xl bg-white outline-none" required />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">위치 선택 (시/도)</label>
              <select
                value={selectedSido}
                onChange={(e) => {
                  setSelectedSido(e.target.value);
                  const sigunguList = KOREA_SIGUNGU[e.target.value] || [];
                  if (sigunguList.length > 0) {
                    setSelectedSigungu(sigunguList[0]);
                  }
                }}
                className="w-full p-2.5 border border-slate-200 rounded-xl bg-white font-semibold"
              >
                {KOREA_SIDO.map((sido) => (
                  <option key={sido} value={sido}>
                    {sido}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">위치 선택 (시/군/구)</label>
              <select value={selectedSigungu} onChange={(e) => setSelectedSigungu(e.target.value)} className="w-full p-2.5 border border-slate-200 rounded-xl bg-white font-semibold">
                {(KOREA_SIGUNGU[selectedSido] || []).map((sigungu) => (
                  <option key={sigungu} value={sigungu}>
                    {sigungu}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <label className="font-extrabold text-slate-800 text-sm">작물별 재배 설정 (평수, 시설유형, 생육단계, 일정)</label>
              <button type="button" onClick={handleAddEditCrop} className="px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold rounded-lg text-xs cursor-pointer">
                + 작물 추가
              </button>
            </div>

            <div className="space-y-3">
              {editCrops.map((c, idx) => (
                <div key={c.id} className="p-4 bg-emerald-50/40 border border-emerald-200/80 rounded-2xl space-y-3">
                  <div className="flex justify-between items-center font-bold text-slate-800 border-b border-emerald-100 pb-2">
                    <span>작물 #{idx + 1}</span>
                    <button type="button" onClick={() => setEditCrops((prev) => prev.filter((item) => item.id !== c.id))} className="text-rose-600 hover:underline text-[11px] cursor-pointer">
                      삭제
                    </button>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    <div>
                      <label className="block text-[10px] text-slate-500 font-bold mb-0.5">작물명</label>
                      <input type="text" value={c.name} onChange={(e) => handleEditCropChange(c.id, "name", e.target.value)} className="w-full p-2 border rounded-lg bg-white" required />
                    </div>

                    <div>
                      <label className="block text-[10px] text-slate-500 font-bold mb-0.5">품종</label>
                      <input type="text" value={c.variety ?? ""} onChange={(e) => handleEditCropChange(c.id, "variety", e.target.value)} placeholder="예: 대추방울토마토" className="w-full p-2 border rounded-lg bg-white" />
                    </div>

                    <div>
                      <label className="block text-[10px] text-slate-500 font-bold mb-0.5">재배면적(평)</label>
                      <input type="number" min="0" value={c.area} onChange={(e) => handleEditCropChange(c.id, "area", Number(e.target.value))} className="w-full p-2 border rounded-lg bg-white" required />
                    </div>

                    <div>
                      <label className="block text-[10px] text-slate-500 font-bold mb-0.5">재식 밀도(주/㎡)</label>
                      <input type="number" min="0" step="0.1" value={c.plantingDensity ?? ""} onChange={(e) => handleEditCropChange(c.id, "plantingDensity", e.target.value === "" ? null : Number(e.target.value))} placeholder="예: 3.5" className="w-full p-2 border rounded-lg bg-white" />
                    </div>

                    <div>
                      <label className="block text-[10px] text-slate-500 font-bold mb-0.5">시설 유형</label>
                      <select value={c.facilityType} onChange={(e) => handleEditCropChange(c.id, "facilityType", e.target.value)} className="w-full p-2 border rounded-lg bg-white font-semibold text-slate-800">
                        {FACILITY_TYPE_OPTIONS.map((fOpt) => (
                          <option key={fOpt.value} value={fOpt.value}>
                            {fOpt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] text-slate-500 font-bold mb-0.5">생육 단계</label>
                      <select value={c.stage} onChange={(e) => handleEditCropChange(c.id, "stage", e.target.value)} className="w-full p-2 border rounded-lg bg-white font-semibold">
                        {GROWTH_STAGE_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.value}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* 재배 방식 */}
                    <div>
                      <label className="block text-[10px] text-slate-500 font-bold mb-0.5">재배 방식</label>
                      <select value={c.cultivationMethod} onChange={(e) => handleEditCropChange(c.id, "cultivationMethod", e.target.value as Crop["cultivationMethod"])} className="w-full p-2 border rounded-lg bg-white font-semibold">
                        <option value="DIRECT_SEEDING">직파 재배</option>
                        <option value="TRANSPLANTING">육묘 후 정식</option>
                      </select>
                    </div>

                    {/* 파종일 */}
                    <div>
                      <label className="block text-[10px] text-slate-500 font-bold mb-0.5">파종일</label>
                      <input type="date" value={c.plantDate || ""} onChange={(e) => handleEditCropChange(c.id, "plantDate", e.target.value)} className="w-full p-2 border rounded-lg bg-white" />
                    </div>

                    {/* 정식일 */}
                    {c.cultivationMethod === "TRANSPLANTING" && (
                      <div>
                        <label className="block text-[10px] text-slate-500 font-bold mb-0.5">정식일</label>
                        <input type="date" value={c.transplantDate || ""} onChange={(e) => handleEditCropChange(c.id, "transplantDate", e.target.value)} className="w-full p-2 border rounded-lg bg-white" />
                      </div>
                    )}

                    {/* 개화일 */}
                    <div>
                      <label className="block text-[10px] text-slate-500 font-bold mb-0.5">개화일</label>
                      <input type="date" value={c.bloomDate || ""} onChange={(e) => handleEditCropChange(c.id, "bloomDate", e.target.value)} className="w-full p-2 border rounded-lg bg-white" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-100 rounded-xl font-bold text-slate-600 cursor-pointer">
              취소
            </button>
            <button type="submit" className="px-5 py-2 bg-emerald-600 text-white font-extrabold rounded-xl shadow hover:bg-emerald-700 cursor-pointer">
              저장하기
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
