import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { OrganizationJsonLd } from "@/components/seo/json-ld";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "AX-Consulting | 중소기업 AI 전환·Physical AI 컨설팅",
    template: "%s | AX-Consulting",
  },
  description:
    "중소 제조·의료·전통산업의 AI 전환(AX) 기술 컨설팅. 업무지능화와 Physical AI를 현장에 맞춘 2~4주 POC로 검증하고, 합의 기준 미달 시 POC 비용 50%를 환불합니다.",
  keywords: [
    "AI 자동화 컨설팅",
    "중소기업 AI 도입",
    "제조업 AI 자동화",
    "AI 교육 프로그램",
    "Physical AI",
    "AX 컨설팅",
    "업무 자동화",
  ],
  authors: [{ name: "AX-Consulting" }],
  creator: "AX-Consulting",
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: "https://www.ax-con.com",
    siteName: "AX-Consulting",
    title: "AX-Consulting | 중소기업 AI 전환·Physical AI 컨설팅",
    description:
      "중소 제조·의료·전통산업 AI 전환 기술 컨설팅. 업무지능화부터 Physical AI까지, POC로 먼저 증명합니다.",
  },
  twitter: {
    card: "summary_large_image",
    title: "AX-Consulting | 중소기업 AI 전환·Physical AI 컨설팅",
    description:
      "중소 제조·의료·전통산업 AI 전환 기술 컨설팅. 업무지능화부터 Physical AI까지, POC로 먼저 증명합니다.",
  },
  robots: {
    index: true,
    follow: true,
  },
  metadataBase: new URL("https://www.ax-con.com"),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        <link
          rel="stylesheet"
          as="style"
          crossOrigin="anonymous"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css"
        />
        <OrganizationJsonLd />
      </head>
      <body
        className={`${inter.variable} font-sans antialiased`}
        style={{ fontFamily: "Pretendard, var(--font-inter), sans-serif" }}
      >
        {children}
      </body>
    </html>
  );
}
