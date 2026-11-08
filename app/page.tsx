// app/homeFinal/page.tsx
import { getCurrentSolarTermGuide } from "@/app/actions/farmServerActions";
import MainClient from "@/components/MainClient"; // 아래에 만들 클라이언트 컴포넌트

export default async function HomeFinalPage() {
  // 1. 서버에서 절기 가이드 동적 조회
  const initialGuide = await getCurrentSolarTermGuide();

  // 2. 클라이언트 컴포넌트에 초기 데이터 전달
  return <MainClient initialGuide={initialGuide} />;
}
