// farm.ts

export interface Crop {
  id: number;
  name: string;
  variety: string | null;
  area: number;
  plantingDensity: number | null;
  stage: string;
  facilityType: string;

  // 재배 방식
  cultivationMethod: "DIRECT_SEEDING" | "TRANSPLANTING";

  // 파종일과 정식일
  plantDate: string;
  transplantDate: string | null;

  bloomDate: string;
  currentGdd: number;
  baseTemp: number;
  upperTemp: number;
  targetGdd: number;
  accumulatedTemp: number;
}

export interface AccountItem {
  id: string;
  calcType: "income" | "expense" | "none";
  category: string;
  item: string;
  quantity: string;
  amount: number;
}

export interface FarmLog {
  id: number;
  date: string;
  targetCrop: string;
  growthStage: string;
  selectedTasks: string[];
  memo: string;
  accountItems: AccountItem[];
}

export interface Farm {
  id: number;
  farmName: string;
  selectedSido: string;
  selectedSigungu: string;
  crops: Crop[];
}

export interface CommunityPost {
  id: string;
  category: string;
  author: string;
  title: string;
  desc: string;
}

export interface AnalyzeResult {
  success: boolean;
  resultText?: string;
  growthStage?: string;
  cropName?: string;
  tasks?: string[];
  accountItems?: Array<{
    id: string;
    calcType: "income" | "expense";
    category: string;
    item: string;
    quantity: string;
    amount: number;
  }>;
  error?: string;
}