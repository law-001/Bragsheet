import { chatJSON, MistralError, type MistralMessage } from "@/lib/mistral";
import { SYSTEM_PROMPT, buildContextBlock } from "@/lib/prompt";
import {
  turnResponseSchema,
  type ChatTurnRequest,
  type ChatTurnResponse,
} from "@/lib/schema";

const MAX_HISTORY = 40; // keep token usage low on long interviews

export async function POST(request: Request) {
  let body: ChatTurnRequest;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { messages, resume, stage } = body;
  if (!Array.isArray(messages) || messages.length === 0 || !resume || !stage) {
    return Response.json({ error: "Missing messages, resume, or stage." }, { status: 400 });
  }

  const history = messages.slice(-MAX_HISTORY);
  const last = history[history.length - 1];
  if (last.role !== "user") {
    return Response.json({ error: "Last message must be from the user." }, { status: 400 });
  }

  const mistralMessages: MistralMessage[] = [
    { role: "system", content: SYSTEM_PROMPT },
    ...history.slice(0, -1).map((m) => ({ role: m.role, content: m.content })),
    {
      role: "user",
      content: buildContextBlock(JSON.stringify(resume), stage) + `Student: ${last.content}`,
    },
  ];

  try {
    const text = await chatJSON(mistralMessages, turnResponseSchema, "turn_response");
    const turn = JSON.parse(text) as ChatTurnResponse;
    return Response.json(turn);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("Mistral chat error:", message);

    if (err instanceof MistralError && err.status === 429) {
      return Response.json(
        { error: "The free AI quota is catching its breath — wait a few seconds and try again." },
        { status: 429 }
      );
    }
    if (err instanceof MistralError && (err.status === 401 || err.status === 403)) {
      return Response.json(
        { error: "The Mistral API key looks invalid — check MISTRAL_API_KEY in .env.local." },
        { status: 500 }
      );
    }
    if (message.includes("MISTRAL_API_KEY")) {
      return Response.json({ error: message }, { status: 500 });
    }
    return Response.json(
      { error: "Something went wrong talking to the AI. Please try sending that again." },
      { status: 502 }
    );
  }
}
