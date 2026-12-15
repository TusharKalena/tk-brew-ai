import { createFileRoute } from "@tanstack/react-router";
import {
  AlertTriangle,
  BookOpen,
  Bot,
  ChevronDown,
  ChevronUp,
  Clock,
  Coffee,
  DollarSign,
  FileText,
  Layers,
  Loader2,
  RefreshCw,
  Send,
  Trash2,
  User,
  Zap,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { TopicBadge } from "@/components/shared/TopicBadge";
import { useChat, type ChatMessage } from "@/hooks/use-chat";
import { useAppSettings } from "@/hooks/use-app-settings";
import { formatRelative, formatSeconds, formatUsd } from "@/utils/format";
import type { KnowledgeTopic } from "@/types/api";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/assistant")({
  component: AssistantPage,
  head: () => ({ meta: [{ title: "Brew Buddy AI — Daily Brew AI" }] }),
});

const SUGGESTIONS = [
  "How do I make cold brew at home?",
  "How long does cold brew last after opening?",
  "How much caffeine is in Daily Brew?",
  "Where is my order?",
  "Is coffee safe during pregnancy?",
];

/* ------------------------------------------------------------------ ExecutionDetails */
function ExecutionDetails({ response }: { response: NonNullable<ChatMessage["response"]> }) {
  const { settings } = useAppSettings();
  const [open, setOpen] = useState(settings.expandExecutionDetails);

  const details: Array<[string, string | number, typeof Zap]> = [
    ["Model", response.model, Layers],
    ["Retrieval", response.retrieval_method ?? "—", FileText],
    ["Docs retrieved", response.sources?.length ?? 0, BookOpen],
    ["Input tokens", response.usage.input_tokens, Zap],
    ["Output tokens", response.usage.output_tokens, Zap],
    ["Latency", formatSeconds(response.usage.latency_s), Clock],
    ["Est. cost", formatUsd(response.usage.estimated_cost), DollarSign],
  ];

  return (
    <div className="mt-3 rounded-lg border border-gray-100 bg-gray-50">
      <button
        className="flex w-full items-center justify-between px-3 py-2 text-xs font-medium text-gray-500 hover:text-gray-700"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="flex items-center gap-1.5">
          <Zap className="h-3 w-3" />
          AI Execution Details
        </span>
        {open ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
      </button>
      {open && (
        <div className="border-t border-gray-100 px-3 pb-3 pt-2">
          <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-xs sm:grid-cols-3">
            {details.map(([label, value, IconComponent]) => (
              <div key={label} className="flex items-center gap-1.5 text-gray-600">
                <IconComponent className="h-3 w-3 shrink-0 text-gray-400" />
                <span className="text-gray-400">{label}:</span>
                <span className="font-medium">{String(value)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ AssistantBubble */
function AssistantBubble({ msg }: { msg: ChatMessage }) {
  const r = msg.response;

  if (msg.error) {
    return (
      <div className="flex items-start gap-3">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-red-100">
          <Bot className="h-3.5 w-3.5 text-red-500" />
        </div>
        <div className="max-w-[85%] rounded-2xl rounded-tl-sm border border-red-200 bg-red-50 px-4 py-3">
          <p className="text-sm text-red-600">{msg.error}</p>
          <p className="mt-1 text-xs text-gray-400">{formatRelative(msg.at)}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3">
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3d2817]">
        <Bot className="h-3.5 w-3.5 text-white" />
      </div>
      <div className="max-w-[85%] rounded-2xl rounded-tl-sm border border-gray-200 bg-white px-4 py-3 shadow-sm">
        {/* Demo badge */}
        {msg.source === "mock" && (
          <span className="mb-2 inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-blue-600">
            <Coffee className="h-2.5 w-2.5" /> Demo response
          </span>
        )}

        {/* Medical warning */}
        {r?.medical && (
          <div className="mb-2 flex items-center gap-2 rounded-lg bg-yellow-50 px-3 py-1.5 text-xs text-yellow-700">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            Not medical advice. Consult your doctor.
          </div>
        )}

        {/* Fallback warning */}
        {r?.fallback && (
          <div className="mb-2 flex items-center gap-2 rounded-lg bg-orange-50 px-3 py-1.5 text-xs text-orange-700">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            Information not in knowledge base — answer may be incomplete.
          </div>
        )}

        {/* Answer */}
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-gray-800">{msg.text}</p>

        {/* Handoff */}
        {r?.handoff && (
          <p className="mt-2 rounded-lg bg-blue-50 px-3 py-2 text-xs text-blue-700">{r.handoff}</p>
        )}

        {/* Sources */}
        {r?.sources && r.sources.length > 0 && (
          <div className="mt-3">
            <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
              Sources
            </p>
            <div className="flex flex-wrap gap-1.5">
              {r.sources.map((src) => (
                <div
                  key={src.id}
                  className="flex items-center gap-1.5 rounded-full border border-gray-200 bg-gray-50 px-2 py-0.5"
                >
                  <span className="text-[10px] font-mono text-gray-500">{src.id}</span>
                  {src.topic && <TopicBadge topic={src.topic as KnowledgeTopic} size="sm" />}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Execution details */}
        {r && <ExecutionDetails response={r} />}

        <p className="mt-2 text-[10px] text-gray-400">{formatRelative(msg.at)}</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ UserBubble */
function UserBubble({ msg }: { msg: ChatMessage }) {
  return (
    <div className="flex items-end justify-end gap-3">
      <div className="max-w-[70%] rounded-2xl rounded-br-sm bg-[#3d2817] px-4 py-3">
        <p className="text-sm text-white">{msg.text}</p>
        <p className="mt-1 text-right text-[10px] text-white/50">{formatRelative(msg.at)}</p>
      </div>
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gray-200">
        <User className="h-3.5 w-3.5 text-gray-600" />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ TypingIndicator */
function TypingIndicator() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3d2817]">
        <Bot className="h-3.5 w-3.5 text-white" />
      </div>
      <div className="rounded-2xl rounded-tl-sm border border-gray-200 bg-white px-4 py-3 shadow-sm">
        <div className="flex items-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400"
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Main page */
function AssistantPage() {
  const { messages, isSending, send, retry, clear } = useChat();
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending]);

  const handleSend = () => {
    const q = input.trim();
    if (!q || isSending) return;
    setInput("");
    send(q);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="mx-auto flex h-[calc(100vh-5rem)] max-w-3xl flex-col">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Brew Buddy AI</h1>
          <p className="text-sm text-gray-500">
            Ask anything about Daily Brew products, storage, and orders
          </p>
        </div>
        {messages.length > 0 && (
          <Button variant="outline" size="sm" className="gap-1.5 text-xs" onClick={clear}>
            <Trash2 className="h-3.5 w-3.5" />
            Clear
          </Button>
        )}
      </div>

      {/* Messages / Suggestions */}
      <div className="flex-1 overflow-y-auto rounded-2xl border border-gray-200 bg-[#fcfbf8] p-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-6 py-8">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#3d2817]">
              <Coffee className="h-8 w-8 text-white" />
            </div>
            <div className="text-center">
              <p className="font-semibold text-gray-700">Ask Brew Buddy anything</p>
              <p className="mt-1 text-sm text-gray-500">
                About our products, storage, brewing, or your order
              </p>
            </div>
            <div className="grid w-full max-w-lg grid-cols-1 gap-2 sm:grid-cols-2">
              {SUGGESTIONS.map((q) => (
                <button
                  key={q}
                  onClick={() => {
                    send(q);
                  }}
                  className="rounded-xl border border-[#b8956a]/40 bg-white px-4 py-2.5 text-left text-xs text-gray-700 shadow-sm transition-colors hover:border-[#b8956a] hover:bg-[#b8956a]/5 hover:text-[#3d2817]"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {messages.map((msg) =>
              msg.role === "user" ? (
                <UserBubble key={msg.id} msg={msg} />
              ) : (
                <div key={msg.id}>
                  <AssistantBubble msg={msg} />
                  {msg.error && (
                    <div className="mt-2 ml-10">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 gap-1.5 text-xs text-gray-500"
                        onClick={() => retry(msg.id)}
                        disabled={isSending}
                      >
                        <RefreshCw className="h-3 w-3" /> Retry
                      </Button>
                    </div>
                  )}
                </div>
              ),
            )}
            {isSending && <TypingIndicator />}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Input */}
      <div className="mt-3 flex items-end gap-2 rounded-2xl border border-gray-200 bg-white p-3 shadow-sm">
        <textarea
          className="flex-1 resize-none rounded-lg bg-transparent text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none"
          rows={2}
          placeholder="Ask about cold brew, caffeine, storage, orders…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isSending}
        />
        <Button
          size="icon"
          className="h-9 w-9 shrink-0 bg-[#3d2817] hover:bg-[#5a3a24]"
          onClick={handleSend}
          disabled={!input.trim() || isSending}
          aria-label="Send message"
        >
          {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </Button>
      </div>
      <p className="mt-1.5 text-center text-[10px] text-gray-400">
        Press Enter to send · Shift+Enter for new line
      </p>
    </div>
  );
}
