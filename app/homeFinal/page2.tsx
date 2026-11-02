"use client";

import React, { useState } from "react";
import { Sprout, Calendar, Sparkles, Mic, Camera, TrendingUp, TrendingDown, Wallet, AlertTriangle, Sun, MapPin, Send, Building2, Settings, X, Plus, Trash2, MessageSquare, PieChart, ArrowUpRight, ArrowDownRight, CloudLightning, BarChart3, BellRing } from "lucide-react";

const KOREA_SIDO = ["경상북도", "경상남도", "경기도", "강원특별자치도", "충청북도", "충청남도", "전라북도", "전라남도", "제주특별자치도"];
const KOREA_SIGUNGU: Record<string, string[]> = {
  경상북도: ["의성군", "안동시", "포항시", "경주시", "김천시", "구미시", "영주시", "영천시", "상주시", "문경시", "경산시", "군위군", "청송군", "영양군", "영덕군", "청도군", "고령군", "성주군", "칠곡군", "예천군", "봉화군", "울진군", "울릉군"],
  경상남도: ["창원시", "진주시", "통영시", "사천시", "김해시", "밀양시", "거제시", "양산시", "의령군", "함안군", "창녕군", "고성군", "남해군", "하동군", "산청군", "함양군", "거창군", "합천군"],
  경기도: ["수원시", "성남시", "고양시", "용인시", "부천시", "안산시", "남양주시", "안성시", "포천시", "양평군", "여주시"],
};

const FACILITY_TYPE_OPTIONS = [
  { value: "노지", label: "🏞️ 노지" },
  { value: "비닐하우스", label: "🏠 비닐하우스" },
  { value: "유리온실", label: "🏛️ 유리온실" },
  { value: "스마트팜", label: "🤖 스마트팜" },
];

// 지출 자재 세부 카테고리
const EXPENSE_CATEGORY_OPTIONS = [
  { value: "모종/씨앗", label: "🌱 모종/씨앗" },
  { value: "비료/영양제", label: "🧪 비료/영양제" },
  { value: "농약/방제비", label: "🚜 농약/방제비" },
  { value: "포장재료비", label: "📦 포장재료비" },
  { value: "인건비", label: "👨‍🌾 인건비" },
  { value: "기타자재", label: "🛠️ 기타자재" },
];

// 수입 항목 세부 카테고리
const INCOME_CATEGORY_OPTIONS = [
  { value: "직거래/DTC", label: "🛒 농산물 직접 판매 (직거래/DTC)" },
  { value: "도매출하", label: "📈 도매 및 유통사 출하" },
  { value: "가공/체험관광", label: "🍓 가공 및 체험 관광 (6차 산업)" },
  { value: "정부보조금", label: "💰 정부 보조금 및 지원금 (영업외)" },
];

const WORK_CATEGORIES = [
  {
    id: "env",
    title: "🌱 1. 토양 및 재배 환경 조성 (시작 단계)",
    tasks: ["경운(땅갈기)/정지", "시비(밑거름 주기)", "멀칭", "유인줄/지주대 설치"],
  },
  {
    id: "growth",
    title: "🌿 2. 생육 관리 및 전지 (성장 단계)",
    tasks: ["파종(씨뿌리기)", "모종 심기(정식)", "물주기(관수)", "비료/영양제 살포", "농약방제/병해충 관리", "제초(풀뽑기)", "가식/이식", "보식/솎아내기(적묘)", "순지르기(적심)/곁순 제거", "적화(꽃솎기)/적과(열매솎기)", "유인"],
  },
  {
    id: "facility",
    title: "⚙️ 3. 시설 및 농기계 관리",
    tasks: ["시설 점검(하우스 개폐기, 관수시설 등)", "농기계 정비(예초기, 관리기, 트랙터 등)"],
  },
  {
    id: "harvest",
    title: "🎯 4. 수확 및 수확 이후 단계",
    tasks: ["수확", "잔재물 정리/포장 정비", "선별/포장", "출하"],
  },
] as const;

