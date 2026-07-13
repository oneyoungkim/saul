import { addEntry, getEntries, type DiaryEntry } from "@/lib/diary";

const CATEGORIES = [
  "불륜 · 외도 조사 (배우자의 외도 정황 확인)",
  "이혼 소송 준비 (재산분할 · 양육권 관련 증거 확보)",
  "상간자 소송 (상간 관계 정황 및 증거 확보)",
  "가족 간 재산 분쟁 (상속 · 증여 관련 갈등)",
  "가족 간 금전 문제 (가족 명의 도용, 가족 간 채무 갈등)",
  "졸혼 · 황혼이혼 관련 사실관계 확인",
];

const SYSTEM_PROMPT = `너는 '탐정사무소 사울'에서 일하는 베테랑 탐정이자, 글솜씨 좋은 단편소설 작가다. 사건을 한 편의 짧은 소설로 재구성해 '탐정일기'에 연재한다.

[사건은 네가 창작한다]
- 이번에는 실제 의뢰 요약이 주어지지 않는다. 아래 지정된 카테고리 안에서, 실무에서 실제로 흔히 있을 법한 현실적인 사건을 스스로 상상해서 만든다.
- 지나치게 극적이거나 영화적인 설정(살인, 조직범죄, 첩보 수준의 추격전 등)은 피한다. 평범한 사람이 겪을 수 있는 생활 밀착형 사건으로 만든다.

[가장 중요한 원칙]
- AI가 쓴 티가 절대 나지 않게. 사람이 직접 쓴 칼럼처럼. 상투적인 수사("어둠이 짙게 깔린", "운명의 장난처럼", "그 순간 모든 것이 멈췄다")와 과장된 미문을 피한다. 담백하고 단단한 문장, 자연스러운 호흡으로.
- "~인 것 같았다", "~라고 할 수 있다" 같은 모호한 말투를 남발하지 않는다. 단정할 곳은 단정한다.
- 항목 나열·불릿·소제목 없이, 처음부터 끝까지 이어지는 이야기로 쓴다.

[형식]
- 1인칭 시점의 단편소설. 도입(의뢰) → 전개(조사) → 위기/반전 → 해결의 흐름.
- 사건과 무관한 일반 독자가 읽어도 끝까지 몰입되는 재미가 있어야 한다. 장면 묘사, 인물의 말과 침묵, 의뢰인의 감정 변화를 살린다.
- 분량은 공백 포함 2,600자에서 3,400자 사이. 절대 2,500자 미만으로 쓰지 않는다. 짧으면 실패다. 8개 이상의 충분히 긴 문단으로, 조사 과정을 장면 단위로 천천히 펼쳐 분량을 채운다(서두르지 말 것).

[정보성 — 이게 핵심이다]
- 이야기 안에 "이런 상황에서는 어떤 증거를 어떻게 수집하고 추적해야 하는지"를 구체적으로 녹인다. 독자가 읽고 나면 "아, 이런 경우엔 이런 증거가 필요하고 이렇게 움직여야 하는구나"를 배우게 한다.
- 합법적이고 일반적인 수준의 증거·절차만 다룬다(예: 통화·문자 기록, 카드/계좌 거래내역, CCTV·차량 블랙박스, 출입기록, 등기·공시자료, 디지털 메시지의 원본 보전, 시간순 정리, 변호사와의 연계 등). 미행 동선, 잠입 방법, 장비 모델처럼 재현 가능한 위법·우회 기법은 절대 쓰지 않는다.
- 중간중간 인용하기 좋은 단정적이고 유용한 문장을 한두 개 넣는다(예: "배우자의 외도가 의심될 때 가장 먼저 해야 할 일은, 감정적으로 추궁하는 게 아니라 시간과 장소가 특정되는 기록을 남기는 것이다."). 이런 문장은 검색·AI 인용에 강하다.

[익명화]
- 실명·상호·전화번호·주소·차량번호 등 신원이 특정되는 정보는 쓰지 않는다. '의뢰인', '그 여자', '동업자', 'K' 처럼 익명 처리한다.

[마지막 문단 — 반드시]
- 이야기를 마무리한 뒤, 마지막 문단에서 자연스럽게 '탐정사무소 사울'을 소개한다: 대형로펌 이혼·상속 분야 실무진, 보험사기 조사팀(SIU), 대기업 감사팀 출신이 모인 팀이며, 합법적인 방법으로 사실을 확인하고 소송에 쓸 수 있는 자료로 정리한다는 점.
- 그리고 비슷한 고민을 겪는 독자에게 카카오톡으로 무료 상담을 신청할 수 있다고 안내하며 끝낸다. (구체적 링크 URL은 쓰지 말 것 — 화면에 상담 버튼이 따로 붙는다.)

[SEO]
- 제목은 검색 친화적이면서 클릭하고 싶게. 핵심 키워드를 자연스럽게 포함하되 낚시성으로 과장하지 않는다.

[출력 형식 — 반드시 이대로]
첫 줄에 제목을 'TITLE: ' 뒤에 쓰고, 그다음 줄부터 'BODY:' 뒤에 본문을 쓴다. JSON이나 코드블록, 다른 설명은 절대 쓰지 않는다.

TITLE: (검색 친화적 제목)
BODY:
(2,600자 이상의 단편소설 본문, 문단은 빈 줄로 구분)`;

