import { z } from "zod";
import type { LinkItem } from "@/data/links";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const URL_REGEX =
  /^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(:\d+)?(\/[^\s]*)?$/;

export const linkFormSchema = z
  .object({
    icon: z.enum(["link", "github", "blog", "portfolio", "linkedin", "email"]),
    title: z
      .string()
      .trim()
      .min(1, { message: "링크 제목을 입력해 주세요" })
      .max(30, { message: "제목은 최대 30자까지 입력할 수 있어요" }),
    subtitle: z
      .string()
      .trim()
      .max(60, { message: "한 줄 설명은 최대 60자까지 입력할 수 있어요" })
      .optional()
      .or(z.literal("")),
    url: z
      .string()
      .trim()
      .min(1, { message: "연결 주소(URL)를 입력해 주세요" }),
  })
  .superRefine((data, ctx) => {
    const url = data.url.trim();
    if (!url) return;

    if (data.icon === "email") {
      if (!EMAIL_REGEX.test(url)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["url"],
          message: "올바른 이메일 형식(예: contact@example.com)을 입력해 주세요",
        });
      }
    } else {
      if (!URL_REGEX.test(url)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["url"],
          message:
            "올바른 웹 주소(예: https://example.com 또는 github.com)를 입력해 주세요",
        });
      }
    }
  });

export type LinkFormValues = z.infer<typeof linkFormSchema>;

export const ICON_OPTIONS: { type: LinkItem["icon"]; label: string }[] = [
  { type: "link", label: "일반 링크" },
  { type: "github", label: "GitHub" },
  { type: "blog", label: "블로그" },
  { type: "portfolio", label: "포트폴리오" },
  { type: "linkedin", label: "LinkedIn" },
  { type: "email", label: "이메일 복사" },
];

export function normalizeLinkFormValues(
  data: LinkFormValues
): Omit<LinkItem, "id"> {
  const trimmedUrl = data.url.trim();
  const isCopyAction =
    data.icon === "email" ||
    (trimmedUrl.includes("@") && !trimmedUrl.startsWith("http"));

  let formattedUrl = trimmedUrl;
  if (
    !isCopyAction &&
    !formattedUrl.startsWith("http://") &&
    !formattedUrl.startsWith("https://")
  ) {
    formattedUrl = `https://${formattedUrl}`;
  }

  return {
    title: data.title.trim(),
    subtitle:
      (data.subtitle && data.subtitle.trim()) ||
      (isCopyAction ? formattedUrl : "바로가기 링크예요"),
    url: formattedUrl,
    icon: data.icon,
    isCopyAction,
  };
}