const GROWTH_STAGE_OPTIONS = [
  { value: "육묘", label: "🌱 1. 육묘 및 묘종기 (정식 전)" },
  { value: "정식/활착", label: "🪵 2. 정식 및 활착기" },
  { value: "영양생장", label: "🌿 3. 영양 생장기" },
  { value: "개화", label: "🌸 4. 개화기" },
  { value: "착과/비대", label: "🍅 5. 착과 및 비대기" },
  { value: "성숙/수확", label: "🎯 6. 성숙 및 수확기" },
  { value: "수확후관리", label: "🧹 7. 수확 후 관리기" },
];

interface CropItem {
  id: string;
  name: string;
  area: number;
  stage: string;
  facilityType: "노지" | "비닐하우스" | "유리온실" | "스마트팜";
  plantDate: string;
  bloomDate: string;
  currentGDD: number;
  targetGDD: number;
}

interface AccountItem {
  id: string;
  calcType: "income" | "expense" | "none";
  category?: string;
  item: string;
  quantity: string;
  amount: number;
}

interface LogEntry {
  id: string;
  date: string;
  targetCrop: string;
  growthStage: string;
  selectedTasks: string[];
  content: string;
  accountItems: AccountItem[];
}

interface CommunityPost {
  id: string;
  category: string;
  author: string;
  title: string;
  desc: string;
}

