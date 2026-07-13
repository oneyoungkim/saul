"use client";

import { useRef, type ReactNode } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, useGSAP, noirState } from "@/lib/noir";
import NoirPreloader from "./NoirPreloader";
import NoirCursor from "./NoirCursor";

/**
 * 홈 전용 클라이언트 셸.
 * Lenis 스무스 스크롤 + ScrollTrigger 동기화, 공통 리빌/패럴랙스/마그넷 매니저.
 * 자식 섹션(서버/클라이언트)은 그대로 통과 렌더.
 */
export default function NoirRoot({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      // ── 마우스 공유 상태 (3D 카메라 리그가 소비) ──────────────
      const onMove = (e: PointerEvent) => {
        noirState.mx = (e.clientX / window.innerWidth) * 2 - 1;
        noirState.my = (e.clientY / window.innerHeight) * 2 - 1;
      };
      window.addEventListener("pointermove", onMove, { passive: true });

      let lenis: Lenis | null = null;
      const tick = (t: number) => lenis?.raf(t * 1000);

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // ── Lenis ────────────────────────────────────────────────
        lenis = new Lenis({ lerp: 0.09 });
        (window as unknown as { __lenis: Lenis }).__lenis = lenis;
        lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);

        // ── 공통 리빌 ────────────────────────────────────────────
        ScrollTrigger.batch("[data-rv]", {
          start: "top 88%",
          once: true,
          onEnter: (els) =>
            gsap.to(els, {
              y: 0,
              opacity: 1,
              duration: 1.15,
              ease: "power3.out",
              stagger: 0.09,
              overwrite: true,
            }),
        });

        // ── 고스트 워드 패럴랙스 ─────────────────────────────────
        gsap.utils.toArray<HTMLElement>("[data-plx]").forEach((el) => {
          gsap.fromTo(
            el,
            { yPercent: -14 },
            {
              yPercent: 16,
              ease: "none",
              scrollTrigger: {
                trigger: el.parentElement,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            }
          );
        });

        // ── 마그넷 버튼 ──────────────────────────────────────────
        const magnets = gsap.utils.toArray<HTMLElement>("[data-mag]");
        const cleanups: Array<() => void> = [];
        magnets.forEach((el) => {
          const qx = gsap.quickTo(el, "x", { duration: 0.4, ease: "power3" });
          const qy = gsap.quickTo(el, "y", { duration: 0.4, ease: "power3" });
          const move = (e: PointerEvent) => {
            const r = el.getBoundingClientRect();
            qx((e.clientX - (r.left + r.width / 2)) * 0.18);
            qy((e.clientY - (r.top + r.height / 2)) * 0.28);
          };
          const leave = () => {
            qx(0);
            qy(0);
          };
          el.addEventListener("pointermove", move);
          el.addEventListener("pointerleave", leave);
          cleanups.push(() => {
            el.removeEventListener("pointermove", move);
            el.removeEventListener("pointerleave", leave);
          });
        });

        return () => {
          cleanups.forEach((fn) => fn());
          gsap.ticker.remove(tick);
          lenis?.destroy();
          lenis = null;
        };
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set("[data-rv]", { opacity: 1, y: 0, clearProps: "transform,opacity" });
      });

      // 폰트/이미지 로드 후 핀 거리 재계산
      const refresh = () => ScrollTrigger.refresh();
      if (document.fonts?.ready) document.fonts.ready.then(refresh);
      window.addEventListener("load", refresh);

      return () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("load", refresh);
      };
    },
    { scope: rootRef }
  );

  return (
    <div ref={rootRef}>
      <NoirPreloader />
      <NoirCursor />
      <div className="nr-grain" aria-hidden="true" />
      {children}
    </div>
  );
}
