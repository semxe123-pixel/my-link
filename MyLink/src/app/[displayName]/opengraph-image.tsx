import { ImageResponse } from "next/og";
import { fetchOgUserSummary, loadOgFonts } from "@/lib/og-helpers";

export const alt = "마이링크 개인 프로필 페이지";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function UserOpenGraphImage({
  params,
}: {
  params: Promise<{ displayName: string }>;
}) {
  const { displayName: rawParam } = await params;
  let decodedName = rawParam;
  try {
    decodedName = decodeURIComponent(rawParam).trim();
  } catch {
    decodedName = rawParam.trim();
  }

  const [fonts, summary] = await Promise.all([
    loadOgFonts(),
    fetchOgUserSummary(decodedName || "MyLink"),
  ]);

  const initial = summary.displayName.charAt(0).toUpperCase() || "M";
  const shortBio =
    summary.bioText.length > 68
      ? `${summary.bioText.slice(0, 68)}…`
      : summary.bioText;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#F2F4F6",
          backgroundImage:
            "radial-gradient(circle at 18% 20%, #E8F3FF 0%, rgba(232, 243, 255, 0) 50%), radial-gradient(circle at 88% 82%, #D4E8FF 0%, rgba(212, 232, 255, 0) 45%)",
          padding: "44px",
          fontFamily: fonts.length > 0 ? "Pretendard" : "sans-serif",
        }}
      >
        {/* 메인 TDS 카드 */}
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "stretch",
            gap: "40px",
            backgroundColor: "#FFFFFF",
            borderRadius: "36px",
            padding: "48px 52px",
            border: "1px solid rgba(25, 31, 40, 0.06)",
            boxShadow: "0 20px 50px rgba(25, 31, 40, 0.08)",
          }}
        >
          {/* 좌측: 유저 프로필 정보 */}
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            {/* 아바타 + 뱃지 */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "18px",
              }}
            >
              <div
                style={{
                  width: "84px",
                  height: "84px",
                  borderRadius: "999px",
                  background: "linear-gradient(135deg, #E8F3FF 0%, #D4E8FF 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "36px",
                  fontWeight: 700,
                  color: "#3182F6",
                }}
              >
                {initial}
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    backgroundColor: "#E8F3FF",
                    color: "#3182F6",
                    fontSize: "18px",
                    fontWeight: 700,
                    padding: "7px 16px",
                    borderRadius: "999px",
                  }}
                >
                  {summary.badge}
                </div>
                <span
                  style={{
                    fontSize: "17px",
                    fontWeight: 400,
                    color: "#6B7684",
                  }}
                >
                  mylink / {summary.displayName}
                </span>
              </div>
            </div>

            {/* 유저 이름 & 소개 */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "14px",
              }}
            >
              <div
                style={{
                  fontSize: "48px",
                  fontWeight: 700,
                  lineHeight: 1.22,
                  letterSpacing: "-0.03em",
                  color: "#191F28",
                }}
              >
                {summary.displayName}님의 마이링크
              </div>
              <div
                style={{
                  fontSize: "23px",
                  fontWeight: 400,
                  lineHeight: 1.45,
                  color: "#4E5968",
                }}
              >
                {shortBio}
              </div>
            </div>

            {/* 관심 분야 칩 */}
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              {summary.skills.map((skill, idx) => (
                <div
                  key={skill}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    backgroundColor: idx < 2 ? "#E8F3FF" : "#F2F4F6",
                    color: idx < 2 ? "#3182F6" : "#333D4B",
                    fontSize: "18px",
                    fontWeight: 700,
                    padding: "9px 18px",
                    borderRadius: "999px",
                  }}
                >
                  {skill}
                </div>
              ))}
            </div>
          </div>

          {/* 우측: 미니 링크 카드 프리뷰 */}
          <div
            style={{
              width: "360px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              backgroundColor: "#F9FAFB",
              borderRadius: "28px",
              padding: "28px",
              border: "1px solid #E5E8EB",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <span
                style={{
                  fontSize: "18px",
                  fontWeight: 700,
                  color: "#191F28",
                }}
              >
                바로가기 링크
              </span>
              <span
                style={{
                  backgroundColor: "#E8F3FF",
                  color: "#3182F6",
                  fontSize: "15px",
                  fontWeight: 700,
                  padding: "5px 12px",
                  borderRadius: "999px",
                }}
              >
                {summary.linkCount !== null ? `${summary.linkCount}개` : "MyLink"}
              </span>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "12px",
              }}
            >
              {[
                { label: "GitHub & 프로젝트", dot: "#3182F6" },
                { label: "블로그 & 포트폴리오", dot: "#04B068" },
                { label: "이메일 & 커피챗", dot: "#6B7684" },
              ].map((row) => (
                <div
                  key={row.label}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    backgroundColor: "#FFFFFF",
                    borderRadius: "16px",
                    padding: "16px 18px",
                    border: "1px solid #E5E8EB",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "12px",
                    }}
                  >
                    <div
                      style={{
                        width: "12px",
                        height: "12px",
                        borderRadius: "999px",
                        backgroundColor: row.dot,
                      }}
                    />
                    <span
                      style={{
                        fontSize: "17px",
                        fontWeight: 700,
                        color: "#191F28",
                      }}
                    >
                      {row.label}
                    </span>
                  </div>
                  <span style={{ fontSize: "16px", color: "#8B95A1" }}>›</span>
                </div>
              ))}
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#3182F6",
                color: "#FFFFFF",
                fontSize: "18px",
                fontWeight: 700,
                padding: "16px",
                borderRadius: "18px",
              }}
            >
              프로필 보러가기 →
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: fonts.length > 0 ? fonts : undefined,
    }
  );
}
