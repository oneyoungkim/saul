const ITEMS = [
  {
    num: "A-01",
    title: "조사 보고서",
    note: "일시·장소·동행자 등 확인된 사실을 정리한 보고서입니다.",
    stamp: "법원 제출용",
  },
  {
    num: "A-02",
    title: "사진 · 영상 증거 목록",
    note: "사진·영상을 원본 그대로 보전하고, 촬영·보관 경위도 남깁니다.",
    stamp: "원본 보전",
  },
  {
    num: "A-03",
    title: "타임라인",
    note: "흩어진 정황을 시간순으로 정리해 사건 흐름을 한눈에 보여줍니다.",
    stamp: "시간순 정리",
  },
  {
    num: "A-04",
    title: "법률 상담용 요약본",
    note: "변호사가 바로 검토할 수 있게 쟁점과 핵심 자료를 요약합니다.",
    stamp: "변호사 검토용",
  },
];

/** 결과물 목록 — 나머지 섹션과 동일한 네이비/골드 톤 유지 */
export default function NoirPackage() {
  return (
    <section id="package" className="nr-sec nr-pack">
      {/* 회전 스탬프 */}
      <div className="nr-pack__stamp" aria-hidden="true">
        <svg viewBox="0 0 160 160" width="100%" height="100%">
          <defs>
            <path
              id="nr-stamp-path"
              d="M 80,80 m -58,0 a 58,58 0 1,1 116,0 a 58,58 0 1,1 -116,0"
            />
          </defs>
          <circle cx="80" cy="80" r="58" fill="none" stroke="var(--n-gold)" strokeWidth="1.2" strokeDasharray="1.5 4" />
          <circle cx="80" cy="80" r="44" fill="none" stroke="var(--n-ink)" strokeWidth="1" opacity="0.5" />
          <text fontSize="10" letterSpacing="3.5" fill="var(--n-ink)" fontFamily="Georgia, serif">
            <textPath href="#nr-stamp-path" startOffset="2%">
              사울 탐정사무소 · 사실확인 · 법정 제출 기준 ·
            </textPath>
          </text>
          <text x="80" y="86" textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--n-gold)" fontFamily="Georgia, serif">
            확인필
          </text>
        </svg>
      </div>

      <div className="nr-wrap">
        <div className="nr-head">
          <div className="nr-head__rule">
            <span className="nr-mono">제공 자료</span>
          </div>
          <h2 className="nr-h2" data-rv>
            투명한 조사와
            <br />
            <em>자료 공개</em>
          </h2>
        </div>

        <div className="nr-pack__rows">
          {ITEMS.map((it) => (
            <div key={it.num} className="nr-pack__row" data-rv>
              <span className="nr-pack__num">{it.num}</span>
              <h3>{it.title}</h3>
              <p>{it.note}</p>
              <span className="nr-pack__st">{it.stamp}</span>
            </div>
          ))}
        </div>

        <p className="nr-pack__note" data-rv>
          모든 자료는 변호사가 바로 검토할 수 있게 정리해 드립니다.
        </p>
      </div>
    </section>
  );
}
