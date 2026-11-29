"use client";

import React from "react";
import Link from "next/link";
import { Sprout, AlertTriangle, LogOut, LogIn } from "lucide-react";
import { useSession, signOut } from "next-auth/react";

interface HeaderProps {
  selectedSido: string;
  selectedSigungu: string;
  activeTab: "home" | "ai" | "solution";
  setActiveTab: (tab: "home" | "ai" | "solution") => void;
}

export default function Header({ selectedSido, selectedSigungu, activeTab, setActiveTab }: HeaderProps) {
  const { data: session, status } = useSession();

  const userName = session?.user?.name || session?.user?.email || "사용자";

  const handleLogout = async () => {
    await signOut({ redirectTo: "/login" });
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 shadow-sm">
      {/* 기상 특보 */}
      <div className="bg-amber-500 text-slate-950 px-4 py-1.5 text-xs font-bold">
        <div className="max-w-6xl mx-auto flex items-center">
          <span className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-950 animate-bounce" />
            <span>
              <strong>[기상 특보]</strong> {selectedSido} {selectedSigungu}: 내일 아침 최저 3℃ 예상! 서리 피해 방지 관수 및 부직포 피복 실시.
            </span>
          </span>
        </div>
      </div>

      <div className="w-full max-w-[1700px] mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* 로고 */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-white shadow-md">
              <Sprout className="w-6 h-6" />
            </div>

            <span className="text-2xl font-black text-slate-900 tracking-tight whitespace-nowrap">
              농사<span className="text-emerald-600">하나</span>
            </span>
          </div>

          {/* 메뉴 */}
          <nav className="flex shrink-0 flex-nowrap gap-1 bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
            <button onClick={() => setActiveTab("home")} className={`whitespace-nowrap px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === "home" ? "bg-emerald-600 text-white shadow-md" : "text-slate-600 hover:text-slate-900"}`}>
              🏡 1. 홈 대시보드
            </button>

            <button onClick={() => setActiveTab("ai")} className={`whitespace-nowrap px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === "ai" ? "bg-emerald-600 text-white shadow-md" : "text-slate-600 hover:text-slate-900"}`}>
              🔬 2. AI 정밀 농사지원
            </button>

            <button onClick={() => setActiveTab("solution")} className={`whitespace-nowrap px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === "solution" ? "bg-emerald-600 text-white shadow-md" : "text-slate-600 hover:text-slate-900"}`}>
              🤝 3. 시세·보조금·커뮤니티
            </button>
          </nav>

          {/* 로그인 상태 */}
          <div className="flex items-center gap-3 ">
            {status === "loading" ? (
              <span className="text-sm text-slate-500">로그인 확인 중...</span>
            ) : session?.user ? (
              <>
                <span className="text-sm font-bold text-slate-700">
                  <span className="text-emerald-600">{userName}</span>님 반갑습니다!
                </span>

                <button onClick={handleLogout} className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 text-white text-xs font-bold hover:bg-slate-700 transition">
                  <LogOut className="w-4 h-4" />
                  로그아웃
                </button>
              </>
            ) : (
              <Link href="/login" className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition">
                <LogIn className="w-4 h-4" />
                로그인
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
