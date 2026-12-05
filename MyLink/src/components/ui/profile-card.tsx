"use client";

import * as React from "react";
import { ProfileData } from "@/data/links";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface ProfileCardProps {
  profile: ProfileData;
  className?: string;
}

export function ProfileCard({ profile, className }: ProfileCardProps) {
  const [imgError, setImgError] = React.useState(false);

  React.useEffect(() => {
    setImgError(false);
  }, [profile.avatarUrl]);

  return (
    <Card className={cn("p-7 sm:p-8 bg-card shadow-card border border-black/[0.03]", className)}>
      <CardContent className="p-0 flex flex-col">
        {/* 아바타 & 유저 이메일/뱃지 행 */}
        <div className="flex items-center justify-between gap-3 mb-5">
          {profile.avatarUrl && !imgError ? (
            <img
              src={profile.avatarUrl}
              alt={`${profile.avatarText} 프로필 사진`}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="size-16 rounded-full object-cover border border-black/[0.06] shadow-sm shrink-0"
            />
          ) : (
            <div className="flex size-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-toss-blue-50 to-[#d4e8ff] text-2xl font-bold text-primary select-none">
              {profile.avatarText}
            </div>
          )}
          <Badge
            variant="default"
            title={profile.badge}
            className="text-xs px-3 py-1 bg-secondary text-primary font-bold max-w-[230px] truncate"
          >
            {profile.badge}
          </Badge>
        </div>

        {/* 인사말 & 소개 */}
        <h1 className="text-[25px] font-bold leading-[1.35] tracking-tight text-foreground whitespace-pre-line mb-3">
          {profile.greetingTitle}
        </h1>
        <p className="text-[15px] leading-relaxed text-toss-grey-700 break-keep mb-6">
          {profile.bioText}
        </p>

        {/* 관심 분야 및 기술 스택 칩 */}
        <div className="pt-4 border-t border-border">
          <div className="text-[13px] font-semibold text-muted-foreground mb-2.5">
            관심 분야 및 기술
          </div>
          <div className="flex flex-wrap gap-2">
            {profile.skills.map((skill) => (
              <Badge
                key={skill.name}
                variant={skill.brand ? "brand" : "outline"}
                className={cn(
                  "h-8 px-3.5 text-xs font-semibold rounded-full",
                  skill.brand
                    ? "bg-secondary text-primary border-primary/20"
                    : "bg-card text-toss-grey-800 border-border"
                )}
              >
                {skill.name}
              </Badge>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
