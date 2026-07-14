export const MISTRAL_MODEL = "mistral-medium-latest";

const API_URL = "https://api.mistral.ai/v1/chat/completions";

export type MistralMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

/** Non-2xx API response, kept separate so the route can map statuses to friendly errors. */
export class MistralError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
    this.name = "MistralError";
  }
}

/** One structured-output chat completion. Returns the raw JSON string matching `schema`. */
export async function chatJSON(
  messages: MistralMessage[],
  schema: object,
  schemaName: string
): Promise<string> {
  const apiKey = process.env.MISTRAL_API_KEY;
  if (!apiKey) {
    throw new Error(
      "MISTRAL_API_KEY is not set. Add it to .env.local (create a free key at https://console.mistral.ai)."
    );
  }

  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: MISTRAL_MODEL,
      messages,
      temperature: 0.3,
      response_format: {
        type: "json_schema",
        json_schema: { name: schemaName, strict: true, schema },
      },
    }),
  });

  if (!res.ok) {
    const detail = (await res.text()).slice(0, 500);
    throw new MistralError(res.status, `Mistral API ${res.status}: ${detail}`);
  }

  const data = await res.json();
  const content = data.choices?.[0]?.message?.content;
  if (!content || typeof content !== "string") {
    throw new Error("Empty response from Mistral.");
  }
  return content;
}
