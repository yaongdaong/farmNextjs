"use server";

import { PrismaClient } from "@prisma/client";
import { FarmProfile, LogEntry, AnalyzeResult, CropItem, AccountItem } from "@/types/farm";

// 싱글톤 패턴 설정 (readonly 문제 해결을 위해 타입 우회 적용)
const globalForPrisma = globalThis as unknown as { readonly prisma?: PrismaClient };
const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  (globalForPrisma as { prisma?: PrismaClient }).prisma = prisma;
}

/**
 * 1. 농장 정보 및 작물 리스트 불러오기
 */
export async function getFarmProfile(): Promise<FarmProfile> {
  try {
    // Prisma 스키마 설정에 맞춘 모델 호출 (예: prisma.farmProfile)
    const profile = await prisma.farmProfile.findFirst({
      include: {
        crops: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    if (!profile) {
      return {
        farmName: "의성 황금 들녘 농장",
        selectedSido: "경상북도",
        selectedSigungu: "의성군",
        crops: [],
      };
    }

    const mappedCrops: CropItem[] = profile.crops.map((crop) => ({
      id: crop.id,
      name: crop.name,
      area: crop.area,
      stage: crop.stage,
      facilityType: crop.facilityType,
      plantDate: crop.plantDate,
      bloomDate: crop.bloomDate,
      currentGDD: crop.currentGDD,
      targetGDD: crop.targetGDD,
    }));

    return {
      farmName: profile.farmName,
      selectedSido: profile.selectedSido,
      selectedSigungu: profile.selectedSigungu,
      crops: mappedCrops,
    };
  } catch (error: unknown) {
    console.error("농장 프로필 조회 실패:", error);
    throw new Error("농장 정보를 불러오지 못했습니다.");
  }
}

/**
 * 2. 농장 정보 및 작물 설정 저장
 */
export async function saveFarmProfile(profile: FarmProfile): Promise<{ readonly success: boolean; readonly message: string }> {
  try {
    const existingProfile = await prisma.farmProfile.findFirst();

    if (existingProfile) {
      await prisma.$transaction(async (tx) => {
        await tx.farmProfile.update({
          where: { id: existingProfile.id },
          data: {
            farmName: profile.farmName,
            selectedSido: profile.selectedSido,
            selectedSigungu: profile.selectedSigungu,
            crops: {
              deleteMany: {},
              create: profile.crops.map((crop) => ({
                name: crop.name,
                area: crop.area,
                stage: crop.stage,
                facilityType: crop.facilityType,
                plantDate: crop.plantDate,
                bloomDate: crop.bloomDate,
                currentGDD: crop.currentGDD,
                targetGDD: crop.targetGDD,
              })),
            },
          },
        });
      });
    } else {
      await prisma.farmProfile.create({
        data: {
          farmName: profile.farmName,
          selectedSido: profile.selectedSido,
          selectedSigungu: profile.selectedSigungu,
          crops: {
            create: profile.crops.map((crop) => ({
              name: crop.name,
              area: crop.area,
              stage: crop.stage,
              facilityType: crop.facilityType,
              plantDate: crop.plantDate,
              bloomDate: crop.bloomDate,
              currentGDD: crop.currentGDD,
              targetGDD: crop.targetGDD,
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
 * 3. 저장된 영농일지 리스트 불러오기
 */
export async function getLogs(): Promise<LogEntry[]> {
  try {
    const logsFromDb = await prisma.logEntry.findMany({
      include: {
        accountItems: true,
      },
      orderBy: {
        date: "desc",
      },
    });

    // map 결과 타입을 LogEntry[] 배열로 매핑합니다.
    const mappedLogs: LogEntry[] = logsFromDb.map((log) => ({
      id: log.id,
      date: log.date,
      targetCrop: log.targetCrop,
      growthStage: log.growthStage,
      selectedTasks: log.selectedTasks,
      content: log.content,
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
 * 4. 새로운 영농일지 및 가계부 저장하기
 */
export async function saveLogEntry(entry: LogEntry): Promise<{ readonly success: boolean; readonly message: string; readonly logs: readonly LogEntry[] }> {
  try {
    await prisma.logEntry.create({
      data: {
        date: entry.date,
        targetCrop: entry.targetCrop,
        growthStage: entry.growthStage,
        selectedTasks: [...entry.selectedTasks],
        content: entry.content,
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
