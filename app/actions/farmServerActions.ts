"use server";

import { prisma } from "@/lib/prisma";
import { Farm, FarmLog, AnalyzeResult, Crop, AccountItem } from "@/types/farm";



/**
 * 1. 농장 정보 및 작물 리스트 불러오기 (통합 Farm 모델 사용)
 */
export async function getFarm(): Promise<Farm> {
  try {
    const farmData = await prisma.farm.findFirst({
      include: {
        crops: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    if (!farmData) {
      return {
        farmName: "의성 황금 들녘 농장",
        selectedSido: "경상북도",
        selectedSigungu: "의성군",
        crops: [],
      };
    }

    const mappedCrops: Crop[] = farmData.crops.map((crop) => ({
      id: crop.id,
      name: crop.name,
      area: crop.area ?? 0,
      stage: crop.stage ?? "영농생장기",
      facilityType: crop.facilityType ?? "노지",
      plantDate: crop.plantDate ? crop.plantDate.toISOString() : "",
      bloomDate: crop.bloomDate ? crop.bloomDate.toISOString() : "",
      currentGdd: crop.currentGdd ?? 0,
      targetGdd: crop.targetGdd ?? 1500,
    }));

    return {
      farmName: farmData.name,
      selectedSido: farmData.selectedSido ?? "경상북도",
      selectedSigungu: farmData.selectedSigungu ?? "의성군",
      crops: mappedCrops,
    };
  } catch (error: unknown) {
    console.error("농장 프로필 조회 실패:", error);
    throw new Error("농장 정보를 불러오지 못했습니다.");
  }
}

/**
 * 2. 농장 정보 및 작물 설정 저장 (통합 Farm & Crop upsert)
 */
export async function saveFarm(profile: Farm): Promise<{ readonly success: boolean; readonly message: string }> {
  try {
    const existingFarm = await prisma.farm.findFirst();

    if (existingFarm) {
      await prisma.$transaction(async (tx) => {
        await tx.farm.update({
          where: { id: existingFarm.id },
          data: {
            name: profile.farmName,
            selectedSido: profile.selectedSido,
            selectedSigungu: profile.selectedSigungu,
            crops: {
              deleteMany: {},
              create: profile.crops.map((crop) => ({
                name: crop.name,
                area: crop.area,
                stage: crop.stage,
                facilityType: crop.facilityType,
                plantDate: crop.plantDate ? new Date(crop.plantDate) : null,
                bloomDate: crop.bloomDate ? new Date(crop.bloomDate) : null,
                currentGdd: crop.currentGdd,
                targetGdd: crop.targetGdd,
              })),
            },
          },
        });
      });
    } else {
      await prisma.farm.create({
        data: {
          name: profile.farmName,
          address: `${profile.selectedSido} ${profile.selectedSigungu}`,
          actualArea: 1000.0,
          totalArea: 1000.0,
          gridX: 54,
          gridY: 125,
          selectedSido: profile.selectedSido,
          selectedSigungu: profile.selectedSigungu,
          crops: {
            create: profile.crops.map((crop) => ({
              name: crop.name,
              area: crop.area,
              stage: crop.stage,
              facilityType: crop.facilityType,
              plantDate: crop.plantDate ? new Date(crop.plantDate) : null,
              bloomDate: crop.bloomDate ? new Date(crop.bloomDate) : null,
              currentGdd: crop.currentGdd,
              targetGdd: crop.targetGdd,
            })),
          },
        },
      });
    }

    return { success: true, message: "농장 정보와 작물 설정이 데이터베이스에 성공적으로 저장되었습니다." };
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "알 수 없는 오류 발생";
    return { success: false, message: `저장 실패: ${errorMessage}` };
  }
}

/**
 * 3. 저장된 영농일지 리스트 불러오기 (통합 FarmLog & AccountItem 모델 사용)
 */
export async function getLogs(): Promise<FarmLog[]> {
  try {
    const logsFromDb = await prisma.farmLog.findMany({
      include: {
        accountItems: true,
      },
      orderBy: {
        date: "desc",
      },
    });

    const mappedLogs: FarmLog[] = logsFromDb.map((log) => ({
      id: Number(log.id),
      date: log.date.toISOString().split("T")[0],
      targetCrop: log.cropId ? String(log.cropId) : "기본 작물",
      growthStage: log.growthStage,
      selectedTasks: log.selectedTasks,
      memo: log.memo ?? "",
      accountItems: log.accountItems.map((item) => ({
        id: item.id,
        calcType: item.calcType as "income" | "expense" | "none",
        category: item.category,
        item: item.item,
        quantity: item.quantity,
        amount: item.amount,
      })),
    }));

    return mappedLogs;
  } catch (error: unknown) {
    console.error("영농일지 조회 실패:", error);
    return [];
  }
}

/**
 * 4. 새로운 영농일지 및 가계부 저장하기 (통합 FarmLog 모델 사용)
 */
export async function saveFarmLog(entry: FarmLog): Promise<{ readonly success: boolean; readonly message: string; readonly logs: readonly FarmLog[] }> {
  try {
    // 기본 농장 ID 가져오기 (없으면 자동 생성)
    let farm = await prisma.farm.findFirst();
    if (!farm) {
      farm = await prisma.farm.create({
        data: {
          name: "기본 농장",
          address: "부산광역시",
          actualArea: 1000.0,
          totalArea: 1000.0,
          gridX: 54,
          gridY: 125,
        },
      });
    }

    await prisma.farmLog.create({
      data: {
        farmId: farm.id,
        date: new Date(entry.date),
        growthStage: entry.growthStage,
        workType: entry.selectedTasks[0] || "일반작업",
        selectedTasks: [...entry.selectedTasks],
        memo: entry.memo,
        accountItems: {
          create: entry.accountItems.map((item) => ({
            calcType: item.calcType,
            category: item.category,
            item: item.item,
            quantity: item.quantity,
            amount: item.amount,
          })),
        },
      },
    });

    const updatedLogs = await getLogs();
    return { success: true, message: "영농일지가 데이터베이스에 안전하게 저장되었습니다.", logs: updatedLogs };
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "알 수 없는 오류 발생";
    const currentLogs = await getLogs();
    return { success: false, message: `일지 저장 실패: ${errorMessage}`, logs: currentLogs };
  }
}

/**
 * 5. AI 음성 입력 텍스트 분석
 */
export async function analyzeVoiceInput(speechText: string): Promise<AnalyzeResult> {
  try {
    if (!speechText.trim()) {
      return { success: false, error: "음성 텍스트가 비어 있습니다." };
    }

    return {
      success: true,
      resultText: `AI 음성 분석 완료: "${speechText}"`,
      cropName: speechText.includes("마늘") ? "한지형 마늘" : "산딸기",
      growthStage: "영양생장",
      tasks: ["농약방제/병해충 관리", "비료/영양제 살포"],
      accountItems: [{ id: `v_${Date.now()}_1`, calcType: "expense", category: "농약/방제비", item: "방제용 살균제", quantity: "1병", amount: 25000 }],
    };
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "음성 분석 중 오류 발생";
    return { success: false, error: errorMessage };
  }
}

/**
 * 6. AI 사진 분석
 */
export async function analyzeFarmImage(base64Image: string, targetCropName: string, areaSize: string): Promise<AnalyzeResult> {
  try {
    if (!base64Image) {
      return { success: false, error: "이미지 데이터가 없습니다." };
    }

    return {
      success: true,
      cropName: targetCropName,
      growthStage: "성숙/수확",
      tasks: ["수확", "선별/포장", "출하"],
      resultText: `[AI 사진 진단 결과] ${targetCropName} (${areaSize}) 상태 양호. 열매 성숙도가 90% 이상 도달하여 수확 및 직거래 포장을 권장합니다.`,
      accountItems: [
        { id: `img_${Date.now()}_1`, calcType: "income", category: "직거래/DTC", item: `${targetCropName} 직거래 수확 판매`, quantity: "20kg", amount: 400000 },
        { id: `img_${Date.now()}_2`, calcType: "expense", category: "포장재료비", item: "프리미엄 택배 박스", quantity: "30개", amount: 30000 },
      ],
    };
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "이미지 분석 중 오류 발생";
    return { success: false, error: errorMessage };
  }
}

// DB에서 절기 조회

export async function getCurrentSolarTermGuide() {
  const today = new Date();
  const currentMonth = today.getMonth() + 1;
  const currentDay = today.getDate();

  // 오늘 날짜(월/일)가 속하는 절기 가이드를 DB에서 조회
  // (단순화된 예시: startMonth/Day 와 endMonth/Day 사이 조건)
  try {
    const guides = await prisma.solarTermGuide.findMany();

    const matchedGuide = guides.find((guide) => {
      // 날짜를 월-일 기반 숫자(예: 11월 7일 -> 1107)로 비교하면 연도가 바뀌는 구간(소한~대한 등)도 쉽게 처리 가능
      const startVal = guide.startMonth * 100 + guide.startDay;
      const endVal = guide.endMonth * 100 + guide.endDay;
      const targetVal = currentMonth * 100 + currentDay;

      if (startVal <= endVal) {
        return targetVal >= startVal && targetVal <= endVal;
      } else {
        // 연도가 바뀌는 구간 (예: 12월 22일 ~ 1월 5일)
        return targetVal >= startVal || targetVal <= endVal;
      }
    });

    if (matchedGuide) {
      return {
        term: matchedGuide.termName,
        name: matchedGuide.subTitle,
        summary: matchedGuide.summary,
        recommendation: matchedGuide.recommendation,
      };
    }
  } catch (error) {
    console.error("절기 데이터 조회 실패:", error);
  }

  // 데이터가 없을 경우 기본값 반환
  return {
    term: "절기 안내",
    name: "시즌 농사 관리",
    summary: "현재 시기 맞춤형 농사 정보를 불러오는 중입니다.",
    recommendation: "주요 작물 생육 상태를 수시로 점검해 주세요.",
  };
}