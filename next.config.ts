import type { NextConfig } from "next";

const nextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "http://localhost:8000/api/:path*", // 👈 FastAPI 백엔드 주소
      },
    ];
  },
};

export default nextConfig;
