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
import { cn } from "@/lib/utils";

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
  const averageClicks =
    profile.links.length > 0
      ? (totalClicks / profile.links.length).toFixed(1)
      : "0";
  const topLinkShare =
    topLink && totalClicks > 0
      ? Math.round(((topLink.clicks ?? 0) / totalClicks) * 100)
      : 0;

  const chartData = useMemo(
    () =>
      sortedLinks.map((link) => ({
        name: link.title,
        shortName:
          link.title.length > 7 ? `${link.title.slice(0, 7)}…` : link.title,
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
              <div className="h-44 w-full rounded-2xl bg-muted/70" />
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
          <Link
            href="/"
            className="flex items-center gap-2 text-[17px] font-bold text-foreground hover:opacity-80 transition-opacity"
          >
            <span className="flex size-8 items-center justify-center rounded-xl bg-secondary text-primary">
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 3v18h18" />
                <path d="m19 9-5 5-4-4-3 3" />
              </svg>
            </span>
            <span>링크 통계</span>
          </Link>

          <div className="flex items-center gap-1.5">
            <Link
              href="/"
              className="inline-flex h-9 items-center rounded-lg px-2.5 text-xs font-semibold text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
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

        {/* 히어로 총 클릭수 카드 */}
        <Card className="p-6 bg-gradient-to-br from-toss-blue-50/90 via-white to-white shadow-card border border-primary/10">
          <CardContent className="p-0 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-white/90 border border-primary/15 px-2.5 py-1 text-[11px] font-bold text-primary mb-2.5 shadow-2xs">
                  <span className="size-1.5 rounded-full bg-primary animate-pulse" />
                  <span>실시간 누적 리포트</span>
                </div>
                <p className="text-xs font-semibold text-toss-grey-600">
                  {displayName || "내"} 페이지 총 클릭수
                </p>
                {!isLoaded ? (
                  <div className="h-10 w-28 rounded-xl bg-muted animate-pulse mt-1" />
                ) : (
                  <div className="flex items-baseline gap-1.5 mt-1">
                    <span className="text-[36px] leading-none font-extrabold tracking-tight text-foreground tabular-nums">
                      {totalClicks.toLocaleString()}
                    </span>
                    <span className="text-sm font-bold text-primary">회</span>
                  </div>
                )}
              </div>

              <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-white shadow-[0_6px_16px_rgba(49,130,246,0.28)]">
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 20V10" />
                  <path d="M18 20V4" />
                  <path d="M6 20v-4" />
                </svg>
              </div>
            </div>

            {/* 서브 KPI 3열 */}
            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-primary/10">
              <div className="rounded-xl bg-white/80 px-3 py-2.5 border border-black/[0.03]">
                <span className="block text-[10px] font-medium text-muted-foreground">
                  등록 링크
                </span>
                <span className="mt-0.5 block text-sm font-bold text-foreground tabular-nums">
                  {profile.links.length}개
                </span>
              </div>
              <div className="rounded-xl bg-white/80 px-3 py-2.5 border border-black/[0.03]">
                <span className="block text-[10px] font-medium text-muted-foreground">
                  링크당 평균
                </span>
                <span className="mt-0.5 block text-sm font-bold text-foreground tabular-nums">
                  {averageClicks}회
                </span>
              </div>
              <div className="rounded-xl bg-white/80 px-3 py-2.5 border border-black/[0.03]">
                <span className="block text-[10px] font-medium text-muted-foreground">
                  1위 점유율
                </span>
                <span className="mt-0.5 block text-sm font-bold text-primary tabular-nums">
                  {topLinkShare}%
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 인기 링크 하이라이트 카드 */}
        {isLoaded && topLink && (
          <Card className="px-5 py-4 bg-card shadow-card border border-black/[0.03]">
            <CardContent className="p-0 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
                  {renderLinkIcon(topLink.icon)}
                </div>
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-primary">
                    <span>가장 인기 있는 링크</span>
                  </span>
                  <p className="text-sm font-bold text-foreground truncate">
                    {topLink.title}
                  </p>
                </div>
              </div>
              <div className="shrink-0 rounded-full bg-secondary px-3 py-1.5 text-xs font-bold text-primary tabular-nums">
                {(topLink.clicks ?? 0).toLocaleString()}회
              </div>
            </CardContent>
          </Card>
        )}

        {/* shadcn Chart 컴포넌트 기반 링크별 클릭수 차트 */}
        <Card className="p-6 bg-card shadow-card border border-black/[0.03]">
          <CardContent className="p-0 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-[16px] font-bold text-foreground">
                  링크별 클릭 분포
                </h1>
                <p className="text-xs text-muted-foreground mt-0.5">
                  막대에 마우스를 올리면 정확한 클릭수를 볼 수 있어요.
                </p>
              </div>
            </div>

            {!isLoaded ? (
              <div className="h-[230px] w-full rounded-2xl bg-muted/60 animate-pulse" />
            ) : chartData.length === 0 ? (
              <div className="h-[190px] flex flex-col items-center justify-center rounded-2xl bg-toss-grey-50 text-center px-4">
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
              <ChartContainer config={chartConfig} className="h-[230px] w-full">
                <BarChart
                  data={chartData}
                  margin={{ top: 10, right: 8, left: -22, bottom: 4 }}
                >
                  <defs>
                    <linearGradient
                      id="clicksBarGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#3182f6" stopOpacity={1} />
                      <stop
                        offset="100%"
                        stopColor="#6ea8fe"
                        stopOpacity={0.75}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    vertical={false}
                    strokeDasharray="3 3"
                    stroke="#e5e8eb"
                  />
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
                    cursor={{ fill: "rgba(49, 130, 246, 0.06)", radius: 8 }}
                    content={<ChartTooltipContent valueSuffix="회" />}
                    labelFormatter={(_, payload) =>
                      payload?.[0]?.payload?.name ?? ""
                    }
                  />
                  <Bar
                    dataKey="clicks"
                    fill="url(#clicksBarGradient)"
                    radius={[10, 10, 4, 4]}
                    maxBarSize={38}
                  />
                </BarChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        {/* 링크별 클릭 상세 순위 카드 */}
        <Card className="p-0 overflow-hidden bg-card shadow-card border border-black/[0.03]">
          <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-border/50">
            <span className="text-sm font-bold text-foreground">
              링크별 순위{" "}
              <span className="text-xs font-normal text-muted-foreground">
                ({sortedLinks.length})
              </span>
            </span>
            <span className="text-[11px] font-medium text-muted-foreground">
              클릭수 높은 순
            </span>
          </div>

          <div className="flex flex-col divide-y divide-border/50">
            {!isLoaded ? (
              <div className="p-5 space-y-3 animate-pulse">
                {[0, 1, 2].map((idx) => (
                  <div key={idx} className="h-12 rounded-xl bg-muted/70" />
                ))}
              </div>
            ) : sortedLinks.length === 0 ? (
              <div className="py-12 text-center text-xs text-muted-foreground">
                표시할 링크가 없어요.
              </div>
            ) : (
              sortedLinks.map((link, index) => {
                const clicks = link.clicks ?? 0;
                const percent =
                  totalClicks > 0 ? Math.round((clicks / totalClicks) * 100) : 0;

                return (
                  <div
                    key={link.id}
                    className="px-5 py-4 flex flex-col gap-2.5 hover:bg-toss-grey-50/70 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={cn(
                            "flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
                            index === 0
                              ? "bg-primary text-white shadow-xs"
                              : index < 3
                                ? "bg-secondary text-primary"
                                : "bg-muted text-muted-foreground"
                          )}
                        >
                          {index + 1}
                        </span>
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-[13px] bg-muted text-foreground">
                          {renderLinkIcon(link.icon)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-[14px] font-bold text-foreground truncate">
                            {link.title}
                          </p>
                          <p className="text-[11px] text-muted-foreground truncate">
                            {link.url}
                          </p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="inline-flex items-center rounded-full bg-secondary/70 px-2.5 py-0.5 text-xs font-bold text-primary tabular-nums">
                          {clicks.toLocaleString()}회
                        </span>
                        <span className="block text-[10px] font-medium text-muted-foreground tabular-nums mt-1">
                          비중 {percent}%
                        </span>
                      </div>
                    </div>

                    <div className="h-2 w-full rounded-full bg-muted/90 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-primary to-[#6ea8fe] transition-all duration-500"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Card>

        {/* 하단 빠른 이동 */}
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <Link
            href="/"
            className="flex h-11 items-center justify-center rounded-2xl bg-white border border-border/80 text-xs font-bold text-foreground hover:bg-muted/60 active:scale-[0.985] transition-all"
          >
            링크 관리하기
          </Link>
          {displayName && (
            <Link
              href={`/${encodeURIComponent(displayName)}`}
              className="flex h-11 items-center justify-center rounded-2xl bg-primary text-xs font-bold text-white shadow-[0_4px_12px_rgba(49,130,246,0.22)] hover:bg-primary/90 active:scale-[0.985] transition-all"
            >
              내 공개 페이지 보기
            </Link>
          )}
        </div>
      </main>
    </div>
  );
}
