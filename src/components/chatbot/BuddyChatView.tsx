"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import {
  ArrowUp,
  ArrowUpRight,
  CircleAlert,
  Heart,
  LoaderCircle,
  RotateCcw,
  RotateCw,
  Stethoscope,
} from "lucide-react";
import {
  BUDDY_MAX_MESSAGE_LENGTH,
  BUDDY_STARTERS,
  type BuddyMessage,
} from "@/lib/use-buddy-chat";

interface BuddyChatViewProps {
  messages: BuddyMessage[];
  isSending: boolean;
  hasConversation: boolean;
  onSend: (text: string) => void | Promise<unknown>;
  onRetry: () => void | Promise<unknown>;
  onClear: () => void;
  variant?: "widget" | "page";
  dark?: boolean;
  autoFocus?: boolean;
}

const LIGHT_THEME = {
  thread: "bg-white",
  assistantBubble:
    "rounded-bl-md border border-rose-100 bg-[#FFF7F7] text-[#3B0611] shadow-[0_8px_20px_-16px_rgba(109,7,26,0.35)]",
  userBubble:
    "rounded-br-md bg-gradient-to-br from-[#C81E3F] via-[#B91C1C] to-[#7F1D1D] text-white shadow-[0_10px_24px_-14px_rgba(127,29,29,0.65)]",
  errorBubble:
    "rounded-bl-md border border-rose-200 bg-rose-50 text-[#7F1D1D]",
  assistantAvatar:
    "bg-gradient-to-br from-[#DC2626] via-[#B91C1C] to-[#7F1D1D] text-white shadow-[0_6px_14px_-8px_rgba(127,29,29,0.8)]",
  errorAvatar: "bg-rose-100 text-[#B91C1C]",
  typingBubble: "border border-rose-100 bg-[#FFF7F7]",
  typingDot: "bg-[#B91C1C]/70",
  starterLabel: "text-[#9F1239]/65",
  starterButton:
    "border-rose-200/80 bg-white text-[#6D071A] shadow-[0_6px_16px_-14px_rgba(109,7,26,0.4)] hover:border-rose-300 hover:bg-rose-50",
  retryButton:
    "bg-white/70 text-[#B91C1C] hover:bg-rose-100/80 border border-rose-200/70",
  disclaimer:
    "border-rose-100 bg-[#FFF7F7] text-[#6D071A]/85",
  disclaimerIcon: "text-[#B91C1C]",
  composer: "border-rose-100 bg-white",
  textarea:
    "border-rose-200/80 bg-[#FFF9F9] text-[#3B0611] placeholder:text-[#B08A93] focus:border-[#B91C1C] focus:bg-white focus:ring-4 focus:ring-rose-100/80",
  newChatButton:
    "text-[#9F1239]/70 hover:bg-rose-50 hover:text-[#7F1D1D]",
  helperText: "text-[#B08A93]",
} as const;

const DARK_THEME = {
  thread: "bg-[#250910]/40",
  assistantBubble:
    "rounded-bl-md border border-rose-300/15 bg-white/[0.07] text-rose-50 shadow-[0_8px_20px_-16px_rgba(0,0,0,0.6)]",
  userBubble:
    "rounded-br-md bg-gradient-to-br from-[#E11D48] via-[#BE123C] to-[#9F1239] text-white shadow-[0_10px_24px_-14px_rgba(0,0,0,0.7)]",
  errorBubble:
    "rounded-bl-md border border-rose-300/25 bg-rose-500/10 text-rose-100",
  assistantAvatar:
    "bg-gradient-to-br from-[#F43F5E] via-[#BE123C] to-[#881337] text-white shadow-[0_6px_14px_-8px_rgba(0,0,0,0.9)]",
  errorAvatar: "bg-rose-400/15 text-rose-200",
  typingBubble: "border border-rose-300/15 bg-white/[0.07]",
  typingDot: "bg-rose-200/80",
  starterLabel: "text-rose-200/60",
  starterButton:
    "border-rose-300/20 bg-white/[0.05] text-rose-50 hover:border-rose-300/45 hover:bg-white/10",
  retryButton:
    "border border-rose-300/25 bg-white/10 text-rose-100 hover:bg-white/15",
  disclaimer:
    "border-rose-300/15 bg-[#1D060C]/70 text-rose-100/80",
  disclaimerIcon: "text-rose-300",
  composer: "border-rose-300/15 bg-[#1D060C]/80",
  textarea:
    "border-rose-300/20 bg-white/[0.06] text-rose-50 placeholder:text-rose-200/40 focus:border-rose-300/60 focus:bg-white/10 focus:ring-4 focus:ring-rose-400/10",
  newChatButton:
    "text-rose-200/70 hover:bg-white/10 hover:text-rose-50",
  helperText: "text-rose-200/45",
} as const;

type TextBlock =
  | { type: "paragraph"; items: string[] }
  | { type: "unordered" | "ordered"; items: string[] };

