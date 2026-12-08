import { auth } from "@/auth";
import { NextResponse } from "next/server";
import { redirect } from "next/navigation";

console.log("🔥 통합 분석 Next.js route.ts 로드됨");

interface RouteContext {
  params: Promise<{
    cropId: string;
  }>;
}

export async function GET(request: Request, { params }: RouteContext) {
  console.log("🔥 통합 분석 GET 함수 실행됨");
  try {
    // 1. 현재 로그인한 사용자 확인
    const session = await auth();
    const userId = session?.user?.id;

    console.log("Next.js 로그인 사용자 ID:", userId);

    if (!session?.user?.id) {
      redirect("/login");
    }

    // 2. 작물 ID 확인
    const { cropId } = await params;

    // 3. FastAPI에 실제 로그인 사용자 ID 전달
    const response = await fetch(`http://localhost:8000/api/crop/${cropId}/integrated-analysis`, {
      method: "GET",
      headers: {
        "X-User-Id": String(userId),
      },
      cache: "no-store",
    });

    const data = await response.json();

    console.log("FastAPI 응답 상태:", response.status);
    console.log("FastAPI 응답 데이터:", data);

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error) {
    console.error("통합 분석 중계 API 오류:", error);

    return NextResponse.json({ detail: "통합 분석 서버 연결에 실패했습니다." }, { status: 500 });
  }
}
