/**
 * 탐정일기 자동 발행 — 상시 구동 서버(자체 호스팅) 환경용 폴백 스케줄러.
 *
 * Vercel에 배포한 경우 vercel.json의 cron이 /api/diary/auto를 2일마다 직접 호출하므로
 * 이 스케줄러는 자동으로 건너뛴다(서버리스 함수는 항상 켜져 있지 않아 setInterval이 동작하지 않음).
 * `next start`로 계속 띄워두는 자체 서버(예: PM2, Docker, Windows 서비스)에서는
 * 6시간마다 마지막 발행일을 확인해 2일이 지났으면 새 글을 자동 발행한다.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.VERCEL) return; // Vercel은 vercel.json cron이 담당

  const CHECK_INTERVAL_MS = 6 * 60 * 60 * 1000; // 6시간마다 확인
  const FIRST_CHECK_DELAY_MS = 60 * 1000; // 서버 기동 1분 후 최초 확인

  const tick = async () => {
    try {
      const { shouldAutoPublish, generateAutoDiaryEntry } = await import("@/lib/autoDiary");
      if (await shouldAutoPublish()) {
        const entry = await generateAutoDiaryEntry();
        console.log(`[탐정일기 자동발행] "${entry.title}" 발행 완료`);
      }
    } catch (e) {
      console.error("[탐정일기 자동발행 실패]", e);
    }
  };

  setTimeout(() => {
    tick();
    setInterval(tick, CHECK_INTERVAL_MS);
  }, FIRST_CHECK_DELAY_MS);
}
