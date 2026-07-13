"use client";

import { useEffect, useRef, useState } from "react";
import type { DiaryEntry } from "@/lib/diary";

type Cut = { headline: string; body: string; imagePrompt: string };
type Result = { caption: string; cuts: Cut[] };

const GOLD = "#C9A84C";
const NAVY = "#0B1F3A";
const OFFWHITE = "#F5F4F0";
const SIZE = 1080;

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const lines: string[] = [];
  for (const para of text.split("\n")) {
    let line = "";
    for (const ch of [...para]) {
      const test = line + ch;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = ch;
      } else {
        line = test;
      }
    }
    lines.push(line);
  }
  return lines;
}

function drawCover(ctx: CanvasRenderingContext2D, img: HTMLImageElement) {
  const ir = img.width / img.height;
  let dw = SIZE,
    dh = SIZE,
    dx = 0,
    dy = 0;
  if (ir > 1) {
    dh = SIZE;
    dw = SIZE * ir;
    dx = (SIZE - dw) / 2;
  } else {
    dw = SIZE;
    dh = SIZE / ir;
    dy = (SIZE - dh) / 2;
  }
  ctx.drawImage(img, dx, dy, dw, dh);
}

/** 웹툰 패널: 흑백 그림 + 하단 내레이션 박스 */
function drawCard(canvas: HTMLCanvasElement, cut: Cut, index: number, img: HTMLImageElement | null) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const isCta = index === 3;

  // 1) 그림 (없으면 종이색 플레이스홀더)
  if (img) {
    drawCover(ctx, img);
  } else {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, SIZE, SIZE);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(11,31,58,0.3)";
    ctx.font = '800 120px "Pretendard Variable", sans-serif';
    ctx.fillText(`0${index + 1}`, SIZE / 2, SIZE / 2 - 30);
    ctx.font = '500 30px "Pretendard Variable", sans-serif';
    ctx.fillText("‘웹툰 4컷 생성’을 눌러주세요", SIZE / 2, SIZE / 2 + 70);
  }

  // 2) 내레이션 박스 (하단)
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  const boxPad = 52;
  const capFont = '500 37px "Pretendard Variable", sans-serif';
  ctx.font = capFont;
  const capText = cut.body || cut.headline || "";
  const capLines = wrap(ctx, capText, SIZE - boxPad * 2);
  const capLH = 52;
  const brandH = 44;
  const boxH = capLines.length * capLH + boxPad + 28 + brandH;
  const boxY = SIZE - boxH;

  ctx.fillStyle = isCta ? "rgba(11,31,58,0.95)" : "#ffffff";
  ctx.fillRect(0, boxY, SIZE, boxH);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, boxY, SIZE, 4);

  ctx.fillStyle = isCta ? OFFWHITE : NAVY;
  ctx.font = capFont;
  let cy = boxY + boxPad;
  for (const ln of capLines) {
    ctx.fillText(ln, boxPad, cy);
    cy += capLH;
  }

  // 브랜드
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "right";
  ctx.font = '700 27px "Pretendard Variable", sans-serif';
  ctx.fillStyle = isCta ? GOLD : NAVY;
  ctx.fillText(isCta ? "탐정사무소 사울 · 카카오톡 무료 상담" : "SAUL.", SIZE - boxPad, SIZE - 34);

  // 3) 컷 번호 칩 (좌상단)
  ctx.fillStyle = "rgba(11,31,58,0.85)";
  ctx.fillRect(44, 44, 118, 58);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.font = '700 30px "Pretendard Variable", sans-serif';
  ctx.fillStyle = GOLD;
  ctx.fillText(`0${index + 1}`, 62, 85);
  ctx.fillStyle = "rgba(245,244,240,0.6)";
  ctx.font = '500 24px "Pretendard Variable", sans-serif';
  ctx.fillText("/ 04", 104, 85);
}

