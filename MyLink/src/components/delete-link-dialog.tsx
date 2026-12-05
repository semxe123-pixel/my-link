"use client";

import * as React from "react";
import type { LinkItem } from "@/data/links";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface DeleteLinkDialogProps {
  link: LinkItem | null;
  isDeleting?: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirmDelete: (linkId: string) => Promise<boolean> | boolean | void;
}

export function DeleteLinkDialog({
  link,
  isDeleting = false,
  onOpenChange,
  onConfirmDelete,
}: DeleteLinkDialogProps) {
  const handleConfirm = async () => {
    if (!link || isDeleting) return;
    const result = await onConfirmDelete(link.id);
    if (result !== false) {
      onOpenChange(false);
    }
  };

  return (
    <Dialog
      open={Boolean(link)}
      onOpenChange={(nextOpen) => {
        if (isDeleting && !nextOpen) return;
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="max-w-[380px]">
        <DialogHeader>
          <DialogTitle>정말 삭제하시겠습니까?</DialogTitle>
          <DialogDescription>
            선택한 링크가 영구적으로 삭제됩니다.
          </DialogDescription>
        </DialogHeader>

        {link && (
          <div className="rounded-2xl bg-muted px-4 py-3 border border-border/60">
            <p className="text-sm font-bold text-foreground truncate">
              {link.title}
            </p>
            {link.subtitle && (
              <p className="text-xs text-muted-foreground truncate mt-0.5">
                {link.subtitle}
              </p>
            )}
          </div>
        )}

        <p className="text-xs font-semibold text-destructive">
          이 작업은 되돌릴 수 없습니다
        </p>

        <DialogFooter className="pt-2">
          <Button
            type="button"
            variant="outline"
            disabled={isDeleting}
            onClick={() => onOpenChange(false)}
            className="h-11 flex-1 rounded-xl font-semibold border-border hover:bg-muted"
          >
            취소
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={isDeleting}
            onClick={handleConfirm}
            className="h-11 flex-1 gap-1.5 rounded-xl font-bold active:scale-[0.985]"
          >
            {isDeleting ? (
              <>
                <svg
                  width="15"
                  height="15"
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
                <span>삭제 중...</span>
              </>
            ) : (
              "삭제하기"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
