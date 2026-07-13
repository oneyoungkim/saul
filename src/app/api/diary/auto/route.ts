import { generateAutoDiaryEntry, shouldAutoPublish } from "@/lib/autoDiary";

/**
 * 탐정일기 자동 발행 엔드포인트.
 * - Vercel Cron이 호출하면 Vercel이 `Authorization: Bearer $CRON_SECRET`를 자동으로 붙여준다.
 * - 다른 환경(외부 크론 서비스 등)에서 수동으로 호출할 때도 같은 헤더를 넣으면 된다.
 * - 마지막 발행일로부터 2일이 지나지 않았으면 스킵한다(더 자주 호출돼도 안전).
 */
async function handle(req: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get("authorization");
  if (!secret || auth !== `Bearer ${secret}`) {
    return Response.json({ error: "권한이 없습니다." }, { status: 401 });
  }

  if (!(await shouldAutoPublish())) {
    return Response.json({ ok: true, skipped: true, reason: "아직 발행 주기(2일)가 지나지 않았습니다." });
  }

  try {
    const entry = await generateAutoDiaryEntry();
    return Response.json({ ok: true, slug: entry.slug, title: entry.title });
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 500 });
  }
}

export const GET = handle;
export const POST = handle;
