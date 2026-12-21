"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import heroDonationImage from "../../../public/images/hero-donation.jpg";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/**
 * Hero visual: framed blood-donation illustration with floating blood-group
 * chips and a subtle Framer Motion entrance + hover lift.
 */
export function HeroVisual() {
  const reduceMotion = useReducedMotion();

  const chipFloat = (delay: number, distance: number) =>
    reduceMotion
      ? {}
      : {
          animate: { y: [0, distance, 0] },
          transition: {
            duration: 4.6,
            repeat: Infinity,
            ease: "easeInOut" as const,
            delay,
          },
        };

  return (
    <motion.div
      className="relative mx-auto max-w-xl lg:max-w-none"
      initial={reduceMotion ? false : { opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.75, ease: EASE_OUT, delay: 0.26 }}
    >
      {/* Floating blood-group chips */}
      <motion.span
        aria-hidden="true"
        initial={reduceMotion ? false : { opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45, ease: EASE_OUT, delay: 0.62 }}
        className="absolute -left-3 top-8 z-20 hidden sm:block"
      >
        <motion.span
          {...chipFloat(0, -9)}
          className="block rounded-xl border border-mist bg-white px-3 py-2 font-mono text-xs font-bold text-crimson shadow-[var(--shadow-card)]"
        >
          O+
        </motion.span>
      </motion.span>

      <motion.span
        aria-hidden="true"
        initial={reduceMotion ? false : { opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45, ease: EASE_OUT, delay: 0.72 }}
        className="absolute -right-2 top-1/3 z-20 hidden sm:block"
      >
        <motion.span
          {...chipFloat(1.3, 8)}
          className="block rounded-xl border border-mist bg-white px-3 py-2 font-mono text-xs font-bold text-burgundy shadow-[var(--shadow-card)]"
        >
          AB−
        </motion.span>
      </motion.span>

      <motion.div
        whileHover={reduceMotion ? undefined : { y: -4 }}
        transition={{ duration: 0.35, ease: EASE_OUT }}
        className="card relative overflow-hidden p-3 shadow-[var(--shadow-card-hover)] sm:p-4"
      >
        <div className="relative overflow-hidden rounded-2xl bg-ivory-deep">
          <Image
            src={heroDonationImage}
            alt="Warm illustration of a smiling blood donor giving a thumbs-up in a cozy clinic while a nurse stands beside a hanging blood bag, a happy blood-drop mascot waves and a friend watches with a mug"
            priority
            sizes="(max-width: 1024px) 100vw, 42vw"
            className="h-auto w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#4A0C1A]/25 via-transparent to-transparent"
          />
        </div>

        {/* Donor → Recipient lifeline */}
        <div className="mt-3 rounded-2xl border border-mist-soft bg-ivory px-4 py-3.5 sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blush font-mono text-xs font-bold text-burgundy">
                D
              </span>
              <div>
                <p className="text-xs font-semibold text-ink">
                  Willing Donor
                </p>
                <p className="text-[0.6875rem] text-muted">
                  Blood group &amp; area ready
                </p>
              </div>
            </div>

            <div
              aria-hidden="true"
              className="flex min-w-16 flex-1 items-center justify-center gap-1.5 px-1.5"
            >
              <span className="h-px flex-1 bg-[#E5B8C0]" />
              <span className="rounded-full bg-crimson px-2.5 py-0.5 font-mono text-[0.5625rem] font-semibold tracking-widest text-white uppercase">
                Lifeline
              </span>
              <span className="h-px flex-1 bg-[#E5B8C0]" />
            </div>

            <div className="flex items-center gap-2.5">
              <div className="text-right">
                <p className="text-xs font-semibold text-ink">
                  Patient in Need
                </p>
                <p className="text-[0.6875rem] text-muted">
                  Timely care &amp; hope
                </p>
              </div>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-burgundy font-mono text-xs font-bold text-white">
                R
              </span>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
