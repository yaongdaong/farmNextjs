export interface CropItem {
  id: string;
  name: string;
  area: number;
  stage: string;
  facilityType: string;
  plantDate: string;
  bloomDate: string;
  currentGDD: number;
  targetGDD: number;
}

export interface AccountItem {
  id: string;
  calcType: "income" | "expense" | "none";
  category: string;
  item: string;
  quantity: string;
  amount: number;
}

export interface LogEntry {
  id: string;
  date: string;
  targetCrop: string;
  growthStage: string;
  selectedTasks: string[];
  content: string;
  accountItems: AccountItem[];
}

export interface FarmProfile {
  farmName: string;
  selectedSido: string;
  selectedSigungu: string;
  crops: CropItem[];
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