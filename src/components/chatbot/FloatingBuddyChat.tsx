"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Maximize2, Moon, Sun, X } from "lucide-react";
import { BuddyChatView } from "@/components/chatbot/BuddyChatView";
import {
  BloodDropMascot,
  type MascotState,
} from "@/components/chatbot/BloodDropMascot";
import { useBuddyChat } from "@/lib/use-buddy-chat";

const IDLE_AFTER_REPLY_MS = 3200;

function FloatingBuddyChatContent() {
  const pathname = usePathname();
  const {
    messages,
    isSending,
    hasConversation,
    sendMessage,
    retryLast,
    clearChat,
  } = useBuddyChat();

  const [isOpen, setIsOpen] = useState(false);
  const [darkStudio, setDarkStudio] = useState(false);
  const [mascotState, setMascotState] = useState<MascotState>("idle");
  const [isLauncherHovered, setIsLauncherHovered] = useState(false);

  const launcherRef = useRef<HTMLButtonElement>(null);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const timer of timersRef.current) {
      window.clearTimeout(timer);
    }
    timersRef.current = [];
  }, []);

  const schedule = useCallback((callback: () => void, delay: number) => {
    const timer = window.setTimeout(callback, delay);
    timersRef.current.push(timer);
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const closeChat = useCallback(() => {
    clearTimers();
    setIsOpen(false);
    setMascotState("idle");
    schedule(() => launcherRef.current?.focus(), 60);
  }, [clearTimers, schedule]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeChat();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, closeChat]);

  const openChat = useCallback(() => {
    clearTimers();
    setIsOpen(true);
    setMascotState("wake");
    schedule(() => setMascotState("wave"), 900);
    schedule(() => setMascotState("idle"), 2600);
  }, [clearTimers, schedule]);

  const handleSend = useCallback(
    async (text: string) => {
      clearTimers();
      setMascotState("happy");

      const ok = await sendMessage(text);
      if (ok === null) return;

      if (ok) {
        setMascotState("happy");
        schedule(() => setMascotState("idle"), IDLE_AFTER_REPLY_MS);
      } else {
        setMascotState("idle");
      }
    },
    [clearTimers, schedule, sendMessage]
  );

  const handleRetry = useCallback(async () => {
    clearTimers();
    setMascotState("happy");

    const ok = await retryLast();
    if (ok === null) return;

    if (ok) {
      setMascotState("happy");
      schedule(() => setMascotState("idle"), IDLE_AFTER_REPLY_MS);
    } else {
      setMascotState("idle");
    }
  }, [clearTimers, retryLast, schedule]);

  const handleClear = useCallback(() => {
    clearTimers();
    clearChat();
    setMascotState("wave");
    schedule(() => setMascotState("idle"), 1500);
  }, [clearChat, clearTimers, schedule]);

  // The dedicated /chat page hosts the full studio experience instead.
  if (pathname === "/chat") {
    return null;
  }

  const iconButtonClass = `inline-flex h-8 w-8 items-center justify-center rounded-full transition-all duration-200 active:scale-95 ${
    darkStudio
      ? "text-rose-100/80 hover:bg-white/10 hover:text-white"
      : "text-[#881337]/75 hover:bg-white hover:text-[#6D071A] hover:shadow-sm"
  }`;

  return (
    <div className="fixed right-3 bottom-3 z-40 flex flex-col items-end print:hidden sm:right-6 sm:bottom-6">
      {isOpen ? (
        <section
          id="buddy-chat-panel"
          role="dialog"
          aria-label="Buddy blood donation assistant"
          className={`animate-scale-in flex h-[min(78dvh,640px)] max-h-[calc(100dvh-6.25rem)] w-[min(calc(100vw-1.5rem),400px)] origin-bottom-right flex-col overflow-hidden rounded-[1.75rem] border backdrop-blur-xl ${
            darkStudio
              ? "border-rose-300/20 bg-[#250910] text-rose-50 shadow-[0_34px_90px_-26px_rgba(0,0,0,0.75)]"
              : "border-rose-200/80 bg-white text-[#3B0611] shadow-[0_34px_90px_-28px_rgba(109,7,26,0.5)]"
          }`}
        >
          <header
            className={`relative flex items-center gap-2.5 border-b px-3.5 py-3 sm:px-4 ${
              darkStudio
                ? "border-rose-300/15 bg-gradient-to-br from-[#3B0611] via-[#5B0A1B] to-[#25060E]"
                : "border-rose-100 bg-gradient-to-br from-[#FFF1F2] via-white to-[#FFE4E6]"
            }`}
          >
            <span
              className={`relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ring-1 ${
                darkStudio
                  ? "bg-white/[0.06] ring-rose-300/20"
                  : "bg-white ring-rose-200/80 shadow-[0_8px_18px_-12px_rgba(109,7,26,0.5)]"
              }`}
            >
              <BloodDropMascot
                state={mascotState}
                darkStudio={darkStudio}
                size="sm"
                showShadow={false}
                trackPointer={isOpen}
              />
            </span>

            <div className="min-w-0 flex-1">
              <p
                className={`font-display text-lg leading-tight font-semibold ${
                  darkStudio ? "text-white" : "text-[#4C0519]"
                }`}
              >
                Buddy
              </p>
              <p
                className={`mt-0.5 flex items-center gap-1.5 text-[11px] font-medium ${
                  darkStudio ? "text-rose-100/75" : "text-[#881337]/75"
                }`}
              >
                <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                </span>
                Blood donation guide
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => setDarkStudio((previous) => !previous)}
                aria-label={
                  darkStudio
                    ? "Switch to ivory studio lighting"
                    : "Switch to burgundy velvet studio lighting"
                }
                title={
                  darkStudio ? "Ivory Studio" : "Burgundy Velvet Studio"
                }
                className={iconButtonClass}
              >
                {darkStudio ? (
                  <Sun className="h-4 w-4 text-amber-300" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </button>

              <Link
                href="/chat"
                onClick={closeChat}
                aria-label="Open full Buddy studio"
                title="Open full studio"
                className={iconButtonClass}
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </Link>

              <button
                type="button"
                onClick={closeChat}
                aria-label="Close Buddy chat"
                title="Close chat"
                className={iconButtonClass}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </header>

          <BuddyChatView
            messages={messages}
            isSending={isSending}
            hasConversation={hasConversation}
            onSend={handleSend}
            onRetry={handleRetry}
            onClear={handleClear}
            variant="widget"
            dark={darkStudio}
            autoFocus
          />
        </section>
      ) : (
        <button
          ref={launcherRef}
          type="button"
          onClick={openChat}
          onMouseEnter={() => setIsLauncherHovered(true)}
          onMouseLeave={() => setIsLauncherHovered(false)}
          aria-label="Open Buddy, the blood donation assistant"
          aria-haspopup="dialog"
          aria-controls="buddy-chat-panel"
          aria-expanded={false}
          className="group relative flex items-center gap-2 rounded-full border border-rose-200/90 bg-white/95 py-1.5 pr-4 pl-1.5 text-left shadow-[0_18px_46px_-16px_rgba(109,7,26,0.55)] backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:border-rose-300 hover:shadow-[0_24px_56px_-18px_rgba(109,7,26,0.65)] active:scale-95"
        >
          <span className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#FFF1F2] via-white to-[#FFE4E6] ring-1 ring-rose-200">
            <BloodDropMascot
              state={isLauncherHovered ? "wave" : "idle"}
              size="sm"
              showShadow={false}
              trackPointer
            />
            <span
              aria-hidden="true"
              className="absolute -top-0.5 -right-0.5 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-gradient-to-br from-[#D62844] to-[#7F1D1D] text-white shadow-[0_4px_10px_-4px_rgba(127,29,29,0.8)] ring-2 ring-white"
            >
              <Heart className="h-2.5 w-2.5 fill-current" />
            </span>
          </span>
          <span className="flex flex-col">
            <span className="font-display text-[15px] leading-tight font-semibold text-[#6D071A]">
              Ask Buddy
            </span>
            <span className="mt-0.5 text-[11px] font-medium whitespace-nowrap text-[#9F1239]/80">
              Blood donation help
            </span>
          </span>
        </button>
      )}
    </div>
  );
}

export function FloatingBuddyChat() {
  return (
    <Suspense fallback={null}>
      <FloatingBuddyChatContent />
    </Suspense>
  );
}
