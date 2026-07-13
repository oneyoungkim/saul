"use client";

import { useState, type SyntheticEvent } from "react";
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "로그인에 실패했습니다.");
        return;
      }
      router.refresh();
    } catch {
      setError("네트워크 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[400px] mx-auto pt-16">
      <span className="section-eyebrow mb-5">ADMIN</span>
      <h1 className="t-h2 text-navy mb-3">관리자 로그인</h1>
      <p className="t-body mb-10" style={{ color: "var(--color-text-sub)" }}>
        탐정일기를 작성하려면 로그인이 필요합니다.
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div className="fg">
          <label htmlFor="password">비밀번호</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="관리자 비밀번호"
            autoFocus
            required
          />
        </div>

        {error && (
          <p className="text-[13px]" style={{ color: "#C0392B" }}>
            {error}
          </p>
        )}

        <button type="submit" className="btn-primary self-start" disabled={loading}>
          {loading ? "확인 중…" : "로그인"}
        </button>
      </form>
    </div>
  );
}
