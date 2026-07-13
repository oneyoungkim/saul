export default function Footer() {
  return (
    <footer className="bg-white border-t border-[color:var(--color-border)]">
      <div className="container mx-auto max-w-[1200px] px-6 md:px-12 lg:px-24 py-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <span className="logo-mark text-navy text-[15px]">
          탐정사무소 <span className="text-gold">사울</span>
        </span>

        <p className="t-label text-[color:var(--color-text-muted)] text-[11px]">
          © 2026 탐정사무소 사울
        </p>

        <ul className="flex items-center gap-6">
          {["개인정보처리방침", "이용약관"].map((t) => (
            <li key={t}>
              <a
                href="#"
                className="t-label text-[11px] text-[color:var(--color-text-muted)] hover:text-navy transition-colors"
              >
                {t}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
