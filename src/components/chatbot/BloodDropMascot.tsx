"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Heart, Sparkles } from "lucide-react";

export type MascotState = "sleep" | "wake" | "idle" | "wave" | "happy";
export type MascotSize = "sm" | "md" | "lg" | "xl";

export interface BloodDropMascotProps {
  state: MascotState;
  darkStudio?: boolean;
  size?: MascotSize;
  showBubble?: boolean;
  bubbleText?: string;
  showShadow?: boolean;
  trackPointer?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<MascotSize, string> = {
  sm: "h-14 w-14",
  md: "h-24 w-24",
  lg: "h-48 w-48",
  xl: "h-[250px] w-[230px] sm:h-[320px] sm:w-[294px]",
};

const SHADOW_CLASSES: Record<MascotSize, string> = {
  sm: "-mt-1 h-2 w-9",
  md: "-mt-1.5 h-3 w-16",
  lg: "-mt-2 h-4 w-28",
  xl: "-mt-2 h-5 w-32 sm:h-6 sm:w-40",
};

function clampOffset(value: number): number {
  return Math.max(-1, Math.min(1, value));
}

/**
 * REDORA Buddy — the 3D blood-drop mascot.
 * Supports sleep, wake, idle, wave, and happy states with blinking,
 * pointer-following pupils, floating particles, and a studio theme.
 */
export function BloodDropMascot({
  state,
  darkStudio = false,
  size = "md",
  showBubble = false,
  bubbleText = "Hey! Need help?",
  showShadow = true,
  trackPointer = true,
  className = "",
}: BloodDropMascotProps) {
  const [isBlinking, setIsBlinking] = useState(false);
  const [pupilOffset, setPupilOffset] = useState({ x: 0, y: 0 });
  const rootRef = useRef<HTMLDivElement>(null);

  // Unique SVG gradient/filter IDs keep multiple mascots on one page isolated.
  const idPrefix = useId().replace(/[^a-zA-Z0-9]/g, "");
  const svgId = (name: string) => `${idPrefix}-${name}`;
  const paint = (name: string) => `url(#${svgId(name)})`;

  const isCompact = size === "sm" || size === "md";

  // Subtle natural blinking during Idle
  useEffect(() => {
    if (state !== "idle") return;

    let closeTimer: number | undefined;

    const timer = window.setInterval(
      () => {
        setIsBlinking(true);
        closeTimer = window.setTimeout(() => setIsBlinking(false), 165);
      },
      3400 + Math.random() * 1800
    );

    return () => {
      window.clearInterval(timer);
      if (closeTimer !== undefined) window.clearTimeout(closeTimer);
    };
  }, [state]);

  // Expressive pupils follow the pointer while Buddy is awake.
  useEffect(() => {
    if (!trackPointer || state === "sleep" || state === "happy") return;

    const handlePointerMove = (event: PointerEvent) => {
      const rect = rootRef.current?.getBoundingClientRect();
      const centerX = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
      const centerY = rect
        ? rect.top + rect.height / 2
        : window.innerHeight / 2;

      const dx =
        (event.clientX - centerX) / Math.max(window.innerWidth * 0.34, 240);
      const dy =
        (event.clientY - centerY) / Math.max(window.innerHeight * 0.34, 240);

      setPupilOffset({
        x: clampOffset(dx),
        y: clampOffset(dy),
      });
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", handlePointerMove);
  }, [state, trackPointer]);

  const isSleep = state === "sleep";
  const isWake = state === "wake";
  const isWave = state === "wave";
  const isHappy = state === "happy";
  const eyesClosed = isSleep || (isBlinking && state === "idle");

  const bodyAnim = isSleep
    ? "anim-sleep"
    : isWake
      ? "anim-wake"
      : isHappy
        ? "anim-happy"
        : "anim-idle";

  const shadowAnim = isSleep
    ? "anim-shadow-sleep"
    : isWake
      ? "anim-shadow-wake"
      : isHappy
        ? "anim-shadow-happy"
        : "anim-shadow-idle";

  const rightArmAnim = isWave
    ? "anim-wave-arm"
    : isWake
      ? "anim-wave-arm-once"
      : isHappy
        ? "anim-wave-arm"
        : "";

  const leftArmAnim = isHappy ? "anim-left-cheer" : "";

  return (
    <div
      ref={rootRef}
      className={`relative inline-flex shrink-0 flex-col items-center justify-center ${SIZE_CLASSES[size]} ${className}`}
    >
      {/* Wake Up Speech Bubble */}
      {showBubble && !isCompact ? (
        <div
          className={`anim-bubble absolute -top-7 -right-3 z-30 rounded-3xl rounded-bl-md border px-4 py-2 text-xs font-bold shadow-xl sm:-top-5 sm:-right-10 sm:px-5 sm:py-2.5 sm:text-sm ${
            darkStudio
              ? "border-rose-300/30 bg-white text-[#6D071A] shadow-black/40"
              : "border-rose-200 bg-white text-[#6D071A] shadow-rose-900/15"
          }`}
        >
          {bubbleText}
        </div>
      ) : null}

      {/* Sleep Floating Zzz Bubbles */}
      {isSleep ? (
        <div
          className={`pointer-events-none absolute z-20 flex flex-col items-end ${
            isCompact ? "-top-1 right-0" : "-top-4 right-2 sm:right-0"
          }`}
        >
          <span
            className={`font-black tracking-tight ${
              isCompact ? "text-[10px]" : "text-2xl"
            } ${darkStudio ? "text-rose-200" : "text-[#991B1B]"} anim-zzz-1`}
          >
            Z
          </span>
          <span
            className={`font-extrabold ${
              isCompact
                ? "-mt-1 mr-1 text-[8px]"
                : "-mt-3 mr-4 text-lg"
            } ${
              darkStudio ? "text-rose-300/90" : "text-[#E11D48]"
            } anim-zzz-2`}
          >
            z
          </span>
          <span
            className={`font-bold ${
              isCompact
                ? "-mt-0.5 mr-2 text-[7px]"
                : "-mt-2 mr-8 text-sm"
            } ${
              darkStudio ? "text-rose-400/80" : "text-rose-400"
            } anim-zzz-3`}
          >
            z
          </span>
        </div>
      ) : null}

      {/* Wave Floating Tiny Hearts */}
      {isWave ? (
        <div className="pointer-events-none absolute inset-0 z-20">
          <Heart
            className={`anim-heart-1 absolute fill-rose-500 text-rose-500 drop-shadow-md ${
              isCompact
                ? "top-1 right-0 h-3 w-3"
                : "top-10 right-4 h-6 w-6"
            }`}
          />
          <Heart
            className={`anim-heart-2 absolute fill-pink-400 text-pink-400 drop-shadow-md ${
              isCompact
                ? "top-3 left-0 h-2.5 w-2.5"
                : "top-14 left-8 h-5 w-5"
            }`}
          />
          <Heart
            className={`anim-heart-3 absolute fill-red-400 text-red-400 drop-shadow-md ${
              isCompact
                ? "top-0 right-3 h-2 w-2"
                : "top-4 right-14 h-4 w-4"
            }`}
          />
        </div>
      ) : null}

      {/* Happy / Wake Sparkle Particles */}
      {isHappy || isWake ? (
        <div className="pointer-events-none absolute inset-0 z-20">
          <Sparkles
            className={`anim-sparkle-1 absolute text-amber-300 drop-shadow-[0_0_8px_rgba(252,211,77,0.8)] ${
              isCompact
                ? "top-1 left-0 h-3.5 w-3.5"
                : "top-8 left-2 h-7 w-7"
            }`}
          />
          <Sparkles
            className={`anim-sparkle-2 absolute text-rose-300 drop-shadow-[0_0_8px_rgba(253,164,175,0.9)] ${
              isCompact
                ? "top-3 right-0 h-3 w-3"
                : "top-16 right-0 h-6 w-6"
            }`}
          />
          <Sparkles
            className={`anim-sparkle-3 absolute text-amber-200 drop-shadow-[0_0_6px_rgba(253,230,138,0.8)] ${
              isCompact
                ? "bottom-3 left-1 h-2.5 w-2.5"
                : "bottom-24 left-6 h-5 w-5"
            }`}
          />
          <Sparkles
            className={`anim-sparkle-4 absolute text-yellow-300 drop-shadow-[0_0_6px_rgba(253,224,71,0.8)] ${
              isCompact
                ? "top-0 right-2 h-2.5 w-2.5"
                : "top-2 right-8 h-5 w-5"
            }`}
          />
        </div>
      ) : null}

      {/* Ambient Subsurface Glow Halo Behind Character */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute rounded-full blur-2xl transition-opacity duration-700 sm:blur-3xl ${
          isCompact ? "h-20 w-20" : "h-56 w-56 sm:h-72 sm:w-72"
        }`}
        style={{
          background: darkStudio
            ? "radial-gradient(circle, rgba(244,63,94,0.34) 0%, rgba(153,27,27,0) 70%)"
            : "radial-gradient(circle, rgba(251,113,133,0.28) 0%, rgba(255,255,255,0) 72%)",
        }}
      />

      {/* Layered 3D SVG Blood-Drop Mascot */}
      <svg
        viewBox="0 0 220 240"
        className={`relative z-10 h-full w-full overflow-visible ${bodyAnim}`}
        style={{
          filter: darkStudio
            ? "drop-shadow(0 28px 38px rgba(0, 0, 0, 0.58))"
            : "drop-shadow(0 26px 30px rgba(136, 19, 55, 0.24))",
        }}
        role="img"
        aria-label="REDORA Buddy 3D blood-drop mascot"
      >
        <defs>
          {/* Core 3D Blood Drop Body Gradient */}
          <radialGradient id={svgId("redoraCore")} cx="38%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#FF7A8A" />
            <stop offset="20%" stopColor="#F43F5E" />
            <stop offset="48%" stopColor="#DC2626" />
            <stop offset="76%" stopColor="#991B1B" />
            <stop offset="100%" stopColor="#4C0519" />
          </radialGradient>

          {/* Soft Subsurface Scattering Bottom-Front Glow */}
          <radialGradient id={svgId("redoraSSS")} cx="50%" cy="78%" r="48%">
            <stop offset="0%" stopColor="#FF8FA3" stopOpacity="0.62" />
            <stop offset="55%" stopColor="#F43F5E" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#F43F5E" stopOpacity="0" />
          </radialGradient>

          {/* Inner Shadow Rim */}
          <radialGradient
            id={svgId("redoraInnerShadow")}
            cx="50%"
            cy="46%"
            r="54%"
          >
            <stop offset="72%" stopColor="#4C0519" stopOpacity="0" />
            <stop offset="100%" stopColor="#2A030D" stopOpacity="0.52" />
          </radialGradient>

          {/* Glossy Top-Left Specular Sweep */}
          <linearGradient
            id={svgId("redoraGloss")}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.88" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          {/* Cute Rim Highlight on Right Edge */}
          <linearGradient
            id={svgId("redoraRimRight")}
            x1="0%"
            y1="0%"
            x2="0%"
            y2="100%"
          >
            <stop offset="0%" stopColor="#FDA4AF" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#FB7185" stopOpacity="0" />
          </linearGradient>

          {/* Limbs 3D Shading */}
          <linearGradient
            id={svgId("redoraLimb")}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" stopColor="#EF4444" />
            <stop offset="55%" stopColor="#B91C1C" />
            <stop offset="100%" stopColor="#580515" />
          </linearGradient>

          {/* Rosy Cheek Blush */}
          <radialGradient id={svgId("redoraBlush")} cx="50%" cy="50%" r="50%">
            <stop
              offset="0%"
              stopColor="#FDA4AF"
              stopOpacity={isHappy ? "0.96" : "0.82"}
            />
            <stop
              offset="60%"
              stopColor="#FB7185"
              stopOpacity={isHappy ? "0.52" : "0.3"}
            />
            <stop offset="100%" stopColor="#FB7185" stopOpacity="0" />
          </radialGradient>

          {/* Eye Iris Depth */}
          <radialGradient id={svgId("redoraPupil")} cx="42%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#580515" />
            <stop offset="60%" stopColor="#26030B" />
            <stop offset="100%" stopColor="#0F0104" />
          </radialGradient>

          {/* Soft Blush Drop Glow Filter */}
          <filter
            id={svgId("softGlow")}
            x="-30%"
            y="-30%"
            width="160%"
            height="160%"
          >
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Stubby Little Rounded Feet */}
        <g className={isHappy ? "anim-foot-l" : ""}>
          <path
            d="M84 190 C81 206, 74 218, 84 221 C94 224, 100 212, 98 193 Z"
            fill={paint("redoraLimb")}
          />
          {/* Tiny toe highlight */}
          <ellipse cx="83" cy="214" rx="4" ry="2.2" fill="#FDA4AF" opacity="0.35" />
        </g>
        <g className={isHappy ? "anim-foot-r" : ""}>
          <path
            d="M136 190 C139 206, 146 218, 136 221 C126 224, 120 212, 122 193 Z"
            fill={paint("redoraLimb")}
          />
          <ellipse cx="137" cy="214" rx="4" ry="2.2" fill="#FDA4AF" opacity="0.35" />
        </g>

        {/* Left Rounded Arm + Tiny Hand */}
        <g
          className={leftArmAnim}
          transform={isSleep ? "rotate(14 62 136)" : "rotate(-6 62 136)"}
        >
          <path
            d="M62 132 C42 136, 28 152, 34 162 C40 171, 56 158, 66 144 Z"
            fill={paint("redoraLimb")}
          />
          <circle cx="35" cy="160" r="9.2" fill="#DC2626" />
          <circle cx="32.5" cy="157" r="3" fill="#FDA4AF" opacity="0.48" />
        </g>

        {/* Right Rounded Arm + Tiny Waving Hand */}
        <g className={rightArmAnim}>
          <path
            d="M158 132 C178 126, 194 108, 188 96 C182 84, 166 102, 154 124 Z"
            fill={paint("redoraLimb")}
          />
          <circle cx="187" cy="96" r="9.8" fill="#EF4444" />
          <circle cx="184" cy="93" r="3.4" fill="#FFE4E6" opacity="0.65" />
        </g>

        {/* MAIN 3D BLOOD-DROP SILHOUETTE */}
        <path
          d="M110 18 C110 18, 42 94, 42 140 C42 180.5, 72.5 207, 110 207 C147.5 207, 178 180.5, 178 140 C178 94, 110 18, 110 18 Z"
          fill={paint("redoraCore")}
        />

        {/* Subsurface Scattering Warm Belly Glow */}
        <path
          d="M110 22 C110 22, 46 95, 46 140 C46 177, 74 203, 110 203 C146 203, 174 177, 174 140 C174 95, 110 22, 110 22 Z"
          fill={paint("redoraSSS")}
        />

        {/* Soft Sculpted Inner Shadow */}
        <path
          d="M110 18 C110 18, 42 94, 42 140 C42 180.5, 72.5 207, 110 207 C147.5 207, 178 180.5, 178 140 C178 94, 110 18, 110 18 Z"
          fill={paint("redoraInnerShadow")}
        />

        {/* Glossy Top-Left Curved Specular Highlight */}
        <path
          d="M95 48 C74 74, 59 102, 57 128 C56.5 135, 65 136, 68 129 C72 104, 86 78, 102 54 C105 49, 99 43, 95 48 Z"
          fill={paint("redoraGloss")}
        />
        {/* Secondary Gloss Pill */}
        <ellipse
          cx="65"
          cy="148"
          rx="4.8"
          ry="9.5"
          transform="rotate(-14 65 148)"
          fill="#FFFFFF"
          opacity="0.45"
        />
        {/* Tiny Specular Pinpoint */}
        <circle cx="105" cy="40" r="3.2" fill="#FFFFFF" opacity="0.55" />

        {/* Subtle Right Rim Backlight */}
        <path
          d="M150 92 C164 114, 171 134, 168 158"
          fill="none"
          stroke={paint("redoraRimRight")}
          strokeWidth="4.5"
          strokeLinecap="round"
          opacity="0.55"
        />

        {/* Cute Rosy Blush Cheeks */}
        <ellipse cx="68" cy="150" rx="17" ry="10.5" fill={paint("redoraBlush")} />
        <ellipse cx="152" cy="150" rx="17" ry="10.5" fill={paint("redoraBlush")} />

        {/* ================================================================
            EXPRESSIVE FACE
        ================================================================ */}
        {eyesClosed ? (
          /* Peacefully Closed Eyes */
          <g stroke="#2D040B" strokeWidth="5.2" strokeLinecap="round" fill="none">
            <path d="M70 126 Q83 136 96 126" />
            <path d="M124 126 Q137 136 150 126" />
            {/* Cute subtle lashes */}
            <path d="M72 128 L68 133" strokeWidth="3.2" />
            <path d="M148 128 L152 133" strokeWidth="3.2" />
          </g>
        ) : isHappy ? (
          /* Joyful Crescent Smiling Eyes */
          <g stroke="#2D040B" strokeWidth="5.5" strokeLinecap="round" fill="none">
            <path d="M70 129 Q83 114 96 129" />
            <path d="M124 129 Q137 114 150 129" />
          </g>
        ) : (
          /* Large Sparkling Expressive Eyes */
          <g>
            {/* Left Eye */}
            <g
              transform={`translate(${pupilOffset.x * 4.5}, ${
                pupilOffset.y * 3.8
              })`}
            >
              <ellipse cx="83" cy="124" rx="16.5" ry="19" fill="#FFFFFF" />
              <circle cx="84" cy="125" r="11" fill={paint("redoraPupil")} />
              {/* Sparkling Catchlights */}
              <circle cx="79.5" cy="119" r="4.6" fill="#FFFFFF" />
              <circle cx="88.5" cy="130.5" r="2.2" fill="#FDA4AF" opacity="0.92" />
              <circle cx="89" cy="121" r="1.4" fill="#FFFFFF" opacity="0.85" />
            </g>

            {/* Right Eye (winks cheerfully during Wave!) */}
            {isWave ? (
              <g stroke="#2D040B" strokeWidth="5.5" strokeLinecap="round" fill="none">
                <path d="M124 127 Q137 114 150 127" />
              </g>
            ) : (
              <g
                transform={`translate(${pupilOffset.x * 4.5}, ${
                  pupilOffset.y * 3.8
                })`}
              >
                <ellipse cx="137" cy="124" rx="16.5" ry="19" fill="#FFFFFF" />
                <circle cx="136" cy="125" r="11" fill={paint("redoraPupil")} />
                {/* Sparkling Catchlights */}
                <circle cx="131.5" cy="119" r="4.6" fill="#FFFFFF" />
                <circle cx="140.5" cy="130.5" r="2.2" fill="#FDA4AF" opacity="0.92" />
                <circle cx="141" cy="121" r="1.4" fill="#FFFFFF" opacity="0.85" />
              </g>
            )}
          </g>
        )}

        {/* Tiny Expressive Eyebrows */}
        {!isSleep ? (
          <g
            stroke="#4C0519"
            strokeWidth="3.8"
            strokeLinecap="round"
            fill="none"
            opacity="0.65"
          >
            <path
              d={
                isWake || isHappy
                  ? "M71 99 Q83 90 95 96"
                  : "M71 102 Q83 96 95 100"
              }
            />
            <path
              d={
                isWake || isHappy
                  ? "M125 96 Q137 90 149 99"
                  : "M125 100 Q137 96 149 102"
              }
            />
          </g>
        ) : null}

        {/* Mouth Expressions */}
        {isSleep ? (
          <circle cx="110" cy="150" r="4.4" fill="#4C0519" opacity="0.82" />
        ) : isWake || isHappy ? (
          <g>
            <path
              d="M95 147 Q110 169 125 147 Z"
              fill="#4C0519"
              stroke="#4C0519"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path d="M100 155 Q110 164 120 155" fill="#FB7185" />
          </g>
        ) : (
          <path
            d="M96 148 Q110 161 124 148"
            fill="none"
            stroke="#4C0519"
            strokeWidth="4.6"
            strokeLinecap="round"
          />
        )}

        {/* Subtle Glowing Mini Heart Chest Emblem */}
        <path
          filter={`url(#${svgId("softGlow")})`}
          d="M110 183 C110 183, 99.5 175.5, 99.5 169.5 C99.5 165.8, 102.4 163.5, 105.5 163.5 C107.6 163.5, 109.2 164.6, 110 166.1 C110.8 164.6, 112.4 163.5, 114.5 163.5 C117.6 163.5, 120.5 165.8, 120.5 169.5 C120.5 175.5, 110 183, 110 183 Z"
          fill="#FFE4E6"
          opacity="0.92"
        />
      </svg>

      {/* Realistic Soft Floating Ground Shadow */}
      {showShadow ? (
        <div
          aria-hidden="true"
          className={`rounded-[100%] blur-md ${SHADOW_CLASSES[size]} ${shadowAnim}`}
          style={{
            background: darkStudio
              ? "radial-gradient(ellipse at center, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0) 72%)"
              : "radial-gradient(ellipse at center, rgba(109,7,26,0.34) 0%, rgba(109,7,26,0) 72%)",
          }}
        />
      ) : null}
    </div>
  );
}
