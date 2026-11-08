// lib/prisma.ts
import { PrismaClient } from "@prisma/client";

const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: ["query"], // 개발 중에 실행되는 SQL 쿼리를 콘솔에서 확인하고 싶을 때 유용합니다.
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
