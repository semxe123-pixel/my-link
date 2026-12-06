import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "바로가기 링크 목록",
  description:
    "내 마이링크 계정에 저장된 바로가기 링크를 한눈에 확인하고 관리하세요.",
  alternates: {
    canonical: "/links",
  },
  openGraph: {
    title: "바로가기 링크 목록 | 마이링크 (MyLink)",
    description:
      "내 마이링크 계정에 저장된 바로가기 링크를 한눈에 확인하고 관리하세요.",
    url: "/links",
  },
  twitter: {
    card: "summary_large_image",
    title: "바로가기 링크 목록 | 마이링크 (MyLink)",
    description:
      "내 마이링크 계정에 저장된 바로가기 링크를 한눈에 확인하고 관리하세요.",
  },
};

export default function LinksLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
