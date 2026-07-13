/** OG 이미지(next/og)용 한글 폰트 로더 — 실패하면 null (호출부가 라틴 전용으로 폴백) */
const FONT_URL =
  "https://raw.githubusercontent.com/orioncactus/pretendard/main/packages/pretendard/dist/public/static/Pretendard-Bold.otf";

export async function loadOgFont(): Promise<ArrayBuffer | null> {
  try {
    const res = await fetch(FONT_URL, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return null;
    return await res.arrayBuffer();
  } catch {
    return null;
  }
}
