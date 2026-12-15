"use server";

import { prisma } from "@/lib/prisma";
import { Farm, FarmLog, AnalyzeResult, Crop } from "@/types/farm";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

const FASTAPI_URL = process.env.FASTAPI_URL || "http://localhost:8000";

// 농장 주소를 이용해 기상청 격자 좌표 조회
async function getFarmGridCoords(address: string): Promise<{
  gridX: number;
  gridY: number;
}> {
  const response = await fetch(`${FASTAPI_URL}/api/grid-coords`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      address_str: address,
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`좌표 조회 실패: ${response.status}`);
  }

  const result = await response.json();

  if (!result.success || typeof result.gridX !== "number" || typeof result.gridY !== "number") {
    throw new Error("올바른 농장 좌표를 가져오지 못했습니다.");
  }

  return {
    gridX: result.gridX,
    gridY: result.gridY,
  };
}

/**
 * 1. 농장 정보 및 작물 리스트 불러오기 (통합 Farm 모델 사용)
 */

export async function getFarm(): Promise<Farm | null> {
  try {
    const session = await auth();
    const userId = session?.user?.id;

    if (!session?.user?.id) {
      redirect("/login");
    }

    const farmData = await prisma.farm.findFirst({
      where: { userId },
      include: { crops: true },
      orderBy: { createdAt: "desc" },
    });

    if (!farmData) {
      return null;
    }

    const mappedCrops: Crop[] = farmData.crops.map((crop) => ({
      id: crop.id,
      name: crop.name,

      // 품종 및 재식 밀도
      variety: crop.variety ?? "",
      plantingDensity: crop.plantingDensity ?? null,

      area: crop.area ?? 0,
      stage: crop.stage ?? "",
      facilityType: crop.facilityType ?? "",

      // 재배 방식
      cultivationMethod: crop.cultivationMethod as "DIRECT_SEEDING" | "TRANSPLANTING",
      transplantDate: crop.transplantDate?.toISOString() ?? null,

      // 재배 날짜
      plantDate: crop.plantDate?.toISOString() ?? "",
      bloomDate: crop.bloomDate?.toISOString() ?? "",
      harvestDate: crop.harvestDate?.toISOString() ?? "",

      // 적산온도 데이터
      currentGdd: crop.currentGdd ?? 0,
      baseTemp: crop.baseTemp ?? 0,
      upperTemp: crop.upperTemp ?? 0,
      targetGdd: crop.targetGdd ?? 0,
      accumulatedTemp: crop.accumulatedTemp ?? 0,
    }));

    return {
      id: farmData.id,
      farmName: farmData.name,
      selectedSido: farmData.selectedSido ?? "",
      selectedSigungu: farmData.selectedSigungu ?? "",
      crops: mappedCrops,
    };
  } catch (error) {
    console.error("농장 프로필 조회 실패:", error);
    throw error;
  }
}

/**
 * 2. 농장 정보 및 작물 설정 저장 (통합 Farm & Crop upsert)
 */

export async function saveFarm(profile: Omit<Farm, "id">): Promise<{ readonly success: boolean; readonly message: string }> {
  try {
    // 현재 로그인한 사용자 확인
    const session = await auth();
    const userId = session?.user?.id;

    if (!session?.user?.id) {
      redirect("/login");
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });

    console.log("현재 세션 userId:", userId);
    console.log("DB 사용자 조회 결과:", user);

    if (!user) {
      throw new Error("로그인 세션의 사용자 정보가 DB에 없습니다.");
    }

    const address = `${profile.selectedSido} ${profile.selectedSigungu}`;
    const { gridX, gridY } = await getFarmGridCoords(address);

    // 현재 로그인한 사용자의 농장만 조회
    const existingFarm = await prisma.farm.findFirst({
      where: { userId },
      include: { crops: true },
    });

    await prisma.$transaction(async (tx) => {
      let farmId: number;

      if (existingFarm) {
        // 기존 농장 정보 수정
        const updatedFarm = await tx.farm.update({
          where: { id: existingFarm.id },
          data: {
            name: profile.farmName,
            address,
            selectedSido: profile.selectedSido,
            selectedSigungu: profile.selectedSigungu,
            gridX,
            gridY,
          },
        });

        farmId = updatedFarm.id;

        // 기존 작물은 유지하고, 같은 작물 ID가 있으면 수정
        for (const crop of profile.crops) {
          const existingCrop = existingFarm.crops.find((item) => item.id === crop.id);

          const cropData = {
            name: crop.name,
            // 품종 및 재식 밀도
            variety: crop.variety || null,
            plantingDensity: crop.plantingDensity ?? null,

            area: crop.area,
            stage: crop.stage,
            facilityType: crop.facilityType,

            // 재배 방식 및 재배 날짜
            cultivationMethod: crop.cultivationMethod,
            plantDate: crop.plantDate ? new Date(crop.plantDate) : null,
            transplantDate: crop.transplantDate ? new Date(crop.transplantDate) : null,
            bloomDate: crop.bloomDate ? new Date(crop.bloomDate) : null,

            // 적산온도 분석 데이터
            currentGdd: crop.currentGdd,
            baseTemp: crop.baseTemp,
            upperTemp: crop.upperTemp,
            targetGdd: crop.targetGdd,
            accumulatedTemp: crop.accumulatedTemp,
          };

          if (existingCrop) {
            await tx.crop.update({
              where: { id: existingCrop.id },
              data: cropData,
            });
          } else {
            await tx.crop.create({
              data: {
                ...cropData,
                farmId,
              },
            });
          }
        }
      } else {
        // 현재 로그인한 사용자의 새 농장 생성
        await tx.farm.create({
          data: {
            name: profile.farmName,
            address,
            actualArea: 1000,
            totalArea: 1000,
            gridX,
            gridY,
            selectedSido: profile.selectedSido,
            selectedSigungu: profile.selectedSigungu,
            owner: {
              connect: { id: userId },
            },
            crops: {
              create: profile.crops.map((crop) => ({
                name: crop.name,
                area: crop.area,
                stage: crop.stage,
                facilityType: crop.facilityType,
                // 품종 및 재식 밀도
                variety: crop.variety || null,
                plantingDensity: crop.plantingDensity ?? null,

                // 재배 방식 및 재배 날짜
                cultivationMethod: crop.cultivationMethod,
                plantDate: crop.plantDate ? new Date(crop.plantDate) : null,
                transplantDate: crop.transplantDate ? new Date(crop.transplantDate) : null,
                bloomDate: crop.bloomDate ? new Date(crop.bloomDate) : null,

                // 적산온도 분석 데이터
                currentGdd: crop.currentGdd,
                baseTemp: crop.baseTemp,
                upperTemp: crop.upperTemp,
                targetGdd: crop.targetGdd,
                accumulatedTemp: crop.accumulatedTemp,
              })),
            },
          },
        });
      }
    });

    return {
      success: true,
      message: "농장 정보와 작물 설정이 저장되었습니다.",
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "알 수 없는 오류 발생";

    console.error("농장 저장 실패:", error);

    return {
      success: false,
      message: `저장 실패: ${errorMessage}`,
    };
  }
}