function parseBuddyText(text: string): TextBlock[] {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const blocks: TextBlock[] = [];
  let paragraph: string[] = [];
  let currentList: Extract<TextBlock, { type: "unordered" | "ordered" }> | null =
    null;

  const flushParagraph = () => {
    if (paragraph.length > 0) {
      blocks.push({ type: "paragraph", items: [paragraph.join(" ")] });
      paragraph = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (!line) {
      flushParagraph();
      currentList = null;
      continue;
    }

    const bulletMatch = line.match(/^[-*•]\s+(.+)$/);
    if (bulletMatch) {
      flushParagraph();
      if (!currentList || currentList.type !== "unordered") {
        currentList = { type: "unordered", items: [] };
        blocks.push(currentList);
      }
      currentList.items.push(bulletMatch[1]);
      continue;
    }

    const orderedMatch = line.match(/^\d+[.)]\s+(.+)$/);
    if (orderedMatch) {
      flushParagraph();
      if (!currentList || currentList.type !== "ordered") {
        currentList = { type: "ordered", items: [] };
        blocks.push(currentList);
      }
      currentList.items.push(orderedMatch[1]);
      continue;
    }

    currentList = null;
    paragraph.push(line.replace(/^#{1,6}\s+/, ""));
  }

  flushParagraph();
  return blocks;
}

function renderInline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((segment, index) => {
    if (
      segment.length > 4 &&
      segment.startsWith("**") &&
      segment.endsWith("**")
    ) {
      return (
        <strong key={index} className="font-semibold">
          {segment.slice(2, -2)}
        </strong>
      );
    }
    return <span key={index}>{segment}</span>;
  });
}

function FormattedBuddyText({ text }: { text: string }) {
  const blocks = parseBuddyText(text);

  return (
    <div className="space-y-2">
      {blocks.map((block, blockIndex) => {
        if (block.type === "paragraph") {
          return (
            <p key={blockIndex} className="break-words">
              {renderInline(block.items[0])}
            </p>
          );
        }

        if (block.type === "unordered") {
          return (
            <ul key={blockIndex} className="space-y-1.5">
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex} className="flex gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-[0.5em] h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-45"
                  />
                  <span className="min-w-0 break-words">
                    {renderInline(item)}
                  </span>
                </li>
              ))}
            </ul>
          );
        }

        return (
          <ol key={blockIndex} className="space-y-1.5">
            {block.items.map((item, itemIndex) => (
              <li key={itemIndex} className="flex gap-2">
                <span className="shrink-0 font-semibold tabular-nums opacity-70">
                  {itemIndex + 1}.
                </span>
                <span className="min-w-0 break-words">{renderInline(item)}</span>
              </li>
            ))}
          </ol>
        );
      })}
    </div>
  );
}

