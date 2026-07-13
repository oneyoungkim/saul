"use client";

import { useState, type SyntheticEvent } from "react";
import { SITE } from "@/lib/site";
import { smoothTo } from "@/lib/noir";

const TYPES = [
  "불륜 · 이혼 조사",
  "기업 내사",
  "소재 · 행방 파악",
  "사기 · 금융 범죄 조사",
  "디지털 증거 수집",
  "기타",
];
const METHODS = ["전화", "카카오톡", "문자"];

export default function NoirContact() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 4000);
    (e.target as HTMLFormElement).reset();
  };

  return (
    <section id="contact" className="nr-sec nr-contact">
      <div className="nr-wrap">
        <div className="nr-head__rule">
          <span className="nr-mono">상담 신청</span>
        </div>

        <div className="nr-contact__grid">
          <div>
            <h2 className="nr-h2" data-rv>
              익명<em className="nr-serif">상담</em>
            </h2>
            <p className="nr-contact__lead" data-rv>
              전담 탐정과 대화해보세요
            </p>
            <p className="nr-body" data-rv style={{ marginTop: 16, maxWidth: 400 }}>
              이름을 밝히기 어려운 상황도 괜찮습니다.
              <br />
              첫 상담에서는 조사 가능 여부와 법적 위험만 확인해도 됩니다.
              <br />
              비밀 보장 · 첫 상담 무료.
            </p>

            <div className="nr-contact__meta" data-rv>
              <div>
                <span className="nr-mono">전화</span>
                <a href={SITE.telHref}>{SITE.tel}</a>
              </div>
              <div>
                <span className="nr-mono">카카오</span>
                <a href={SITE.kakaoUrl} target="_blank" rel="noopener noreferrer">
                  오픈채팅 바로가기
                </a>
              </div>
              <div>
                <span className="nr-mono">이메일</span>
                <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
              </div>
              <div>
                <span className="nr-mono">운영시간</span>
                <span style={{ fontSize: 15, fontWeight: 600 }}>
                  24시간 접수 · 365일 운영
                </span>
              </div>
            </div>
          </div>

          <form className="nr-form" onSubmit={handleSubmit} data-rv>
            <div className="nr-form__row">
              <div className="nr-field">
                <label htmlFor="nr-name">성함 (선택)</label>
                <input id="nr-name" name="name" type="text" placeholder="익명 가능" />
              </div>
              <div className="nr-field">
                <label htmlFor="nr-tel">연락처</label>
                <input id="nr-tel" name="tel" type="tel" placeholder="010-0000-0000" required />
              </div>
            </div>
            <div className="nr-form__row">
              <div className="nr-field">
                <label htmlFor="nr-type">의뢰 유형</label>
                <select id="nr-type" name="type" defaultValue="">
                  <option value="" disabled>
                    선택해주세요
                  </option>
                  {TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div className="nr-field">
                <label htmlFor="nr-method">원하는 상담 방식</label>
                <select id="nr-method" name="method" defaultValue="">
                  <option value="" disabled>
                    선택해주세요
                  </option>
                  {METHODS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="nr-field">
              <label htmlFor="nr-msg">상황 설명 (선택)</label>
              <textarea
                id="nr-msg"
                name="msg"
                placeholder="간단한 상황만 남겨도 괜찮습니다. 자세한 내용은 상담에서 확인합니다."
              />
            </div>
            <div className="nr-form__foot">
              <button
                type="submit"
                className="nr-btn"
                data-mag
                style={submitted ? { background: "#3E7A4D", color: "#fff" } : undefined}
              >
                <span>{submitted ? "접수 완료 ✓" : "비밀 상담 신청"}</span>
              </button>
              <p className="nr-form__note">
                * 제출하신 정보는 상담 목적으로만 사용되며, 외부에 공개되지 않습니다.
                <br />* 빠른 상담은 카카오톡 또는 전화로 연락주세요.
              </p>
            </div>
          </form>
        </div>

        <footer className="nr-footer">
          <span className="nr-nav__logo" style={{ position: "static" }}>
            탐정사무소 <em>사울</em>
          </span>
          <span className="nr-mono">© 2026 탐정사무소 사울 · 모든 상담은 비밀이 보장됩니다</span>
          <div className="nr-footer__links">
            <a href="#">개인정보처리방침</a>
            <a href="#">이용약관</a>
            <a href="/diary">탐정일기</a>
          </div>
          <button
            type="button"
            className="nr-top"
            aria-label="맨 위로"
            onClick={() => smoothTo("#hero")}
          >
            ↑
          </button>
        </footer>
      </div>
    </section>
  );
}
