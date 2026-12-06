"use client";

import { useState } from "react";
import Link from "next/link";
import { LinkItem } from "@/data/links";
import { useAuth } from "@/hooks/use-auth";
import { useProfile } from "@/hooks/use-profile";
import { ProfileCard } from "@/components/ui/profile-card";
import { LinkItemRow } from "@/components/ui/link-item-row";
import { ToastSimple } from "@/components/ui/toast-simple";
import { AddLinkDialog } from "@/components/add-link-dialog";
import { DeleteLinkDialog } from "@/components/delete-link-dialog";
import { AuthHeaderActions } from "@/components/auth-header-actions";
import { LandingPage } from "@/components/landing-page";
import { ProfilePreviewDialog } from "@/components/profile-preview-dialog";
import { EditProfileDialog } from "@/components/edit-profile-dialog";
import {
  getDisplayNameFromEmail,
  incrementLinkClickInFirestore,
} from "@/lib/firestore-links";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function Home() {
  const {
    user,
    isAuthLoading,
    isAuthenticating,
    authError,
    signInWithGoogle,
    signOutUser,
  } = useAuth();
  const {
    profile,
    displayName,
    isLoaded,
    isSaving,
    isSavingProfile,
    isRefreshing,
    updatingLinkId,
    deletingLinkId,
    syncError,
    refreshLinks,
    checkDisplayName,
    saveProfile,
    addLink,
    updateLink,
    deleteLink,
    resetToDefault,
  } = useProfile(user);
  const isUpdating = isSaving || isRefreshing;
  const activeError = authError || syncError;
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [deleteTargetLink, setDeleteTargetLink] = useState<LinkItem | null>(null);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 2400);
  };

  const handleCopyAction = (link: LinkItem) => {
    if (typeof window !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(link.url);
      showToast("이메일 주소를 복사했어요");
    } else {
      window.location.href = `mailto:${link.url}`;
    }
  };

  const getPersonalPageUrl = () => {
    if (typeof window === "undefined") return "";
    return displayName
      ? `${window.location.origin}/${encodeURIComponent(displayName)}`
      : window.location.href;
  };

  const handleShare = () => {
    const shareUrl = getPersonalPageUrl();
    if (typeof window !== "undefined" && navigator.share) {
      navigator.share({
        title: `${displayName || profile.avatarText}의 프로필 | 마이링크`,
        text: profile.bioText,
        url: shareUrl,
      }).catch(() => {});
    } else if (typeof window !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl);
      showToast("내 페이지 링크를 복사했어요");
    }
  };

  const handleAddLinkSubmit = async (newLink: Omit<LinkItem, "id">) => {
    const ok = await addLink(newLink);
    showToast(ok ? "새로운 링크를 저장했어요" : "링크 저장에 실패했어요");
    return ok;
  };

  const handleEditLink = async (
    linkId: string,
    updatedLink: Omit<LinkItem, "id">
  ) => {
    const ok = await updateLink(linkId, updatedLink);
    showToast(ok ? "링크를 수정했어요" : "링크 수정에 실패했어요");
    return ok;
  };

  const handleConfirmDeleteLink = async (linkId: string) => {
    const ok = await deleteLink(linkId);
    showToast(ok ? "링크를 삭제했어요" : "링크 삭제에 실패했어요");
    return ok;
  };

  const handleReset = async () => {
    if (confirm("초기 기본값으로 복원할까요?")) {
      const ok = await resetToDefault();
      showToast(ok ? "기본값으로 초기화했어요" : "초기화에 실패했어요");
    }
  };

  const handleRefresh = async () => {
    const ok = await refreshLinks();
    if (!ok) {
      showToast("목록을 새로고침하지 못했어요");
    }
  };

  const handleSignIn = async () => {
    const signedInUser = await signInWithGoogle();
    if (signedInUser) {
      const displayName = getDisplayNameFromEmail(
        signedInUser.email,
        signedInUser.displayName
      );
      showToast(`${displayName}님으로 로그인했어요`);
    }
  };

  const handleCopyPageLink = () => {
    if (typeof window !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(getPersonalPageUrl());
      showToast("내 페이지 링크를 복사했어요");
    }
  };

  const handleSignOut = async () => {
    const ok = await signOutUser();
    if (ok) {
      showToast("로그아웃했어요");
    }
  };

  const isLandingView = !isAuthLoading && !user;

  return (
    <div
      className={
        isLandingView
          ? "min-h-screen bg-background flex justify-center items-start px-4 sm:px-6 pt-6 pb-16"
          : "min-h-screen bg-background flex justify-center items-start px-4 pt-6 pb-32"
      }
    >
      {/* 토스 피드백 토스트 */}
      <ToastSimple message={toastMessage} />

      {/* 링크 추가 다이얼로그 모달 */}
      <AddLinkDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAddLink={handleAddLinkSubmit}
      />

      {/* 링크 삭제 확인 다이얼로그 모달 */}
      <DeleteLinkDialog
        link={deleteTargetLink}
        isDeleting={Boolean(
          deleteTargetLink && deletingLinkId === deleteTargetLink.id
        )}
        onOpenChange={(open) => {
          if (!open) setDeleteTargetLink(null);
        }}
        onConfirmDelete={handleConfirmDeleteLink}
      />

      {/* 내 페이지 미리 보기 모달 */}
      <ProfilePreviewDialog
        open={isPreviewOpen}
        onOpenChange={setIsPreviewOpen}
        profile={profile}
        onCopyAction={handleCopyAction}
        onCopyPageLink={handleCopyPageLink}
      />

      {/* 프로필 수정 다이얼로그 모달 */}
      <EditProfileDialog
        open={isEditProfileOpen}
        onOpenChange={setIsEditProfileOpen}
        profile={profile}
        currentDisplayName={displayName}
        isSaving={isSavingProfile}
        onCheckDisplayName={checkDisplayName}
        onSaveProfile={async (input) => {
          const result = await saveProfile(input);
          if (result.ok) {
            showToast("프로필을 저장했어요");
          }
          return result;
        }}
      />

      <main
        className={
          isLandingView
            ? "w-full max-w-5xl flex flex-col gap-6"
            : "w-full max-w-[440px] flex flex-col gap-4"
        }
      >
        {/* 상단 앱바 (TopBar) */}
        <header className="flex h-[52px] items-center justify-between px-1">
          <Link
            href="/"
            className="flex items-center gap-2 text-[17px] font-bold text-foreground hover:opacity-80 transition-opacity"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-6 h-6 text-primary shrink-0"
            >
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
            <span>{isLandingView ? "마이링크" : "프로필"}</span>
          </Link>

          <div className="flex items-center gap-1">
            {user && (
              <>
                {/* 개인별 페이지 이동 */}
                {displayName && (
                  <Link
                    href={`/${encodeURIComponent(displayName)}`}
                    title={`/${displayName} 개인 페이지로 이동`}
                    className="inline-flex h-9 items-center rounded-lg px-2 text-xs font-semibold text-primary hover:bg-secondary/70 transition-colors shrink-0"
                  >
                    내 페이지
                  </Link>
                )}

                {/* 기본값 초기화 버튼 */}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={isUpdating}
                  onClick={handleReset}
                  title="데모 데이터 기본값으로 초기화"
                  className="h-9 px-2 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground rounded-lg"
                >
                  {isSaving && !deletingLinkId ? "초기화 중..." : "초기화"}
                </Button>

                {/* 공유 버튼 */}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleShare}
                  className="h-9 px-2 gap-1 text-xs font-semibold text-muted-foreground hover:bg-muted hover:text-foreground active:scale-95 rounded-lg"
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
                    className="w-[15px] h-[15px] shrink-0"
                  >
                    <circle cx="18" cy="5" r="3" />
                    <circle cx="6" cy="12" r="3" />
                    <circle cx="18" cy="19" r="3" />
                    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                  </svg>
                  <span>공유</span>
                </Button>
              </>
            )}

            {/* Google 소셜 로그인 / 프로필 드롭다운 */}
            <AuthHeaderActions
              user={user}
              displayNameOverride={displayName}
              isAuthLoading={isAuthLoading}
              isAuthenticating={isAuthenticating}
              linkCount={profile.links.length}
              onSignIn={handleSignIn}
              onSignOut={handleSignOut}
              onEditProfile={() => setIsEditProfileOpen(true)}
              onPreview={() => setIsPreviewOpen(true)}
              onCopyLink={handleCopyPageLink}
            />
          </div>
        </header>

        {/* 인증 및 Firestore 연결 오류 안내 배너 */}
        {activeError && (
          <div
            role="alert"
            className="rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-xs leading-relaxed text-destructive"
          >
            {activeError}
          </div>
        )}

        {isAuthLoading ? (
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
        ) : !user ? (
          <LandingPage
            isAuthenticating={isAuthenticating}
            onSignIn={handleSignIn}
          />
        ) : (
          <>
            {/* 메인 프로필 카드 */}
            <ProfileCard
              profile={profile}
              onEdit={() => setIsEditProfileOpen(true)}
            />

        {/* 바로가기 링크 목록 섹션 */}
        <section aria-label="바로가기 링크 목록">
          <Card className="p-0 overflow-hidden bg-card shadow-card border border-black/[0.03]">
            {/* 섹션 헤더 & 링크 추가 CTA */}
            <div className="flex items-center justify-between px-5 pt-4 pb-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-foreground">
                  바로가기{" "}
                  <span className="text-xs font-normal text-muted-foreground">
                    ({profile.links.length})
                  </span>
                </span>
                {isUpdating && isLoaded && (
                  <span
                    role="status"
                    aria-live="polite"
                    className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold text-primary"
                  >
                    <svg
                      width="11"
                      height="11"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="animate-spin shrink-0"
                    >
                      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                    </svg>
                    <span>{isSaving ? "저장 중" : "갱신 중"}</span>
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                {/* 수동 새로고침 버튼 */}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={isUpdating}
                  onClick={handleRefresh}
                  title="목록 새로고침"
                  aria-label="목록 새로고침"
                  className="h-8 w-8 p-0 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground active:scale-95"
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={isRefreshing ? "animate-spin text-primary" : ""}
                  >
                    <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                    <path d="M3 3v5h5" />
                    <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
                    <path d="M16 16h5v5" />
                  </svg>
                </Button>

                {/* 링크 추가 다이얼로그 트리거 버튼 */}
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={isSaving}
                  onClick={() => setIsAddDialogOpen(true)}
                  className="h-8 px-3 gap-1 rounded-full text-xs font-bold bg-secondary text-primary hover:bg-secondary/80 active:scale-95"
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                  <span>링크 추가</span>
                </Button>
              </div>
            </div>

            {/* 업데이트/갱신 진행 표시 바 */}
            {isUpdating && isLoaded && (
              <div
                aria-hidden="true"
                className="h-0.5 w-full bg-secondary overflow-hidden"
              >
                <div className="h-full w-1/2 bg-primary/70 rounded-full animate-pulse mx-auto" />
              </div>
            )}

            {/* 링크 목록 */}
            <div className="flex flex-col divide-y divide-border/60">
              {!isLoaded ? (
                <div className="flex flex-col gap-3 p-5">
                  {[0, 1, 2].map((idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-3.5 animate-pulse"
                    >
                      <div className="size-11 rounded-[14px] bg-muted shrink-0" />
                      <div className="flex-1 space-y-2">
                        <div className="h-3.5 w-28 rounded-md bg-muted" />
                        <div className="h-3 w-48 rounded-md bg-muted/70" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : profile.links.length === 0 ? (
                <div className="py-12 text-center text-sm text-muted-foreground">
                  등록된 링크가 없어요. 상단의 &apos;링크 추가&apos;를 눌러보세요.
                </div>
              ) : (
                profile.links.map((link) => (
                  <LinkItemRow
                    key={link.id}
                    link={link}
                    onCopyAction={handleCopyAction}
                    onLinkClick={(clickedLink) => {
                      if (user) {
                        incrementLinkClickInFirestore(
                          clickedLink.id,
                          user.uid
                        ).catch(() => {});
                      }
                    }}
                    onEdit={handleEditLink}
                    onDelete={setDeleteTargetLink}
                    isUpdating={updatingLinkId === link.id}
                    isDeleting={deletingLinkId === link.id}
                  />
                ))
              )}
            </div>
          </Card>
        </section>
          </>
        )}

        {/* 푸터 */}
        <footer className="text-center py-4 text-xs text-muted-foreground select-none">
          <p>© {new Date().getFullYear()} 장연재. 토스 디자인 시스템(TDS) 스타일</p>
        </footer>
      </main>

      {/* TDS 시그니처: 화면 하단 고정 단일 강조 CTA (BottomCTA) */}
      {user && (
        <div className="fixed bottom-0 left-0 right-0 z-40 flex justify-center px-4 pb-[calc(16px+env(safe-area-inset-bottom,0px))] bg-gradient-to-t from-background via-background/90 to-transparent pointer-events-none pt-6">
          <div className="w-full max-w-[440px] pointer-events-auto">
            <a
              href={`mailto:${profile.contactEmail}`}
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
