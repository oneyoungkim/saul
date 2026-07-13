"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { smoothTo } from "@/lib/noir";

const LINKS = [
  { href: "#risk", label: "합법 조사" },
  { href: "#package", label: "결과물" },
  { href: "/diary", label: "탐정일기" },
  { href: "#profiles", label: "전문가" },
  { href: "#faq", label: "FAQ" },
];

export default function NoirNav() {
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!href.startsWith("#")) return; // 실제 페이지 링크는 그대로 이동
    e.preventDefault();
    smoothTo(href);
  };

  return (
    <header className={`nr-nav ${solid ? "is-solid" : ""}`}>
      <a href="#" className="nr-nav__logo" onClick={(e) => { e.preventDefault(); smoothTo("#hero"); }}>
        탐정사무소 <em>사울</em>
        <span className="nr-nav__status">상담 접수중</span>
      </a>

      <nav className="nr-nav__links" aria-label="주요 섹션">
        {LINKS.map((l) => (
          <a key={l.href} href={l.href} onClick={(e) => go(e, l.href)}>
            {l.label}
          </a>
        ))}
      </nav>

      <a href="#contact" className="nr-nav__cta" onClick={(e) => go(e, "#contact")}>
        사건 접수
      </a>
    </header>
  );
}
