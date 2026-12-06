"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { ProfileData, Skill } from "@/data/links";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const profileFormSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, { message: "디스플레이네임은 최소 2자 이상 입력해 주세요" })
    .max(20, { message: "디스플레이네임은 최대 20자까지 입력할 수 있어요" })
    .refine((val) => !/\s/.test(val), {
      message: "공백 없이 입력해 주세요",
    }),
  badge: z
    .string()
    .trim()
    .min(1, { message: "뱃지 문구를 입력해 주세요" })
    .max(25, { message: "뱃지는 최대 25자까지 입력할 수 있어요" }),
  bioText: z
    .string()
    .trim()
    .min(1, { message: "소개글을 입력해 주세요" })
    .max(120, { message: "소개글은 최대 120자까지 입력할 수 있어요" }),
  skillsText: z
    .string()
    .trim()
    .max(120, { message: "기술 스택은 최대 120자까지 입력할 수 있어요" }),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

type CheckState =
  | { status: "idle" }
  | { status: "checking" }
  | { status: "available"; message: string; checkedName: string }
  | { status: "taken"; message: string; checkedName: string };

interface EditProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profile: ProfileData;
  currentDisplayName: string;
  isSaving?: boolean;
  onCheckDisplayName: (
    displayName: string
  ) => Promise<{ available: boolean; message: string }>;
  onSaveProfile: (input: {
    displayName: string;
    badge: string;
    bioText: string;
    skills: Skill[];
  }) => Promise<{ ok: boolean; error?: string }>;
}

