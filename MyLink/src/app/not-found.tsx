import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex justify-center items-center px-4 py-12">
      <main className="w-full max-w-[440px]">
        <Card className="p-8 bg-card shadow-card border border-black/[0.03]">
          <CardContent className="p-0 flex flex-col items-center text-center">
            <div className="mb-5 flex size-16 items-center justify-center rounded-full bg-secondary text-lg font-bold text-primary">
              404
            </div>

            <h1 className="text-[22px] font-bold leading-snug tracking-tight text-foreground mb-2.5 break-keep">
              페이지를 찾을 수 없어요
            </h1>
            <p className="text-sm leading-relaxed text-toss-grey-700 break-keep mb-7">
              입력하신 이름의 사용자를 찾을 수 없거나,
              <br />
              주소가 변경되었을 수 있어요.
            </p>

            <Link
              href="/"
              className="flex h-12 w-full items-center justify-center rounded-2xl bg-primary text-[15px] font-bold text-white shadow-[0_4px_12px_rgba(49,130,246,0.25)] hover:bg-primary/90 active:scale-[0.985] transition-all"
            >
              홈으로 돌아가기
            </Link>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
