import { SITE } from "@/lib/site";

/** 데스크톱 전용 우하단 고정 카카오 상담 버튼 (모바일은 하단 고정바가 대신함) */
export default function KakaoFloat() {
  return (
    <a
      href={SITE.kakaoUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="nr-kakao-float"
      aria-label="카카오톡으로 상담하기"
    >
      <span className="nr-kakao-float__ring" aria-hidden="true" />
      <span className="nr-kakao-float__icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 3.2C6.6 3.2 2.3 6.7 2.3 11c0 2.75 1.78 5.17 4.47 6.56-.2.72-.71 2.6-.81 3.01-.13.5.18.5.38.36.16-.1 2.53-1.72 3.56-2.42.66.09 1.35.14 2.06.14 5.4 0 9.75-3.5 9.75-7.65s-4.35-7.65-9.75-7.65Z" />
        </svg>
      </span>
      <span className="nr-kakao-float__label">카톡 상담</span>
    </a>
  );
}
