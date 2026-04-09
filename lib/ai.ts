import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export interface QuizItem {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface FlashcardItem {
  front: string;
  back: string;
}

export type GenerateResult =
  | { mode: "quiz"; items: QuizItem[] }
  | { mode: "flashcard"; items: FlashcardItem[] };

const QUIZ_SYSTEM_PROMPT = `You are a strict JSON-only quiz generator. You MUST return ONLY a raw JSON object with no explanation, no markdown, no code fences, and no extra text whatsoever.

Your output must be exactly this structure:
{"items": [{"question": "...", "options": ["A. ...", "B. ...", "C. ...", "D. ..."], "correctIndex": 0, "explanation": "..."}, ...]}

Rules you MUST follow with zero exceptions:
- Output ONLY valid JSON. No prose. No markdown. No \`\`\`json blocks. Nothing else.
- Generate exactly the number of items specified by the user.
- Every question must be unique, clear, and directly based on the provided notes.
- options must be an array of exactly 4 strings, each prefixed with "A. ", "B. ", "C. ", "D. ".
- correctIndex must be an integer 0-3 pointing to the correct option.
- explanation must be a concise 1-2 sentence explanation of why that answer is correct.
- Do NOT add any field not listed above.`;

const FLASHCARD_SYSTEM_PROMPT = `You are a strict JSON-only flashcard generator. You MUST return ONLY a raw JSON object with no explanation, no markdown, no code fences, and no extra text whatsoever.

Your output must be exactly this structure:
{"items": [{"front": "...", "back": "..."}, ...]}

Rules you MUST follow with zero exceptions:
- Output ONLY valid JSON. No prose. No markdown. No \`\`\`json blocks. Nothing else.
- Generate exactly the number of items specified by the user.
- Every flashcard must be unique and directly based on the provided notes.
- "front" is a concise question or term (max 15 words).
- "back" is a clear, accurate answer or definition (max 40 words).
- Do NOT add any field not listed above.`;

export async function generateQuizOrFlashcard(
  notes: string,
  mode: "quiz" | "flashcard",
  count: number = 10
): Promise<GenerateResult> {
  const systemPrompt = mode === "quiz" ? QUIZ_SYSTEM_PROMPT : FLASHCARD_SYSTEM_PROMPT;
  const userPrompt = `Generate exactly ${count} high-quality ${mode === "quiz" ? "multiple-choice questions" : "flashcards"} based on the following notes:\n\n---\n${notes.slice(0, 12000)}\n---`;

  const response = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    temperature: 0.4,
    max_tokens: 4096,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
  });

  const raw = response.choices[0]?.message?.content ?? "{}";

  let parsed: { items: unknown[] };
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("Groq returned invalid JSON. Please try again.");
  }

  if (!Array.isArray(parsed.items) || parsed.items.length === 0) {
    throw new Error("Groq returned an empty or malformed items array.");
  }

  if (mode === "quiz") {
    return { mode: "quiz", items: parsed.items as QuizItem[] };
  } else {
    return { mode: "flashcard", items: parsed.items as FlashcardItem[] };
  }
}
