import NoirRoot from "@/components/noir/NoirRoot";
import NoirNav from "@/components/noir/NoirNav";
import NoirHero from "@/components/noir/NoirHero";
import NoirRisk from "@/components/noir/NoirRisk";
import NoirProfiles from "@/components/noir/NoirProfiles";
import NoirPackage from "@/components/noir/NoirPackage";
import NoirCases from "@/components/noir/NoirCases";
import NoirProcess from "@/components/noir/NoirProcess";
import NoirFaq from "@/components/noir/NoirFaq";
import NoirContact from "@/components/noir/NoirContact";
import MobileCta from "@/components/MobileCta";
import KakaoFloat from "@/components/KakaoFloat";
import { SITE } from "@/lib/site";

const localBusinessJsonLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: SITE.name,
  description: SITE.description,
  url: SITE.url,
  telephone: SITE.tel,
  email: SITE.email,
  areaServed: "KR",
  sameAs: [SITE.kakaoUrl],
};

export default function Home() {
  return (
    <div className="noir">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
      />
      <NoirRoot>
        <NoirNav />
        <main>
          <NoirHero />
          <NoirRisk />
          <NoirPackage />
          <NoirCases />
          <NoirProfiles />
          <NoirProcess />
          <NoirFaq />
          <NoirContact />
        </main>
        <MobileCta />
        <KakaoFloat />
      </NoirRoot>
    </div>
  );
}
