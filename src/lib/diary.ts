import { promises as fs } from "fs";
import path from "path";

export type DiaryEntry = {
  id: string;
  slug: string;
  title: string;
  summary: string; // 관리자가 입력한 사건 요약 (비공개)
  content: string; // Claude가 생성한 일기 본문 (문단은 \n\n 구분)
  date: string; // ISO 문자열
};

const DATA_PATH = path.join(process.cwd(), "data", "diary.json");

async function readRaw(): Promise<DiaryEntry[]> {
  try {
    const raw = await fs.readFile(DATA_PATH, "utf-8");
    return JSON.parse(raw) as DiaryEntry[];
  } catch {
    return [];
  }
}

/** 최신순 정렬된 전체 목록 */
export async function getEntries(): Promise<DiaryEntry[]> {
  const list = await readRaw();
  return list.sort((a, b) => b.date.localeCompare(a.date));
}

export async function getEntry(slug: string): Promise<DiaryEntry | null> {
  const list = await readRaw();
  return list.find((e) => e.slug === slug) ?? null;
}

export async function addEntry(input: {
  title: string;
  content: string;
  summary: string;
}): Promise<DiaryEntry> {
  const list = await readRaw();

  const now = new Date();
  const id = now.getTime().toString(36);
  const slug = `${now.toISOString().slice(0, 10)}-${id}`;

  const entry: DiaryEntry = {
    id,
    slug,
    title: input.title.trim(),
    content: input.content.trim(),
    summary: input.summary.trim(),
    date: now.toISOString(),
  };

  list.push(entry);
  await fs.mkdir(path.dirname(DATA_PATH), { recursive: true });
  await fs.writeFile(DATA_PATH, JSON.stringify(list, null, 2), "utf-8");
  return entry;
}

export async function updateEntry(
  slug: string,
  fields: { title: string; content: string }
): Promise<DiaryEntry | null> {
  const list = await readRaw();
  const idx = list.findIndex((e) => e.slug === slug);
  if (idx === -1) return null;
  list[idx] = {
    ...list[idx],
    title: fields.title.trim(),
    content: fields.content.trim(),
  };
  await fs.writeFile(DATA_PATH, JSON.stringify(list, null, 2), "utf-8");
  return list[idx];
}

export async function deleteEntry(slug: string): Promise<boolean> {
  const list = await readRaw();
  const next = list.filter((e) => e.slug !== slug);
  if (next.length === list.length) return false;
  await fs.writeFile(DATA_PATH, JSON.stringify(next, null, 2), "utf-8");
  return true;
}

/** YYYY.MM.DD 표기 */
export function formatDate(iso: string): string {
  const d = new Date(iso);
  const p = (n: number) => n.toString().padStart(2, "0");
  return `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())}`;
}

/** 목록용 발췌 — 마크다운 제거, 제목 중복 제거, 길이 제한 */
export function excerpt(content: string, title: string, max = 90): string {
  const cleanTitle = title.replace(/[*#]/g, "").trim();
  let t = content
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\*\*/g, "")
    .replace(/[*_`>#]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (cleanTitle && t.startsWith(cleanTitle)) {
    t = t.slice(cleanTitle.length).trim();
  }
  return t.length > max ? `${t.slice(0, max).trim()}…` : t;
}
