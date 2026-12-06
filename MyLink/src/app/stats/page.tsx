"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { useAuth } from "@/hooks/use-auth";
import { useProfile } from "@/hooks/use-profile";
import { AuthHeaderActions } from "@/components/auth-header-actions";
import { renderLinkIcon } from "@/components/ui/link-item-row";
import { Card, CardContent } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

const chartConfig = {
  clicks: {
    label: "클릭수",
    color: "#3182f6",
  },
} satisfies ChartConfig;

export default function StatsPage() {
  const router = useRouter();
  const {
    user,
    isAuthLoading,
    isAuthenticating,
    signInWithGoogle,
    signOutUser,
  } = useAuth();
  const { profile, displayName, isLoaded, syncError } = useProfile(user);

  // 비로그인 상태일 때 메인 페이지로 리다이렉트
  useEffect(() => {
    if (!isAuthLoading && !user) {
      router.replace("/");
    }
  }, [isAuthLoading, user, router]);

  const totalClicks = useMemo(
    () =>
      profile.links.reduce((sum, link) => sum + (link.clicks ?? 0), 0),
    [profile.links]
  );

  const sortedLinks = useMemo(
    () =>
      [...profile.links].sort(
        (a, b) => (b.clicks ?? 0) - (a.clicks ?? 0)
      ),
    [profile.links]
  );

  const topLink = sortedLinks[0];

  const chartData = useMemo(
    () =>
      sortedLinks.map((link) => ({
        name: link.title,
        shortName:
          link.title.length > 8 ? `${link.title.slice(0, 8)}…` : link.title,
        clicks: link.clicks ?? 0,
      })),
    [sortedLinks]
  );

  const handleCopyPageLink = () => {
    if (typeof window !== "undefined" && navigator.clipboard) {
      const targetUrl = displayName
        ? `${window.location.origin}/${encodeURIComponent(displayName)}`
        : window.location.href;
      navigator.clipboard.writeText(targetUrl);
    }
  };

  if (isAuthLoading || !user) {
    return (
      <div className="min-h-screen bg-background flex justify-center items-start px-4 pt-6 pb-20">
        <main className="w-full max-w-[440px] flex flex-col gap-4">
          <div className="h-[52px] flex items-center justify-between px-1">
            <div className="h-5 w-28 rounded-md bg-muted animate-pulse" />
            <div className="h-8 w-24 rounded-full bg-muted animate-pulse" />
          </div>
          <Card className="p-6 bg-card shadow-card border border-black/[0.03]">
            <div className="space-y-3 animate-pulse">
              <div className="h-4 w-24 rounded bg-muted" />
              <div className="h-9 w-32 rounded-lg bg-muted" />
              <div className="h-40 w-full rounded-2xl bg-muted/70" />
            </div>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex justify-center items-start px-4 pt-6 pb-20">
      <main className="w-full max-w-[440px] flex flex-col gap-4">
        {/* 상단 헤더 */}
        <header className="flex h-[52px] items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="flex items-center gap-1.5 text-[17px] font-bold text-foreground hover:opacity-80 transition-opacity"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-primary shrink-0"
              >
                <path d="M3 3v18h18" />
                <path d="m19 9-5 5-4-4-3 3" />
              </svg>
              <span>링크 통계</span>
            </Link>
          </div>

          <div className="flex items-center gap-1.5">
            <Link
              href="/"
              className="inline-flex h-9 items-center rounded-lg px-2 text-xs font-semibold text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            >
              마이페이지
            </Link>
            <AuthHeaderActions
              user={user}
              displayNameOverride={displayName}
              isAuthLoading={isAuthLoading}
              isAuthenticating={isAuthenticating}
              linkCount={profile.links.length}
              onSignIn={signInWithGoogle}
              onSignOut={signOutUser}
              onCopyLink={handleCopyPageLink}
            />
          </div>
        </header>

        {syncError && (
          <div
            role="alert"
            className="rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-xs leading-relaxed text-destructive"
          >
            {syncError}
          </div>
        )}

        {/* 요약 지표 카드 */}
        <div className="grid grid-cols-2 gap-3">
          <Card className="p-5 bg-card shadow-card border border-black/[0.03]">
            <CardContent className="p-0 flex flex-col gap-1">
              <span className="text-xs font-semibold text-muted-foreground">
                총 클릭수
              </span>
              {!isLoaded ? (
                <div className="h-8 w-16 rounded-md bg-muted animate-pulse mt-1" />
              ) : (
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-[28px] font-bold tracking-tight text-primary tabular-nums">
                    {totalClicks.toLocaleString()}
                  </span>
                  <span className="text-xs font-semibold text-muted-foreground">
                    회
                  </span>
                </div>
              )}
              <span className="text-[11px] text-muted-foreground mt-1">
                모든 링크 합산
              </span>
            </CardContent>
          </Card>

          <Card className="p-5 bg-card shadow-card border border-black/[0.03]">
            <CardContent className="p-0 flex flex-col gap-1">
              <span className="text-xs font-semibold text-muted-foreground">
                인기 링크
              </span>
              {!isLoaded ? (
                <div className="h-8 w-24 rounded-md bg-muted animate-pulse mt-1" />
              ) : topLink ? (
                <>
                  <span className="text-[16px] font-bold tracking-tight text-foreground truncate mt-1.5">
                    {topLink.title}
                  </span>
                  <span className="text-[11px] font-semibold text-primary mt-1">
                    {(topLink.clicks ?? 0).toLocaleString()}회 클릭 (총{" "}
                    {profile.links.length}개 링크)
                  </span>
                </>
              ) : (
                <span className="text-sm font-medium text-muted-foreground mt-2">
                  데이터 없음
                </span>
              )}
            </CardContent>
          </Card>
        </div>

        {/* shadcn Chart 컴포넌트 기반 링크별 클릭수 차트 */}
        <Card className="p-5 bg-card shadow-card border border-black/[0.03]">
          <CardContent className="p-0 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-[15px] font-bold text-foreground">
                  링크별 클릭수
                </h1>
                <p className="text-xs text-muted-foreground mt-0.5">
                  각 바로가기 링크의 누적 클릭 현황이에요.
                </p>
              </div>
              <span className="rounded-full bg-secondary px-2.5 py-1 text-[11px] font-bold text-primary">
                실시간
              </span>
            </div>

            {!isLoaded ? (
              <div className="h-[220px] w-full rounded-2xl bg-muted/60 animate-pulse" />
            ) : chartData.length === 0 ? (
              <div className="h-[180px] flex flex-col items-center justify-center rounded-2xl bg-toss-grey-50 text-center px-4">
                <p className="text-sm font-semibold text-muted-foreground">
                  아직 등록된 링크가 없어요.
                </p>
                <Link
                  href="/"
                  className="mt-2 text-xs font-bold text-primary hover:underline"
                >
                  링크 추가하러 가기 →
                </Link>
              </div>
            ) : (
              <ChartContainer config={chartConfig} className="h-[220px] w-full">
                <BarChart
                  data={chartData}
                  margin={{ top: 8, right: 8, left: -20, bottom: 4 }}
                >
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis
                    dataKey="shortName"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    fontSize={11}
                  />
                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                    fontSize={11}
                  />
                  <ChartTooltip
                    cursor={{ fill: "rgba(49, 130, 246, 0.08)" }}
                    content={<ChartTooltipContent valueSuffix="회" />}
                    labelFormatter={(_, payload) =>
                      payload?.[0]?.payload?.name ?? ""
                    }
                  />
                  <Bar
                    dataKey="clicks"
                    fill="var(--color-clicks)"
                    radius={[8, 8, 0, 0]}
                    maxBarSize={40}
                  />
                </BarChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        {/* 링크별 클릭 상세 목록 */}
        <Card className="p-0 overflow-hidden bg-card shadow-card border border-black/[0.03]">
          <div className="flex items-center justify-between px-5 pt-4 pb-2 border-b border-border/40">
            <span className="text-sm font-bold text-foreground">
              링크별 상세 ({sortedLinks.length})
            </span>
          </div>

          <div className="flex flex-col divide-y divide-border/60">
            {!isLoaded ? (
              <div className="p-5 space-y-3 animate-pulse">
                {[0, 1, 2].map((idx) => (
                  <div key={idx} className="h-10 rounded-xl bg-muted/70" />
                ))}
              </div>
            ) : sortedLinks.length === 0 ? (
              <div className="py-10 text-center text-xs text-muted-foreground">
                표시할 링크가 없어요.
              </div>
            ) : (
              sortedLinks.map((link, index) => {
                const clicks = link.clicks ?? 0;
                const percent =
                  totalClicks > 0 ? Math.round((clicks / totalClicks) * 100) : 0;

                return (
                  <div key={link.id} className="px-5 py-3.5 flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-4 text-xs font-bold text-muted-foreground text-center shrink-0">
                          {index + 1}
                        </span>
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
                          {renderLinkIcon(link.icon)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-foreground truncate">
                            {link.title}
                          </p>
                          <p className="text-[11px] text-muted-foreground truncate">
                            {link.url}
                          </p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-sm font-bold text-primary tabular-nums">
                          {clicks.toLocaleString()}회
                        </span>
                        <span className="block text-[10px] text-muted-foreground tabular-nums">
                          {percent}%
                        </span>
                      </div>
                    </div>

                    <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full bg-primary transition-all duration-300"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Card>
      </main>
    </div>
  );
}
