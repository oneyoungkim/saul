import { isAuthed } from "@/lib/auth";

const STYLE_SUFFIX =
  ". Raw ink pen drawing on off-white paper, thin uneven black linework, minimalist with lots of white space and almost no background, fashion-magazine sketch mood, slightly rough unfinished hand-drawn feel, selective solid black fills only for sunglasses, hair, clothes or shadows. A stylish adult character with a cool detached expression, fashion accessories such as oversized sunglasses, a loose shirt or a beret, elegant but casual pose, asymmetrical off-center composition, expressive silhouette. No polished digital rendering, no realistic cross-hatching, no cinematic storyboard composition, no clean manga or webtoon shading, no detailed backgrounds, no grayscale painting, no hyper-realistic faces, no 3D rendering. Absolutely no text, no speech bubbles, no words, no letters, no watermark, no signature.";

export async function POST(req: Request) {
  if (!(await isAuthed())) {
    return Response.json({ error: "권한이 없습니다." }, { status: 401 });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return Response.json({ error: "OPENAI_API_KEY가 없습니다." }, { status: 500 });
  }

  let prompt = "";
  try {
    ({ prompt } = await req.json());
  } catch {
    return Response.json({ error: "잘못된 요청입니다." }, { status: 400 });
  }
  if (!prompt || !prompt.trim()) {
    return Response.json({ error: "프롬프트가 필요합니다." }, { status: 400 });
  }

  let res: Response;
  try {
    res = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_IMAGE_MODEL || "gpt-image-2",
        prompt: `${prompt.trim()}${STYLE_SUFFIX}`,
        size: "1024x1024",
        quality: "medium",
        n: 1,
      }),
    });
  } catch (e) {
    return Response.json({ error: "OpenAI 호출 실패", detail: String(e) }, { status: 502 });
  }

  if (!res.ok) {
    const detail = await res.text();
    return Response.json({ error: `이미지 생성 실패 (${res.status})`, detail }, { status: 502 });
  }

  const data = await res.json();
  const b64 = data?.data?.[0]?.b64_json;
  if (!b64) {
    return Response.json({ error: "이미지 응답이 비어 있습니다." }, { status: 502 });
  }
  return Response.json({ image: `data:image/png;base64,${b64}` });
}