export function BuddyChatView({
  messages,
  isSending,
  hasConversation,
  onSend,
  onRetry,
  onClear,
  variant = "widget",
  dark = false,
  autoFocus = false,
}: BuddyChatViewProps) {
  const [draft, setDraft] = useState("");
  const inputId = useId();
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const theme = dark ? DARK_THEME : LIGHT_THEME;
  const showStarters = !hasConversation && !isSending;

  useEffect(() => {
    if (autoFocus) {
      textareaRef.current?.focus();
    }
  }, [autoFocus]);

  useEffect(() => {
    const node = scrollRef.current;
    if (!node) return;
    node.scrollTo({ top: node.scrollHeight, behavior: "smooth" });
  }, [messages, isSending]);

  const resizeTextarea = () => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 116)}px`;
  };

  const submitDraft = () => {
    const text = draft.trim();
    if (!text || isSending) return;

    setDraft("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
    void onSend(text);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submitDraft();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      submitDraft();
    }
  };

  const handleStarter = (question: string) => {
    if (isSending) return;
    void onSend(question);
  };

  const canSend = draft.trim().length > 0 && !isSending;
  const nearLimit = draft.length > BUDDY_MAX_MESSAGE_LENGTH - 80;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Scrollable conversation */}
      <div
        ref={scrollRef}
        role="log"
        aria-live="polite"
        aria-relevant="additions text"
        aria-busy={isSending}
        aria-label="Conversation with Buddy"
        className={`min-h-0 flex-1 space-y-3.5 overflow-y-auto overscroll-contain px-3.5 py-4 sm:px-4 ${theme.thread}`}
      >
        {messages.map((message, index) => {
          const isUser = message.role === "user";
          const isError = message.kind === "error";
          const canRetry = isError && index === messages.length - 1;

          return (
            <div
              key={message.id}
              className={`flex items-end gap-2 ${
                isUser ? "justify-end" : "justify-start"
              }`}
            >
              {!isUser ? (
                <span
                  aria-hidden="true"
                  className={`mb-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                    isError ? theme.errorAvatar : theme.assistantAvatar
                  }`}
                >
                  {isError ? (
                    <CircleAlert className="h-3.5 w-3.5" />
                  ) : (
                    <Heart className="h-3.5 w-3.5 fill-current" />
                  )}
                </span>
              ) : null}

              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-relaxed sm:text-sm ${
                  isUser
                    ? theme.userBubble
                    : isError
                      ? theme.errorBubble
                      : theme.assistantBubble
                }`}
              >
                {isError ? (
                  <div>
                    <p className="break-words">{message.content}</p>
                    {canRetry ? (
                      <button
                        type="button"
                        onClick={() => void onRetry()}
                        disabled={isSending}
                        className={`mt-2.5 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 ${theme.retryButton}`}
                      >
                        <RotateCw className="h-3 w-3" />
                        Try again
                      </button>
                    ) : null}
                  </div>
                ) : (
                  <FormattedBuddyText text={message.content} />
                )}
              </div>
            </div>
          );
        })}

        {isSending ? (
          <div className="flex items-end gap-2" role="status" aria-live="polite">
            <span
              aria-hidden="true"
              className={`mb-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${theme.assistantAvatar}`}
            >
              <Heart className="h-3.5 w-3.5 fill-current" />
            </span>
            <div
              className={`flex items-center gap-1.5 rounded-2xl rounded-bl-md px-4 py-3 ${theme.typingBubble}`}
            >
              <span
                className={`h-1.5 w-1.5 animate-bounce rounded-full [animation-delay:-0.3s] ${theme.typingDot}`}
              />
              <span
                className={`h-1.5 w-1.5 animate-bounce rounded-full [animation-delay:-0.15s] ${theme.typingDot}`}
              />
              <span
                className={`h-1.5 w-1.5 animate-bounce rounded-full ${theme.typingDot}`}
              />
              <span className="sr-only">Buddy is typing…</span>
            </div>
          </div>
        ) : null}

        {showStarters ? (
          <div className="pt-1">
            <p
              className={`px-1 font-mono text-[0.625rem] font-semibold tracking-[0.16em] uppercase ${theme.starterLabel}`}
            >
              Try asking
            </p>
            <div
              className={`mt-2 grid gap-1.5 ${
                variant === "page" ? "sm:grid-cols-2" : ""
              }`}
            >
              {BUDDY_STARTERS.map((question) => (
                <button
                  key={question}
                  type="button"
                  onClick={() => handleStarter(question)}
                  disabled={isSending}
                  className={`group flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs leading-snug font-medium transition-all duration-200 active:scale-[0.98] disabled:opacity-50 ${theme.starterButton}`}
                >
                  <span>{question}</span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="h-3.5 w-3.5 shrink-0 opacity-45 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                  />
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      {/* Persistent medical disclaimer */}
      <div
        className={`mx-3 mb-2 flex items-start gap-2 rounded-xl border px-3 py-2 text-[11px] leading-relaxed sm:mx-4 ${theme.disclaimer}`}
      >
        <Stethoscope
          aria-hidden="true"
          className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${theme.disclaimerIcon}`}
        />
        <p>
          <span className="font-semibold">General information only.</span> Not
          personal medical advice — consult a healthcare professional for your
          own health.
        </p>
      </div>

      {/* Composer */}
      <form
        onSubmit={handleSubmit}
        className={`border-t px-3 pt-3 pb-3 sm:px-4 ${theme.composer}`}
      >
        <div className="flex items-end gap-2">
          <label htmlFor={inputId} className="sr-only">
            Ask Buddy a question about blood donation
          </label>
          <textarea
            id={inputId}
            ref={textareaRef}
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
              resizeTextarea();
            }}
            onKeyDown={handleKeyDown}
            rows={1}
            maxLength={BUDDY_MAX_MESSAGE_LENGTH}
            placeholder="Ask about blood donation…"
            className={`max-h-[116px] min-h-[44px] flex-1 resize-none rounded-2xl border px-3.5 py-2.5 text-base leading-relaxed transition-colors duration-200 outline-none sm:text-sm ${theme.textarea}`}
          />
          <button
            type="submit"
            disabled={!canSend}
            aria-label={isSending ? "Buddy is answering" : "Send question"}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#D62844] via-[#B91C1C] to-[#7F1D1D] text-white shadow-[0_10px_24px_-12px_rgba(127,29,29,0.7)] transition-all duration-200 hover:-translate-y-0.5 hover:from-[#B91C1C] hover:to-[#6D071A] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
          >
            {isSending ? (
              <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
            ) : (
              <ArrowUp aria-hidden="true" className="h-4 w-4" />
            )}
          </button>
        </div>

        <div className="mt-2 flex items-center justify-between gap-2 px-0.5">
          <button
            type="button"
            onClick={onClear}
            disabled={!hasConversation && !isSending}
            className={`inline-flex items-center gap-1.5 rounded-lg px-1.5 py-1 text-[11px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${theme.newChatButton}`}
          >
            <RotateCcw aria-hidden="true" className="h-3 w-3" />
            New chat
          </button>
          <span
            className={`text-[10px] tabular-nums ${
              nearLimit ? "font-semibold text-[#D62844]" : theme.helperText
            }`}
          >
            {draft.length > 0
              ? `${draft.length}/${BUDDY_MAX_MESSAGE_LENGTH}`
              : "Enter to send · Shift+Enter for a new line"}
          </span>
        </div>
      </form>
    </div>
  );
}
