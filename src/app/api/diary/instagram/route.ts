import { isAuthed } from "@/lib/auth";

const SYSTEM_PROMPT = `너는 '탐정사무소 사울'의 SNS 마케터다. 탐정일기(단편) 한 편을 받아 인스타그램 게시물로 가공한다.

[해야 할 일]
1) caption: 일기를 500자 이내로 압축하고 자연스럽게 윤문한 인스타그램 게시글. 사건의 핵심과 "이럴 때 어떤 증거가 필요한지"의 교훈이 드러나게. 사람이 쓴 듯 담백하게(AI 티 금지, 과장·이모지 남발 금지). 끝에 내용에 맞는 한글 해시태그 5~7개. 전체 500자를 넘기지 말 것.
2) cuts: 한 편의 웹툰처럼 이어지는 4컷 만화. 각 컷은 headline(임팩트 있는 짧은 한 줄, 18자 이내), body(그 장면의 내레이션 1~2문장, 60자 이내), imagePrompt를 가진다. 4컷이 모이면 사건의 스토리(발단→전개→결정적 장면→마무리)가 보여야 한다.
   - 1컷: 발단 — 의뢰인이 찾아오거나 의심이 시작되는 장면.
   - 2컷: 전개 — 탐정이 단서를 쫓고 관찰하는 장면.
   - 3컷: 결정적 장면 — 핵심 증거를 포착하는 순간(어떤 증거였는지 내레이션에 드러나게).
   - 4컷: 마무리 — 사건이 해결되고 '탐정사무소 사울'과 카카오톡 무료 상담으로 이어지는 장면.
   - imagePrompt: 그 컷의 '장면'을 묘사하는 영어 프롬프트(웹툰 한 컷). 인물의 포즈·표정·행동을 중심으로 간결하게. 배경은 그리지 말고(흰 배경), 핵심 소품 한두 개만 인물 주변에 둔다. 어두운 분위기·조명 묘사는 절대 하지 말 것. 4컷이 시각적으로 이어지도록 동일한 등장인물을 유지한다.
     반드시 영어로. 익명화: 실제 특정 인물이 아닌 일반적 인물(예: a woman in a trench coat, a man at a desk)로. 그림체/색감/글자 관련 지시는 적지 말 것(시스템이 흑백 펜화 스타일을 자동으로 붙인다). 인물과 행동 묘사에만 집중.

[익명화] 실명·상호·연락처 등은 쓰지 않는다.

[출력] 아래 JSON만 출력. 코드블록·설명 금지.
{"caption":"...","cuts":[{"headline":"...","body":"...","imagePrompt":"..."}, ...4개]}`;

type Insta = {
  caption: string;
  cuts: { headline: string; body: string; imagePrompt: string }[];
};

function parseInsta(text: string): Insta | null {
  const raw = text.replace(/```[a-z]*\n?/gi, "").replace(/```/g, "").trim();
  const s = raw.indexOf("{");
  const e = raw.lastIndexOf("}");
  if (s === -1 || e <= s) return null;
  try {
    const obj = JSON.parse(raw.slice(s, e + 1));
    if (typeof obj.caption === "string" && Array.isArray(obj.cuts)) {
      const cuts = obj.cuts
        .filter((c: unknown) => c && typeof c === "object")
        .slice(0, 4)
        .map((c: { headline?: string; body?: string; imagePrompt?: string }) => ({
          headline: String(c.headline || "").trim(),
          body: String(c.body || "").trim(),
          imagePrompt: String(c.imagePrompt || "").trim(),
        }));
      if (cuts.length === 4) return { caption: obj.caption.trim(), cuts };
    }
  } catch {
    /* ignore */
  }
  return null;
}

export async function POST(req: Request) {
  if (!(await isAuthed())) {
    return Response.json({ error: "권한이 없습니다." }, { status: 401 });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return Response.json({ error: "ANTHROPIC_API_KEY가 없습니다." }, { status: 500 });
  }

  let title = "";
  let content = "";
  try {
    ({ title, content } = await req.json());
  } catch {
    return Response.json({ error: "잘못된 요청입니다." }, { status: 400 });
  }
  if (!content || !content.trim()) {
    return Response.json({ error: "본문이 필요합니다." }, { status: 400 });
  }

  let res: Response;
  try {
    res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6",
        max_tokens: 2048,
        system: SYSTEM_PROMPT,
        messages: [
          {
            role: "user",
            content: `다음 탐정일기를 인스타그램 게시물로 가공해줘.\n\n[제목]\n${title}\n\n[본문]\n${content}`,
          },
        ],
      }),
    });
  } catch (e) {
    return Response.json({ error: "API 호출 실패", detail: String(e) }, { status: 502 });
  }

  if (!res.ok) {
    const detail = await res.text();
    return Response.json({ error: `생성 실패 (${res.status})`, detail }, { status: 502 });
  }

  const data = await res.json();
  const text: string = data?.content?.[0]?.text ?? "";
  const parsed = parseInsta(text);
  if (!parsed) {
    return Response.json({ error: "응답 해석 실패", detail: text }, { status: 502 });
  }
  return Response.json(parsed);
}
