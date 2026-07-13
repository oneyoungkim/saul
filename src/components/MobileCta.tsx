import { SITE } from "@/lib/site";

/** 모바일 하단 고정 CTA — noir 글래스 바 */
export default function MobileCta() {
  return (
    <nav className="nr-mcta" aria-label="빠른 상담">
      <a href={SITE.telHref}>전화</a>
      <a
        href={SITE.kakaoUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="nr-mcta__kk"
      >
        카카오톡
      </a>
      <a href="#contact">상담 신청</a>
    </nav>
  );
}
