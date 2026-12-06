import { ImageResponse } from "next/og";
import { loadOgFonts } from "@/lib/og-helpers";

export const alt = "마이링크 (MyLink) - 나만의 디지털 명함 & 링크 허브";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const fonts = await loadOgFonts();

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
            "radial-gradient(circle at 85% 15%, #E8F3FF 0%, rgba(232, 243, 255, 0) 55%)",
          padding: "48px",
          fontFamily: fonts.length > 0 ? "Pretendard" : "sans-serif",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            backgroundColor: "#FFFFFF",
            borderRadius: "36px",
            padding: "56px 64px",
            border: "1px solid rgba(25, 31, 40, 0.06)",
            boxShadow: "0 20px 50px rgba(25, 31, 40, 0.08)",
          }}
        >
          {/* 상단 브랜드 뱃지 */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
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
                  width: "48px",
                  height: "48px",
                  borderRadius: "16px",
                  backgroundColor: "#3182F6",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#FFFFFF",
                  fontSize: "24px",
                  fontWeight: 700,
                }}
              >
                M
              </div>
              <span
                style={{
                  fontSize: "28px",
                  fontWeight: 700,
                  color: "#191F28",
                  letterSpacing: "-0.02em",
                }}
              >
                마이링크 (MyLink)
              </span>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                backgroundColor: "#E8F3FF",
                color: "#3182F6",
                fontSize: "20px",
                fontWeight: 700,
                padding: "10px 22px",
                borderRadius: "999px",
              }}
            >
              나만의 디지털 명함 &amp; 링크 허브
            </div>
          </div>

          {/* 메인 타이틀 */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "18px",
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                fontSize: "58px",
                fontWeight: 700,
                lineHeight: 1.24,
                letterSpacing: "-0.03em",
                color: "#191F28",
              }}
            >
              <span>흩어진 내 링크를,</span>
              <span style={{ color: "#3182F6" }}>단 하나의 명함으로</span>
            </div>
            <div
              style={{
                fontSize: "26px",
                fontWeight: 400,
                color: "#4E5968",
              }}
            >
              GitHub, 블로그, 포트폴리오, 클릭 통계까지 10초 만에 완성하세요.
            </div>
          </div>

          {/* 하단 기능 칩 */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", gap: "12px" }}>
              {["🔗 10초 링크 관리", "📊 실시간 클릭 통계", "✨ 고유 URL 공유"].map(
                (chip) => (
                  <div
                    key={chip}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      backgroundColor: "#F2F4F6",
                      color: "#333D4B",
                      fontSize: "20px",
                      fontWeight: 700,
                      padding: "12px 20px",
                      borderRadius: "999px",
                    }}
                  >
                    {chip}
                  </div>
                )
              )}
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                backgroundColor: "#3182F6",
                color: "#FFFFFF",
                fontSize: "22px",
                fontWeight: 700,
                padding: "14px 28px",
                borderRadius: "18px",
              }}
            >
              지금 시작하기 →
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
