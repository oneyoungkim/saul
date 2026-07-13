"use client";

import { useRef } from "react";
import { gsap, useGSAP, smoothTo } from "@/lib/noir";

const RISKS = [
  {
    idx: "01",
    title: "몰래 본 휴대폰",
    desc: "동의 없이 휴대폰을 열어 보면, 증거가 아니라 정보통신망법 위반이 될 수 있습니다.",
    law: "정보통신망법 위반 소지",
  },
  {
    idx: "02",
    title: "무단 위치추적",
    desc: "동의 없이 위치추적기를 붙이면 위치정보법 위반이 되고, 얻은 자료도 소송에서 인정받기 어렵습니다.",
    law: "위치정보법 위반 소지",
  },
  {
    idx: "03",
    title: "제3자 대화 녹음",
    desc: "참여하지 않은 대화를 몰래 녹음하면 통신비밀보호법 위반이 되고, 오히려 고소당할 수 있습니다.",
    law: "통신비밀보호법 위반 소지",
  },
];

const TAGS = ["위법 소지", "증거능력 다툼", "역고소 위험"];

/** 스티키 카드 스택 + 레드액션(가림 바) 인터랙션 */
export default function NoirRisk() {
  const secRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const cards = gsap.utils.toArray<HTMLElement>(".nr-stack__card");
        cards.forEach((card, i) => {
          const next = cards[i + 1];
          if (!next) return;
          gsap.to(card, {
            scale: 0.94,
            opacity: 0.45,
            ease: "none",
            scrollTrigger: {
              trigger: next,
              start: "top bottom",
              end: "top 120px",
              scrub: true,
            },
          });
        });
      });
    },
    { scope: secRef }
  );

  return (
    <section id="risk" ref={secRef} className="nr-sec nr-risk">
      <div className="nr-wrap">
        <div className="nr-head">
          <div className="nr-head__rule">
            <span className="nr-mono">혼자 조사하기 전에</span>
          </div>
          <h2 className="nr-h2" data-rv>
            <em>합법적인</em> 조사
          </h2>
        </div>

        <div className="nr-stack">
          {RISKS.map((r, i) => (
            <article
              key={r.idx}
              className="nr-stack__card"
              style={{ top: `calc(90px + ${i * 18}px)` }}
            >
              <span className="nr-stack__idx" aria-hidden="true">
                {r.idx}
              </span>
              <div>
                <div className="nr-stack__tags">
                  {TAGS.map((t) => (
                    <span key={t} className="nr-chip">
                      {t}
                    </span>
                  ))}
                </div>
                <h3>{r.title}</h3>
                <div
                  className="nr-redact"
                  role="button"
                  tabIndex={0}
                  onClick={(e) => e.currentTarget.classList.add("is-open")}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ")
                      e.currentTarget.classList.add("is-open");
                  }}
                >
                  <p>{r.desc}</p>
                  <span className="nr-redact__bar" aria-hidden="true">
                    가려진 내용 · 눌러서 보기
                  </span>
                </div>
                <p className="nr-mono nr-stack__law">{r.law}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="nr-foot-cta" style={{ marginTop: 64 }} data-rv>
          <p className="nr-body" style={{ marginRight: "auto" }}>
            지금 가진 자료, 증거로 쓸 수 있는지 확인해 드립니다.
          </p>
          <a
            href="#contact"
            className="nr-arrow"
            onClick={(e) => {
              e.preventDefault();
              smoothTo("#contact");
            }}
          >
            가능 여부 확인하기 <i>→</i>
          </a>
        </div>
      </div>
    </section>
  );
}
