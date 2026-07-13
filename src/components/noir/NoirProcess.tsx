"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/noir";

const STEPS = [
  { num: "01", title: "무료 상담", body: "사건 내용을 듣고 조사 가능 여부와 법적 위험을 확인합니다. 익명 상담도 가능합니다." },
  { num: "02", title: "조사 계획 안내", body: "확인 가능한 범위, 남길 수 있는 자료, 예상 기간과 비용을 안내합니다." },
  { num: "03", title: "합법 조사", body: "무단 위치추적, 불법 녹음, 계정 침입 없이 허용된 범위 안에서만 조사합니다." },
  { num: "04", title: "보고서 정리", body: "확인된 사실을 시간순으로 정리하고, 사진·영상·자료 목록을 함께 제공합니다." },
  { num: "05", title: "변호사 연계", body: "필요하면 사건 지역·유형에 맞는 로펌을 연결하고 요약 자료를 준비합니다." },
];

export default function NoirProcess() {
  const secRef = useRef<HTMLElement>(null);
  const lineRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.to(lineRef.current, {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: ".nr-proc__list",
            start: "top 75%",
            end: "bottom 55%",
            scrub: 0.5,
          },
        });
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(lineRef.current, { scaleY: 1 });
      });
    },
    { scope: secRef }
  );

  return (
    <section id="process" ref={secRef} className="nr-sec nr-proc">
      <div className="nr-wrap">
        <div className="nr-head__rule">
          <span className="nr-mono">진행 절차</span>
        </div>

        <div className="nr-proc__grid">
          <div className="nr-proc__sticky">
            <h2 className="nr-h2" data-rv>
              상담부터
              <br />
              <em>보고서까지</em>
            </h2>
            <p className="nr-body" data-rv style={{ marginTop: 26, maxWidth: 380 }}>
              무리한 조사는 권하지 않습니다.
              가능한 범위만 합법적으로 확인합니다.
            </p>
          </div>

          <div className="nr-proc__list">
            <div className="nr-proc__line" aria-hidden="true">
              <i ref={lineRef} style={{ transform: "scaleY(0)" }} />
            </div>
            {STEPS.map((s) => (
              <div key={s.num} className="nr-proc__item" data-rv>
                <h3>
                  <span className="nr-mono">{s.num}</span>
                  {s.title}
                </h3>
                <p className="nr-body">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
