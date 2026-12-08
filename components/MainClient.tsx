// components/MainClient.tsx
"use client";

import React, { useState, useEffect, ChangeEvent, FormEvent } from "react";
import { Crop, AccountItem, FarmLog, CommunityPost, Farm, AnalyzeResult } from "@/types/farm";
import Header from "@/components/Header";
import HomeTab from "@/components/HomeTab";
import AiTab from "@/components/AiTab";
import SolutionTab from "@/components/SolutionTab";
import FarmModal from "@/components/FarmModal";
import { updateItemField } from "@/utils/stateHelpers";
import { getFarm, saveFarm, getLogs, saveFarmLog, analyzeVoiceInput, analyzeFarmImage } from "@/app/actions/farmServerActions";
import { CROP_GDD_DATABASE, DEFAULT_CROP_GDD } from "@/constants/farmData";

interface SolarTermGuide {
  term: string;
  name: string;
  summary: string;
  recommendation: string;
}

interface MainClientProps {
  initialGuide: SolarTermGuide;
}

export default function MainClient({ initialGuide }: MainClientProps) {
  const [activeTab, setActiveTab] = useState<"home" | "ai" | "solution">("home");

  const [farmName, setFarmName] = useState<string>("");
  const [farmId, setFarmId] = useState<number | null>(null);
  const [selectedSido, setSelectedSido] = useState<string>("");
  const [selectedSigungu, setSelectedSigungu] = useState<string>("");

  const [isFarmModalOpen, setIsFarmModalOpen] = useState<boolean>(false);

  const [crops, setCrops] = useState<Crop[]>([]);
  const [editCrops, setEditCrops] = useState<Crop[]>([]);
  const [logs, setLogs] = useState<FarmLog[]>([]);
  const [guide] = useState<SolarTermGuide>(initialGuide);

  useEffect(() => {
    async function loadInitialData() {
      try {
        const profile = await getFarm();

        if (profile) {
          // 등록된 농장이 있는 경우
          setFarmId(profile.id);
          setFarmName(profile.farmName);
          setSelectedSido(profile.selectedSido);
          setSelectedSigungu(profile.selectedSigungu);

          setCrops(
            profile.crops.map((crop) => ({
              ...crop,
              variety: crop.variety ?? "",
              plantingDensity: crop.plantingDensity ?? null,
            })),
          );
        } else {
          // 등록된 농장이 없는 경우
          setFarmId(null);
          setFarmName("");
          setSelectedSido("");
          setSelectedSigungu("");
          setCrops([]);
        }

        // 영농일지 불러오기
        const initialLogs: FarmLog[] = await getLogs();
        setLogs(initialLogs);
      } catch (error: unknown) {
        console.error("초기 데이터를 불러오는 중 오류 발생:", error);
      }
    }

    loadInitialData();
  }, []);

  const handleOpenFarmModal = () => {
    setEditCrops(JSON.parse(JSON.stringify(crops)));
    setIsFarmModalOpen(true);
  };

  const handleAddEditCrop = () => {
    const newCrop: Crop = {
      id: Date.now(),
      name: "",
      variety: "",
      area: 0,
      plantingDensity: null,
      stage: "영양생장",
      facilityType: "노지",
      cultivationMethod: "DIRECT_SEEDING",
      plantDate: new Date().toISOString().split("T")[0],
      transplantDate: null,
      bloomDate: "",
      currentGdd: 0,
      baseTemp: DEFAULT_CROP_GDD.baseTemp,
      upperTemp: 35,
      targetGdd: DEFAULT_CROP_GDD.targetGdd,
      accumulatedTemp: 0,
    };

    setEditCrops([...editCrops, newCrop]);
  };

  const handleEditCropChange = <K extends keyof Crop>(id: number, field: K, value: Crop[K]) => {
    setEditCrops((prev) =>
      prev.map((crop) => {
        if (crop.id !== id) return crop;

        // 작물명이 변경된 경우
        if (field === "name") {
          const cropName = String(value);
          const gddSpec = CROP_GDD_DATABASE[cropName] ?? DEFAULT_CROP_GDD;

          return {
            ...crop,
            name: cropName,
            baseTemp: gddSpec.baseTemp,
            targetGdd: gddSpec.targetGdd,
          };
        }

        return {
          ...crop,
          [field]: value,
        };
      }),
    );
  };
  const [logDate, setLogDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [logCrop, setLogCrop] = useState<string>("산딸기");
  const [logGrowthStage, setLogGrowthStage] = useState<string>("성숙/수확");
  const [selectedTasks, setSelectedTasks] = useState<string[]>(["수확"]);
  const [logContent, setLogContent] = useState<string>("");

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
    setAccountItems((prev) => updateItemField(prev, id, field, value));
  };

  const [communityPosts] = useState<CommunityPost[]>([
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

  const expenseByCategory: Record<string, number> = {
    "모종/씨앗": 0,
    "비료/영양제": 0,
    "농약/방제비": 0,
    포장재료비: 0,
    인건비: 0,
    기타자재: 0,
  };

  const incomeByCategory: Record<string, number> = {
    "직거래/DTC": 0,
    도매출하: 0,
    "가공/체험관광": 0,
    정부보조금: 0,
  };

  logs.forEach((log) => {
    log.accountItems.forEach((item) => {
      if (item.calcType === "expense" && item.category && item.category in expenseByCategory) {
        expenseByCategory[item.category] += item.amount || 0;
      }
      if (item.calcType === "income" && item.category && item.category in incomeByCategory) {
        incomeByCategory[item.category] += item.amount || 0;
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
    const SpeechRecognitionAPI =
      (
        window as unknown as {
          SpeechRecognition?: new () => { lang: string; onresult: (e: { results: { [key: number]: { [key: number]: { transcript: string } } } }) => void; start: () => void };
          webkitSpeechRecognition?: new () => { lang: string; onresult: (e: { results: { [key: number]: { [key: number]: { transcript: string } } } }) => void; start: () => void };
        }
      ).SpeechRecognition || (window as unknown as { webkitSpeechRecognition?: new () => { lang: string; onresult: (e: { results: { [key: number]: { [key: number]: { transcript: string } } } }) => void; start: () => void } }).webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) {
      alert("이 브라우저는 음성 인식을 지원하지 않습니다.");
      return;
    }

    const recognition = new SpeechRecognitionAPI();
    recognition.lang = "ko-KR";

    recognition.onresult = async (event) => {
      const speechText = event.results[0][0].transcript;
      const res: AnalyzeResult = await analyzeVoiceInput(speechText);

      if (res.success) {
        if (res.cropName) setLogCrop(res.cropName);
        if (res.growthStage) setLogGrowthStage(res.growthStage);
        if (res.tasks) setSelectedTasks(res.tasks as string[]);
        setLogContent(res.resultText || speechText);
        if (res.accountItems) {
          const mappedItems: AccountItem[] = res.accountItems.map((item) => ({
            id: item.id,
            calcType: item.calcType,
            category: item.category,
            item: item.item,
            quantity: item.quantity,
            amount: item.amount,
          }));
          setAccountItems(mappedItems);
        }
        alert("🎤 AI 음성 분석 완료!");
      }
    };

    recognition.start();
  };

  const handleAiPhotoInput = async (id: string, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLogContent(`[AI 사진 분석 중... ID: ${id}] 현장 사진 분석 및 장부 자동 생성을 진행하고 있습니다...`);

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      try {
        const targetCropName = logCrop || "산딸기";
        const base64String = reader.result as string;
        const res: AnalyzeResult = await analyzeFarmImage(base64String, targetCropName, "400평");

        if (res.success) {
          if (res.cropName) setLogCrop(res.cropName);
          if (res.growthStage) setLogGrowthStage(res.growthStage);
          if (res.tasks) setSelectedTasks(res.tasks as string[]);
          setLogContent(res.resultText || "사진 분석 완료");

          if (res.accountItems) {
            const mappedItems: AccountItem[] = res.accountItems.map((item) => ({
              id: item.id,
              calcType: item.calcType,
              category: item.category,
              item: item.item,
              quantity: item.quantity,
              amount: item.amount,
            }));
            setAccountItems((prev) => [...prev, ...mappedItems]);
          }
          alert("📸 AI 사진 분석 완료!");
        } else {
          setLogContent("[사진 분석 실패]");
          alert(res.error || "사진 분석에 실패했습니다.");
        }
      } catch (err: unknown) {
        console.error("사진 분석 오류:", err);
        setLogContent("[사진 분석 오류 발생]");
        alert("사진 분석 중 오류가 발생했습니다.");
      }
    };
  };

  const handleSaveLog = async (e: FormEvent) => {
    e.preventDefault();
    const newEntry: FarmLog = {
      id: Date.now(),
      date: logDate,
      targetCrop: logCrop,
      growthStage: logGrowthStage,
      selectedTasks,
      memo: logContent,
      accountItems: accountItems.filter((i) => i.calcType !== "none" && i.item.trim() !== ""),
    };

    const res = await saveFarmLog(newEntry);
    if (res.success) {
      setLogs(res.logs as FarmLog[]);
      setLogContent("");
      setAccountItems([{ id: Date.now().toString(), calcType: "income", category: "직거래/DTC", item: "", quantity: "", amount: 0 }]);
      alert(res.message);
    } else {
      alert(res.message);
    }
  };

  const handleSaveFarm = async (e: FormEvent) => {
    e.preventDefault();

    const updatedProfile: Omit<Farm, "id"> = {
      farmName,
      selectedSido,
      selectedSigungu,
      crops: editCrops,
    };

    const res = await saveFarm(updatedProfile);

    if (res.success) {
      // 저장된 농장 정보를 다시 불러오기
      const profile = await getFarm();
      
      if (!profile) {
        alert("농장 정보가 저장되었지만 다시 불러오지 못했습니다.");
        return;
      }

      setFarmId(profile.id);
      setFarmName(profile.farmName);
      setSelectedSido(profile.selectedSido);
      setSelectedSigungu(profile.selectedSigungu);
      setCrops(profile.crops);

      setIsFarmModalOpen(false);
      alert(res.message);
    } else {
      alert(res.message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans pb-16">
      <Header selectedSido={selectedSido} selectedSigungu={selectedSigungu} activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-10">
        {activeTab === "home" && (
          <HomeTab
            farmName={farmName}
            selectedSido={selectedSido}
            selectedSigungu={selectedSigungu}
            totalPyung={totalPyung}
            crops={crops}
            handleOpenFarmModal={handleOpenFarmModal}
            netProfit={netProfit}
            totalIncome={totalIncome}
            totalExpense={totalExpense}
            logs={logs}
            logDate={logDate}
            setLogDate={setLogDate}
            logCrop={logCrop}
            setLogCrop={setLogCrop}
            logGrowthStage={logGrowthStage}
            setLogGrowthStage={setLogGrowthStage}
            selectedTasks={selectedTasks}
            toggleTask={toggleTask}
            logContent={logContent}
            setLogContent={setLogContent}
            accountItems={accountItems}
            handleAddAccountItem={handleAddAccountItem}
            handleRemoveAccountItem={handleRemoveAccountItem}
            handleAccountItemChange={handleAccountItemChange}
            handleAiVoiceInput={handleAiVoiceInput}
            handleAiPhotoInput={handleAiPhotoInput}
            handleSaveLog={handleSaveLog}
            incomeByCategory={incomeByCategory}
            expenseByCategory={expenseByCategory}
            guide={guide}
          />
        )}

        {activeTab === "ai" && <AiTab selectedSigungu={selectedSigungu} />}

        {activeTab === "solution" && <SolutionTab selectedSigungu={selectedSigungu} selectedSido={selectedSido} communityPosts={communityPosts} />}
      </main>

      <FarmModal
        isOpen={isFarmModalOpen}
        onClose={() => setIsFarmModalOpen(false)}
        farmName={farmName}
        setFarmName={setFarmName}
        selectedSido={selectedSido}
        setSelectedSido={setSelectedSido}
        selectedSigungu={selectedSigungu}
        setSelectedSigungu={setSelectedSigungu}
        editCrops={editCrops}
        setEditCrops={setEditCrops}
        handleEditCropChange={handleEditCropChange}
        handleAddEditCrop={handleAddEditCrop}
        handleSaveFarm={handleSaveFarm}
      />
    </div>
  );
}
