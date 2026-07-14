"use client";

import { useEffect, useRef, useState } from "react";
import ChatPanel from "@/components/ChatPanel";
import ResumePreview from "@/components/ResumePreview";
import ThemeToggle from "@/components/ThemeToggle";
import { ChatIcon, DocumentIcon, DownloadIcon, Logo, RestartIcon } from "@/components/icons";
import { SAMPLE_RESUME } from "@/lib/sample";
import {
  emptyResume,
  type ChatMessage,
  type ChatTurnResponse,
  type ResumeData,
  type Stage,
} from "@/lib/schema";

const STORAGE_KEY = "resume-builder-state-v1";

const GREETING: ChatMessage = {
  role: "assistant",
  content:
    "Hi, I'm Bragi, your resume coach. Most students think they have \"no experience\" — by the end of this chat you'll see that's not true.\n\nFirst things first: what's your full name?",
};

type SavedState = {
  messages: ChatMessage[];
  resume: ResumeData;
  stage: Stage;
};

export default function Home() {
  const [messages, setMessages] = useState<ChatMessage[]>([GREETING]);
  const [resume, setResume] = useState<ResumeData>(emptyResume());
  const [stage, setStage] = useState<Stage>("intro");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<"chat" | "preview">("chat");
  const [downloading, setDownloading] = useState(false);
  const hydrated = useRef(false);

  // Restore saved session (or load sample data with ?sample=1)
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("sample")) {
      setResume(SAMPLE_RESUME);
      setStage("review");
      hydrated.current = true;
      return;
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as SavedState;
        if (saved.messages?.length && saved.resume && saved.stage) {
          setMessages(saved.messages);
          setResume(saved.resume);
          setStage(saved.stage);
        }
      }
    } catch {
      // corrupted save — start fresh
    }
    hydrated.current = true;
  }, []);

  // Autosave
  useEffect(() => {
    if (!hydrated.current) return;
    const state: SavedState = { messages, resume, stage };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [messages, resume, stage]);

  const sendMessage = async (text: string) => {
    setError(null);
    const outgoing: ChatMessage[] = [...messages, { role: "user", content: text }];
    setMessages(outgoing);
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: outgoing, resume, stage }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Request failed.");
      const turn = data as ChatTurnResponse;
      setMessages([...outgoing, { role: "assistant", content: turn.reply }]);
      setResume(turn.resume);
      setStage(turn.stage);
    } catch (err) {
      // Roll back the failed user message so a resend doesn't duplicate it
      setMessages(messages);
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const downloadPdf = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      // Load the PDF engine on demand — it's heavy and only needed here.
      const [{ pdf }, { default: ResumePdf }] = await Promise.all([
        import("@react-pdf/renderer"),
        import("@/components/ResumePdf"),
      ]);
      const blob = await pdf(<ResumePdf resume={resume} />).toBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const name = resume.header.name?.trim();
      a.download = name ? `${name.replace(/\s+/g, "-")}-Resume.pdf` : "Resume.pdf";
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("PDF generation failed, falling back to print:", err);
      window.print();
    } finally {
      setDownloading(false);
    }
  };

  const startOver = () => {
    if (!confirm("Start over? This clears the whole chat and resume.")) return;
    localStorage.removeItem(STORAGE_KEY);
    setMessages([GREETING]);
    setResume(emptyResume());
    setStage("intro");
    setError(null);
  };

  return (
    <div className="flex h-dvh flex-col print:block print:h-auto">
      {/* Top bar */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-line bg-surface px-4 sm:px-5 print:hidden">
        <Logo />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            onClick={startOver}
            className="flex h-9 items-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-[13px] font-medium text-mute transition-all duration-150 hover:border-line-strong hover:text-ink active:scale-[0.98]"
          >
            <RestartIcon size={14} />
            <span className="hidden sm:inline">Start over</span>
          </button>
          <button
            onClick={downloadPdf}
            disabled={downloading}
            className="flex h-9 items-center gap-1.5 rounded-lg bg-ember px-3.5 text-[13px] font-semibold text-white transition-all duration-150 hover:bg-ember-hover active:scale-[0.98] disabled:cursor-wait disabled:opacity-70"
          >
            <DownloadIcon size={14} />
            {downloading ? "Preparing…" : "Download PDF"}
          </button>
        </div>
      </header>

      {/* Mobile view toggle */}
      <div className="shrink-0 border-b border-line bg-surface px-4 py-2 md:hidden print:hidden">
        <div className="flex rounded-lg bg-paper p-1">
          <button
            onClick={() => setView("chat")}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 text-[13px] font-medium transition-colors ${
              view === "chat" ? "bg-raised text-ink shadow-sm" : "text-mute"
            }`}
          >
            <ChatIcon size={14} />
            Chat
          </button>
          <button
            onClick={() => setView("preview")}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 text-[13px] font-medium transition-colors ${
              view === "preview" ? "bg-raised text-ink shadow-sm" : "text-mute"
            }`}
          >
            <DocumentIcon size={14} />
            Resume
          </button>
        </div>
      </div>

      {/* Main split */}
      <main className="flex min-h-0 flex-1 print:block print:min-h-0">
        <div
          className={`min-h-0 w-full flex-col bg-surface md:flex md:w-[400px] md:shrink-0 md:border-r md:border-line ${
            view === "chat" ? "flex" : "hidden"
          } print:hidden`}
        >
          <ChatPanel messages={messages} stage={stage} loading={loading} error={error} onSend={sendMessage} />
        </div>
        <div
          className={`min-h-0 flex-1 overflow-auto bg-canvas p-4 sm:p-8 ${
            view === "preview" ? "block" : "hidden"
          } md:block print:block print:overflow-visible print:bg-white print:p-0`}
        >
          <ResumePreview resume={resume} onChange={setResume} />
        </div>
      </main>
    </div>
  );
}
