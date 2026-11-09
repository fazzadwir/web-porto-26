"use client";

import { m } from "framer-motion";
import { kineticsOvershoot } from "@/lib/kinetics-motion";

interface KineticHeadingProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  /**
   * Use when the heading is in the first viewport (e.g. the top of a standalone page).
   * Plays the same entrance with CSS on first paint instead of waiting for React to
   * hydrate and fire `whileInView`, which otherwise holds back LCP.
   */
  eager?: boolean;
}

export default function KineticHeading({
  children,
  className,
  delay = 0,
  eager = false,
}: KineticHeadingProps) {
  if (eager) {
    return (
      <h2
        className={`animate-kinetic-in ${className ?? ""}`}
        style={{ animationDelay: `${delay}s` }}
      >
        {children}
      </h2>
    );
  }

  return (
    <m.h2
      initial={{ opacity: 0, y: 40, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.45 }}
      transition={{ ...kineticsOvershoot, delay }}
      className={className}
    >
      {children}
    </m.h2>
  );
}
