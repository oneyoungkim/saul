import Link from "next/link";

/** 서브페이지(일기·관리자)용 상단 바 — 홈의 풀스크린 Nav와 분리 */
export default function SubHeader() {
  return (
    <header
      className="sticky top-0 z-50"
      style={{
        background: "rgba(11,31,58,0.97)",
        backdropFilter: "blur(8px)",
        borderBottom: "0.5px solid rgba(255,255,255,0.08)",
      }}
    >
      <div className="container mx-auto max-w-[1100px] flex items-center justify-between px-6 md:px-10 py-4">
        <Link href="/" className="logo-mark text-white text-[15px]">
          탐정사무소 <span className="text-gold">사울</span>
        </Link>
        <nav className="flex items-center gap-7">
          <Link
            href="/diary"
            className="t-label text-white/55 hover:text-white/90 transition-colors"
          >
            탐정일기
          </Link>
          <Link
            href="/#contact"
            className="t-label text-white/55 hover:text-white/90 transition-colors"
          >
            상담문의
          </Link>
        </nav>
      </div>
    </header>
  );
}
