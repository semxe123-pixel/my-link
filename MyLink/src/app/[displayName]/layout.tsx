import type { Metadata } from "next";
import { fetchOgUserSummary } from "@/lib/og-helpers";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ displayName: string }>;
}): Promise<Metadata> {
  const { displayName: rawParam } = await params;
  let decodedName = rawParam;
  try {
    decodedName = decodeURIComponent(rawParam).trim();
  } catch {
    decodedName = rawParam.trim();
  }

  const summary = await fetchOgUserSummary(decodedName || "MyLink");
  const title = `${summary.displayName}님의 마이링크`;
  const description = `${summary.badge} · ${summary.bioText}`;
  const canonicalPath = `/${encodeURIComponent(summary.displayName)}`;

  return {
    title,
    description,
    keywords: [summary.displayName, "마이링크", "MyLink", ...summary.skills],
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "profile",
      locale: "ko_KR",
      siteName: "마이링크 (MyLink)",
      title: `${title} | 마이링크 (MyLink)`,
      description,
      url: canonicalPath,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | 마이링크 (MyLink)`,
      description,
    },
  };
}

export default function UserPublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
