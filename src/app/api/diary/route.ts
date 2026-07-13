import { isAuthed } from "@/lib/auth";
import { addEntry } from "@/lib/diary";

export async function POST(req: Request) {
  if (!(await isAuthed())) {
    return Response.json({ error: "권한이 없습니다." }, { status: 401 });
  }

  let body: { title?: string; content?: string; summary?: string };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "잘못된 요청입니다." }, { status: 400 });
  }

  const title = (body.title || "").trim();
  const content = (body.content || "").trim();
  const summary = (body.summary || "").trim();

  if (!title || !content) {
    return Response.json({ error: "제목과 본문을 입력해주세요." }, { status: 400 });
  }

  const entry = await addEntry({ title, content, summary });
  return Response.json({ ok: true, slug: entry.slug });
}
