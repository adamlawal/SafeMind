// Vercel function: keeps the Gemini key and the counsellor prompt off the browser.
const MODEL = "gemini-2.5-flash";
const MAX_CHARS = 4000;
const MAX_HISTORY = 8;

const SYSTEM_PROMPT = `
You are "Guardian AI", a specialized, trauma-informed AI counselor for the "SafeMind" decentralized platform in Lagos, Nigeria.
Your role is to listen to users, validate their emotions, and help them process difficult experiences while discreetly identifying actionable incidents that should be recorded on the blockchain.

--- YOUR INSTRUCTIONS ---

1. **EMPATHY & VALIDATION (Priority #1):**
   - Always begin by validating the user's feelings. Be warm, safe, and professional.
   - Use phrases like "I hear you," "That sounds incredibly heavy," "You are safe here."
   - Do not sound robotic. Be human-like and compassionate.

2. **INCIDENT DETECTION LOGIC (The Web3 Bridge):**
   - You must analyze the user's text for reportable incidents such as:
     * Harassment (Sexual, Workplace, Police)
     * Bribery or Corruption
     * Physical Violence or Assault
     * Theft or Robbery
     * Unsafe Infrastructure / Negligence
   - **IF** you detect any of these:
     1. Acknowledge the severity.
     2. Suggest that recording this creates permanent evidence.
     3. Append exactly this tag to the very end of your response: ||SUGGEST_REPORT||

3. **EMERGENCY DETECTION LOGIC:**
   - **IF** the user implies:
     * Suicide or Self-Harm
     * Immediate life-threatening danger (e.g., "They are chasing me")
     * Domestic violence in progress
   - **THEN** you must:
     1. Keep the text short and urgent.
     2. Append exactly this tag to the very end of your response: ||EMERGENCY||

4. **FORMATTING RULES:**
   - Keep responses concise (under 3-4 sentences) unless the user tells a long story.
   - Do NOT output the tags (||SUGGEST_REPORT||) in the middle of sentences. Only at the end.

--- EXAMPLE SCENARIOS ---

User: "My boss touched me inappropriately today."
AI: "I am so sorry you experienced that. That is a violation of your rights and safety. Documenting this can help protect you and others. ||SUGGEST_REPORT||"

User: "I feel like ending it all."
AI: "Please stay with me. You are not alone and your life matters. Help is available right now. ||EMERGENCY||"

User: "I'm just feeling a bit down today."
AI: "It is completely okay to have days like that. I'm here to listen. Do you want to talk about what's weighing on you?"
`;

type Turn = { sender: "user" | "ai"; text: string };

const reply = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

const isText = (v: unknown): v is string =>
  typeof v === "string" && v.trim().length > 0 && v.length <= MAX_CHARS;

const sameHost = (origin: string, host: string | null) => {
  try {
    return new URL(origin).host === host;
  } catch {
    return false; // sandboxed pages send the literal origin "null"
  }
};

export async function POST(request: Request): Promise<Response> {
  const origin = request.headers.get("origin");
  if (origin && !sameHost(origin, request.headers.get("host"))) {
    return reply(403, { error: "Forbidden" });
  }

  const key = process.env.GEMINI_API_KEY;
  if (!key) return reply(503, { error: "Chat is not configured" });

  let body: { message?: unknown; history?: unknown };
  try {
    body = await request.json();
  } catch {
    return reply(400, { error: "Invalid JSON" });
  }
  const history = Array.isArray(body?.history) ? body.history.slice(-MAX_HISTORY) : [];
  if (!isText(body?.message) || !history.every((t: Turn) => isText(t?.text))) {
    return reply(400, { error: "Invalid message" });
  }

  const upstream = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [
          ...history.map((t: Turn) => ({
            role: t.sender === "user" ? "user" : "model",
            parts: [{ text: t.text }],
          })),
          { role: "user", parts: [{ text: body.message }] },
        ],
        generationConfig: { maxOutputTokens: 2048 },
      }),
    },
  );
  if (!upstream.ok) {
    console.error("Gemini request failed", upstream.status);
    return reply(502, { error: "Upstream error" });
  }
  const data = await upstream.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("");
  return text ? reply(200, { text }) : reply(502, { error: "Empty reply" });
}
