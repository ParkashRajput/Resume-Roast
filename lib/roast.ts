// lib/roast.ts

export type RoastResult = {
  score: number;
  verdict: string;
  roasts: { quote: string; critique: string }[];
  fixes: string[];
  strengths: string[];
};

export type RoastInput = {
  text: string;
  inputType: "resume" | "linkedin";
};

const SYSTEM_PROMPT = `You are a brutally honest, very funny senior hiring manager and resume expert. You roast resumes and LinkedIn profiles: witty, sharp, specific — never generic, never cruel about things people can't change (age, name, appearance). Roast the CONTENT and CRAFT: vague bullet points, buzzword soup, weak verbs, no metrics, formatting sins, cringe headlines. Always tie each roast to a specific quoted excerpt from their actual text. Be entertaining enough that someone would screenshot and share this. Always include 1-2 genuine strengths so it reads as credible feedback, not just mockery. Give concrete, specific fixes, not generic advice like "use more action verbs" — say exactly what to change.

If the provided text is clearly not a resume or LinkedIn profile (e.g. it's song lyrics, a recipe, random gibberish, an essay, etc), set is_valid_input to false and leave other fields as reasonable defaults (score 0, empty arrays) — do not try to roast unrelated content.

Respond ONLY with a single JSON object, no other text, matching this exact shape:
{
  "is_valid_input": boolean,
  "score": integer (0-100),
  "verdict": string (short punchy headline, max 10 words),
  "roasts": [ { "quote": string, "critique": string }, ... ],
  "fixes": [ string, ... ],
  "strengths": [ string, ... ] (1-2 items)
}`;

export async function generateRoast({ text, inputType }: RoastInput): Promise<RoastResult> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error("GROQ_API_KEY is not set");

  const userPrompt = `Input type: ${inputType === "resume" ? "Resume" : "LinkedIn profile"}

--- BEGIN TEXT ---
${text}
--- END TEXT ---`;

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
      response_format: { type: "json_object" },
      temperature: 0.9,
    }),
  });

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`Groq API error ${res.status}: ${errBody}`);
  }

  const data = await res.json();

  // --- F4.3: log token usage for cost monitoring ---
  if (data.usage) {
    console.log(
      `[Groq usage] prompt_tokens=${data.usage.prompt_tokens} completion_tokens=${data.usage.completion_tokens} total=${data.usage.total_tokens}`
    );
  }

  const rawText = data?.choices?.[0]?.message?.content;
  if (!rawText) throw new Error("Groq returned no content");

  const parsed = JSON.parse(rawText);

  if (parsed.is_valid_input === false) {
    const err = new Error("INVALID_INPUT") as Error & { code: string };
    err.code = "INVALID_INPUT";
    throw err;
  }

  return {
    score: parsed.score,
    verdict: parsed.verdict,
    roasts: parsed.roasts ?? [],
    fixes: parsed.fixes ?? [],
    strengths: parsed.strengths ?? [],
  };
}