export function EditProfileDialog({
  open,
  onOpenChange,
  profile,
  currentDisplayName,
  isSaving = false,
  onCheckDisplayName,
  onSaveProfile,
}: EditProfileDialogProps) {
  const [checkState, setCheckState] = React.useState<CheckState>({
    status: "idle",
  });

  const {
    register,
    handleSubmit,
    watch,
    reset,
    trigger,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      displayName: currentDisplayName,
      badge: profile.badge,
      bioText: profile.bioText,
      skillsText: profile.skills.map((s) => s.name).join(", "),
    },
    mode: "all",
    criteriaMode: "all",
  });

  const displayNameValue = watch("displayName") || "";
  const bioValue = watch("bioText") || "";
  const isBusy = isSaving || isSubmitting;

  React.useEffect(() => {
    if (open) {
      reset({
        displayName: currentDisplayName,
        badge: profile.badge,
        bioText: profile.bioText,
        skillsText: profile.skills.map((s) => s.name).join(", "),
      });
      setCheckState({ status: "idle" });
    }
  }, [open, currentDisplayName, profile.badge, profile.bioText, profile.skills, reset]);

  // 디스플레이네임 입력 변경 시 이전 중복 확인 상태 초기화
  React.useEffect(() => {
    const trimmed = displayNameValue.trim();
    if (
      checkState.status !== "idle" &&
      checkState.status !== "checking" &&
      checkState.checkedName !== trimmed
    ) {
      setCheckState({ status: "idle" });
    }
  }, [displayNameValue, checkState]);

  const handleCheckDuplicate = async () => {
    const isValid = await trigger("displayName");
    if (!isValid) return;

    const trimmed = displayNameValue.trim();
    if (trimmed === currentDisplayName.trim()) {
      clearErrors("displayName");
      setCheckState({
        status: "available",
        message: "현재 사용 중인 디스플레이네임이에요.",
        checkedName: trimmed,
      });
      return;
    }

    setCheckState({ status: "checking" });
    const result = await onCheckDisplayName(trimmed);
    if (result.available) {
      clearErrors("displayName");
      setCheckState({
        status: "available",
        message: result.message,
        checkedName: trimmed,
      });
    } else {
      setError("displayName", { type: "manual", message: result.message });
      setCheckState({
        status: "taken",
        message: result.message,
        checkedName: trimmed,
      });
    }
  };

  const onSubmit = async (data: ProfileFormValues) => {
    const trimmedName = data.displayName.trim();

    // 변경된 이름인데 아직 중복 확인이 완료되지 않았으면 저장 직전에 자동 확인
    if (
      trimmedName !== currentDisplayName.trim() &&
      !(
        checkState.status === "available" &&
        checkState.checkedName === trimmedName
      )
    ) {
      setCheckState({ status: "checking" });
      const checkResult = await onCheckDisplayName(trimmedName);
      if (!checkResult.available) {
        setError("displayName", {
          type: "manual",
          message: checkResult.message,
        });
        setCheckState({
          status: "taken",
          message: checkResult.message,
          checkedName: trimmedName,
        });
        return;
      }
      setCheckState({
        status: "available",
        message: checkResult.message,
        checkedName: trimmedName,
      });
    }

    const parsedSkills: Skill[] = data.skillsText
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 10)
      .map((name, idx) => ({
        name,
        brand: idx < 2,
      }));

    const result = await onSaveProfile({
      displayName: trimmedName,
      badge: data.badge.trim(),
      bioText: data.bioText.trim(),
      skills: parsedSkills.length > 0 ? parsedSkills : profile.skills,
    });

    if (result.ok) {
      onOpenChange(false);
    } else if (result.error) {
      setError("displayName", { type: "manual", message: result.error });
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (isBusy && !nextOpen) return;
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="max-w-[420px] max-h-[88vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>프로필 수정</DialogTitle>
          <DialogDescription>
            디스플레이네임과 프로필 카드 정보를 수정할 수 있어요.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="flex flex-col gap-4 py-1"
        >
          {/* 디스플레이네임 + 중복 확인 */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-foreground">
                디스플레이네임 <span className="text-destructive">*</span>
              </label>
              <span
                className={cn(
                  "text-[11px]",
                  displayNameValue.length > 20
                    ? "text-destructive font-semibold"
                    : "text-muted-foreground"
                )}
              >
                {displayNameValue.length}/20
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Input
                placeholder="예: yuanjae"
                maxLength={24}
                isError={!!errors.displayName}
                disabled={isBusy}
                className="flex-1"
                {...register("displayName")}
              />
              <Button
                type="button"
                variant="secondary"
                disabled={isBusy || checkState.status === "checking"}
                onClick={handleCheckDuplicate}
                className="h-12 px-3.5 rounded-xl bg-secondary text-primary text-xs font-bold hover:bg-secondary/80 shrink-0"
              >
                {checkState.status === "checking" ? "확인 중..." : "중복 확인"}
              </Button>
            </div>

            {errors.displayName ? (
              <p className="text-[12px] font-medium text-destructive">
                {errors.displayName.message}
              </p>
            ) : checkState.status === "available" ? (
              <p className="text-[12px] font-medium text-[#04B068]">
                ✓ {checkState.message}
              </p>
            ) : (
              <p className="text-[11px] text-muted-foreground">
                다른 사용자와 겹치지 않는 고유한 이름을 사용할 수 있어요.
              </p>
            )}
          </div>

          {/* 뱃지 */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-foreground">
              소속 / 뱃지 <span className="text-destructive">*</span>
            </label>
            <Input
              placeholder="예: 🎓 정보시스템학과"
              maxLength={30}
              isError={!!errors.badge}
              disabled={isBusy}
              {...register("badge")}
            />
            {errors.badge && (
              <p className="text-[12px] font-medium text-destructive">
                {errors.badge.message}
              </p>
            )}
          </div>

          {/* 한 줄 소개 */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-foreground">
                소개글 <span className="text-destructive">*</span>
              </label>
              <span
                className={cn(
                  "text-[11px]",
                  bioValue.length > 120
                    ? "text-destructive font-semibold"
                    : "text-muted-foreground"
                )}
              >
                {bioValue.length}/120
              </span>
            </div>
            <textarea
              rows={3}
              maxLength={130}
              disabled={isBusy}
              placeholder="나를 소개하는 문구를 적어보세요"
              className={cn(
                "flex w-full rounded-xl border bg-muted/80 px-4 py-3 text-[15px] text-foreground transition-all",
                "placeholder:text-muted-foreground/70 focus-visible:outline-none focus-visible:bg-white focus-visible:ring-2",
                "disabled:cursor-not-allowed disabled:opacity-50 resize-none",
                errors.bioText
                  ? "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20"
                  : "border-transparent focus-visible:border-primary focus-visible:ring-primary/20"
              )}
              {...register("bioText")}
            />
            {errors.bioText && (
              <p className="text-[12px] font-medium text-destructive">
                {errors.bioText.message}
              </p>
            )}
          </div>

          {/* 관심 분야 및 기술 */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-foreground">
              관심 분야 및 기술 (쉼표로 구분)
            </label>
            <Input
              placeholder="예: Next.js, React, TypeScript, Python"
              maxLength={125}
              isError={!!errors.skillsText}
              disabled={isBusy}
              {...register("skillsText")}
            />
            {errors.skillsText && (
              <p className="text-[12px] font-medium text-destructive">
                {errors.skillsText.message}
              </p>
            )}
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              disabled={isBusy}
              onClick={() => onOpenChange(false)}
              className="h-12 flex-1 rounded-xl font-semibold border-border hover:bg-muted"
            >
              취소
            </Button>
            <Button
              type="submit"
              disabled={isBusy}
              className="h-12 flex-1 gap-1.5 rounded-xl bg-primary text-white font-bold hover:bg-primary/90 active:scale-[0.985] shadow-[0_4px_12px_rgba(49,130,246,0.25)]"
            >
              {isBusy ? (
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
                  <span>저장 중...</span>
                </>
              ) : (
                "저장하기"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
