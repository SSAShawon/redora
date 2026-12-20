"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Hand,
  Heart,
  LockKeyhole,
  Moon,
  Sparkles,
  Sun,
  Zap,
} from "lucide-react";
import { BuddyChatView } from "@/components/chatbot/BuddyChatView";
import {
  BloodDropMascot,
  type MascotState,
} from "@/components/chatbot/BloodDropMascot";
import { useBuddyChat } from "@/lib/use-buddy-chat";

const IDLE_AFTER_REPLY_MS = 3200;

const STATE_CONTROLS = [
  { id: "sleep", label: "Sleep", icon: Moon },
  { id: "wake", label: "Wake Up", icon: Zap },
  { id: "idle", label: "Idle", icon: Sun },
  { id: "wave", label: "Wave", icon: Hand },
  { id: "happy", label: "Happy", icon: Sparkles },
] as const satisfies ReadonlyArray<{
  id: MascotState;
  label: string;
  icon: typeof Moon;
}>;

export function BuddyStudio() {
  const {
    messages,
    isSending,
    hasConversation,
    sendMessage,
    retryLast,
    clearChat,
  } = useBuddyChat();

  const [mascotState, setMascotState] = useState<MascotState>("idle");
  const [darkStudio, setDarkStudio] = useState(false);
  const [showWakeBubble, setShowWakeBubble] = useState(false);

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

  const handleStateChange = (nextState: MascotState) => {
    clearTimers();
    setMascotState(nextState);
    setShowWakeBubble(nextState === "wake");
  };

  const handleSend = useCallback(
    async (text: string) => {
      clearTimers();
      setShowWakeBubble(false);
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
    setShowWakeBubble(false);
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
    setShowWakeBubble(false);
    setMascotState("wave");
    schedule(() => setMascotState("idle"), 1500);
  }, [clearChat, clearTimers, schedule]);

  return (
    <section
      aria-labelledby="buddy-studio-heading"
      className={`relative overflow-hidden transition-colors duration-700 ${
        darkStudio ? "bg-[#1D060C] text-rose-50" : "bg-[#FFF7F7] text-[#3B0611]"
      }`}
    >
      {/* Studio Radial Lighting Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-700"
        style={{
          background: darkStudio
            ? "radial-gradient(circle at 50% 44%, rgba(190, 24, 93, 0.28) 0%, rgba(109, 7, 26, 0.34) 36%, rgba(20, 3, 8, 0.96) 76%)"
            : "radial-gradient(circle at 50% 44%, rgba(255, 255, 255, 0.98) 0%, rgba(255, 228, 230, 0.58) 42%, rgba(254, 205, 211, 0.32) 100%)",
        }}
      />

      <div className="relative z-10 mx-auto flex min-h-[calc(100dvh-4.25rem)] w-full max-w-6xl flex-col px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {/* Minimal Top Bar (from the Buddy 3D Studio design) */}
        <header className="flex w-full items-center justify-between gap-4">
          <div className="flex flex-col">
            <span
              className={`font-mono text-[10px] font-extrabold tracking-[0.26em] uppercase transition-colors sm:text-xs ${
                darkStudio ? "text-rose-300/90" : "text-[#991B1B]"
              }`}
            >
              REDORA
            </span>
            <span
              className={`font-display text-lg font-bold tracking-tight sm:text-xl ${
                darkStudio ? "text-white" : "text-[#4C0519]"
              }`}
            >
              Buddy 3D Studio
            </span>
          </div>

          <button
            type="button"
            onClick={() => setDarkStudio((previous) => !previous)}
            aria-label="Toggle studio lighting backdrop"
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold backdrop-blur-md transition-all active:scale-95 ${
              darkStudio
                ? "border-rose-300/25 bg-white/10 text-rose-100 hover:bg-white/20"
                : "border-rose-200 bg-white/80 text-[#6D071A] shadow-sm hover:bg-white"
            }`}
          >
            {darkStudio ? (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-300" />
                <span>Ivory Studio</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-[#881337]" />
                <span>Burgundy Velvet</span>
              </>
            )}
          </button>
        </header>

        <div className="mt-6 grid flex-1 items-center gap-8 lg:mt-4 lg:grid-cols-12 lg:gap-10">
          {/* Mascot stage */}
          <div className="flex flex-col items-center lg:col-span-6">
            <div className="w-full max-w-lg text-center lg:text-left">
              <p
                className={`font-mono text-[10px] font-semibold tracking-[0.22em] uppercase ${
                  darkStudio ? "text-rose-300/80" : "text-[#B91C1C]"
                }`}
              >
                Blood donation guide
              </p>
              <h1
                id="buddy-studio-heading"
                className={`mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl ${
                  darkStudio ? "text-white" : "text-[#4C0519]"
                }`}
              >
                Ask Buddy about blood donation.
              </h1>
              <p
                className={`mx-auto mt-3 max-w-md text-sm leading-relaxed lg:mx-0 ${
                  darkStudio ? "text-rose-100/70" : "text-[#7C2D3A]/80"
                }`}
              >
                Eligibility, preparation, the donation process, and aftercare —
                explained simply. Ask in English, Bangla, or Banglish.
              </p>
            </div>

            <div className="relative mt-4 flex flex-col items-center justify-center sm:mt-6">
              <BloodDropMascot
                state={mascotState}
                darkStudio={darkStudio}
                size="xl"
                showBubble={showWakeBubble}
                bubbleText="Hey! Need help?"
                trackPointer
              />
            </div>

            {/* Minimal Sleek Pill State Controls */}
            <div
              role="group"
              aria-label="Mascot animation states"
              className={`mt-5 flex flex-wrap items-center justify-center gap-1.5 rounded-[1.5rem] border p-1.5 backdrop-blur-xl transition-colors sm:rounded-full ${
                darkStudio
                  ? "border-rose-200/15 bg-white/10 shadow-[0_12px_40px_rgba(0,0,0,0.45)]"
                  : "border-rose-200/80 bg-white/80 shadow-[0_12px_32px_rgba(136,19,55,0.1)]"
              }`}
            >
              {STATE_CONTROLS.map(({ id, label, icon: Icon }) => {
                const active = mascotState === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleStateChange(id)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold tracking-wide transition-all duration-300 active:scale-95 sm:px-4 sm:py-2 sm:text-xs ${
                      active
                        ? "bg-gradient-to-r from-[#7F1D1D] via-[#B91C1C] to-[#E11D48] text-white shadow-md shadow-rose-900/30"
                        : darkStudio
                          ? "text-rose-100/80 hover:bg-white/10 hover:text-white"
                          : "text-[#6D071A]/80 hover:bg-rose-50 hover:text-[#6D071A]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Chat panel */}
          <div className="mx-auto w-full max-w-[520px] lg:col-span-6 lg:mx-0 lg:justify-self-end">
            <div
              className={`flex h-[min(76dvh,620px)] min-h-[460px] flex-col overflow-hidden rounded-[1.75rem] border backdrop-blur-xl transition-colors duration-700 lg:h-[650px] lg:min-h-0 ${
                darkStudio
                  ? "border-rose-300/20 bg-[#250910]/90 text-rose-50 shadow-[0_34px_90px_-26px_rgba(0,0,0,0.75)]"
                  : "border-rose-200/80 bg-white/95 text-[#3B0611] shadow-[0_34px_90px_-32px_rgba(109,7,26,0.4)]"
              }`}
            >
              <header
                className={`flex items-center justify-between gap-3 border-b px-4 py-3.5 sm:px-5 ${
                  darkStudio
                    ? "border-rose-300/15 bg-white/[0.03]"
                    : "border-rose-100 bg-[#FFF9F9]"
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      darkStudio
                        ? "bg-rose-400/15 text-rose-200"
                        : "bg-rose-100 text-[#B91C1C]"
                    }`}
                  >
                    <Heart className="h-4 w-4 fill-current" />
                  </span>
                  <div className="min-w-0">
                    <p
                      className={`truncate font-display text-base font-semibold ${
                        darkStudio ? "text-white" : "text-[#4C0519]"
                      }`}
                    >
                      Chat with Buddy
                    </p>
                    <p
                      className={`mt-0.5 flex items-center gap-1.5 text-[11px] ${
                        darkStudio ? "text-rose-100/65" : "text-[#881337]/70"
                      }`}
                    >
                      <span
                        className="relative flex h-1.5 w-1.5"
                        aria-hidden="true"
                      >
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      </span>
                      AI-powered · General guidance
                    </p>
                  </div>
                </div>

                <span
                  title="Conversations are not saved by REDORA. Please avoid sharing sensitive personal details."
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${
                    darkStudio
                      ? "border-rose-300/15 bg-white/[0.05] text-rose-100/70"
                      : "border-rose-200/80 bg-white text-[#9F1239]/75"
                  }`}
                >
                  <LockKeyhole className="h-3 w-3" />
                  Not saved
                </span>
              </header>

              <BuddyChatView
                messages={messages}
                isSending={isSending}
                hasConversation={hasConversation}
                onSend={handleSend}
                onRetry={handleRetry}
                onClear={handleClear}
                variant="page"
                dark={darkStudio}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
