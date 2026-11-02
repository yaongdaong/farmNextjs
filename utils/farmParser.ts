// utils.farmParser.ts

export interface CropSelect {
    id: string | number;
    name: string;
}

export interface DynamicLogItem {
    id: string | number;
    cropId: string;
    growthStage?: string;
    selectedWorks?: string[];
    content?: string;
    imageUrl?: string;
    fertilizerAmount?: string;
    fertilizerUnit?: string;
    pesticideAmount?: string;
    pesticideUnit?: string;
    harvestAmount?: string;
    harvestUnit?: string;
}

export const WROK_KEYWORDS: Record<string, string> = {
  경운: "경운(땅갈기)/정지",
  땅갈기: "경운(땅갈기)/정지",
  정지: "경운(땅갈기)/정지",
  멀칭: "멀칭",
  비닐: "멀칭",
  비닐하우스: "잔재물 정리/포장 정비",
  점검: "잔재물 정리/포장 정비",
  시설: "잔재물 정리/포장 정비",
  유인줄: "유인줄/지주대 설치",
  지주대: "유인줄/지주대 설치",
  파종: "파종(씨뿌리기)",
  씨뿌리: "파종(씨뿌리기)",
  모종: "모종 심기(정식)",
  정식: "모종 심기(정식)",
  물: "물주기(관수)",
  관수: "물주기(관수)",
  급수: "물주기(관수)",
  풀: "제초(풀뽑기)",
  제초: "제초(풀뽑기)",
  잡초: "제초(풀뽑기)",
  가식: "가식/이식",
  이식: "가식/이식",
  보식: "보식/솎아내기(적묘)",
  솎아내기: "보식/솎아내기(적묘)",
  순지르기: "순지르기(적심)/곁순 제거",
  적심: "순지르기(적심)/곁순 제거",
  곁순: "순지르기(적심)/곁순 제거",
  적화: "적화(꽃솎기)/적과(열매솎기)",
  적과: "적화(꽃솎기)/적과(열매솎기)",
  잔재물: "잔재물 정리/포장 정비",
  선별: "선별/포장",
  포장: "선별/포장",
  출하: "출하",
  판매: "출하",
  납품: "출하",
};

export const extractNewCropName = (text: string, currentCropList: Array<{ id: string | number; name: string }>): string | null => {
  const existingNames = currentCropList.map((c) => c.name);
  const stopWords = ["물", "비료", "농약", "풀", "제포", "파종", "모종", "정식", "수확", "밭", "작업", "오늘"];
  const patterns = [/([가-힣a-zA-Z0-9]+)(?=밭|논|에|에서|로|과|와|\s|$)/, /([가-힣a-zA-Z0-9]+)(?:을|를)\s*(?:심|가꾸|재배)/];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match?.[1]) {
      const candidate = match[1].trim();
      if (!existingNames.includes(candidate) && !stopWords.includes(candidate) && candidate.length >= 2) {
        return candidate;
      }
    }
  }
  return null;
};

export const parseFarmInputText = (text: string, currentCropList: Array<{ id: string | number; name: string }>, currentItem: DynamicLogItem, setCropListState?: React.Dispatch<React.SetStateAction<CropSelect[]>>) => {
  let newCropId = currentItem.cropId;
  let newGrowthStage = currentItem.growthStage;
  const newWorks = [...(currentItem.selectedWorks || [])];

  let newFertilizerAmount = currentItem.fertilizerAmount;
  let newFertilizerUnit = currentItem.fertilizerUnit || "kg";
  let newPesticideAmount = currentItem.pesticideAmount;
  let newPesticideUnit = currentItem.pesticideUnit || "ml";
  let newHarvestAmount = currentItem.harvestAmount;
  let newHarvestUnit = currentItem.harvestUnit || "kg";

  // 1. 작물 감지 및 신규 등록
  const matchedCrop = currentCropList.find((crop) => text.includes(crop.name));
  if (matchedCrop) {
    newCropId = String(matchedCrop.id);
  } else {
    const inferredCropName = extractNewCropName(text, currentCropList);
    if (inferredCropName) {
      const newId = Date.now();
      const newCropObj = { id: newId, name: inferredCropName };
      setCropListState?.((prev) => [...prev, newCropObj]);
      newCropId = String(newId);
    }
  }

  // 2. 생육 단계 감지
  if (/육묘|모종|씨앗|파종/.test(text)) newGrowthStage = "육묘";
  else if (/정식|심|활착/.test(text)) newGrowthStage = "정식/활착";
  else if (/영양|자라|잎|순|성장|비료|시비/.test(text)) newGrowthStage = "영양생장";
  else if (/꽃|개화/.test(text)) newGrowthStage = "개화";
  else if (/열매|착과|비대|크기/.test(text)) newGrowthStage = "착과/비대";
  else if (/수확|따|출하|성숙/.test(text)) newGrowthStage = "성숙/수확";
  else if (/정리|청소|수확후/.test(text)) newGrowthStage = "수확후관리";
  else if (/농약|방제|병해충/.test(text)) newGrowthStage = "영양생장";

  // 3. 비료 추출
  if (/비료|시비|영양제|밑거름/.test(text)) {
    const workType = text.includes("밑거름") ? "시비(밑거름 주기)" : "비료/영양제살포";
    if (!newWorks.includes(workType)) newWorks.push(workType);

    const fertMatch = text.match(/(\d+(?:\.\d+)?)\s*(포대|포|kg|g|L|ml)?/i);
    if (fertMatch) {
      newFertilizerAmount = fertMatch[1];
      if (fertMatch[2]) {
        const unit = fertMatch[2].toLowerCase();
        newFertilizerUnit = unit === "포" ? "포대" : unit;
      }
    }
  }

  // 4. 농약 추출
  if (/농약|방제|병해충|벌레/.test(text)) {
    if (!newWorks.includes("농약방제/병해충 관리")) newWorks.push("농약방제/병해충 관리");
    const pestMatch = text.match(/(\d+(?:\.\d+)?)\s*(ml|L|l|g|리터)?/i);
    if (pestMatch) {
      newPesticideAmount = pestMatch[1];
      if (pestMatch[2]) {
        const unit = pestMatch[2].toLowerCase();
        newPesticideUnit = unit === "리터" || unit === "l" ? "L" : unit;
      }
    }
  }

  // 5. 수확량 추출
  if (/수확|따|출하/.test(text)) {
    if (!newWorks.includes("수확")) newWorks.push("수확");
    const harvestMatch = text.match(/(\d+(?:\.\d+)?)\s*(kg|g|박스|포대)?/i);
    if (harvestMatch) {
      newHarvestAmount = harvestMatch[1];
      if (harvestMatch[2]) newHarvestUnit = harvestMatch[2];
    }
  }

  // 6. 작업 키워드 매핑
  for (const [keyword, workName] of Object.entries(WROK_KEYWORDS)) {
    if (text.includes(keyword) && !newWorks.includes(workName)) {
      if (keyword === "유인" && text.includes("유인줄")) continue;
      newWorks.push(workName);
    }
  }
  return {
    cropId: String(newCropId),
    growthStage: newGrowthStage,
    selectedWorks: newWorks,
    fertilizerAmount: newFertilizerAmount,
    fertilizerUnit: newFertilizerUnit,
    pesticideAmount: newPesticideAmount,
    pesticideUnit: newPesticideUnit,
    harvestAmount: newHarvestAmount,
    harvestUnit: newHarvestUnit,
  };
};
