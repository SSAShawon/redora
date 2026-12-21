"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  /** Stagger delay in ms */
  delay?: number;
  className?: string;
  /** Reveal only once (default) or every time it re-enters the viewport */
  once?: boolean;
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/**
 * Scroll-triggered reveal powered by Framer Motion.
 * Content stays visible immediately when the visitor prefers reduced motion.
 */
export function Reveal({
  children,
  delay = 0,
  className,
  once = true,
}: RevealProps) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, amount: 0.12, margin: "0px 0px -6% 0px" }}
      transition={{
        duration: 0.6,
        ease: EASE_OUT,
        delay: Math.max(0, delay) / 1000,
      }}
    >
      {children}
    </motion.div>
  );
}
