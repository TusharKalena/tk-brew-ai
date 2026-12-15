import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { describeError } from "@/services/api/client";
import type { ChatResponse, DataSource } from "@/types/api";
import { useAppSettings } from "./use-app-settings";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  at: string;
  /** Where an assistant answer came from: demo responder or the real backend. */
  source?: DataSource;
  response?: ChatResponse;
  /** Set when the request failed; `text` then holds the question to retry. */
  error?: string;
}

interface ChatContextValue {
  messages: ChatMessage[];
  isSending: boolean;
  send: (question: string) => Promise<void>;
  retry: (messageId: string) => Promise<void>;
  clear: () => void;
}

const ChatContext = createContext<ChatContextValue | null>(null);

/** Lives above the pages so a conversation survives moving around the app. */
export function ChatProvider({ children }: { children: ReactNode }) {
  const { api, settings } = useAppSettings();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isSending, setIsSending] = useState(false);
  const counter = useRef(0);
  const generation = useRef(0);

  const nextId = () => {
    counter.current += 1;
    return `msg-${counter.current}`;
  };

  const ask = useCallback(
    async (question: string) => {
      const run = generation.current;
      const source = settings.dataSource;
      setIsSending(true);
      try {
        const response = await api.chat({ question });
        if (run !== generation.current) return;
        setMessages((current) => [
          ...current,
          {
            id: nextId(),
            role: "assistant",
            text: response.answer,
            at: new Date().toISOString(),
            source,
            response,
          },
        ]);
      } catch (error) {
        if (run !== generation.current) return;
        setMessages((current) => [
          ...current,
          {
            id: nextId(),
            role: "assistant",
            text: question,
            at: new Date().toISOString(),
            source,
            error: describeError(error),
          },
        ]);
      } finally {
        if (run === generation.current) setIsSending(false);
      }
    },
    [api, settings.dataSource],
  );

  const send = useCallback(
    async (raw: string) => {
      const question = raw.trim();
      if (!question || isSending) return;
      setMessages((current) => [
        ...current,
        { id: nextId(), role: "user", text: question, at: new Date().toISOString() },
      ]);
      await ask(question);
    },
    [ask, isSending],
  );

  const retry = useCallback(
    async (messageId: string) => {
      const failed = messages.find((message) => message.id === messageId);
      if (!failed?.error || isSending) return;
      setMessages((current) => current.filter((message) => message.id !== messageId));
      await ask(failed.text);
    },
    [ask, isSending, messages],
  );

  const clear = useCallback(() => {
    generation.current += 1;
    setMessages([]);
    setIsSending(false);
  }, []);

  const value = useMemo(
    () => ({ messages, isSending, send, retry, clear }),
    [messages, isSending, send, retry, clear],
  );
  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat(): ChatContextValue {
  const context = useContext(ChatContext);
  if (!context) throw new Error("useChat must be used inside ChatProvider");
  return context;
}
