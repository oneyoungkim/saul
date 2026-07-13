import { Fragment, type ReactNode } from "react";

/** 인라인 **굵게** 와 줄바꿈 처리 */
function renderInline(text: string, keyBase: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const segs = text.split(/(\*\*[^*]+\*\*)/g);
  segs.forEach((seg, si) => {
    const bm = seg.match(/^\*\*([^*]+)\*\*$/);
    if (bm) {
      nodes.push(
        <strong key={`${keyBase}-b${si}`} className="font-semibold text-navy">
          {bm[1]}
        </strong>
      );
      return;
    }
    seg.split("\n").forEach((ln, li) => {
      if (li > 0) nodes.push(<br key={`${keyBase}-br${si}-${li}`} />);
      if (ln) nodes.push(<Fragment key={`${keyBase}-t${si}-${li}`}>{ln}</Fragment>);
    });
  });
  return nodes;
}

/** 일기 본문을 가벼운 마크다운(굵게·소제목)으로 렌더링 */
export default function DiaryBody({
  content,
  title,
}: {
  content: string;
  title: string;
}) {
  const blocks = content
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);
  const cleanTitle = title.replace(/[*#]/g, "").trim();

  return (
    <div className="flex flex-col gap-7">
      {blocks.map((block, i) => {
        const stripped = block.replace(/[*#]/g, "").trim();

        // 본문 맨 앞이 제목과 동일하면 생략 (중복 제거)
        if (i === 0 && stripped === cleanTitle) return null;

        // 소제목: "## 제목" 또는 한 줄 전체가 **굵게**
        const hHash = block.match(/^#{1,4}\s+(.+)$/);
        const hBold = block.match(/^\*\*(.+)\*\*$/);
        if (hHash || hBold) {
          const text = (hHash ? hHash[1] : hBold![1]).replace(/\*\*/g, "").trim();
          return (
            <h2
              key={i}
              className="font-bold text-navy mt-6"
              style={{ fontSize: "20px", lineHeight: 1.45 }}
            >
              {text}
            </h2>
          );
        }

        return (
          <p
            key={i}
            className="text-[16px] leading-[1.95]"
            style={{ color: "var(--color-text)" }}
          >
            {renderInline(block, `p${i}`)}
          </p>
        );
      })}
    </div>
  );
}
