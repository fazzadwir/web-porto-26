"use client";

import { useLinkStatus } from "next/link";
import { clsx } from "clsx";

// Shown only after a short delay, so navigations that are already instant (prefetched) don't flicker.
const DELAYED_FADE = "transition-opacity duration-200";

/**
 * Must render inside a <Link>: useLinkStatus reports the navigation that link started.
 * "card" dims the whole card and shows a spinner; "ring" spins a ring around a nav icon.
 */
export default function LinkPending({ variant }: { variant: "card" | "ring" }) {
  const { pending } = useLinkStatus();

  if (variant === "card") {
    return (
      <span
        aria-hidden
        className={clsx(
          "pointer-events-none absolute inset-0 flex items-center justify-center bg-black/35",
          DELAYED_FADE,
          pending ? "opacity-100 delay-100" : "opacity-0",
        )}
      >
        <span className="h-9 w-9 animate-spin rounded-full border-[3px] border-white/40 border-t-white" />
      </span>
    );
  }

  return (
    <span
      aria-hidden
      className={clsx(
        "pointer-events-none absolute inset-0 z-20 animate-spin rounded-full border-2 border-transparent border-t-current",
        DELAYED_FADE,
        pending ? "opacity-100 delay-100" : "opacity-0",
      )}
    />
  );
}