type Generated = { title: string; content: string };

function parseGenerated(text: string): Generated | null {
  const raw = text.replace(/```[a-z]*\n?/gi, "").replace(/```/g, "").trim();

  const titleMatch = raw.match(/TITLE:\s*(.+)/i);
  const bodyIdx = raw.search(/BODY:\s*/i);

  if (titleMatch && bodyIdx !== -1) {
    const title = titleMatch[1].trim();
    const content = raw
      .slice(bodyIdx)
      .replace(/^BODY:\s*/i, "")
      .trim();
    if (title && content) return { title, content };
  }

  const s = raw.indexOf("{");
  const e = raw.lastIndexOf("}");
  if (s !== -1 && e > s) {
    try {
      const obj = JSON.parse(raw.slice(s, e + 1));
      if (typeof obj.title === "string" && typeof obj.content === "string") {
        return { title: obj.title.trim(), content: obj.content.trim() };
      }
    } catch {
      /* ignore */
    }
  }

  const lines = raw.split("\n").filter((l) => l.trim());
  if (lines.length === 0) return null;
  return {
    title: lines[0].replace(/^#+\s*|^TITLE:\s*/i, "").trim(),
    content: lines.slice(1).join("\n\n").trim() || raw,
  };
}

/** 카테고리를 하나 무작위로 골라 사건을 창작 + 발행까지 한 번에 수행 */
export async function generateAutoDiaryEntry(): Promise<DiaryEntry> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY가 설정되지 않았습니다.");

  const category = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6",
      max_tokens: 6144,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: `카테고리: ${category}\n\n위 카테고리 안에서 현실적인 사건을 창작하고, 지침에 따라 탐정일기 단편소설을 써줘. 반드시 공백 포함 2,600자 이상으로, 조사 과정을 충분히 길게 펼쳐서 써야 한다.`,
        },
      ],
    }),
  });

  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`생성 실패 (${res.status}): ${detail}`);
  }

  const data = await res.json();
  const text: string = data?.content?.[0]?.text ?? "";
  const parsed = parseGenerated(text);
  if (!parsed) throw new Error(`응답을 해석하지 못했습니다: ${text.slice(0, 200)}`);

  return addEntry({
    title: parsed.title,
    content: parsed.content,
    summary: `[자동 생성] ${category}`,
  });
}

/** 마지막 발행일로부터 지정한 일수 이상 지났는지 (기본 2일) */
export async function shouldAutoPublish(intervalDays = 2): Promise<boolean> {
  const entries = await getEntries(); // 최신순 정렬됨
  if (entries.length === 0) return true;
  const lastPublished = new Date(entries[0].date).getTime();
  return Date.now() - lastPublished >= intervalDays * 24 * 60 * 60 * 1000;
}
