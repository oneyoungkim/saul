const PARTNERS = [
  "법무법인 그날",
  "카라 법률사무소",
  "법무법인 정훈",
  "법무법인 오른",
  "법무법인 새록",
  "법무법인 아이엘",
];

const PILLARS = [
  {
    num: "01",
    tag: "10대 대형로펌 이혼·상속 실무진 출신",
    title: "변호사가 보기 쉬운 형태로 정리합니다",
    body: "이혼·상속 실무 경험을 바탕으로, 소송에서 바로 쓸 보고서와 증거 목록으로 정리합니다.",
  },
  {
    num: "02",
    tag: "보험사기 조사팀(SIU) 출신",
    title: "정황을 사실관계로 좁혀 갑니다",
    body: "보험사 특별조사팀(SIU) 경험으로 보험사기, 재산 은닉처럼 다툼이 큰 사건을 확인합니다.",
  },
  {
    num: "03",
    tag: "대기업 감사팀 출신",
    title: "기업 내부 문제의 흐름을 봅니다",
    body: "대기업 감사팀 경력으로 횡령·배임·영업비밀 유출 정황을 확인해, 기업이 쓸 자료로 정리합니다.",
  },
];

export default function NoirProfiles() {
  return (
    <section id="profiles" className="nr-sec nr-prof">
      <div className="nr-wrap">
        <div className="nr-head">
          <div className="nr-head__rule">
            <span className="nr-mono">우리가 다른 이유</span>
          </div>
          <h2 className="nr-h2" data-rv>
            3명의 <em>전문가</em>와 함께
          </h2>
        </div>

        <div className="nr-prof__rows">
          {PILLARS.map((p) => (
            <div key={p.num} className="nr-prof__row" data-rv>
              <span className="nr-prof__num" aria-hidden="true">
                {p.num}
              </span>
              <p className="nr-mono nr-prof__tag">{p.tag}</p>
              <div className="nr-prof__body">
                <h3 className="nr-h3">{p.title}</h3>
                <p className="nr-body">{p.body}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="nr-prof__partners" data-rv>
          <span className="nr-mono">연계로펌</span>
          <ul>
            {PARTNERS.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
