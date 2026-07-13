"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, noirState, reducedMotion, NOIR_OPEN_EVENT } from "@/lib/noir";

const SEEN_KEY = "saulNoirSeen";

function open() {
  noirState.opened = true;
  window.dispatchEvent(new Event(NOIR_OPEN_EVENT));
}

/** 카운터 → 골드 바 → 상향 와이프로 파일이 열리는 프리로더 (세션 1회) */
export default function NoirPreloader() {
  const [gone, setGone] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (sessionStorage.getItem(SEEN_KEY) || reducedMotion()) {
      sessionStorage.setItem(SEEN_KEY, "1");
      setGone(true);
      open();
      return;
    }

    document.documentElement.style.overflow = "hidden";
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      sessionStorage.setItem(SEEN_KEY, "1");
      document.documentElement.style.overflow = "";
      setGone(true);
      open();
    };

    const counter = { v: 0 };
    const tl = gsap.timeline({ onComplete: finish });

    tl.to(counter, {
      v: 100,
      duration: 1.5,
      ease: "power2.inOut",
      onUpdate: () => {
        if (numRef.current)
          numRef.current.textContent = String(Math.round(counter.v)).padStart(3, "0");
      },
    })
      .to(barRef.current, { scaleX: 1, duration: 1.5, ease: "power2.inOut" }, 0)
      .to(wrapRef.current, {
        yPercent: -100,
        duration: 0.95,
        ease: "power4.inOut",
        delay: 0.2,
      });

    // 백그라운드 탭 등 rAF가 멈춘 환경에서도 페이지가 잠기지 않도록 wall-clock 안전장치
    const safety = window.setTimeout(finish, 4500);

    return () => {
      clearTimeout(safety);
      tl.kill();
      document.documentElement.style.overflow = "";
    };
  }, []);

  if (gone) return null;

  return (
    <div ref={wrapRef} className="nr-pre" role="presentation">
      <p className="nr-mono">
        탐정사무소 사울 <b>·</b> 사건 접수 중
      </p>
      <span className="nr-pre__count">
        <span ref={numRef}>000</span>
        <small>%</small>
      </span>
      <div className="nr-pre__bar">
        <i ref={barRef} />
      </div>
      <div className="nr-pre__foot">
        <span className="nr-mono">비밀 보장</span>
        <span className="nr-mono">탐정사무소 사울</span>
      </div>
    </div>
  );
}
