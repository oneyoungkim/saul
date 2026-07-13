"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/noir";

/** 골드 링 + 도트 커스텀 커서 — 인터랙티브 요소 위에서 확장 (터치 기기 비활성) */
export default function NoirCursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const ring = ringRef.current!;
    const dot = dotRef.current!;

    gsap.set([ring, dot], { xPercent: 0, yPercent: 0, opacity: 0 });
    const rx = gsap.quickTo(ring, "x", { duration: 0.45, ease: "power3" });
    const ry = gsap.quickTo(ring, "y", { duration: 0.45, ease: "power3" });
    const dx = gsap.quickTo(dot, "x", { duration: 0.12, ease: "power2" });
    const dy = gsap.quickTo(dot, "y", { duration: 0.12, ease: "power2" });

    let shown = false;
    const onMove = (e: PointerEvent) => {
      if (!shown) {
        gsap.to([ring, dot], { opacity: 1, duration: 0.3 });
        shown = true;
      }
      rx(e.clientX);
      ry(e.clientY);
      dx(e.clientX);
      dy(e.clientY);
    };
    const onOver = (e: PointerEvent) => {
      const t = (e.target as HTMLElement).closest(
        "a, button, [data-hover], input, select, textarea, summary"
      );
      ring.classList.toggle("is-hover", !!t);
    };
    const onLeave = () => {
      gsap.to([ring, dot], { opacity: 0, duration: 0.25 });
      shown = false;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerover", onOver, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onOver);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <>
      <div ref={ringRef} className="nr-cursor" aria-hidden="true" />
      <div ref={dotRef} className="nr-cursor-dot" aria-hidden="true" />
    </>
  );
}
