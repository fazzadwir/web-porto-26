"use client";

import { m } from "framer-motion";
import { kineticsOvershoot } from "@/lib/kinetics-motion";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  /** In the first viewport: CSS entrance on first paint instead of a hydration-gated `whileInView`. */
  eager?: boolean;
}

/** Fades + lifts its content in the first time it scrolls into view (same spring as KineticHeading). */
export default function Reveal({ children, className, delay = 0, eager = false }: RevealProps) {
  if (eager) {
    return (
      <div
        className={`animate-reveal-in ${className ?? ""}`}
        style={{ animationDelay: `${delay}s` }}
      >
        {children}
      </div>
    );
  }

  return (
    <m.div
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ ...kineticsOvershoot, delay }}
      className={className}
    >
      {children}
    </m.div>
  );
}
