"use client";

import { useEffect, useState, useSyncExternalStore, ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Moon, Sun } from "lucide-react";
import { motion } from "framer-motion";
import { kineticsOvershoot, kineticsPress } from "@/lib/kinetics-motion";

const MotionLink = motion.create(Link);
const noopSubscribe = () => () => {};

export default function ProjectThemeWrapper({
  children,
  backHref = "/work",
}: {
  children: ReactNode;
  /** The /work section this project is listed in, e.g. /work?section=motion */
  backHref?: string;
}) {
  // Saved theme, else the system preference. Only the post-mount UI (icon) depends on it, so the
  // server render (always light) and hydration still match.
  const [isDark, setIsDark] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      const savedTheme = localStorage.getItem("project-detail-theme");
      return (
        savedTheme === "dark" ||
        (!savedTheme && window.matchMedia("(prefers-color-scheme: dark)").matches)
      );
    } catch {
      return false;
    }
  });
  const [isScrolled, setIsScrolled] = useState(false);
  // false on the server and during hydration, true afterwards
  const mounted = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("project-detail-theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("project-detail-theme", "light");
    }

    // Cleanup when leaving the detail page
    return () => {
      document.documentElement.classList.remove("dark");
    };
  }, [isDark]);

  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: `
            (function() {
              try {
                var savedTheme = localStorage.getItem("project-detail-theme");
                if (savedTheme === "dark" || (!savedTheme && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
                  document.documentElement.classList.add("dark");
                } else {
                  document.documentElement.classList.remove("dark");
                }
              } catch (e) {}
            })();
          `,
        }}
      />
      <div
        className={`min-h-screen bg-[#F9F5F0] dark:bg-[#121212] transition-colors ${
          mounted ? "duration-300" : "duration-0"
        }`}
      >
        <header
          className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
            isScrolled
              ? "bg-[#F9F5F0]/80 dark:bg-[#1e1e1e]/90 backdrop-blur-md shadow-sm border-b border-stone-200 dark:border-white/10"
              : "bg-transparent border-transparent"
          }`}
        >
          <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
            <MotionLink
              {...kineticsPress}
              href={backHref}
              className="flex items-center gap-2 group py-2 rounded-full transition-colors duration-300 text-stone-600 hover:text-zinc-800 dark:text-zinc-300 dark:hover:text-white"
            >
              <ArrowLeft className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
              <span className="text-sm font-medium tracking-wide">
                Back to Projects
              </span>
            </MotionLink>

            <motion.button
              {...kineticsPress}
              onClick={() => setIsDark(!isDark)}
              className="p-3 rounded-full transition-colors bg-white/50 hover:bg-white border border-stone-200 text-stone-600 dark:bg-[#2a2a2a] dark:hover:bg-[#333333] dark:border-white/10 dark:text-zinc-300 shadow-sm flex-shrink-0"
              aria-label="Toggle Dark Mode"
            >
              {mounted ? (
                <motion.span
                  key={isDark ? "sun" : "moon"}
                  initial={{ rotate: -90, scale: 0.6, opacity: 0 }}
                  animate={{ rotate: 0, scale: 1, opacity: 1 }}
                  transition={kineticsOvershoot}
                  className="block"
                >
                  {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </motion.span>
              ) : (
                <div className="w-5 h-5" /> // placeholder during SSR
              )}
            </motion.button>
          </div>
        </header>

        <div className="pt-20">{children}</div>
      </div>
    </>
  );
}
