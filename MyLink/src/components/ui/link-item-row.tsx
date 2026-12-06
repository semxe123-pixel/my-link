"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LinkItem } from "@/data/links";
import {
  linkFormSchema,
  type LinkFormValues,
  ICON_OPTIONS,
  normalizeLinkFormValues,
} from "@/lib/link-form-schema";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface LinkItemRowProps {
  link: LinkItem;
  onCopyAction?: (link: LinkItem) => void;
  onLinkClick?: (link: LinkItem) => void;
  onEdit?: (
    linkId: string,
    updated: Omit<LinkItem, "id">
  ) => Promise<boolean> | boolean | void;
  onDelete?: (link: LinkItem) => void;
  isUpdating?: boolean;
  isDeleting?: boolean;
  className?: string;
}

export const renderLinkIcon = (icon: LinkItem["icon"]) => {
  const commonProps = {
    width: 22,
    height: 22,
    viewBox: "0 0 24 24" as const,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: "w-[22px] h-[22px] shrink-0",
  };

  switch (icon) {
    case "github":
      return (
        <svg {...commonProps}>
          <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
        </svg>
      );
    case "blog":
      return (
        <svg {...commonProps}>
          <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
          <path d="M6 6h10" />
          <path d="M6 10h10" />
        </svg>
      );
    case "portfolio":
      return (
        <svg {...commonProps}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
        </svg>
      );
    case "linkedin":
      return (
        <svg {...commonProps}>
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
          <rect width="4" height="12" x="2" y="9" />
          <circle cx="4" cy="4" r="2" />
        </svg>
      );
    case "email":
      return (
        <svg {...commonProps}>
          <rect width="20" height="16" x="2" y="4" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
      );
    case "link":
    default:
      return (
        <svg {...commonProps}>
          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
          <polyline points="15 3 21 3 21 9" />
          <line x1="10" y1="14" x2="21" y2="3" />
        </svg>
      );
  }
};

