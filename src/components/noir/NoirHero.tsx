"use client";

import { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { gsap, useGSAP, noirState, NOIR_OPEN_EVENT, smoothTo } from "@/lib/noir";
import { SITE } from "@/lib/site";

const EvidenceScene = dynamic(() => import("./EvidenceScene"), { ssr: false });

const TRUST = ["비밀 보장", "합법 조사", "보고서 제공", "전국 대응", "변호사 연계"];

export default function NoirHero() {
  const secRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) videoRef.current.playbackRate = 0.45;
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const intro = () => {
          gsap
            .timeline({ defaults: { ease: "power4.out" } })
            .to(".nr-line__i", { y: 0, duration: 1.35, stagger: 0.14 }, 0.05)
            .fromTo(
              "[data-hero-fade]",
              { opacity: 0, y: 26 },
              { opacity: 1, y: 0, duration: 1.1, stagger: 0.1 },
              0.55
            );
        };

        if (noirState.opened) intro();
        else window.addEventListener(NOIR_OPEN_EVENT, intro, { once: true });

        // 스크롤 아웃 패럴랙스
        gsap.to(".nr-hero__inner", {
          yPercent: -16,
          opacity: 0.25,
          ease: "none",
          scrollTrigger: {
            trigger: secRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });

        return () => window.removeEventListener(NOIR_OPEN_EVENT, intro);
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(".nr-line__i", { y: 0 });
        gsap.set("[data-hero-fade]", { opacity: 1, y: 0 });
      });
    },
    { scope: secRef }
  );

  return (
    <section id="hero" ref={secRef} className="nr-hero">
      <div className="nr-hero__canvas">
        <video
          ref={videoRef}
          className="nr-hero__video"
          autoPlay
          muted
          loop
          playsInline
        >
          <source src="/mainmov.mp4" type="video/mp4" />
        </video>
        <EvidenceScene />
      </div>
      <div className="nr-hero__vig" aria-hidden="true" />

      <div className="nr-hero__inner">
        <p className="nr-mono nr-hero__file" data-hero-fade style={{ opacity: 0 }}>
          합법 조사 전문
        </p>

        <h1 className="nr-display">
          <span className="nr-line">
            <span className="nr-line__i">
              탐정사무소 <em className="nr-serif">사울</em>
            </span>
          </span>
          <span className="nr-line nr-hero__credit-line">
            <span className="nr-line__i">10대 대형로펌, 대기업, 보험사 출신 탐정</span>
          </span>
        </h1>

        <div className="nr-hero__row">
          <p className="nr-body nr-hero__sub" data-hero-fade style={{ opacity: 0 }}>
            탐정 자격보다 중요한 건, 사건을 다뤄본 실무 경험입니다.
          </p>
          <div className="nr-hero__ctas" data-hero-fade style={{ opacity: 0 }}>
            <a
              href="#contact"
              className="nr-btn"
              data-mag
              onClick={(e) => {
                e.preventDefault();
                smoothTo("#contact");
              }}
            >
              <span>비밀 상담 신청</span>
            </a>
            <a
              href={SITE.kakaoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="nr-btn nr-btn--ghost"
            >
              <span>카카오톡 즉시 상담</span>
            </a>
          </div>
        </div>

        <div className="nr-hero__trust" data-hero-fade style={{ opacity: 0 }}>
          {TRUST.map((t) => (
            <span key={t} className="nr-mono">
              {t}
            </span>
          ))}
        </div>
      </div>

      <div className="nr-hero__scroll" aria-hidden="true">
        SCROLL
        <i />
      </div>
    </section>
  );
}
