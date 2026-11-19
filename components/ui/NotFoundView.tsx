"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Folder } from "lucide-react";
import KineticHeading from "@/components/ui/KineticHeading";
import Reveal from "@/components/ui/Reveal";
import { kineticsPress } from "@/lib/kinetics-motion";

const MotionLink = motion.create(Link);

interface NotFoundViewProps {
  /** Big headline, e.g. "This page wandered off." */
  title: React.ReactNode;
  description: string;
}

/** 404 screen in the same language as the contact footer: dark canvas, soft glow, kinetic headline. */
export default function NotFoundView({ title, description }: NotFoundViewProps) {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-zinc-800 px-6 py-32 text-center">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/5 blur-[120px]" />

      <div className="relative z-10 mx-auto max-w-4xl">
        <Reveal>
          <p
            aria-hidden
            className="select-none font-sans text-[96px] font-extrabold leading-none tracking-tighter text-transparent md:text-[160px]"
            style={{ WebkitTextStroke: "1.5px rgba(255,255,255,0.18)" }}
          >
            404
          </p>
        </Reveal>

        <KineticHeading
          delay={0.08}
          className="mt-2 font-sans text-4xl font-extrabold leading-tight tracking-tight text-white md:text-6xl lg:text-[72px]"
        >
          {title}
        </KineticHeading>

        <Reveal delay={0.16}>
          <p className="mx-auto mt-6 max-w-xl text-base text-stone-400 md:text-lg">{description}</p>
        </Reveal>

        <Reveal delay={0.24} className="mt-12 flex flex-wrap items-center justify-center gap-3">
          <MotionLink
            {...kineticsPress}
            href="/"
            className="flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-zinc-800 shadow-lg"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </MotionLink>
          <MotionLink
            {...kineticsPress}
            href="/work"
            className="flex items-center gap-2 rounded-full border border-white/15 px-6 py-3 text-sm font-semibold text-stone-200 transition-colors duration-300 hover:bg-white/10 hover:text-white"
          >
            <Folder className="h-4 w-4" />
            See my work
          </MotionLink>
        </Reveal>
      </div>
    </main>
  );
}
