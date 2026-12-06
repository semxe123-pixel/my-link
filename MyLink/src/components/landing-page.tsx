"use client";

import * as React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GoogleLogoIcon } from "@/components/auth-header-actions";
import { renderLinkIcon } from "@/components/ui/link-item-row";
import { cn } from "@/lib/utils";
import type { LinkItem } from "@/data/links";

interface LandingPageProps {
  isAuthenticating: boolean;
  onSignIn: () => void;
}

interface DemoPersona {
  id: string;
  tabLabel: string;
  avatarText: string;
  badge: string;
  greeting: string;
  bio: string;
  skills: string[];
  links: { title: string; subtitle: string; icon: LinkItem["icon"]; clicks: number }[];
}

const DEMO_PERSONAS: DemoPersona[] = [
  {
    id: "dev",
    tabLabel: "💻 개발자",
    avatarText: "연",
    badge: "🎓 정보시스템학과",
    greeting: "안녕하세요,\n개발자 연재예요",
    bio: "데이터와 코드로 일상의 문제를 해결해요. 견고한 소프트웨어를 만들기 위해 꾸준히 배우고 있어요.",
    skills: ["Next.js", "TypeScript", "React", "Firebase"],
    links: [
      { title: "GitHub", subtitle: "오픈소스 기여와 코드 저장소", icon: "github", clicks: 128 },
      { title: "기술 블로그 (Velog)", subtitle: "개발 회고와 트러블슈팅", icon: "blog", clicks: 84 },
      { title: "이메일 주소 복사", subtitle: "contact@example.com", icon: "email", clicks: 42 },
    ],
  },
  {
    id: "data",
    tabLabel: "📊 데이터 분석가",
    avatarText: "하",
    badge: "📈 Data Analyst",
    greeting: "안녕하세요,\n데이터로 말하는 하영예요",
    bio: "비즈니스 지표 속에서 인사이트를 찾고, 누구나 이해하기 쉬운 대시보드로 연결합니다.",
    skills: ["Python", "SQL", "Tableau", "GA4"],
    links: [
      { title: "Kaggle 포트폴리오", subtitle: "데이터 분석 & 모델링 노트북", icon: "portfolio", clicks: 96 },
      { title: "노션 케이스 스터디", subtitle: "퍼널 개선 프로젝트 기록", icon: "link", clicks: 73 },
      { title: "LinkedIn 프로필", subtitle: "커리어 히스토리 보기", icon: "linkedin", clicks: 51 },
    ],
  },
  {
    id: "design",
    tabLabel: "🎨 디자이너",
    avatarText: "수",
    badge: "✨ Product Designer",
    greeting: "안녕하세요,\n디자이너 수민이에요",
    bio: "사용자의 작은 불편을 관찰하고, 간결하고 직관적인 인터페이스를 설계합니다.",
    skills: ["Figma", "Design System", "UX Research", "Framer"],
    links: [
      { title: "포트폴리오 아카이브", subtitle: "모바일 앱 리디자인 케이스", icon: "portfolio", clicks: 142 },
      { title: "디자인 인사이트 블로그", subtitle: "TDS와 마이크로 인터랙션", icon: "blog", clicks: 67 },
      { title: "커피챗 문의하기", subtitle: "hello@design.kr", icon: "email", clicks: 39 },
    ],
  },
];

const FEATURES = [
  {
    emoji: "⚡",
    title: "10초 만에 링크 관리",
    description:
      "복잡한 관리자 페이지 없이 바로 추가하고, 인라인으로 수정하고, 안전하게 삭제할 수 있어요.",
    tag: "실시간 저장",
  },
  {
    emoji: "📊",
    title: "한눈에 보는 클릭 통계",
    description:
      "방문자가 어떤 링크를 가장 많이 눌렀는지 실시간 차트와 순위 리포트로 확인해요.",
    tag: "차트 리포트",
  },
  {
    emoji: "🔗",
    title: "나만의 고유 주소",
    description:
      "원하는 디스플레이네임으로 나만의 /이름 페이지를 만들고 어디든 깔끔하게 공유해 보세요.",
    tag: "중복 확인 지원",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Google 로그인",
    desc: "별도 회원가입 없이 클릭 한 번으로 내 계정을 연결해요.",
  },
  {
    step: "02",
    title: "프로필 & 링크 구성",
    desc: "나만의 닉네임과 소개, GitHub·블로그·포트폴리오를 담아요.",
  },
  {
    step: "03",
    title: "공유하고 통계 확인",
    desc: "고유 링크를 이력서·SNS에 공유하고 클릭 반응을 확인해요.",
  },
];

