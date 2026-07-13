"use client";

import { useState } from "react";

const FAQS = [
  {
    q: "탐정 업무가 합법인가요?",
    a: "탐정 명칭으로 사실조사업을 하는 것 자체는 금지되어 있지 않습니다. 다만 「신용정보법」 등 관련 법령은 무단 위치추적, 통신비밀 침해 같은 조사 방법을 엄격히 제한하며, 저희는 이런 방법을 쓰지 않고 허용된 범위에서만 조사합니다.",
  },
  {
    q: "수집한 증거가 실제 소송에서 사용될 수 있나요?",
    a: "사건마다 다르지만, 상담 단계에서 소송에 쓸 수 있는 방식인지부터 확인합니다. 조사 방법과 보관 과정을 관리해 증거능력 다툼을 줄입니다.",
  },
  {
    q: "의뢰 내용은 어떻게 보호되나요?",
    a: "상담 내용과 조사 결과는 의뢰인에게만 전달하며, 그 외 목적으로는 사용하지 않습니다.",
  },
  {
    q: "상담 비용이 따로 있나요?",
    a: "첫 상담은 무료입니다. 사건 검토 후 조사 범위와 비용을 안내해드리며, 숨겨진 추가 비용은 없습니다.",
  },
  {
    q: "전국 어디든 조사가 가능한가요?",
    a: "네, 전국 출장 조사가 가능합니다. 원거리는 출장 비용을 사전에 협의합니다.",
  },
  {
    q: "변호사와 직접 연계가 가능한가요?",
    a: "네. 사건 유형과 지역에 맞는 로펌을 연결해 드리며, 조사 결과도 변호사가 보기 쉬운 요약본으로 정리합니다.",
  },
];

export default function NoirFaq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="nr-sec">
      <div className="nr-wrap">
        <div className="nr-head__rule">
          <span className="nr-mono">자주 묻는 질문</span>
        </div>

        <div className="nr-faq__grid">
          <div className="nr-faq__sticky">
            <h2 className="nr-h2" data-rv>
              상담 전에
              <br />
              <em>자주 묻는 질문</em>
            </h2>
            <p className="nr-body" data-rv style={{ marginTop: 26, maxWidth: 360 }}>
              많이 묻는 내용을 먼저 정리했습니다.
            </p>
          </div>

          <div data-rv>
            {FAQS.map((f, i) => (
              <div key={i} className={`nr-acc ${open === i ? "is-open" : ""}`}>
                <button
                  className="nr-acc__btn"
                  onClick={() => setOpen(open === i ? null : i)}
                  aria-expanded={open === i}
                >
                  <span className="nr-mono">Q.0{i + 1}</span>
                  <q>{f.q}</q>
                  <span className="nr-acc__x" aria-hidden="true" />
                </button>
                <div className="nr-acc__body">
                  <div className="nr-acc__inner">
                    <p>{f.a}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
