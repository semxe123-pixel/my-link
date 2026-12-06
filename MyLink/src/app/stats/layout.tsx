import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "링크 통계",
  description:
    "마이링크에 등록된 모든 링크의 총 클릭수와 링크별 클릭 분포를 차트로 확인하세요.",
  alternates: {
    canonical: "/stats",
  },
  robots: {
    index: false,
    follow: false,
  },
  openGraph: {
    title: "링크 통계 | 마이링크 (MyLink)",
    description:
      "마이링크에 등록된 모든 링크의 총 클릭수와 링크별 클릭 분포를 차트로 확인하세요.",
    url: "/stats",
  },
  twitter: {
    card: "summary_large_image",
    title: "링크 통계 | 마이링크 (MyLink)",
    description:
      "마이링크에 등록된 모든 링크의 총 클릭수와 링크별 클릭 분포를 차트로 확인하세요.",
  },
};

export default function StatsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
