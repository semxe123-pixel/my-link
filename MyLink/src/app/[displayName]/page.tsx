"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import {
  DEFAULT_PROFILE,
  type LinkItem,
  type ProfileData,
} from "@/data/links";
import {
  findUserByDisplayName,
  formatFirestoreError,
  getDisplayNameFromEmail,
  incrementLinkClickInFirestore,
  subscribeLinks,
  type StoredUserProfile,
} from "@/lib/firestore-links";
import { useAuth } from "@/hooks/use-auth";
import { useProfile } from "@/hooks/use-profile";
import { AuthHeaderActions } from "@/components/auth-header-actions";
import { ProfileCard } from "@/components/ui/profile-card";
import { LinkItemRow } from "@/components/ui/link-item-row";
import { ToastSimple } from "@/components/ui/toast-simple";
import { Card } from "@/components/ui/card";

export default function UserPublicPage() {
  const params = useParams<{ displayName: string }>();
  const rawParam = params?.displayName ?? "";
  const targetDisplayName = useMemo(() => {
    try {
      return decodeURIComponent(rawParam).trim();
    } catch {
      return rawParam.trim();
    }
  }, [rawParam]);

  const {
    user: currentUser,
    isAuthLoading,
    isAuthenticating,
    signInWithGoogle,
    signOutUser,
  } = useAuth();
  const {
    displayName: currentUserDisplayName,
    profile: currentUserProfile,
  } = useProfile(currentUser);

  const [targetUserId, setTargetUserId] = useState<string | null>(null);
  const [targetProfileData, setTargetProfileData] =
    useState<StoredUserProfile | null>(null);
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isNotFound, setIsNotFound] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 2400);
  };

  // 1. displayName으로 유저 검색
  useEffect(() => {
    let isCancelled = false;
    let unsubscribeLinks: (() => void) | null = null;

    async function loadUserAndLinks() {
      if (!targetDisplayName) {
        setIsNotFound(true);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setIsNotFound(false);
      setErrorMessage(null);

      try {
        const found = await findUserByDisplayName(targetDisplayName);
        if (isCancelled) return;

        if (!found) {
          setIsNotFound(true);
          setIsLoading(false);
          return;
        }

        setTargetUserId(found.uid);
        setTargetProfileData(found.profile);

        // 2. users/{userId}/links 실시간 구독
        unsubscribeLinks = subscribeLinks(
          (nextLinks) => {
            if (isCancelled) return;
            setLinks(nextLinks);
            setIsLoading(false);
          },
          (errMsg) => {
            if (isCancelled) return;
            setErrorMessage(errMsg);
            setIsLoading(false);
          },
          found.uid
        );
      } catch (e) {
        if (isCancelled) return;
        console.error("Failed to load user page:", e);
        setErrorMessage(formatFirestoreError(e));
        setIsLoading(false);
      }
    }

    loadUserAndLinks();

    return () => {
      isCancelled = true;
      unsubscribeLinks?.();
    };
  }, [targetDisplayName]);

  if (isNotFound) {
    notFound();
  }

  const publicProfile: ProfileData = useMemo(() => {
    const name =
      targetProfileData?.displayName?.trim() || targetDisplayName || "사용자";
    const email = targetProfileData?.email?.trim();

    return {
      ...DEFAULT_PROFILE,
      avatarText: name.charAt(0).toUpperCase(),
      avatarUrl: targetProfileData?.photoURL || undefined,
      badge: targetProfileData?.badge?.trim() || email || DEFAULT_PROFILE.badge,
      greetingTitle: `안녕하세요,\n${name}님이에요`,
      bioText: targetProfileData?.bioText?.trim() || DEFAULT_PROFILE.bioText,
      contactEmail: email || DEFAULT_PROFILE.contactEmail,
      skills:
        targetProfileData?.skills && targetProfileData.skills.length > 0
          ? targetProfileData.skills
          : DEFAULT_PROFILE.skills,
      links,
    };
  }, [targetProfileData, targetDisplayName, links]);

  const handleCopyAction = (link: LinkItem) => {
    if (typeof window !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(link.url);
      showToast("이메일 주소를 복사했어요");
    } else {
      window.location.href = `mailto:${link.url}`;
    }
  };

  const handleCopyPageLink = () => {
    if (typeof window !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      showToast("페이지 링크를 복사했어요");
    }
  };

  const handleSignIn = async () => {
    const signedIn = await signInWithGoogle();
    if (signedIn) {
      const name = getDisplayNameFromEmail(
        signedIn.email,
        signedIn.displayName
      );
      showToast(`${name}님으로 로그인했어요`);
    }
  };

  const handleSignOut = async () => {
    const ok = await signOutUser();
    if (ok) {
      showToast("로그아웃했어요");
    }
  };

  const isMyPage = Boolean(
    currentUser && targetUserId && currentUser.uid === targetUserId
  );

  return (
    <div className="min-h-screen bg-background flex justify-center items-start px-4 pt-6 pb-32">
      <ToastSimple message={toastMessage} />

      <main className="w-full max-w-[440px] flex flex-col gap-4">
        {/* 상단 헤더 */}
        <header className="flex h-[52px] items-center justify-between px-1">
          <Link
            href="/"
            className="flex items-center gap-2 text-[17px] font-bold text-foreground hover:opacity-80 transition-opacity"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-[22px] h-[22px] text-primary shrink-0"
            >
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
            <span>마이링크</span>
          </Link>

          <div className="flex items-center gap-1.5">
            {isMyPage && (
              <Link
                href="/"
                className="inline-flex h-9 items-center rounded-xl px-2.5 text-xs font-semibold text-primary bg-secondary hover:bg-secondary/80 transition-colors"
              >
                편집하기
              </Link>
            )}
            <AuthHeaderActions
              user={currentUser}
              displayNameOverride={currentUserDisplayName}
              isAuthLoading={isAuthLoading}
              isAuthenticating={isAuthenticating}
              linkCount={currentUserProfile.links.length}
              onSignIn={handleSignIn}
              onSignOut={handleSignOut}
              onCopyLink={handleCopyPageLink}
            />
          </div>
        </header>

        {errorMessage && (
          <div
            role="alert"
            className="rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-xs leading-relaxed text-destructive"
          >
            {errorMessage}
          </div>
        )}

        {isLoading ? (
          <>
            <Card className="p-7 sm:p-8 bg-card shadow-card border border-black/[0.03]">
              <div className="flex flex-col gap-4 animate-pulse">
                <div className="flex items-center justify-between">
                  <div className="size-16 rounded-full bg-muted" />
                  <div className="h-6 w-28 rounded-full bg-muted" />
                </div>
                <div className="h-7 w-44 rounded-lg bg-muted" />
                <div className="h-4 w-full rounded-md bg-muted/70" />
                <div className="h-4 w-3/4 rounded-md bg-muted/70" />
              </div>
            </Card>
            <Card className="p-5 bg-card shadow-card border border-black/[0.03]">
              <div className="flex flex-col gap-3 animate-pulse">
                {[0, 1, 2].map((idx) => (
                  <div key={idx} className="flex items-center gap-3.5">
                    <div className="size-11 rounded-[14px] bg-muted shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3.5 w-28 rounded-md bg-muted" />
                      <div className="h-3 w-48 rounded-md bg-muted/70" />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </>
        ) : (
          <>
            <ProfileCard profile={publicProfile} />

            <section aria-label="바로가기 링크 목록">
              <Card className="p-0 overflow-hidden bg-card shadow-card border border-black/[0.03]">
                <div className="flex items-center justify-between px-5 pt-4 pb-2">
                  <span className="text-sm font-bold text-foreground">
                    바로가기{" "}
                    <span className="text-xs font-normal text-muted-foreground">
                      ({publicProfile.links.length})
                    </span>
                  </span>
                </div>

                <div className="flex flex-col divide-y divide-border/60">
                  {publicProfile.links.length === 0 ? (
                    <div className="py-12 text-center text-sm text-muted-foreground">
                      아직 등록된 링크가 없어요.
                    </div>
                  ) : (
                    publicProfile.links.map((link) => (
                      <LinkItemRow
                        key={link.id}
                        link={link}
                        onCopyAction={handleCopyAction}
                        onLinkClick={(clickedLink) => {
                          if (targetUserId) {
                            incrementLinkClickInFirestore(
                              clickedLink.id,
                              targetUserId
                            ).catch(() => {});
                          }
                        }}
                      />
                    ))
                  )}
                </div>
              </Card>
            </section>
          </>
        )}

        <footer className="text-center py-4 text-xs text-muted-foreground select-none">
          <p>© {new Date().getFullYear()} 마이링크 (MyLink)</p>
        </footer>
      </main>

      {!isLoading && (
        <div className="fixed bottom-0 left-0 right-0 z-40 flex justify-center px-4 pb-[calc(16px+env(safe-area-inset-bottom,0px))] bg-gradient-to-t from-background via-background/90 to-transparent pointer-events-none pt-6">
          <div className="w-full max-w-[440px] pointer-events-auto">
            <a
              href={`mailto:${publicProfile.contactEmail}`}
              className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-primary text-[17px] font-bold text-white shadow-[0_4px_12px_rgba(49,130,246,0.25)] hover:bg-primary/90 active:scale-[0.985] transition-all"
            >
              <span>이메일로 커피챗 제안하기</span>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-[18px] h-[18px] shrink-0"
              >
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
