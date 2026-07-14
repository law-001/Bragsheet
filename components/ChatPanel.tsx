"use client";

import { useEffect, useRef, useState } from "react";
import { QuoteIcon, SendIcon } from "@/components/icons";
import { STAGE_ORDER, STAGE_LABELS, type ChatMessage, type Stage } from "@/lib/schema";

type Props = {
  messages: ChatMessage[];
  stage: Stage;
  loading: boolean;
  error: string | null;
  onSend: (text: string) => void;
};

const VISIBLE_STAGES = STAGE_ORDER.filter((s) => s !== "done");

function CoachAvatar() {
  return (
    <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-ember-soft text-ember-deep">
      <QuoteIcon size={11} />
    </span>
  );
}

export default function ChatPanel({ messages, stage, loading, error, onSend }: Props) {
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const send = () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    onSend(text);
  };

  const stageIndex = Math.min(STAGE_ORDER.indexOf(stage), VISIBLE_STAGES.length - 1);
  const finished = stage === "done";

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Progress stepper */}
      <div className="border-b border-line px-5 pb-3.5 pt-3">
        <div className="flex items-baseline justify-between">
          <p className="font-display text-sm font-semibold tracking-tight text-ink">
            {finished ? "All done" : STAGE_LABELS[stage]}
          </p>
          <p className="font-mono text-[11px] tabular-nums text-faint">
            {finished
              ? `${VISIBLE_STAGES.length}/${VISIBLE_STAGES.length}`
              : `${stageIndex + 1}/${VISIBLE_STAGES.length}`}
          </p>
        </div>
        <div className="mt-2 flex gap-1" role="progressbar" aria-valuemin={0} aria-valuemax={VISIBLE_STAGES.length} aria-valuenow={finished ? VISIBLE_STAGES.length : stageIndex} aria-label="Interview progress">
          {VISIBLE_STAGES.map((s, i) => (
            <span
              key={s}
              className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
                finished || i < stageIndex
                  ? "bg-ember"
                  : i === stageIndex
                    ? "bg-ember/40"
                    : "bg-line"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
        {messages.map((m, i) =>
          m.role === "user" ? (
            <div key={i} className="msg-in flex justify-end">
              <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-ink px-4 py-2.5 text-sm leading-relaxed text-paper">
                {m.content}
              </div>
            </div>
          ) : (
            <div key={i} className="msg-in flex items-start gap-2.5">
              <CoachAvatar />
              <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-tl-md border border-line bg-raised px-4 py-2.5 text-sm leading-relaxed text-ink">
                {m.content}
              </div>
            </div>
          )
        )}
        {loading && (
          <div className="msg-in flex items-start gap-2.5">
            <CoachAvatar />
            <div className="flex items-center gap-1 rounded-2xl rounded-tl-md border border-line bg-raised px-4 py-3.5">
              <span className="typing-dot" />
              <span className="typing-dot" />
              <span className="typing-dot" />
            </div>
          </div>
        )}
        {error && (
          <div
            role="alert"
            className="msg-in rounded-xl border border-danger-line bg-danger-bg px-4 py-2.5 text-sm leading-relaxed text-danger-text"
          >
            {error}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="border-t border-line p-4">
        <div className="flex items-end gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            rows={2}
            aria-label="Your answer"
            placeholder={finished ? "Finished — keep chatting to tweak anything" : "Type your answer"}
            className="min-h-[44px] flex-1 resize-none rounded-xl border border-line bg-raised px-3.5 py-2.5 text-sm leading-relaxed text-ink placeholder:text-faint focus:border-ember focus:outline-none focus:ring-2 focus:ring-ember/25"
          />
          <button
            onClick={send}
            disabled={loading || !input.trim()}
            aria-label="Send message"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ember text-white transition-all duration-150 hover:bg-ember-hover active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-30"
          >
            <SendIcon size={17} />
          </button>
        </div>
        <p className="mt-2 text-[11px] leading-snug text-faint">
          Bragsheet never invents achievements — it only rewrites what you actually did.
        </p>
      </div>
    </div>
  );
}
