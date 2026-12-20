"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export const BUDDY_MAX_MESSAGE_LENGTH = 600;
const REQUEST_TIMEOUT_MS = 40_000;
const MAX_HISTORY_TURNS = 6;

export const BUDDY_GREETING =
  "Hi, I'm Buddy — REDORA's blood donation guide! Ask me about donor eligibility, how to prepare, what happens during donation, or aftercare. You can write in English, Bangla, or Banglish.";

export const BUDDY_STARTERS = [
  "Who can donate blood?",
  "How do I prepare before donating?",
  "What happens during blood donation?",
  "What should I do after donating?",
] as const;

export const BUDDY_DISCLAIMER =
  "General blood donation information only — not personal medical advice. Consult a healthcare professional for your own health.";

export interface BuddyMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  kind?: "greeting" | "error";
}

export interface BuddyLastReply {
  id: string;
  ok: boolean;
}

type ApiPayload = {
  success?: unknown;
  message?: unknown;
  data?: {
    reply?: unknown;
    disclaimer?: unknown;
  };
};

type AnswerResult =
  | { status: "ok"; reply: string }
  | { status: "error"; message: string }
  | { status: "cancelled" };

function createGreeting(): BuddyMessage {
  return {
    id: "buddy-greeting",
    role: "assistant",
    content: BUDDY_GREETING,
    kind: "greeting",
  };
}

function buildHistory(messages: BuddyMessage[]) {
  return messages
    .filter((message) => !message.kind)
    .slice(-MAX_HISTORY_TURNS)
    .map((message) => ({
      role: message.role,
      content: message.content,
    }));
}

export function useBuddyChat() {
  const [messages, setMessages] = useState<BuddyMessage[]>(() => [
    createGreeting(),
  ]);
  const [isSending, setIsSending] = useState(false);
  const [lastReply, setLastReply] = useState<BuddyLastReply | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const sendingRef = useRef(false);
  const idCounterRef = useRef(0);

  const nextId = useCallback(() => {
    idCounterRef.current += 1;
    return `buddy-${Date.now()}-${idCounterRef.current}`;
  }, []);

  // Abort any in-flight answer if the chat unmounts.
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      abortRef.current = null;
    };
  }, []);

  const requestAnswer = useCallback(
    async (
      question: string,
      history: Array<{ role: "user" | "assistant"; content: string }>
    ): Promise<AnswerResult> => {
      const controller = new AbortController();
      abortRef.current?.abort();
      abortRef.current = controller;

      const timeoutId = window.setTimeout(
        () => controller.abort(),
        REQUEST_TIMEOUT_MS
      );

      try {
        const response = await fetch(`${API_URL}/api/chatbot/ask`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: question, history }),
          signal: controller.signal,
        });

        const payload = (await response
          .json()
          .catch(() => null)) as ApiPayload | null;

        const reply =
          payload?.data && typeof payload.data.reply === "string"
            ? payload.data.reply.trim()
            : "";

        if (!response.ok || payload?.success !== true || !reply) {
          const serverMessage =
            typeof payload?.message === "string" && payload.message.trim()
              ? payload.message.trim()
              : "Buddy could not answer right now. Please try again in a moment.";

          return { status: "error", message: serverMessage };
        }

        return { status: "ok", reply };
      } catch (error) {
        // A request aborted by clearChat/unmount is intentionally silent.
        if (controller.signal.aborted && abortRef.current !== controller) {
          return { status: "cancelled" };
        }

        if (error instanceof Error && error.name === "AbortError") {
          return {
            status: "error",
            message: "Buddy took too long to answer. Please try again.",
          };
        }

        if (error instanceof TypeError) {
          return {
            status: "error",
            message:
              "Could not reach the REDORA server. Please check your connection and try again.",
          };
        }

        return {
          status: "error",
          message: "Buddy could not answer right now. Please try again in a moment.",
        };
      } finally {
        window.clearTimeout(timeoutId);
        if (abortRef.current === controller) {
          abortRef.current = null;
        }
      }
    },
    []
  );

  const runRequest = useCallback(
    async (
      question: string,
      history: Array<{ role: "user" | "assistant"; content: string }>,
      appendUserMessage: boolean
    ): Promise<boolean | null> => {
      sendingRef.current = true;
      setIsSending(true);

      if (appendUserMessage) {
        setMessages((previous) => [
          ...previous,
          { id: nextId(), role: "user", content: question },
        ]);
      }

      const result = await requestAnswer(question, history);

      if (result.status === "cancelled") {
        return null;
      }

      if (result.status === "ok") {
        const replyId = nextId();
        setMessages((previous) => [
          ...previous,
          { id: replyId, role: "assistant", content: result.reply },
        ]);
        setLastReply({ id: replyId, ok: true });
      } else {
        const errorId = nextId();
        setMessages((previous) => [
          ...previous,
          {
            id: errorId,
            role: "assistant",
            content: result.message,
            kind: "error",
          },
        ]);
        setLastReply({ id: errorId, ok: false });
      }

      sendingRef.current = false;
      setIsSending(false);
      return result.status === "ok";
    },
    [nextId, requestAnswer]
  );

  const sendMessage = useCallback(
    async (rawText: string): Promise<boolean | null> => {
      const text = rawText.trim().slice(0, BUDDY_MAX_MESSAGE_LENGTH);
      if (!text || sendingRef.current) return null;

      const history = buildHistory(messages);
      return runRequest(text, history, true);
    },
    [messages, runRequest]
  );

  const retryLast = useCallback(async (): Promise<boolean | null> => {
    if (sendingRef.current) return null;

    const lastMessage = messages[messages.length - 1];
    if (!lastMessage || lastMessage.kind !== "error") return null;

    const withoutError = messages.slice(0, -1);
    let userIndex = -1;

    for (let index = withoutError.length - 1; index >= 0; index -= 1) {
      if (withoutError[index].role === "user") {
        userIndex = index;
        break;
      }
    }

    if (userIndex < 0) return null;

    const lastUserMessage = withoutError[userIndex];
    const history = buildHistory(withoutError.slice(0, userIndex));

    setMessages(withoutError);
    return runRequest(lastUserMessage.content, history, false);
  }, [messages, runRequest]);

  const clearChat = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    sendingRef.current = false;
    setIsSending(false);
    setLastReply(null);
    setMessages([createGreeting()]);
  }, []);

  return {
    messages,
    isSending,
    lastReply,
    hasConversation: messages.some((message) => message.role === "user"),
    sendMessage,
    retryLast,
    clearChat,
  };
}