export default function HomeFinalPage() {
  const [activeTab, setActiveTab] = useState<"home" | "ai" | "solution">("home");

  const [farmName, setFarmName] = useState("의성 황금 들녘 농장");
  const [selectedSido, setSelectedSido] = useState("경상북도");
  const [selectedSigungu, setSelectedSigungu] = useState("의성군");

  const [isFarmModalOpen, setIsFarmModalOpen] = useState(false);

  const [crops, setCrops] = useState<CropItem[]>([
    {
      id: "1",
      name: "산딸기",
      area: 1500,
      stage: "성숙/수확",
      facilityType: "노지",
      plantDate: "2026-03-01",
      bloomDate: "2026-04-15",
      currentGDD: 1120,
      targetGDD: 1200,
    },
    {
      id: "2",
      name: "한지형 마늘",
      area: 1200,
      stage: "영양생장",
      facilityType: "노지",
      plantDate: "2025-10-15",
      bloomDate: "2026-05-10",
      currentGDD: 680,
      targetGDD: 1500,
    },
    {
      id: "3",
      name: "청양고추",
      area: 800,
      stage: "정식/활착",
      facilityType: "비닐하우스",
      plantDate: "2026-04-20",
      bloomDate: "2026-05-25",
      currentGDD: 320,
      targetGDD: 1800,
    },
  ]);

  const [editCrops, setEditCrops] = useState<CropItem[]>([]);

  const handleOpenFarmModal = () => {
    setEditCrops(JSON.parse(JSON.stringify(crops)));
    setIsFarmModalOpen(true);
  };

  const handleAddEditCrop = () => {
    const newCrop: CropItem = {
      id: Date.now().toString(),
      name: "",
      area: 0,
      stage: "영양생장",
      facilityType: "노지",
      plantDate: new Date().toISOString().split("T")[0],
      bloomDate: new Date().toISOString().split("T")[0],
      currentGDD: 0,
      targetGDD: 1000,
    };
    setEditCrops([...editCrops, newCrop]);
  };

  const handleEditCropChange = <K extends keyof CropItem>(id: string, field: K, value: CropItem[K]) => {
    setEditCrops(editCrops.map((c) => (c.id === id ? { ...c, [field]: value } : c)));
  };

  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: "1",
      date: "2026-10-24",
      targetCrop: "산딸기",
      growthStage: "성숙/수확",
      selectedTasks: ["수확", "선별/포장", "출하"],
      content: "산딸기 1차 직거래 수확 진행. 당도 14Brix 이상으로 품질 우수함.",
      accountItems: [
        { id: "101", calcType: "income", category: "직거래/DTC", item: "산딸기 직거래 수확 판매", quantity: "10kg", amount: 220000 },
        { id: "102", calcType: "expense", category: "포장재료비", item: "택배 포장 박스", quantity: "50개", amount: 45000 },
      ],
    },
    {
      id: "2",
      date: "2026-10-22",
      targetCrop: "한지형 마늘",
      growthStage: "영양생장",
      selectedTasks: ["농약방제/병해충 관리", "비료/영양제 살포"],
      content: "잎고라병 예방을 위한 방제약 살포 및 영양제 관수 작업 완료.",
      accountItems: [
        { id: "201", calcType: "expense", category: "농약/방제비", item: "다이센M-45 수화제", quantity: "2봉", amount: 20000 },
        { id: "202", calcType: "expense", category: "비료/영양제", item: "4종 복합 영양제", quantity: "1병", amount: 15000 },
      ],
    },
  ]);

  const [logDate, setLogDate] = useState(new Date().toISOString().split("T")[0]);
  const [logCrop, setLogCrop] = useState("산딸기");
  const [logGrowthStage, setLogGrowthStage] = useState("성숙/수확");
  const [selectedTasks, setSelectedTasks] = useState<string[]>(["수확"]);
  const [logContent, setLogContent] = useState("");

  const [accountItems, setAccountItems] = useState<AccountItem[]>([{ id: "1", calcType: "income", category: "직거래/DTC", item: "", quantity: "", amount: 0 }]);

  const handleAddAccountItem = () => {
    const newItem: AccountItem = {
      id: Date.now().toString(),
      calcType: "income",
      category: "직거래/DTC",
      item: "",
      quantity: "",
      amount: 0,
    };
    setAccountItems([...accountItems, newItem]);
  };

  const handleRemoveAccountItem = (id: string) => {
    if (accountItems.length === 1) {
      alert("최소 1개의 가계부 항목은 유지되어야 합니다.");
      return;
    }
    setAccountItems(accountItems.filter((item) => item.id !== id));
  };

  const handleAccountItemChange = <K extends keyof AccountItem>(id: string, field: K, value: AccountItem[K]) => {
    setAccountItems(accountItems.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
  };

  const [scannerResult, setScannerResult] = useState<boolean>(false);
  const [fertArea, setFertArea] = useState<number>(1200);

  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>([
    {
      id: "1",
      category: "농기계 대여",
      author: "안계면 이이장님",
      title: "승용 마늘 이식기 이틀간 빌려드립니다.",
      desc: "일 3만원 / 세척 후 반납 조건",
    },
    {
      id: "2",
      category: "일손 품앗이",
      author: "비안면 김농가",
      title: "다음 주 목요일 산딸기 수확 품앗이 구합니다 (3명)",
      desc: "다음 달 마늘 수확 때 품앗이 맞춰드립니다.",
    },
  ]);

  const totalPyung = crops.reduce((acc, curr) => acc + (curr.area || 0), 0);

  const totalIncome = logs.reduce((acc, log) => {
    return acc + log.accountItems.filter((i) => i.calcType === "income").reduce((iAcc, cur) => iAcc + (cur.amount || 0), 0);
  }, 0);

  const totalExpense = logs.reduce((acc, log) => {
    return acc + log.accountItems.filter((i) => i.calcType === "expense").reduce((iAcc, cur) => iAcc + (cur.amount || 0), 0);
  }, 0);

  const netProfit = totalIncome - totalExpense;

  const expenseByCategory = {
    "모종/씨앗": 0,
    "비료/영양제": 0,
    "농약/방제비": 0,
    포장재료비: 0,
    인건비: 0,
    기타자재: 0,
  };

  const incomeByCategory = {
    "직거래/DTC": 0,
    도매출하: 0,
    "가공/체험관광": 0,
    정부보조금: 0,
  };

  logs.forEach((log) => {
    log.accountItems.forEach((item) => {
      if (item.calcType === "expense" && item.category && item.category in expenseByCategory) {
        expenseByCategory[item.category as keyof typeof expenseByCategory] += item.amount || 0;
      }
      if (item.calcType === "income" && item.category && item.category in incomeByCategory) {
        incomeByCategory[item.category as keyof typeof incomeByCategory] += item.amount || 0;
      }
    });
  });

  const toggleTask = (task: string) => {
    if (selectedTasks.includes(task)) {
      setSelectedTasks(selectedTasks.filter((t) => t !== task));
    } else {
      setSelectedTasks([...selectedTasks, task]);
    }
  };

  const handleAiVoiceInput = () => {
    setLogCrop("한지형 마늘");
    setLogGrowthStage("영양생장");
    setSelectedTasks(["시비(밑거름 주기)", "농약방제/병해충 관리"]);
    setLogContent("음성 입력 감지: 오늘 한지형 마늘 밭에 영양제 공급하고 잎고라병 예방 방제 약제를 살포했습니다.");
    setAccountItems([
      { id: "v1", calcType: "expense", category: "농약/방제비", item: "마늘 방제약", quantity: "1병", amount: 20000 },
      { id: "v2", calcType: "expense", category: "비료/영양제", item: "4종 복합 비료", quantity: "2포", amount: 25000 },
    ]);
    alert("🎤 AI 음성 분석 완료! 다중 가계부 항목 및 세부 자재 카테고리가 자동으로 생성되었습니다.");
  };

  const handleAiPhotoInput = () => {
    setLogCrop("산딸기");
    setLogGrowthStage("성숙/수확");
    setSelectedTasks(["수확", "선별/포장", "출하"]);
    setLogContent("사진 분석 감지: 산딸기 착색도 95% 이상으로 최상급 수확 상태 확인. 직거래 택배 포장 완료.");
    setAccountItems([
      { id: "p1", calcType: "income", category: "직거래/DTC", item: "산딸기 직거래 수확 판매", quantity: "15kg", amount: 330000 },
      { id: "p2", calcType: "expense", category: "포장재료비", item: "직거래 택배 박스 구매", quantity: "20개", amount: 20000 },
    ]);
    alert("📸 AI 사진 분석 완료! 수입 및 관련 자재 지출 내역이 자동 생성되었습니다.");
  };

  const handleSaveLog = (e: React.FormEvent) => {
    e.preventDefault();
    const newEntry: LogEntry = {
      id: Date.now().toString(),
      date: logDate,
      targetCrop: logCrop,
      growthStage: logGrowthStage,
      selectedTasks,
      content: logContent,
      accountItems: accountItems.filter((i) => i.calcType !== "none" && i.item.trim() !== ""),
    };

    setLogs([newEntry, ...logs]);
    setLogContent("");
    setAccountItems([{ id: Date.now().toString(), calcType: "income", category: "직거래/DTC", item: "", quantity: "", amount: 0 }]);
    alert("영농일지와 가계부 내역이 실시간으로 저장되었습니다!");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans pb-16">
      {/* HEADER & TOP NAVIGATION */}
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

      {/* MAIN CONTAINER */}
      <main className="max-w-6xl mx-auto px-4 py-8 space-y-10">
        {/* TAB 1: 홈 대시보드 */}
        {activeTab === "home" && (
          <div className="space-y-10">
            {/* 1. 내 농장 정보 카드 */}
            <section className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-6">
              <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-emerald-600" />
                  <h2 className="text-xl font-bold text-slate-900">1. 내 농장 정보</h2>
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
                  const gddProgress = Math.min(100, Math.round((crop.currentGDD / crop.targetGDD) * 100));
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
                        <p>📅 파종/정식일: {crop.plantDate}</p>
                        <p>🌸 개화 예상/확인일: {crop.bloomDate}</p>
                      </div>

                      <div className="space-y-1 pt-1">
                        <div className="flex justify-between text-[11px] font-bold">
                          <span className="text-slate-500">적산온도 목표 달성률</span>
                          <span className="text-emerald-700">
                            {gddProgress}% ({crop.currentGDD} / {crop.targetGDD} ℃)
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
                <p className="text-sm font-black text-blue-950">상강(霜降) - 수확기 관리</p>
                <p className="text-[11px] text-blue-800">마늘 추비 살포 및 월동 준비 사전 점검 권장</p>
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
                  <button type="button" onClick={handleAiPhotoInput} className="px-3.5 py-2 bg-purple-50 text-purple-700 border border-purple-200 rounded-xl text-xs font-bold hover:bg-purple-100 transition flex items-center gap-1.5 cursor-pointer">
                    <Camera className="w-4 h-4" /> 사진 스캔 자동입력
                  </button>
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

            {/* 농업 수입 항목별 요약 카드 */}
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
                  <div className="text-emerald-950 font-black text-sm">{incomeByCategory["직거래/DTC"].toLocaleString()}원</div>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-1">
                  <div className="text-slate-600 font-bold">📈 도매/유통사 출하</div>
                  <div className="text-slate-900 font-black text-sm">{incomeByCategory["도매출하"].toLocaleString()}원</div>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-1">
                  <div className="text-slate-600 font-bold">🍓 가공/체험관광 (6차)</div>
                  <div className="text-slate-900 font-black text-sm">{incomeByCategory["가공/체험관광"].toLocaleString()}원</div>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-1">
                  <div className="text-slate-600 font-bold">💰 정부 보조금/지원금</div>
                  <div className="text-slate-900 font-black text-sm">{incomeByCategory["정부보조금"].toLocaleString()}원</div>
                </div>
              </div>
            </section>

            {/* 자재 구매 지출 및 경영비 요약 카드 */}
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
                  <div className="text-slate-900 font-black text-sm">{expenseByCategory["모종/씨앗"].toLocaleString()}원</div>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-center space-y-1">
                  <div className="text-slate-500 font-bold">🧪 비료/영양제</div>
                  <div className="text-slate-900 font-black text-sm">{expenseByCategory["비료/영양제"].toLocaleString()}원</div>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-center space-y-1">
                  <div className="text-slate-500 font-bold">🚜 농약/방제비</div>
                  <div className="text-slate-900 font-black text-sm">{expenseByCategory["농약/방제비"].toLocaleString()}원</div>
                </div>

                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 text-center space-y-1">
                  <div className="text-amber-800 font-bold">📦 포장재료비</div>
                  <div className="text-amber-900 font-black text-sm">{expenseByCategory["포장재료비"].toLocaleString()}원</div>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-center space-y-1">
                  <div className="text-slate-500 font-bold">👨‍🌾 인건비</div>
                  <div className="text-slate-900 font-black text-sm">{expenseByCategory["인건비"].toLocaleString()}원</div>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-center space-y-1">
                  <div className="text-slate-500 font-bold">🛠️ 기타자재</div>
                  <div className="text-slate-900 font-black text-sm">{expenseByCategory["기타자재"].toLocaleString()}원</div>
                </div>
              </div>
            </section>

            {/* 영농일지 히스토리 */}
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
                        <p className="text-slate-800 font-medium">{log.content}</p>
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
        )}

        {/* ============================================================== */}
        {/* TAB 2: AI 정밀 농사지원 (신규 추천 기능 2가지 추가 완료)       */}
        {/* ============================================================== */}
        {activeTab === "ai" && (
          <div className="space-y-10">
            {/* [신규 1] 기상 재해 사전 예보 스마트 알림 */}
            <section className="bg-gradient-to-r from-amber-500/10 via-rose-500/5 to-amber-500/10 border-2 border-amber-400 rounded-3xl p-6 shadow-sm space-y-5">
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
                <div className="bg-white/90 backdrop-blur p-4 rounded-2xl border border-amber-200 space-y-2 shadow-sm">
                  <div className="flex justify-between items-center text-amber-900 font-extrabold">
                    <span>❄️ 내일 새벽 서리·냉해 특보</span>
                    <span className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">최저 1.8℃</span>
                  </div>
                  <p className="text-slate-700 leading-relaxed">
                    <strong>한지형 마늘 / 고추 모종:</strong> 저온 피해 가능성 85%. 오늘 저녁 미세살수 관수 또는 부직포 피복 처리를 권장합니다.
                  </p>
                </div>

                <div className="bg-white/90 backdrop-blur p-4 rounded-2xl border border-blue-200 space-y-2 shadow-sm">
                  <div className="flex justify-between items-center text-blue-900 font-extrabold">
                    <span>💨 모레 강풍 예보 (최대 14m/s)</span>
                    <span className="text-[10px] bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">시설 점검</span>
                  </div>
                  <p className="text-slate-700 leading-relaxed">
                    <strong>비닐하우스 (청양고추):</strong> 하우스 개폐기 고정 상태 확인 및 측창 밀폐 처리로 하우스 펄럭임 및 파손을 예방하세요.
                  </p>
                </div>

                <div className="bg-white/90 backdrop-blur p-4 rounded-2xl border border-emerald-200 space-y-2 shadow-sm">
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

            {/* [신규 2] AI 출하 적기 및 최고가 시세 예측 */}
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
        )}

        {/* TAB 3: 확장 솔루션 */}
        {activeTab === "solution" && (
          <div className="space-y-10">
            <div className="border-b border-slate-200 pb-3">
              <h2 className="text-2xl font-black text-slate-900">확장 솔루션 (시세·보조금·커뮤니티)</h2>
              <p className="text-xs text-slate-500 mt-1">실시간 농산물 도매 시세, 맞춤형 농업 보조금 정보, 이웃 농가 품앗이/농기계 공유판입니다.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                    <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-emerald-600" /> 실시간 도매 시세 (aT)
                    </h3>
                    <span className="text-[10px] text-slate-400">전국 도매시장 평균</span>
                  </div>

                  <div className="space-y-2.5 text-xs">
                    <div className="p-3 bg-slate-50 rounded-2xl flex justify-between items-center">
                      <div>
                        <div className="font-extrabold text-slate-800">산딸기 (1kg 상품)</div>
                        <div className="text-[10px] text-slate-400">직거래 권장가: 22,000원</div>
                      </div>
                      <div className="text-right">
                        <div className="font-black text-emerald-600">18,500 원</div>
                        <div className="text-[10px] text-emerald-600 font-bold">▲ 5.2%</div>
                      </div>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-2xl flex justify-between items-center">
                      <div>
                        <div className="font-extrabold text-slate-800">한지형 마늘 (1kg)</div>
                        <div className="text-[10px] text-slate-400">직거래 권장가: 8,500원</div>
                      </div>
                      <div className="text-right">
                        <div className="font-black text-rose-500">6,800 원</div>
                        <div className="text-[10px] text-rose-500 font-bold">▼ 1.1%</div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="text-[11px] text-slate-500 bg-slate-100 p-3 rounded-xl text-center">💡 직거래 판매 시 도매시세보다 약 20~30% 높게 책정하는 것이 적정합니다.</div>
              </div>

              <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                    <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-amber-500" /> 지자체 맞춤 농업 보조금
                    </h3>
                    <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full">신청가능 3건</span>
                  </div>

                  <div className="space-y-2.5 text-xs">
                    <div className="p-3 bg-amber-50/60 border border-amber-200/60 rounded-2xl space-y-1">
                      <div className="flex justify-between font-bold text-slate-800">
                        <span>스마트팜 ICT 시설 현대화 지원</span>
                        <span className="text-amber-700">최대 1,500만원</span>
                      </div>
                      <div className="text-[10px] text-slate-500 flex justify-between">
                        <span>{selectedSigungu} 농업기술센터</span>
                        <span className="text-rose-600 font-bold">마감 D-5</span>
                      </div>
                    </div>

                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-1">
                      <div className="flex justify-between font-bold text-slate-800">
                        <span>유기질 비료 및 영농자재 구매 지원</span>
                        <span className="text-emerald-600">50% 자부담 지원</span>
                      </div>
                      <div className="text-[10px] text-slate-500 flex justify-between">
                        <span>{selectedSido} 농축산유통국</span>
                        <span>상시 접수</span>
                      </div>
                    </div>
                  </div>
                </div>

                <button onClick={() => alert("맞춤 보조금 안내서가 발송되었습니다.")} className="w-full py-2.5 bg-slate-900 text-white text-xs font-bold rounded-xl hover:bg-slate-800 transition cursor-pointer">
                  전체 맞춤 보조금 조회
                </button>
              </div>

              <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                    <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-blue-600" /> 이웃 마을 공유 & 품앗이
                    </h3>
                    <button onClick={() => alert("글쓰기 모달 실행")} className="text-xs text-blue-600 font-bold hover:underline cursor-pointer">
                      + 글쓰기
                    </button>
                  </div>

                  <div className="space-y-2.5 text-xs">
                    {communityPosts.map((post) => (
                      <div key={post.id} className="p-3 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-1">
                        <div className="flex justify-between text-[10px]">
                          <span className="bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded">{post.category}</span>
                          <span className="text-slate-400">{post.author}</span>
                        </div>
                        <div className="font-bold text-slate-800">{post.title}</div>
                        <div className="text-[10px] text-slate-500">{post.desc}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <button onClick={() => alert("품앗이 신청 페이지로 이동합니다.")} className="w-full py-2.5 bg-blue-50 text-blue-700 font-bold text-xs rounded-xl hover:bg-blue-100 transition cursor-pointer">
                  품앗이 / 농기계 공유 신청하기
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* 농장 정보 수정 모달 */}
      {isFarmModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-5 relative max-h-[90vh] overflow-y-auto">
            <button onClick={() => setIsFarmModalOpen(false)} className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 cursor-pointer">
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
              <Settings className="w-5 h-5 text-emerald-600" /> 상세 농장 및 작물 정보 수정
            </h3>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setCrops(editCrops);
                setIsFarmModalOpen(false);
                alert("농장 정보 및 작물 세부 설정이 성공적으로 업데이트되었습니다!");
              }}
              className="space-y-5 text-xs"
            >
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
                      if (sigunguList.length > 0) setSelectedSigungu(sigunguList[0]);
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
                        <button type="button" onClick={() => setEditCrops(editCrops.filter((item) => item.id !== c.id))} className="text-rose-600 hover:underline text-[11px] cursor-pointer">
                          삭제
                        </button>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
                        <div>
                          <label className="block text-[10px] text-slate-500 font-bold mb-0.5">작물명</label>
                          <input type="text" value={c.name} onChange={(e) => handleEditCropChange(c.id, "name", e.target.value)} className="w-full p-2 border rounded-lg bg-white" required />
                        </div>

                        <div>
                          <label className="block text-[10px] text-slate-500 font-bold mb-0.5">재배면적(평)</label>
                          <input type="number" value={c.area} onChange={(e) => handleEditCropChange(c.id, "area", Number(e.target.value))} className="w-full p-2 border rounded-lg bg-white" required />
                        </div>

                        <div>
                          <label className="block text-[10px] text-slate-500 font-bold mb-0.5">시설 유형</label>
                          <select value={c.facilityType} onChange={(e) => handleEditCropChange(c.id, "facilityType", e.target.value as CropItem["facilityType"])} className="w-full p-2 border rounded-lg bg-white font-semibold text-slate-800">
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

                        <div>
                          <label className="block text-[10px] text-slate-500 font-bold mb-0.5">파종일</label>
                          <input type="date" value={c.plantDate} onChange={(e) => handleEditCropChange(c.id, "plantDate", e.target.value)} className="w-full p-2 border rounded-lg bg-white" />
                        </div>

                        <div>
                          <label className="block text-[10px] text-slate-500 font-bold mb-0.5">개화일</label>
                          <input type="date" value={c.bloomDate} onChange={(e) => handleEditCropChange(c.id, "bloomDate", e.target.value)} className="w-full p-2 border rounded-lg bg-white" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                <button type="button" onClick={() => setIsFarmModalOpen(false)} className="px-4 py-2 bg-slate-100 rounded-xl font-bold text-slate-600 cursor-pointer">
                  취소
                </button>
                <button type="submit" className="px-5 py-2 bg-emerald-600 text-white font-extrabold rounded-xl shadow hover:bg-emerald-700 cursor-pointer">
                  저장하기
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
