import { isAuthed } from "@/lib/auth";
import { updateEntry, deleteEntry } from "@/lib/diary";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  if (!(await isAuthed())) {
    return Response.json({ error: "권한이 없습니다." }, { status: 401 });
  }
  const { slug } = await params;

  let body: { title?: string; content?: string };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "잘못된 요청입니다." }, { status: 400 });
  }

  const title = (body.title || "").trim();
  const content = (body.content || "").trim();
  if (!title || !content) {
    return Response.json({ error: "제목과 본문을 입력해주세요." }, { status: 400 });
  }

  const updated = await updateEntry(slug, { title, content });
  if (!updated) {
    return Response.json({ error: "글을 찾을 수 없습니다." }, { status: 404 });
  }
  return Response.json({ ok: true });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  if (!(await isAuthed())) {
    return Response.json({ error: "권한이 없습니다." }, { status: 401 });
  }
  const { slug } = await params;
  const ok = await deleteEntry(slug);
  if (!ok) {
    return Response.json({ error: "글을 찾을 수 없습니다." }, { status: 404 });
  }
  return Response.json({ ok: true });
}
