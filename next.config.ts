import type { NextConfig } from "next";

// 2026-11 리뉴얼: 홈은 정적 페이지(public/home.html)로 제공하고,
// 이전 마케팅 페이지는 새 홈의 해당 섹션으로 보낸다. 블로그(/blog)는 그대로 유지.
// 이전 사이트 백업: git 태그 backup/site-v1-20261130, 브랜치 backup/site-v1
const nextConfig: NextConfig = {
  reactCompiler: true,
  async rewrites() {
    return {
      beforeFiles: [{ source: "/", destination: "/home.html" }],
      afterFiles: [],
      fallback: [],
    };
  },
  async redirects() {
    return [
      { source: "/about", destination: "/#why", permanent: true },
      { source: "/cases", destination: "/#why", permanent: true },
      { source: "/pricing", destination: "/#faq", permanent: true },
      { source: "/contact", destination: "/#contact", permanent: true },
      { source: "/services/:path*", destination: "/#services", permanent: true },
      { source: "/industries/:path*", destination: "/#services", permanent: true },
    ];
  },
};

export default nextConfig;
