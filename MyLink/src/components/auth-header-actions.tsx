"use client";

import * as React from "react";
import Link from "next/link";
import type { User } from "firebase/auth";
import { Button } from "@/components/ui/button";
import { getDisplayNameFromEmail } from "@/lib/firestore-links";
import { cn } from "@/lib/utils";

export function GoogleLogoIcon({ size = 15 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

interface AuthHeaderActionsProps {
  user: User | null;
  displayNameOverride?: string;
  isAuthLoading: boolean;
  isAuthenticating: boolean;
  linkCount?: number;
  onSignIn: () => void;
  onSignOut: () => void;
  onEditProfile?: () => void;
  onPreview?: () => void;
  onCopyLink?: () => void;
}

export function AuthHeaderActions({
  user,
  displayNameOverride,
  isAuthLoading,
  isAuthenticating,
  linkCount = 0,
  onSignIn,
  onSignOut,
  onEditProfile,
  onPreview,
  onCopyLink,
}: AuthHeaderActionsProps) {
  const [imgError, setImgError] = React.useState(false);
  const [isOpen, setIsOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setImgError(false);
  }, [user?.photoURL]);

  React.useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  if (isAuthLoading) {
    return (
      <div
        className="h-9 w-24 rounded-xl bg-muted animate-pulse"
        aria-hidden="true"
      />
    );
  }

  if (!user) {
    return (
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={isAuthenticating}
        onClick={onSignIn}
        className="h-9 px-3 gap-1.5 rounded-xl bg-white border-border text-xs font-bold text-foreground hover:bg-muted active:scale-95 shadow-xs"
      >
        {isAuthenticating ? (
          <>
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-spin shrink-0 text-primary"
            >
              <path d="M21 12a9 9 0 1 1-6.219-8.56" />
            </svg>
            <span>로그인 중...</span>
          </>
        ) : (
          <>
            <GoogleLogoIcon size={14} />
            <span>Google 로그인</span>
          </>
        )}
      </Button>
    );
  }

  const displayName =
    displayNameOverride?.trim() ||
    getDisplayNameFromEmail(user.email, user.displayName);
  const initial = displayName.charAt(0).toUpperCase();
  const personalPageHref = `/${encodeURIComponent(displayName)}`;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="menu"
        onClick={() => setIsOpen((prev) => !prev)}
        className={cn(
          "flex items-center gap-1.5 rounded-full bg-white border border-border/80 pl-1 pr-2.5 py-1 shadow-2xs max-w-[155px] transition-all hover:bg-muted/50 active:scale-95",
          isOpen && "ring-2 ring-primary/20 border-primary/40"
        )}
      >
        {user.photoURL && !imgError ? (
          <img
            src={user.photoURL}
            alt={displayName}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="size-6 rounded-full object-cover shrink-0"
          />
        ) : (
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary text-[11px] font-bold text-primary">
            {initial}
          </span>
        )}
        <span className="text-xs font-semibold text-foreground truncate">
          {displayName}
        </span>
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cn(
            "text-muted-foreground shrink-0 transition-transform duration-150",
            isOpen && "rotate-180"
          )}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {isOpen && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-64 rounded-2xl bg-white p-2 shadow-dialog border border-black/[0.06] z-50 animate-in fade-in zoom-in-95 duration-150"
        >
          {/* 계정 정보 요약 */}
          <div className="px-3 py-2.5 rounded-xl bg-toss-grey-50 mb-1.5">
            <div className="flex items-center gap-2.5">
              {user.photoURL && !imgError ? (
                <img
                  src={user.photoURL}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="size-9 rounded-full object-cover shrink-0 border border-black/[0.05]"
                />
              ) : (
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-bold text-primary">
                  {initial}
                </span>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <p className="text-sm font-bold text-foreground truncate">
                    {displayName}
                  </p>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground border border-border/70 shrink-0">
                    <GoogleLogoIcon size={10} />
                    <span>Google</span>
                  </span>
                </div>
                {user.email && (
                  <p className="text-[11px] text-muted-foreground truncate mt-0.5">
                    {user.email}
                  </p>
                )}
              </div>
            </div>
            <div className="mt-2 pt-2 border-t border-border/60 flex items-center justify-between text-[11px]">
              <span className="text-muted-foreground">저장된 링크</span>
              <span className="font-bold text-primary">{linkCount}개</span>
            </div>
          </div>

          {/* 메뉴 항목 */}
          <div className="flex flex-col gap-0.5">
            <Link
              href={personalPageHref}
              role="menuitem"
              onClick={() => setIsOpen(false)}
              className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-foreground hover:bg-muted transition-colors"
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-muted-foreground shrink-0"
                >
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                  <polyline points="15 3 21 3 21 9" />
                  <line x1="10" y1="14" x2="21" y2="3" />
                </svg>
                <span>개인 페이지 이동</span>
              </span>
              <span className="text-[11px] font-normal text-muted-foreground truncate max-w-[80px] ml-2">
                /{displayName}
              </span>
            </Link>

            <Link
              href="/stats"
              role="menuitem"
              onClick={() => setIsOpen(false)}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-foreground hover:bg-muted transition-colors"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-muted-foreground shrink-0"
              >
                <path d="M3 3v18h18" />
                <path d="m19 9-5 5-4-4-3 3" />
              </svg>
              <span>링크 통계</span>
            </Link>

            {onEditProfile && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setIsOpen(false);
                  onEditProfile();
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-foreground hover:bg-muted transition-colors"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-muted-foreground shrink-0"
                >
                  <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                  <path d="m15 5 4 4" />
                </svg>
                <span>프로필 수정</span>
              </button>
            )}

            {onPreview && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setIsOpen(false);
                  onPreview();
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-foreground hover:bg-muted transition-colors"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-muted-foreground shrink-0"
                >
                  <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
                <span>내 페이지 미리 보기</span>
              </button>
            )}

            {onCopyLink && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setIsOpen(false);
                  onCopyLink();
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-foreground hover:bg-muted transition-colors"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-muted-foreground shrink-0"
                >
                  <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                  <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                </svg>
                <span>링크 복사</span>
              </button>
            )}
          </div>

          <div className="my-1.5 border-t border-border/60" />

          <button
            type="button"
            role="menuitem"
            disabled={isAuthenticating}
            onClick={() => {
              setIsOpen(false);
              onSignOut();
            }}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-destructive hover:bg-red-50 transition-colors"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="shrink-0"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            <span>{isAuthenticating ? "로그아웃 중..." : "로그아웃"}</span>
          </button>
        </div>
      )}
    </div>
  );
}
