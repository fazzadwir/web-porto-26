"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { ArrowUpRight, Download } from "lucide-react";
import { kineticsOvershoot, kineticsPress } from "@/lib/kinetics-motion";

// three.js (~160 KB gzip) lives in its own chunk so it no longer has to be downloaded and
// parsed before the rest of the page can hydrate. The download is kicked off as soon as this
// module runs in the browser (in parallel with hydration), not when Hero first renders.
const loadDeskScene = () => import("@/components/ui/DesignDeskScene");
if (typeof window !== "undefined") void loadDeskScene();
const DesignDeskScene = dynamic(loadDeskScene, { ssr: false });

const Hero = () => {
  const [sceneReady, setSceneReady] = useState(false);
  // Building the scene blocks the main thread for ~300ms. Mounting it mid-entrance froze the
  // headline and made it jump, so it mounts once the entrance has settled (it fades in anyway).
  const [mountScene, setMountScene] = useState(false);

  return (
    <section className="relative w-full min-h-[100svh] flex flex-col overflow-hidden bg-[#27272a] font-sans">
      {/* 
        -------------------------------------------
        Background: Three.js cartoon designer desk
        -------------------------------------------
      */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Fades in once the first frame is drawn, so the canvas never pops in. (A static poster
            was tried here, but its framing can't match the live camera at every aspect ratio, so
            swapping it made the scene visibly jump.) */}
        <div
          className={`absolute inset-0 transition-opacity duration-700 ease-out ${sceneReady ? "opacity-100" : "opacity-0"}`}
        >
          {mountScene && <DesignDeskScene onFirstFrame={() => setSceneReady(true)} />}
        </div>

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
              <motion.span
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={kineticsOvershoot}
                className="text-white z-10"
              >
                DESIGNING
              </motion.span>
              <motion.span
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  ...kineticsOvershoot,
                  delay: 0.1,
                }}
                className="text-white"
              >
                SYSTEMS
              </motion.span>
            </div>


            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                ...kineticsOvershoot,
                delay: 0.25,
              }}
              onAnimationComplete={() => setMountScene(true)}
              className="flex flex-col items-start sm:flex-row sm:items-center gap-4 sm:gap-8"
            >
              <motion.a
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
              </motion.a>
              <motion.a
                {...kineticsPress}
                href="/UIUX_FazzaDwi.pdf"
                download
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 text-lg font-semibold text-white transition-colors duration-300 hover:bg-zinc-800 hover:text-white w-full sm:w-auto"
              >
                <Download className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
                Download CV
              </motion.a>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};
export default Hero;
