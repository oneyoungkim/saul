import { ImageResponse } from "next/og";
import { SITE } from "@/lib/site";
import { loadOgFont } from "@/lib/ogFont";
import { getEntry, formatDate } from "@/lib/diary";

export const alt = "탐정일기 — 탐정사무소 사울";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const NAVY = "#050810";
const NAVY_2 = "#0B1322";
const INK = "#EDE7D8";
const INK_DIM = "rgba(237,231,216,0.6)";
const GOLD = "#D4AF5E";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const entry = await getEntry(slug);
  const fontData = await loadOgFont();

  if (!fontData || !entry) {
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
            fontSize: 56,
            fontWeight: 800,
          }}
        >
          <div style={{ display: "flex" }}>
            SAUL<span style={{ color: GOLD, marginLeft: 20 }}>CASE DIARY</span>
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
          justifyContent: "space-between",
          padding: "80px",
          background: `linear-gradient(155deg, ${NAVY} 0%, ${NAVY_2} 100%)`,
          color: INK,
          fontFamily: "Pretendard",
        }}
      >
        <div style={{ display: "flex", fontSize: 22, letterSpacing: 5, color: GOLD }}>
          탐정일기 · {formatDate(entry.date)}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 54,
            fontWeight: 800,
            lineHeight: 1.35,
            maxWidth: 980,
          }}
        >
          {entry.title}
        </div>
        <div style={{ display: "flex", fontSize: 26, color: INK_DIM }}>
          {SITE.name} · {SITE.url.replace(/^https?:\/\//, "")}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [{ name: "Pretendard", data: fontData, weight: 800, style: "normal" }],
    }
  );
}
