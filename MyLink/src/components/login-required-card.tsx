"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { GoogleLogoIcon } from "@/components/auth-header-actions";

interface LoginRequiredCardProps {
  isAuthenticating: boolean;
  onSignIn: () => void;
}

export function LoginRequiredCard({
  isAuthenticating,
  onSignIn,
}: LoginRequiredCardProps) {
  return (
    <Card className="p-7 sm:p-8 bg-card shadow-card border border-black/[0.03]">
      <CardContent className="p-0 flex flex-col items-center text-center">
        <div className="mb-5 flex size-16 items-center justify-center rounded-full bg-secondary text-primary">
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </div>

        <h1 className="text-[22px] font-bold leading-snug tracking-tight text-foreground mb-2.5 break-keep">
          로그인 후 이용할 수 있어요
        </h1>
        <p className="text-sm leading-relaxed text-toss-grey-700 break-keep mb-6">
          Google 계정으로 로그인하면 내 계정 전용 공간에 바로가기 링크를
          저장하고, 프로필 정보와 링크 목록을 실시간으로 관리할 수 있어요.
        </p>

        <div className="w-full rounded-2xl bg-toss-grey-50 border border-border/60 p-4 text-left space-y-2.5 mb-6">
          <div className="flex items-start gap-2.5 text-xs text-toss-grey-700">
            <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-secondary text-primary font-bold">
              1
            </span>
            <span>내 Google 계정 프로필과 이메일이 카드에 자동으로 반영돼요.</span>
          </div>
          <div className="flex items-start gap-2.5 text-xs text-toss-grey-700">
            <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-secondary text-primary font-bold">
              2
            </span>
            <span>나만의 링크를 추가·인라인 수정·삭제하고 안전하게 보관해요.</span>
          </div>
          <div className="flex items-start gap-2.5 text-xs text-toss-grey-700">
            <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-secondary text-primary font-bold">
              3
            </span>
            <span>다른 기기에서도 같은 Google 계정으로 로그인하면 바로 이어져요.</span>
          </div>
        </div>

        <Button
          type="button"
          disabled={isAuthenticating}
          onClick={onSignIn}
          className="h-12 w-full gap-2 rounded-2xl bg-primary text-[15px] font-bold text-white shadow-[0_4px_12px_rgba(49,130,246,0.25)] hover:bg-primary/90 active:scale-[0.985]"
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
              <span>Google 계정으로 로그인하기</span>
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