/**
 * 3. 저장된 영농일지 리스트 불러오기 (통합 FarmLog & AccountItem 모델 사용)
 */

export async function getLogs(): Promise<FarmLog[]> {
  try {
    const session = await auth();
    const userId = session?.user?.id;

    if (!session?.user?.id) {
      redirect("/login");
    }

    const logsFromDb = await prisma.farmLog.findMany({
      where: {
        farm: {
          is: { userId },
        },
      },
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
  } catch (error) {
    console.error("영농일지 조회 실패:", error);
    throw error;
  }
}

/**
 * 4. 새로운 영농일지 및 가계부 저장하기 (통합 FarmLog 모델 사용)
 */

export async function saveFarmLog(entry: FarmLog): Promise<{
  readonly success: boolean;
  readonly message: string;
  readonly logs: readonly FarmLog[];
}> {
  try {
    const session = await auth();
    const userId = session?.user?.id;

    if (!session?.user?.id) {
      redirect("/login");
    }

    const farm = await prisma.farm.findFirst({
      where: { userId },
    });

    if (!farm) {
      throw new Error("먼저 농장 정보를 등록해주세요.");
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

    return {
      success: true,
      message: "영농일지가 저장되었습니다.",
      logs: updatedLogs,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "알 수 없는 오류 발생";

    console.error("영농일지 저장 실패:", error);

    return {
      success: false,
      message: `일지 저장 실패: ${errorMessage}`,
      logs: [],
    };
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
  // 한국 시간 기준 현재 월과 일 가져오기
  const today = new Date();

  const dateParts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Seoul",
    month: "numeric",
    day: "numeric",
  }).formatToParts(today);

  const currentMonth = Number(dateParts.find((part) => part.type === "month")?.value);

  const currentDay = Number(dateParts.find((part) => part.type === "day")?.value);

  try {
    // DB에 저장된 24절기 데이터 조회
    const guides = await prisma.solarTermGuide.findMany();

    console.log("등록된 절기 데이터 개수:", guides.length);
    console.log("한국 기준 현재 날짜:", currentMonth, currentDay);

    // 현재 날짜에 해당하는 절기 찾기
    const matchedGuide = guides.find((guide) => {
      const startVal = guide.startMonth * 100 + guide.startDay;
      const endVal = guide.endMonth * 100 + guide.endDay;
      const targetVal = currentMonth * 100 + currentDay;

      // 일반적인 날짜 범위
      if (startVal <= endVal) {
        return targetVal >= startVal && targetVal <= endVal;
      }

      // 연말에서 연초로 이어지는 날짜 범위
      return targetVal >= startVal || targetVal <= endVal;
    });

    if (matchedGuide) {
      console.log("현재 절기:", matchedGuide.termName);

      return {
        term: matchedGuide.termName,
        name: matchedGuide.subTitle,
        summary: matchedGuide.summary,
        recommendation: matchedGuide.recommendation,
      };
    }

    console.warn("현재 날짜에 해당하는 절기 데이터가 없습니다.");
  } catch (error) {
    console.error("절기 데이터 조회 실패:", error);
  }

  // DB 조회 실패 또는 해당 절기 데이터가 없을 때
  return {
    term: "절기 안내",
    name: "시즌 농사 관리",
    summary: "현재 시기 맞춤형 농사 정보를 불러오는 중입니다.",
    recommendation: "주요 작물 생육 상태를 수시로 점검해 주세요.",
  };
}

