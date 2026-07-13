import Link from "next/link";
import type { Metadata } from "next";
import SubHeader from "@/components/SubHeader";
import { getEntries, formatDate, excerpt } from "@/lib/diary";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

const TITLE = "탐정일기"; // 루트 레이아웃 템플릿이 "| 탐정사무소 사울"을 자동으로 붙인다
const SOCIAL_TITLE = "탐정일기 — 탐정사무소 사울"; // OG/트위터는 템플릿을 안 타므로 풀네임 사용
const DESCRIPTION =
  "사건 속에서 어떤 증거를 수집하고 추적해야 하는지, 실제 사례를 단편으로 풀어내는 탐정사무소 사울의 기록.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/diary",
    types: { "application/rss+xml": [{ url: "/feed.xml", title: `${SITE.name} 탐정일기` }] },
  },
  openGraph: {
    type: "website",
    url: "/diary",
    siteName: SITE.name,
    title: SOCIAL_TITLE,
    description: DESCRIPTION,
  },
};

export default async function DiaryListPage() {
  const entries = await getEntries();

  return (
    <div className="min-h-screen bg-white">
      <SubHeader />

      <main className="container mx-auto max-w-[1100px] px-6 md:px-10 pt-20 pb-32">
        {/* Header */}
        <div className="mb-16 md:mb-24">
          <span className="section-eyebrow mb-5">CASE DIARY</span>
          <h1 className="t-h1 text-navy mb-5">탐정일기</h1>
          <p className="t-body" style={{ color: "var(--color-text-sub)", maxWidth: "440px" }}>
            종결된 사건을 돌아보며 남기는 기록. 모든 내용은 익명화되어 있습니다.
          </p>
        </div>

        {/* List */}
        {entries.length === 0 ? (
          <p className="t-body" style={{ color: "var(--color-text-muted)" }}>
            아직 작성된 일기가 없습니다.
          </p>
        ) : (
          <ul style={{ borderTop: "0.5px solid var(--color-border)" }}>
            {entries.map((e) => (
              <li key={e.id} style={{ borderBottom: "0.5px solid var(--color-border)" }}>
                <Link
                  href={`/diary/${e.slug}`}
                  className="group flex flex-col md:flex-row md:items-baseline gap-2 md:gap-10 py-8 transition-colors"
                >
                  <span
                    className="t-label shrink-0 md:w-[110px]"
                    style={{ color: "var(--color-gold)" }}
                  >
                    {formatDate(e.date)}
                  </span>
                  <span className="flex-1">
                    <span className="block font-semibold text-navy text-[18px] leading-snug mb-2 group-hover:text-gold transition-colors">
                      {e.title}
                    </span>
                    <span
                      className="block text-[14px] leading-[1.7]"
                      style={{ color: "var(--color-text-sub)" }}
                    >
                      {excerpt(e.content, e.title)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
