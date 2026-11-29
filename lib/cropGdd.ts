// 작물별 표준 적산온도 데이터
export const CROP_GDD_DATABASE: Record<string, { baseTemp: number; targetGdd: number }> = {
  벼: { baseTemp: 10.0, targetGdd: 2200 },
  옥수수: { baseTemp: 10.0, targetGdd: 1400 },
  감자: { baseTemp: 7.0, targetGdd: 1000 },
  고구마: { baseTemp: 15.0, targetGdd: 1800 },
  콩: { baseTemp: 10.0, targetGdd: 1300 },

  토마토: { baseTemp: 10.0, targetGdd: 1200 },
  고추: { baseTemp: 10.0, targetGdd: 1350 },
  딸기: { baseTemp: 5.0, targetGdd: 900 },
  오이: { baseTemp: 12.0, targetGdd: 1100 },
  상추: { baseTemp: 4.0, targetGdd: 600 },
  배추: { baseTemp: 5.0, targetGdd: 800 },
  양파: { baseTemp: 4.0, targetGdd: 1000 },
  마늘: { baseTemp: 4.0, targetGdd: 1100 },

  사과: { baseTemp: 7.0, targetGdd: 1500 },
  배: { baseTemp: 7.0, targetGdd: 1600 },
  복숭아: { baseTemp: 8.0, targetGdd: 1400 },
  포도: { baseTemp: 10.0, targetGdd: 1600 },
};
