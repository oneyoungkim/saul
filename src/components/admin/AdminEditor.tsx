"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { DiaryEntry } from "@/lib/diary";
import InstaGenerator from "@/components/admin/InstaGenerator";

function formatDate(iso: string) {
  const d = new Date(iso);
  const p = (n: number) => n.toString().padStart(2, "0");
  return `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())}`;
}

type Tab = "write" | "insta" | "manage";
type WriteMode = "ai" | "manual";

export default function AdminEditor({ entries }: { entries: DiaryEntry[] }) {
  const router = useRouter();

  const [tab, setTab] = useState<Tab>("write");
  const [writeMode, setWriteMode] = useState<WriteMode>("ai");

  // 작성 플로우
  const [summary, setSummary] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [generating, setGenerating] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<string | null>(null);

  // 관리
  const [editSlug, setEditSlug] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [busySlug, setBusySlug] = useState<string | null>(null);
  const [manageError, setManageError] = useState("");

  const charCount = content.replace(/\s/g, "").length;
  const showEditor = writeMode === "manual" || !!title || !!content;

  const generate = async () => {
    if (!summary.trim()) {
      setError("사건 요약을 먼저 입력해주세요.");
      return;
    }
    setError("");
    setDone(null);
    setGenerating(true);
    try {
      const res = await fetch("/api/diary/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ summary }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "생성에 실패했습니다.");
        return;
      }
      setTitle(data.title || "");
      setContent(data.content || "");
    } catch {
      setError("네트워크 오류가 발생했습니다.");
    } finally {
      setGenerating(false);
    }
  };

  const publish = async () => {
    if (!title.trim() || !content.trim()) {
      setError("제목과 본문을 입력해주세요.");
      return;
    }
    setError("");
    setPublishing(true);
    try {
      const res = await fetch("/api/diary", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title, content, summary }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "발행에 실패했습니다.");
        return;
      }
      setDone(data.slug);
      setSummary("");
      setTitle("");
      setContent("");
      router.refresh();
    } catch {
      setError("네트워크 오류가 발생했습니다.");
    } finally {
      setPublishing(false);
    }
  };

  const startEdit = (e: DiaryEntry) => {
    setManageError("");
    setEditSlug(e.slug);
    setEditTitle(e.title);
    setEditContent(e.content);
  };

  const saveEdit = async () => {
    if (!editSlug) return;
    if (!editTitle.trim() || !editContent.trim()) {
      setManageError("제목과 본문을 입력해주세요.");
      return;
    }
    setSavingEdit(true);
    setManageError("");
    try {
      const res = await fetch(`/api/diary/${editSlug}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title: editTitle, content: editContent }),
      });
      const data = await res.json();
      if (!res.ok) {
        setManageError(data.error || "수정에 실패했습니다.");
        return;
      }
      setEditSlug(null);
      router.refresh();
    } catch {
      setManageError("네트워크 오류가 발생했습니다.");
    } finally {
      setSavingEdit(false);
    }
  };

  const remove = async (slug: string) => {
    if (!window.confirm("이 일기를 삭제할까요? 되돌릴 수 없습니다.")) return;
    setBusySlug(slug);
    setManageError("");
    try {
      const res = await fetch(`/api/diary/${slug}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        setManageError(data.error || "삭제에 실패했습니다.");
        return;
      }
      if (editSlug === slug) setEditSlug(null);
      router.refresh();
    } catch {
      setManageError("네트워크 오류가 발생했습니다.");
    } finally {
      setBusySlug(null);
    }
  };

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  };

  const TABS: { key: Tab; label: string }[] = [
    { key: "write", label: "글 작성" },
    { key: "insta", label: "인스타그램" },
    { key: "manage", label: `관리 (${entries.length})` },
  ];

  return (
    <div>
      {/* Header */}
      <div className="flex items-end justify-between mb-8">
        <div>
          <span className="section-eyebrow mb-4">ADMIN · 탐정일기</span>
          <h1 className="t-h2 text-navy">탐정일기 관리</h1>
        </div>
        <button
          onClick={logout}
          className="t-label hover:text-navy transition-colors"
          style={{ color: "var(--color-text-muted)" }}
        >
          로그아웃
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-10" style={{ borderBottom: "0.5px solid var(--color-border)" }}>
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className="px-5 py-3 text-[14px] font-medium transition-colors"
            style={{
              color: tab === t.key ? "var(--color-navy)" : "var(--color-text-muted)",
              borderBottom: tab === t.key ? "2px solid var(--color-gold)" : "2px solid transparent",
              marginBottom: "-1px",
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {done && (
        <div
          className="mb-8 p-5 flex items-center justify-between gap-4"
          style={{ background: "#EAF3EC", border: "0.5px solid #2B5F3A" }}
        >
          <span className="text-[14px]" style={{ color: "#2B5F3A" }}>
            발행되었습니다.
          </span>
          <a href={`/diary/${done}`} target="_blank" className="t-label underline" style={{ color: "#2B5F3A" }}>
            일기 보기 →
          </a>
        </div>
      )}

      {/* ── 글 작성 ───────────────────────────── */}
      {tab === "write" && (
        <div>
          {/* AI / 직접 토글 */}
          <div className="inline-flex p-1 mb-8 rounded" style={{ background: "var(--color-border)" }}>
            {(["ai", "manual"] as WriteMode[]).map((m) => (
              <button
                key={m}
                onClick={() => setWriteMode(m)}
                className="px-5 py-2 text-[13px] font-medium rounded transition-colors"
                style={{
                  background: writeMode === m ? "var(--color-white)" : "transparent",
                  color: writeMode === m ? "var(--color-navy)" : "var(--color-text-sub)",
                }}
              >
                {m === "ai" ? "✦ AI 생성" : "직접 작성"}
              </button>
            ))}
          </div>

          {writeMode === "ai" && (
            <section className="mb-8">
              <div className="fg mb-4">
                <label htmlFor="summary">
                  사건 요약{" "}
                  <span style={{ color: "var(--color-text-muted)" }}>
                    (공개되지 않음 · AI가 이 내용으로 단편을 씁니다)
                  </span>
                </label>
                <textarea
                  id="summary"
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="예) 40대 의뢰인이 배우자의 외도를 의심. 2주간 행적 조사 끝에 정기적 만남 패턴 확인…"
                  style={{ minHeight: "130px" }}
                />
              </div>
              <button onClick={generate} className="btn-primary" disabled={generating}>
                {generating ? "AI가 단편을 쓰는 중… (20~40초)" : "✦ AI로 일기 생성"}
              </button>
            </section>
          )}

          {error && (
            <p className="text-[13px] mb-6" style={{ color: "#C0392B" }}>
              {error}
            </p>
          )}

          {showEditor && (
            <section
              className={writeMode === "ai" ? "pt-8" : ""}
              style={writeMode === "ai" ? { borderTop: "0.5px solid var(--color-border)" } : undefined}
            >
              <div className="flex items-center justify-between mb-6">
                <p className="t-label" style={{ color: "var(--color-gold)" }}>
                  {writeMode === "manual" ? "직접 작성" : "검토 및 수정"}
                </p>
                <span className="text-[12px]" style={{ color: "var(--color-text-muted)" }}>
                  공백 제외 {charCount.toLocaleString()}자
                </span>
              </div>

              <div className="fg mb-6">
                <label htmlFor="title">제목</label>
                <input id="title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="일기 제목" />
              </div>

              <div className="fg mb-8">
                <label htmlFor="content">본문</label>
                <textarea
                  id="content"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="문단은 빈 줄로 구분하세요."
                  style={{ minHeight: "440px", lineHeight: "1.85" }}
                />
              </div>

              <button onClick={publish} className="btn-primary" disabled={publishing}>
                {publishing ? "발행 중…" : "발행하기"}
              </button>
            </section>
          )}
        </div>
      )}

      {/* ── 인스타그램 ───────────────────────── */}
      {tab === "insta" && <InstaGenerator entries={entries} />}

      {/* ── 관리 ─────────────────────────────── */}
      {tab === "manage" && (
        <div>
          {manageError && (
            <p className="text-[13px] mb-4" style={{ color: "#C0392B" }}>
              {manageError}
            </p>
          )}

          {entries.length === 0 ? (
            <p className="text-[14px]" style={{ color: "var(--color-text-muted)" }}>
              아직 발행된 일기가 없습니다.
            </p>
          ) : (
            <ul style={{ borderTop: "0.5px solid var(--color-border)" }}>
              {entries.map((e) => (
                <li key={e.id} style={{ borderBottom: "0.5px solid var(--color-border)" }}>
                  {editSlug === e.slug ? (
                    <div className="py-6">
                      <div className="fg mb-4">
                        <label>제목</label>
                        <input type="text" value={editTitle} onChange={(ev) => setEditTitle(ev.target.value)} />
                      </div>
                      <div className="fg mb-5">
                        <label>본문</label>
                        <textarea
                          value={editContent}
                          onChange={(ev) => setEditContent(ev.target.value)}
                          style={{ minHeight: "360px", lineHeight: "1.85" }}
                        />
                      </div>
                      <div className="flex items-center gap-3">
                        <button onClick={saveEdit} className="btn-primary" disabled={savingEdit}>
                          {savingEdit ? "저장 중…" : "저장"}
                        </button>
                        <button
                          onClick={() => setEditSlug(null)}
                          className="t-label hover:text-navy transition-colors"
                          style={{ color: "var(--color-text-muted)" }}
                        >
                          취소
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-4 py-5">
                      <span className="t-label shrink-0" style={{ color: "var(--color-gold)", minWidth: "92px" }}>
                        {formatDate(e.date)}
                      </span>
                      <a
                        href={`/diary/${e.slug}`}
                        target="_blank"
                        className="flex-1 text-[15px] font-medium text-navy hover:text-gold transition-colors truncate"
                      >
                        {e.title}
                      </a>
                      <button
                        onClick={() => startEdit(e)}
                        className="t-label shrink-0 hover:text-navy transition-colors"
                        style={{ color: "var(--color-text-sub)" }}
                      >
                        수정
                      </button>
                      <button
                        onClick={() => remove(e.slug)}
                        disabled={busySlug === e.slug}
                        className="t-label shrink-0 transition-colors"
                        style={{ color: "#C0392B" }}
                      >
                        {busySlug === e.slug ? "삭제 중…" : "삭제"}
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
