"use client";

import React from "react";
import { m } from "framer-motion";
import { ArrowUpRight, Download } from "lucide-react";
import HeroDeskScene from "@/components/ui/HeroDeskScene";
import { kineticsPress } from "@/lib/kinetics-motion";

const Hero = () => {
  return (
    <section className="relative w-full min-h-[100svh] flex flex-col overflow-hidden bg-[#27272a] font-sans">
      {/* 
        -------------------------------------------
        Background: Three.js cartoon designer desk
        -------------------------------------------
      */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Static render of the 3D scene: instant first paint, and the fallback when WebGL is software-only */}
        <picture>
          {/* Portrait art per aspect: phones (~9:19) and tablets (~3:4) frame the desk differently */}
          <source media="(max-aspect-ratio: 3/5)" srcSet="/hero/hero-desk-mobile.webp" />
          <source media="(max-aspect-ratio: 1/1)" srcSet="/hero/hero-desk-tablet.webp" />
          <img
            src="/hero/hero-desk-desktop.webp"
            alt=""
            aria-hidden
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
          />
        </picture>
        <HeroDeskScene />

        {/* Fade keeps the text readable: darker overall on mobile (text covers most of the screen), bottom-left on desktop */}
        <div className="absolute inset-0 bg-linear-to-t from-[#161312]/90 via-[#161312]/60 to-[#161312]/30 md:bg-linear-to-tr md:from-[#161312]/80 md:via-[#161312]/30 md:to-transparent" />
      </div>

      {/* 
        -------------------------------------------
        Content Layout
        -------------------------------------------
      */}
      <div className="relative z-10 flex flex-col justify-end w-full min-h-[100svh] px-6 pb-12 pt-32 md:pb-20 md:px-16 lg:px-24">
        <div className="mx-auto grid w-full max-w-[1400px] grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Column: Title & Buttons */}
          <div className="lg:col-span-9">
            {/* Headline */}
            <div className="mb-8 flex flex-col items-start font-black uppercase leading-[0.85] tracking-tighter text-6xl md:text-8xl lg:text-[104px]">
              <span className="animate-hero-rise text-white z-10">DESIGNING</span>
              <span className="animate-hero-rise text-white [animation-delay:100ms]">SYSTEMS</span>
            </div>


            {/* CSS entrance (not Framer) so the buttons — often the mobile LCP — paint with the HTML */}
            <div className="animate-hero-rise [animation-delay:250ms] flex flex-col items-start sm:flex-row sm:items-center gap-4 sm:gap-8">
              <m.a
                {...kineticsPress}
                href="#selected-work"
                onClick={(e) => {
                  e.preventDefault();
                  document.querySelector("#selected-work")?.scrollIntoView({
                    behavior: "smooth",
                  });
                }}
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-white px-8 py-4 text-lg font-semibold text-zinc-800 transition-colors duration-300 hover:bg-zinc-800 hover:text-white w-full sm:w-auto"
              >
                My Project
                <ArrowUpRight className="w-5 h-5 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
              </m.a>
              <m.a
                {...kineticsPress}
                href="/UIUX_FazzaDwi.pdf"
                download
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 text-lg font-semibold text-white transition-colors duration-300 hover:bg-zinc-800 hover:text-white w-full sm:w-auto"
              >
                <Download className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
                Download CV
              </m.a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
export default Hero;
