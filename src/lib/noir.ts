"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

export { gsap, ScrollTrigger, useGSAP };

/** R3F 씬 등 rAF 루프에서 읽는 공유 상태 (리렌더 없이 mutate) */
export const noirState = {
  mx: 0, // 마우스 -1 ~ 1
  my: 0,
  opened: false, // 프리로더 종료 여부
};

export const NOIR_OPEN_EVENT = "noir:open";

export function reducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** 렌즈 스무스 스크롤 or 네이티브로 anchor 이동 */
export function smoothTo(hash: string) {
  const el = document.querySelector(hash);
  if (!el) return;
  const lenis = (window as unknown as { __lenis?: { scrollTo: (t: Element, o?: object) => void } }).__lenis;
  if (lenis) lenis.scrollTo(el, { duration: 1.5 });
  else el.scrollIntoView({ behavior: "smooth" });
}