function InlineEditForm({
  link,
  isUpdating,
  onCancel,
  onSave,
}: {
  link: LinkItem;
  isUpdating: boolean;
  onCancel: () => void;
  onSave: (data: Omit<LinkItem, "id">) => Promise<boolean | void>;
}) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<LinkFormValues>({
    resolver: zodResolver(linkFormSchema),
    defaultValues: {
      icon: link.icon,
      title: link.title,
      subtitle: link.subtitle,
      url: link.url,
    },
    mode: "all",
    criteriaMode: "all",
  });

  const selectedIcon = watch("icon");
  const titleValue = watch("title") || "";
  const subtitleValue = watch("subtitle") || "";
  const isBusy = isUpdating || isSubmitting;

  const handleIconSelect = (iconType: LinkItem["icon"]) => {
    setValue("icon", iconType, { shouldValidate: true });
    trigger("url");
  };

  const onSubmit = async (data: LinkFormValues) => {
    const result = await onSave(normalizeLinkFormValues(data));
    if (result !== false) {
      onCancel();
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="w-full px-5 py-4 bg-toss-grey-50/70 space-y-3"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-primary">링크 인라인 수정</span>
        <span className="text-[11px] text-muted-foreground">
          저장 시 즉시 반영돼요
        </span>
      </div>

      {/* 아이콘 선택 */}
      <div className="grid grid-cols-3 gap-1.5">
        {ICON_OPTIONS.map((opt) => {
          const isSelected = selectedIcon === opt.type;
          return (
            <button
              key={opt.type}
              type="button"
              disabled={isBusy}
              onClick={() => handleIconSelect(opt.type)}
              className={cn(
                "flex items-center gap-1.5 rounded-xl px-2 py-1.5 text-[11px] font-medium border transition-all active:scale-[0.98]",
                isSelected
                  ? "border-primary bg-secondary text-primary font-bold"
                  : "border-border bg-white text-muted-foreground hover:bg-muted/50 hover:text-foreground"
              )}
            >
              <span className="scale-75 origin-left shrink-0">
                {renderLinkIcon(opt.type)}
              </span>
              <span className="truncate">{opt.label}</span>
            </button>
          );
        })}
      </div>

      {/* 제목 */}
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <label className="text-[11px] font-semibold text-foreground">
            제목 <span className="text-destructive">*</span>
          </label>
          <span
            className={cn(
              "text-[10px]",
              titleValue.length > 30
                ? "text-destructive font-semibold"
                : "text-muted-foreground"
            )}
          >
            {titleValue.length}/30
          </span>
        </div>
        <Input
          placeholder="예: GitHub, 포트폴리오"
          maxLength={35}
          isError={!!errors.title}
          disabled={isBusy}
          className="h-10 rounded-xl bg-white text-sm"
          {...register("title")}
        />
        {errors.title && (
          <p className="text-[11px] font-medium text-destructive">
            {errors.title.message}
          </p>
        )}
      </div>

      {/* 한 줄 설명 */}
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <label className="text-[11px] font-semibold text-foreground">
            한 줄 설명 (선택)
          </label>
          <span
            className={cn(
              "text-[10px]",
              subtitleValue.length > 60
                ? "text-destructive font-semibold"
                : "text-muted-foreground"
            )}
          >
            {subtitleValue.length}/60
          </span>
        </div>
        <Input
          placeholder="방문자에게 보여질 짧은 소개글"
          maxLength={65}
          isError={!!errors.subtitle}
          disabled={isBusy}
          className="h-10 rounded-xl bg-white text-sm"
          {...register("subtitle")}
        />
        {errors.subtitle && (
          <p className="text-[11px] font-medium text-destructive">
            {errors.subtitle.message}
          </p>
        )}
      </div>

      {/* 연결 주소 */}
      <div className="space-y-1">
        <label className="text-[11px] font-semibold text-foreground">
          {selectedIcon === "email" ? "이메일 주소" : "연결 주소 (URL)"}{" "}
          <span className="text-destructive">*</span>
        </label>
        <Input
          type={selectedIcon === "email" ? "email" : "text"}
          placeholder={
            selectedIcon === "email"
              ? "contact@example.com"
              : "https://github.com/username"
          }
          isError={!!errors.url}
          disabled={isBusy}
          className="h-10 rounded-xl bg-white text-sm"
          {...register("url")}
        />
        {errors.url && (
          <p className="text-[11px] font-medium text-destructive">
            {errors.url.message}
          </p>
        )}
      </div>

      {/* 취소 / 저장 버튼 */}
      <div className="flex items-center gap-2 pt-1">
        <Button
          type="button"
          variant="outline"
          disabled={isBusy}
          onClick={onCancel}
          className="h-10 flex-1 rounded-xl bg-white text-xs font-semibold border-border hover:bg-muted"
        >
          취소
        </Button>
        <Button
          type="submit"
          disabled={isBusy}
          className="h-10 flex-1 gap-1.5 rounded-xl bg-primary text-xs font-bold text-white hover:bg-primary/90 active:scale-[0.985]"
        >
          {isBusy ? (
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
      </div>
    </form>
  );
}

export function LinkItemRow({
  link,
  onCopyAction,
  onLinkClick,
  onEdit,
  onDelete,
  isUpdating = false,
  isDeleting = false,
  className,
}: LinkItemRowProps) {
  const [isEditing, setIsEditing] = React.useState(false);

  if (isEditing && onEdit) {
    return (
      <InlineEditForm
        link={link}
        isUpdating={isUpdating}
        onCancel={() => setIsEditing(false)}
        onSave={async (updated) => {
          const result = await onEdit(link.id, updated);
          return result !== false;
        }}
      />
    );
  }

  const content = (
    <div className="flex items-center gap-3.5 min-w-0 flex-1">
      <div className="flex w-11 h-11 shrink-0 items-center justify-center rounded-[14px] bg-muted text-foreground transition-colors group-hover:bg-toss-grey-200">
        {renderLinkIcon(link.icon)}
      </div>
      <div className="flex flex-col text-left min-w-0">
        <span className="text-[15px] font-bold tracking-tight text-foreground truncate">
          {link.title}
        </span>
        <span className="text-xs font-normal text-muted-foreground truncate">
          {link.subtitle}
        </span>
      </div>
    </div>
  );

  const baseClasses = cn(
    "group relative flex flex-1 min-w-0 items-center justify-between pl-5 pr-2 py-3.5 transition-all duration-120",
    "hover:bg-toss-grey-50 active:scale-[0.985] active:bg-muted select-none",
    className
  );

  return (
    <div
      className={cn(
        "relative flex items-center w-full group/row transition-opacity",
        isDeleting && "opacity-50 pointer-events-none"
      )}
    >
      {link.isCopyAction ? (
        <button
          type="button"
          onClick={() => {
            onLinkClick?.(link);
            onCopyAction?.(link);
          }}
          className={cn(baseClasses, "cursor-pointer border-none bg-transparent")}
        >
          {content}
        </button>
      ) : (
        <a
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => onLinkClick?.(link)}
          className={baseClasses}
        >
          {content}
        </a>
      )}

      {/* 항상 표시되는 수정 / 삭제 액션 버튼 */}
      {(onEdit || onDelete) && (
        <div className="flex items-center gap-1 pr-3 shrink-0">
          {onEdit && (
            <button
              type="button"
              disabled={isDeleting || isUpdating}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsEditing(true);
              }}
              title="링크 수정"
              aria-label={`${link.title} 수정`}
              className="flex items-center justify-center size-8 rounded-xl bg-muted/80 text-muted-foreground hover:bg-secondary hover:text-primary active:scale-95 transition-all"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                <path d="m15 5 4 4" />
              </svg>
            </button>
          )}

          {onDelete && (
            <button
              type="button"
              disabled={isDeleting}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onDelete(link);
              }}
              title={isDeleting ? "삭제 중" : "링크 삭제"}
              aria-label={`${link.title} 삭제`}
              className={cn(
                "flex items-center justify-center size-8 rounded-xl transition-all active:scale-95",
                isDeleting
                  ? "bg-muted text-muted-foreground"
                  : "bg-red-50 text-destructive hover:bg-destructive hover:text-white"
              )}
            >
              {isDeleting ? (
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="animate-spin"
                >
                  <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                </svg>
              ) : (
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 6h18" />
                  <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                  <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                </svg>
              )}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