export default function InstaGenerator({ entries }: { entries: DiaryEntry[] }) {
  const [slug, setSlug] = useState(entries[0]?.slug ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [copied, setCopied] = useState(false);

  const [images, setImages] = useState<(string | null)[]>([null, null, null, null]);
  const [imgBusy, setImgBusy] = useState(false);
  const [imgProgress, setImgProgress] = useState(0);
  const [imgError, setImgError] = useState("");

  const canvasRefs = useRef<(HTMLCanvasElement | null)[]>([]);

  useEffect(() => {
    if (!result) return;
    let cancelled = false;
    (async () => {
      try {
        await (document as Document & { fonts: { ready: Promise<unknown> } }).fonts.ready;
      } catch {}
      if (cancelled) return;
      result.cuts.forEach((cut, i) => {
        const c = canvasRefs.current[i];
        if (!c) return;
        const src = images[i];
        if (src) {
          const im = new Image();
          im.onload = () => {
            if (!cancelled) drawCard(c, cut, i, im);
          };
          im.src = src;
        } else {
          drawCard(c, cut, i, null);
        }
      });
    })();
    return () => {
      cancelled = true;
    };
  }, [result, images]);

  const generate = async () => {
    const entry = entries.find((e) => e.slug === slug);
    if (!entry) {
      setError("일기를 선택해주세요.");
      return;
    }
    setError("");
    setResult(null);
    setImages([null, null, null, null]);
    setImgError("");
    setLoading(true);
    try {
      const res = await fetch("/api/diary/instagram", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title: entry.title, content: entry.content }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "생성에 실패했습니다.");
        return;
      }
      setResult(data);
    } catch {
      setError("네트워크 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  const generateImages = async () => {
    if (!result) return;
    setImgBusy(true);
    setImgProgress(0);
    setImgError("");
    const next: (string | null)[] = [null, null, null, null];
    let done = 0;
    // 4컷 동시 생성 (속도)
    await Promise.all(
      result.cuts.map(async (cut, i) => {
        try {
          const res = await fetch("/api/diary/instagram/image", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ prompt: cut.imagePrompt }),
          });
          const data = await res.json();
          if (res.ok && data.image) {
            next[i] = data.image;
            setImages([...next]);
          } else {
            setImgError(data.error || "일부 컷 생성에 실패했습니다.");
          }
        } catch {
          setImgError("이미지 생성 중 네트워크 오류.");
        } finally {
          done += 1;
          setImgProgress(done);
        }
      })
    );
    setImgBusy(false);
  };

  const download = (i: number) => {
    const c = canvasRefs.current[i];
    if (!c) return;
    const a = document.createElement("a");
    a.href = c.toDataURL("image/png");
    a.download = `saul-webtoon-cut${i + 1}.png`;
    a.click();
  };

  const downloadAll = () => result?.cuts.forEach((_, i) => setTimeout(() => download(i), i * 250));

  const copyCaption = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(result.caption);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  if (entries.length === 0) {
    return (
      <p className="text-[14px]" style={{ color: "var(--color-text-muted)" }}>
        먼저 탐정일기를 발행해주세요. 발행된 글로 인스타그램 웹툰을 만들 수 있습니다.
      </p>
    );
  }

  return (
    <div>
      <p className="t-body mb-6" style={{ color: "var(--color-text-sub)" }}>
        발행된 일기를 <strong className="text-navy">500자 캡션</strong>과{" "}
        <strong className="text-navy">흑백 펜화 웹툰 4컷</strong>으로 만듭니다. 4컷이 사건의 스토리를 보여줍니다.
      </p>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="fg flex-1">
          <label htmlFor="insta-slug">일기 선택</label>
          <select id="insta-slug" value={slug} onChange={(e) => setSlug(e.target.value)}>
            {entries.map((e) => (
              <option key={e.slug} value={e.slug}>
                {e.title}
              </option>
            ))}
          </select>
        </div>
        <button onClick={generate} className="btn-primary self-end" disabled={loading}>
          {loading ? "생성 중… (20~40초)" : "✦ 캡션 · 4컷 구성 생성"}
        </button>
      </div>

      {error && (
        <p className="text-[13px] mb-4" style={{ color: "#C0392B" }}>
          {error}
        </p>
      )}

      {result && (
        <div className="mt-4">
          <div className="fg mb-8">
            <div className="flex items-center justify-between">
              <label>인스타그램 캡션 ({result.caption.length}자)</label>
              <button
                onClick={copyCaption}
                className="t-label hover:text-navy transition-colors"
                style={{ color: copied ? "#2B5F3A" : "var(--color-gold)" }}
              >
                {copied ? "복사됨 ✓" : "복사"}
              </button>
            </div>
            <textarea readOnly value={result.caption} style={{ minHeight: "160px" }} />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <p className="t-label" style={{ color: "var(--color-gold)" }}>
              웹툰 4컷
            </p>
            <div className="flex items-center gap-4">
              <button
                onClick={generateImages}
                disabled={imgBusy}
                className="t-label transition-colors hover:text-navy"
                style={{ color: "var(--color-navy)" }}
              >
                {imgBusy ? `그림 생성 중… ${imgProgress}/4` : "✦ 웹툰 4컷 그림 생성"}
              </button>
              <button onClick={downloadAll} className="t-label hover:text-navy transition-colors" style={{ color: "var(--color-text-sub)" }}>
                전체 다운로드 ↓
              </button>
            </div>
          </div>

          {imgError && (
            <p className="text-[12px] mb-3" style={{ color: "#C0392B" }}>
              {imgError}
            </p>
          )}

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {result.cuts.map((_, i) => (
              <div key={i} className="flex flex-col gap-2">
                <canvas
                  ref={(el) => {
                    canvasRefs.current[i] = el;
                  }}
                  width={SIZE}
                  height={SIZE}
                  style={{
                    width: "100%",
                    height: "auto",
                    display: "block",
                    border: "0.5px solid var(--color-border)",
                  }}
                />
                <button
                  onClick={() => download(i)}
                  className="t-label py-2 transition-colors hover:text-navy"
                  style={{ color: "var(--color-text-sub)", border: "0.5px solid var(--color-border)" }}
                >
                  {i + 1}컷 ↓
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
