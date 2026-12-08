// auth.ts

import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: process.env.BETTER_AUTH_SECRET,

  session: {
    strategy: "jwt",
  },

  pages: {
    signIn: "/login",
  },

  providers: [
    Credentials({
      name: "이메일 로그인",

      credentials: {
        email: {
          label: "이메일",
          type: "email",
        },
        password: {
          label: "비밀번호",
          type: "password",
        },
      },

      async authorize(credentials) {
        const email = String(credentials?.email ?? "")
          .trim()
          .toLowerCase();

        const password = String(credentials?.password ?? "");

        if (!email || !password) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email },
        });

        if (!user || !user.password) {
          return null;
        }

        const isValid = await bcrypt.compare(password, user.password);

        if (!isValid) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
        };
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }

      return token;
    },

    async session({ session, token }) {
      if (!session.user || !token.id) {
        return {
          ...session,
          user: undefined,
        };
      }

      // JWT에 저장된 ID가 실제 DB에도 존재하는지 확인
      const user = await prisma.user.findUnique({
        where: {
          id: token.id as string,
        },
        select: {
          id: true,
          name: true,
          email: true,
        },
      });

      // DB에 사용자가 없으면 세션 사용자 정보 제거
      if (!user) {
        return {
          ...session,
          user: undefined,
        };
      }

      session.user.id = user.id;
      session.user.name = user.name ?? "";
      session.user.email = user.email ?? "";

      return session;
    },
  },
});
