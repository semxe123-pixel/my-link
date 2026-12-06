"use client";

import { useState } from "react";
import { LinkItem } from "@/data/links";
import { useAuth } from "@/hooks/use-auth";
import { useProfile } from "@/hooks/use-profile";
import { LinkItemRow } from "@/components/ui/link-item-row";
import { ToastSimple } from "@/components/ui/toast-simple";
import { AddLinkDialog } from "@/components/add-link-dialog";
import { DeleteLinkDialog } from "@/components/delete-link-dialog";
import { AuthHeaderActions } from "@/components/auth-header-actions";
import { LoginRequiredCard } from "@/components/login-required-card";
import { ProfilePreviewDialog } from "@/components/profile-preview-dialog";
import { EditProfileDialog } from "@/components/edit-profile-dialog";
import {
  getDisplayNameFromEmail,
  incrementLinkClickInFirestore,
} from "@/lib/firestore-links";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function LinksOnlyPage() {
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
      const targetUrl = displayName
        ? `${window.location.origin}/${encodeURIComponent(displayName)}`
        : window.location.href;
      navigator.clipboard.writeText(targetUrl);
      showToast("내 페이지 링크를 복사했어요");
    }
  };

  const handleSignOut = async () => {
    const ok = await signOutUser();
    if (ok) {
      showToast("로그아웃했어요");
    }
  };

  return (
    <div className="min-h-screen bg-background flex justify-center items-start px-4 pt-6 pb-20">
      {/* 피드백 토스트 */}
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

      <main className="w-full max-w-[440px] flex flex-col gap-4">
        {/* 상단 헤더 */}
        <header className="flex h-[52px] items-center justify-between px-1">
          <Link
            href="/"
            className="flex items-center gap-2 text-[17px] font-bold text-foreground hover:opacity-80 transition-opacity"
          >
            <span>🔗 바로가기 목록</span>
          </Link>
          <div className="flex items-center gap-2">
            {user && displayName && (
              <Link
                href={`/${encodeURIComponent(displayName)}`}
                className="text-xs font-semibold text-primary hover:underline"
              >
                내 페이지
              </Link>
            )}
            <Link
              href="/"
              className="text-xs font-semibold text-muted-foreground hover:text-foreground hover:underline"
            >
              전체 프로필
            </Link>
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
          <Card className="p-6 bg-card shadow-card border border-black/[0.03]">
            <div className="flex flex-col gap-3 animate-pulse">
              <div className="h-5 w-32 rounded-md bg-muted" />
              <div className="h-12 w-full rounded-xl bg-muted/70" />
              <div className="h-12 w-full rounded-xl bg-muted/70" />
            </div>
          </Card>
        ) : !user ? (
          <LoginRequiredCard
            isAuthenticating={isAuthenticating}
            onSignIn={handleSignIn}
          />
        ) : (
          /* 링크 목록 섹션 (shadcn/ui Card & LinkItemRow) */
          <section aria-label="링크 목록">
          <Card className="p-0 overflow-hidden bg-card shadow-card border border-black/[0.03]">
            <div className="flex items-center justify-between px-5 pt-4 pb-2 border-b border-border/40">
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
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={isUpdating}
                  onClick={handleRefresh}
                  title="목록 새로고침"
                  aria-label="목록 새로고침"
                  className="h-7 w-7 p-0 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground active:scale-95"
                >
                  <svg
                    width="13"
                    height="13"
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

                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={isSaving}
                  onClick={() => setIsAddDialogOpen(true)}
                  className="h-7 px-2.5 gap-1 rounded-full text-xs font-bold bg-secondary text-primary hover:bg-secondary/80"
                >
                  + 추가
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
                  등록된 링크가 없어요. 상단의 &apos;+ 추가&apos;를 눌러보세요.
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
        )}

        {/* 푸터 */}
        <footer className="text-center py-6 text-xs text-muted-foreground select-none">
          <p>© {new Date().getFullYear()} MyLink. shadcn/ui & Tailwind CSS</p>
        </footer>
      </main>
    </div>
  );
}
