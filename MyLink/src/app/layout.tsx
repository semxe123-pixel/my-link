import type { Metadata } from "next";
import "./globals.css";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";
import { FirebaseAnalytics } from "@/components/firebase-analytics";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

const SITE_TITLE = "마이링크 (MyLink) | 나만의 디지털 명함 & 링크 허브";
const SITE_DESCRIPTION =
  "흩어진 GitHub, 기술 블로그, 포트폴리오, 이메일 연락처를 단 하나의 깔끔한 디지털 명함에 담아 공유하고 클릭 통계를 확인하세요.";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : "http://localhost:3000"
  ),
  title: {
    default: SITE_TITLE,
    template: "%s | 마이링크 (MyLink)",
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "마이링크",
    "MyLink",
    "링크트리",
    "디지털 명함",
    "포트폴리오 링크",
    "개발자 프로필",
    "링크 모음",
  ],
  authors: [{ name: "MyLink" }],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: "마이링크 (MyLink)",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={cn("font-sans", geist.variable)}>
      <body>
        <FirebaseAnalytics />
        {children}
      </body>
    </html>
  );
}
