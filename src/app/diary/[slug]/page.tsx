import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import SubHeader from "@/components/SubHeader";
import DiaryBody from "@/components/DiaryBody";
import { getEntry, formatDate, excerpt } from "@/lib/diary";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = await getEntry(slug);
  if (!entry) return { title: "탐정일기" };
  const desc = excerpt(entry.content, entry.title, 155);
  // 루트 레이아웃 title 템플릿("%s | 탐정사무소 사울")이 자동으로 사이트명을 붙이므로
  // <title>에는 접미사를 넣지 않는다. OG/트위터는 템플릿을 안 타므로 풀네임을 쓴다.
  return {
    title: `${entry.title} — 탐정일기`,
    description: desc,
    alternates: { canonical: `/diary/${slug}` },
    openGraph: {
      title: `${entry.title} — 탐정일기 | ${SITE.name}`,
      description: desc,
      type: "article",
      publishedTime: entry.date,
      url: `/diary/${slug}`,
      siteName: SITE.name,
    },
    twitter: {
      card: "summary_large_image",
      title: entry.title,
      description: desc,
    },
  };
}

export default async function DiaryEntryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = await getEntry(slug);
  if (!entry) notFound();

  const pageUrl = `${SITE.url}/diary/${slug}`;

  // SEO + AI 인용용 구조화 데이터 (JSON-LD Article)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: entry.title,
    description: excerpt(entry.content, entry.title, 155),
    image: [`${SITE.url}/diary/${slug}/opengraph-image`],
    datePublished: entry.date,
    dateModified: entry.date,
    articleBody: entry.content,
    inLanguage: "ko-KR",
    mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl },
    author: { "@type": "Organization", name: SITE.name, url: SITE.url },
    publisher: { "@type": "Organization", name: SITE.name, url: SITE.url },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "홈", item: SITE.url },
      { "@type": "ListItem", position: 2, name: "탐정일기", item: `${SITE.url}/diary` },
      { "@type": "ListItem", position: 3, name: entry.title, item: pageUrl },
    ],
  };

  return (
    <div className="min-h-screen bg-white">
      <SubHeader />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <main className="container mx-auto max-w-[720px] px-6 md:px-10 pt-20 pb-32">
        <Link
          href="/diary"
          className="t-label inline-flex items-center gap-2 mb-12 hover:text-gold transition-colors"
          style={{ color: "var(--color-text-muted)" }}
        >
          ← 탐정일기 목록
        </Link>

        <article>
          <span className="t-label block mb-5" style={{ color: "var(--color-gold)" }}>
            {formatDate(entry.date)}
          </span>
          <h1 className="t-h2 text-navy mb-10">{entry.title}</h1>

          <div className="w-10 h-px mb-10" style={{ background: "var(--color-gold)" }} />

          <DiaryBody content={entry.content} title={entry.title} />
        </article>

        {/* 상담 CTA */}
        <div
          className="mt-16 p-8 md:p-10"
          style={{ background: "var(--color-off-white)", border: "0.5px solid var(--color-border)" }}
        >
          <p className="section-eyebrow mb-4">탐정사무소 사울</p>
          <p className="text-[16px] leading-[1.85] text-navy mb-6" style={{ maxWidth: "520px" }}>
            비슷한 고민을 안고 계신가요? 대형로펌 이혼·상속 실무진·보험조사·기업감사 출신 팀이
            합법적인 방법으로 사실을 확인하고,
            <span className="text-gold font-medium"> 소송에 쓸 수 있는 자료</span>로
            정리합니다. 첫 상담은 무료이며 비밀이 보장됩니다.
          </p>
          <a
            href={SITE.kakaoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
            style={{ background: "var(--color-kakao)", color: "#3A1D1D" }}
          >
            카카오톡으로 상담하기
          </a>
        </div>

        <div
          className="mt-16 pt-10 flex items-center justify-between"
          style={{ borderTop: "0.5px solid var(--color-border)" }}
        >
          <span className="logo-mark text-navy text-[14px]">
            탐정사무소 <span className="text-gold">사울</span>
          </span>
          <Link
            href="/diary"
            className="t-label hover:text-gold transition-colors"
            style={{ color: "var(--color-text-sub)" }}
          >
            다른 일기 보기 →
          </Link>
        </div>
      </main>
    </div>
  );
}
