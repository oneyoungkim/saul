import { ImageResponse } from "next/og";
import { SITE } from "@/lib/site";
import { loadOgFont } from "@/lib/ogFont";

export const alt = SITE.name;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const NAVY = "#050810";
const NAVY_2 = "#0B1322";
const INK = "#EDE7D8";
const GOLD = "#D4AF5E";

export default async function Image() {
  const fontData = await loadOgFont();

  if (!fontData) {
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: NAVY,
            color: INK,
            fontSize: 64,
            fontWeight: 800,
          }}
        >
          <div style={{ display: "flex" }}>
            SAUL<span style={{ color: GOLD, marginLeft: 20 }}>DETECTIVE</span>
          </div>
        </div>
      ),
      size
    );
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "84px",
          background: `linear-gradient(155deg, ${NAVY} 0%, ${NAVY_2} 100%)`,
          color: INK,
          fontFamily: "Pretendard",
        }}
      >
        <div style={{ display: "flex", fontSize: 24, letterSpacing: 6, color: GOLD }}>
          합법 조사 전문 탐정사무소
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 68,
            fontWeight: 800,
            lineHeight: 1.25,
            marginTop: 32,
            maxWidth: 940,
          }}
        >
          법정에서 쓰일 증거만, <span style={{ color: GOLD, marginLeft: 16 }}>설계</span>합니다
        </div>
        <div style={{ display: "flex", fontSize: 30, marginTop: 48, color: GOLD, fontWeight: 800 }}>
          {SITE.name}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [{ name: "Pretendard", data: fontData, weight: 800, style: "normal" }],
    }
  );
}
