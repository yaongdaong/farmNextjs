import React from "react";
import { Sprout, AlertTriangle } from "lucide-react";

interface HeaderProps {
  selectedSido: string;
  selectedSigungu: string;
  activeTab: "home" | "ai" | "solution";
  setActiveTab: (tab: "home" | "ai" | "solution") => void;
}

export default function Header({ selectedSido, selectedSigungu, activeTab, setActiveTab }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 shadow-sm">
      <div className="bg-amber-500 text-slate-950 px-4 py-1.5 text-xs font-bold flex items-center justify-between">
        <div className="max-w-6xl mx-auto w-full flex items-center justify-between">
          <span className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-950 animate-bounce" />
            <span>
              <strong>[기상 특보]</strong> {selectedSido} {selectedSigungu}: 내일 아침 최저 3℃ 예상! 서리 피해 방지 관수 및 부직포 피복 실시.
            </span>
          </span>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-white shadow-md">
              <Sprout className="w-6 h-6" />
            </div>
            <span className="text-2xl font-black text-slate-900 tracking-tight">
              농사<span className="text-emerald-600">하나</span>
            </span>
          </div>

          <nav className="flex gap-1 bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
            <button onClick={() => setActiveTab("home")} className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === "home" ? "bg-emerald-600 text-white shadow-md" : "text-slate-600 hover:text-slate-900"}`}>
              🏡 1. 홈 대시보드
            </button>
            <button onClick={() => setActiveTab("ai")} className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === "ai" ? "bg-emerald-600 text-white shadow-md" : "text-slate-600 hover:text-slate-900"}`}>
              🔬 2. AI 정밀 농사지원
            </button>
            <button onClick={() => setActiveTab("solution")} className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === "solution" ? "bg-emerald-600 text-white shadow-md" : "text-slate-600 hover:text-slate-900"}`}>
              🤝 3. 시세·보조금·커뮤니티
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
}
