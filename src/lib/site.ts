/** 사이트 공용 상수 */
export const SITE = {
  name: "탐정사무소 사울",
  shortName: "사울",
  kakaoUrl: "https://open.kakao.com/o/sF20ZPDi",
  tel: "010-8935-3010",
  telHref: "tel:01089353010",
  email: "info@saul.kr",
  description:
    "불륜·기업 내사·금전 피해 사건을 합법적으로 조사하고, 변호사가 검토할 수 있는 보고서와 증거 목록으로 정리하는 탐정사무소 사울.",
  // ⚠️ 실제 배포 도메인이 정해지면 이 값을 바꾸거나, 배포 환경에 NEXT_PUBLIC_SITE_URL을 설정하세요.
  // (sitemap.xml, robots.txt, OG 이미지, canonical 태그가 전부 이 값을 기준으로 만들어집니다.)
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://saul.kr").replace(/\/$/, ""),
};
