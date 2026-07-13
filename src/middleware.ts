import { NextResponse, type NextRequest } from "next/server";

/**
 * 존재하지 않는 흔한 취약점 스캐닝 경로 — 봇들이 자동으로 두드려보는 주소들.
 * Next.js 라우팅을 태우지 않고 바로 404로 끊어서 서버 자원을 아낀다.
 */
const PROBE_PATH_PREFIXES = [
  "/wp-admin",
  "/wp-login",
  "/wp-content",
  "/wp-includes",
  "/xmlrpc.php",
  "/.env",
  "/.git",
  "/.aws",
  "/.ssh",
  "/phpmyadmin",
  "/pma",
  "/config.json",
  "/actuator",
  "/vendor/phpunit",
  "/_profiler",
];

/** 취약점 스캐너 / 자동화 도구 UA 서명 (일반 검색엔진 봇은 제외 — SEO에 필요) */
const BAD_UA_PATTERNS = [
  /sqlmap/i,
  /nikto/i,
  /nmap/i,
  /masscan/i,
  /nessus/i,
  /acunetix/i,
  /nuclei/i,
  /dirbuster/i,
  /gobuster/i,
  /wpscan/i,
  /libwww-perl/i,
  /httpclient/i,
  /python-requests/i,
  /^curl\//i,
  /^wget/i,
  /^$/, // UA 없음
];

type Bucket = { count: number; ts: number };
const buckets = new Map<string, Bucket>();

/** 메모리 누수 방지 — 버킷이 너무 커지면 오래된 항목부터 정리 */
function pruneBuckets(now: number, windowMs: number) {
  if (buckets.size < 5000) return;
  for (const [key, b] of buckets) {
    if (now - b.ts > windowMs) buckets.delete(key);
  }
}

/** 단일 프로세스 기준 슬라이딩 윈도 레이트리밋 (자체 호스팅 시 완전히 유효, 서버리스 다중 인스턴스 환경에선 보조 수단) */
function isRateLimited(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  pruneBuckets(now, windowMs);
  const b = buckets.get(key);
  if (!b || now - b.ts > windowMs) {
    buckets.set(key, { count: 1, ts: now });
    return false;
  }
  b.count++;
  return b.count > limit;
}

function getClientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]!.trim();
  return req.headers.get("x-real-ip") || "unknown";
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const ua = req.headers.get("user-agent") || "";
  const ip = getClientIp(req);

  // 1) 취약점 스캐닝 경로는 즉시 차단
  if (PROBE_PATH_PREFIXES.some((p) => pathname.startsWith(p))) {
    return new NextResponse(null, { status: 404 });
  }

  // 2) 관리자/구조화 API 경로는 스캐너 UA 차단
  if ((pathname.startsWith("/admin") || pathname.startsWith("/api")) && BAD_UA_PATTERNS.some((re) => re.test(ua))) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  // 3) 관리자 로그인 — 무차별 대입 방지 (IP당 1분에 5회)
  if (pathname === "/api/admin/login" && req.method === "POST") {
    if (isRateLimited(`login:${ip}`, 5, 60_000)) {
      return NextResponse.json(
        { error: "너무 많은 시도가 감지되었습니다. 잠시 후 다시 시도해주세요." },
        { status: 429 }
      );
    }
  }

  // 4) API 전반 — 과도한 요청 방지 (IP당 1분에 60회)
  if (pathname.startsWith("/api/")) {
    if (isRateLimited(`api:${ip}`, 60, 60_000)) {
      return NextResponse.json({ error: "요청이 너무 많습니다. 잠시 후 다시 시도해주세요." }, { status: 429 });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|.*\\.(?:svg|png|jpg|jpeg|gif|webp|mp4|ico)$).*)",
  ],
};
