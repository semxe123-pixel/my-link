"use client";

import * as React from "react";
import type { LinkItem, ProfileData } from "@/data/links";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { ProfileCard } from "@/components/ui/profile-card";
import { LinkItemRow } from "@/components/ui/link-item-row";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface ProfilePreviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profile: ProfileData;
  onCopyAction: (link: LinkItem) => void;
  onCopyPageLink: () => void;
}

export function ProfilePreviewDialog({
  open,
  onOpenChange,
  profile,
  onCopyAction,
  onCopyPageLink,
}: ProfilePreviewDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[440px] max-h-[85vh] overflow-y-auto bg-background p-5">
        <DialogHeader>
          <DialogTitle>내 페이지 미리 보기</DialogTitle>
          <DialogDescription>
            방문자에게 실제로 보이는 화면이에요.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-3">
          <ProfileCard profile={profile} className="p-5 sm:p-6" />

          <Card className="p-0 overflow-hidden bg-card shadow-card border border-black/[0.03]">
            <div className="px-5 pt-4 pb-2 border-b border-border/40">
              <span className="text-sm font-bold text-foreground">
                바로가기{" "}
                <span className="text-xs font-normal text-muted-foreground">
                  ({profile.links.length})
                </span>
              </span>
            </div>
            <div className="flex flex-col divide-y divide-border/60">
              {profile.links.length === 0 ? (
                <div className="py-10 text-center text-xs text-muted-foreground">
                  아직 등록된 링크가 없어요.
                </div>
              ) : (
                profile.links.map((link) => (
                  <LinkItemRow
                    key={link.id}
                    link={link}
                    onCopyAction={onCopyAction}
                  />
                ))
              )}
            </div>
          </Card>
        </div>

        <DialogFooter className="pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={onCopyPageLink}
            className="h-11 flex-1 rounded-xl bg-white font-semibold border-border hover:bg-muted"
          >
            링크 복사
          </Button>
          <Button
            type="button"
            onClick={() => onOpenChange(false)}
            className="h-11 flex-1 rounded-xl bg-primary text-white font-bold hover:bg-primary/90"
          >
            닫기
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