export function LandingPage({ isAuthenticating, onSignIn }: LandingPageProps) {
  const [selectedPersonaId, setSelectedPersonaId] = React.useState<string>("dev");
  const [demoClicks, setDemoClicks] = React.useState<Record<string, number>>({});

  const activePersona =
    DEMO_PERSONAS.find((p) => p.id === selectedPersonaId) ?? DEMO_PERSONAS[0];

  const handleDemoLinkClick = (title: string) => {
    setDemoClicks((prev) => ({
      ...prev,
      [title]: (prev[title] ?? 0) + 1,
    }));
  };

  return (
    <div className="w-full flex flex-col gap-12 sm:gap-16 pb-16">
      {/* 1. 히어로 섹션 (모바일 1열 / 데스크톱 2열 반응형) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center pt-2 sm:pt-6">
        {/* 좌측 카피 & CTA */}
        <div className="lg:col-span-6 flex flex-col items-start text-left">
          <div className="inline-flex items-center gap-2 rounded-full bg-secondary px-3.5 py-1.5 text-xs font-bold text-primary mb-5">
            <span className="size-2 rounded-full bg-primary animate-pulse" />
            <span>나만의 디지털 명함 &amp; 링크 허브</span>
          </div>

          <h1 className="text-[32px] sm:text-[42px] font-extrabold leading-[1.22] tracking-tight text-foreground break-keep mb-4">
            흩어진 내 링크를,
            <br />
            <span className="text-primary">단 하나의 명함</span>으로
          </h1>

          <p className="text-[15px] sm:text-[17px] leading-relaxed text-toss-grey-700 break-keep mb-7 max-w-[460px]">
            GitHub, 기술 블로그, 포트폴리오, 이메일 연락까지.
            <br className="hidden sm:inline" />
            토스 감성의 정갈한 모바일 프로필 페이지를 10초 만에 만들어 보세요.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
            <Button
              type="button"
              disabled={isAuthenticating}
              onClick={onSignIn}
              className="h-13 px-6 gap-2.5 rounded-2xl bg-primary text-[15px] font-bold text-white shadow-[0_6px_18px_rgba(49,130,246,0.28)] hover:bg-primary/90 active:scale-[0.985]"
            >
              {isAuthenticating ? (
                <>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="animate-spin shrink-0"
                  >
                    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                  </svg>
                  <span>Google 로그인 중...</span>
                </>
              ) : (
                <>
                  <GoogleLogoIcon size={17} />
                  <span>Google로 무료 시작하기</span>
                </>
              )}
            </Button>

            <a
              href="#live-demo"
              className="inline-flex h-13 items-center justify-center rounded-2xl bg-white border border-border/90 px-5 text-[14px] font-bold text-foreground hover:bg-muted/60 active:scale-[0.985] transition-all"
            >
              미리 체험해 보기 ↓
            </a>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <span className="text-[#04B068] font-bold">✓</span> 별도 회원가입 없음
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="text-[#04B068] font-bold">✓</span> 실시간 클릭 통계
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="text-[#04B068] font-bold">✓</span> 모바일·PC 완벽 반응형
            </span>
          </div>
        </div>

        {/* 우측 인터랙티브 프리뷰 목업 */}
        <div id="live-demo" className="lg:col-span-6 flex flex-col gap-3">
          {/* 직군 프리셋 전환 탭 */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs font-bold text-muted-foreground">
              직군별 샘플 눌러보기
            </span>
            <div className="flex items-center gap-1.5 rounded-full bg-white p-1 border border-border/70 shadow-2xs">
              {DEMO_PERSONAS.map((persona) => {
                const isActive = persona.id === activePersona.id;
                return (
                  <button
                    key={persona.id}
                    type="button"
                    onClick={() => setSelectedPersonaId(persona.id)}
                    className={cn(
                      "rounded-full px-3 py-1.5 text-xs font-bold transition-all active:scale-95",
                      isActive
                        ? "bg-primary text-white shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {persona.tabLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 미니 마이링크 프리뷰 카드 */}
          <Card className="p-5 sm:p-6 bg-white shadow-dialog border border-black/[0.04] relative overflow-hidden">
            <CardContent className="p-0 flex flex-col gap-4">
              {/* 상단 주소창 느낌 바 */}
              <div className="flex items-center justify-between rounded-xl bg-toss-grey-50 px-3.5 py-2 border border-border/50">
                <div className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-red-400/70" />
                  <span className="size-2 rounded-full bg-amber-400/70" />
                  <span className="size-2 rounded-full bg-emerald-400/70" />
                </div>
                <span className="text-[11px] font-semibold text-muted-foreground truncate">
                  mylink.app/
                  <span className="text-primary font-bold">
                    {activePersona.avatarText}
                  </span>
                </span>
                <span className="text-[10px] font-bold text-primary bg-secondary px-2 py-0.5 rounded-full">
                  LIVE
                </span>
              </div>

              {/* 미니 프로필 */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex size-13 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-toss-blue-50 to-[#d4e8ff] text-xl font-bold text-primary">
                  {activePersona.avatarText}
                </div>
                <Badge className="bg-secondary text-primary font-bold text-[11px] px-2.5 py-1">
                  {activePersona.badge}
                </Badge>
              </div>

              <div>
                <h2 className="text-[20px] font-bold leading-snug text-foreground whitespace-pre-line mb-1.5">
                  {activePersona.greeting}
                </h2>
                <p className="text-xs leading-relaxed text-toss-grey-700 break-keep">
                  {activePersona.bio}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {activePersona.skills.map((skill, idx) => (
                  <Badge
                    key={skill}
                    variant={idx < 2 ? "brand" : "outline"}
                    className={cn(
                      "px-2.5 py-0.5 text-[11px] font-semibold rounded-full",
                      idx < 2
                        ? "bg-secondary text-primary border-primary/20"
                        : "bg-card text-toss-grey-800 border-border"
                    )}
                  >
                    {skill}
                  </Badge>
                ))}
              </div>

              {/* 인터랙티브 링크 목록 (클릭 시 데모 클릭수 증가) */}
              <div className="rounded-2xl border border-border/70 divide-y divide-border/60 overflow-hidden bg-white">
                {activePersona.links.map((item) => {
                  const extra = demoClicks[item.title] ?? 0;
                  return (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => handleDemoLinkClick(item.title)}
                      className="flex w-full items-center justify-between px-3.5 py-2.5 text-left hover:bg-toss-grey-50 active:scale-[0.99] transition-all"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
                          {renderLinkIcon(item.icon)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-foreground truncate">
                            {item.title}
                          </p>
                          <p className="text-[11px] text-muted-foreground truncate">
                            {item.subtitle}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 ml-2 rounded-full bg-secondary px-2 py-0.5 text-[10px] font-bold text-primary tabular-nums">
                        {(item.clicks + extra).toLocaleString()}회
                      </span>
                    </button>
                  );
                })}
              </div>

              <p className="text-center text-[11px] text-muted-foreground">
                링크를 클릭해 실시간 클릭수 증가를 미리 체험해 보세요!
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* 2. 핵심 기능 3열 Bento 카드 */}
      <section className="flex flex-col gap-5">
        <div className="text-center max-w-[520px] mx-auto">
          <span className="text-xs font-bold text-primary">WHY MYLINK</span>
          <h2 className="text-[22px] sm:text-[26px] font-extrabold tracking-tight text-foreground mt-1 break-keep">
            필요한 기능만 깔끔하게 담았어요
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {FEATURES.map((feat) => (
            <Card
              key={feat.title}
              className="p-6 bg-card shadow-card border border-black/[0.03] hover:-translate-y-0.5 transition-transform"
            >
              <CardContent className="p-0 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-secondary text-xl">
                    {feat.emoji}
                  </span>
                  <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">
                    {feat.tag}
                  </span>
                </div>
                <h3 className="text-[16px] font-bold text-foreground">
                  {feat.title}
                </h3>
                <p className="text-xs sm:text-[13px] leading-relaxed text-toss-grey-700 break-keep">
                  {feat.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* 3. 3단계 시작 가이드 */}
      <section className="flex flex-col gap-5">
        <Card className="p-6 sm:p-8 bg-card shadow-card border border-black/[0.03]">
          <CardContent className="p-0 flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <span className="text-xs font-bold text-primary">HOW IT WORKS</span>
                <h2 className="text-[20px] sm:text-[24px] font-extrabold tracking-tight text-foreground mt-1">
                  3단계면 바로 완성돼요
                </h2>
              </div>
              <span className="text-xs text-muted-foreground">
                복잡한 설정 없이 브라우저에서 바로 시작
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {STEPS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl bg-toss-grey-50 p-4 border border-border/60 flex flex-col gap-2"
                >
                  <span className="text-xs font-extrabold text-primary tabular-nums">
                    STEP {item.step}
                  </span>
                  <h3 className="text-sm font-bold text-foreground">
                    {item.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-toss-grey-700 break-keep">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* 4. 하단 파이널 CTA 카드 */}
      <section>
        <Card className="p-7 sm:p-10 bg-gradient-to-br from-toss-blue-50 via-white to-white shadow-card border border-primary/15">
          <CardContent className="p-0 flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
            <div className="flex flex-col gap-1.5">
              <h2 className="text-[20px] sm:text-[24px] font-extrabold tracking-tight text-foreground break-keep">
                지금 내 링크 페이지를 만들어 보세요
              </h2>
              <p className="text-xs sm:text-sm text-toss-grey-700 break-keep">
                이력서, GitHub README, SNS 바이오에 붙일 수 있는 깔끔한 개인 링크가 바로 만들어져요.
              </p>
            </div>

            <Button
              type="button"
              disabled={isAuthenticating}
              onClick={onSignIn}
              className="h-12 px-6 gap-2 rounded-2xl bg-primary text-sm font-bold text-white shadow-[0_4px_14px_rgba(49,130,246,0.28)] hover:bg-primary/90 active:scale-[0.985] shrink-0 w-full sm:w-auto"
            >
              <GoogleLogoIcon size={16} />
              <span>{isAuthenticating ? "로그인 중..." : "Google로 시작하기"}</span>
            </Button>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
