"use client";

import type { Project } from "@/lib/types";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import WorkNav, { WorkSection } from "@/components/ui/WorkNav";
import InterfaceSection from "@/components/sections/InterfaceSection";
import VisualSection from "@/components/sections/VisualSection";
import MotionSection from "@/components/sections/MotionSection";
import Footer from "@/components/sections/Footer";
import { motion, AnimatePresence } from "framer-motion";
import { kineticsSpring } from "@/lib/kinetics-motion";


interface WorkClientProps {
  projects: Project[];
}

/** `?section=visual|motion` opens that section; anything else falls back to interface. */
function parseSection(value: string | null): WorkSection {
  const section = value?.toLowerCase();
  return section === "visual" || section === "motion" ? section : "interface";
}

export default function WorkClient({ projects }: WorkClientProps) {
  const searchParams = useSearchParams();
  const [activeSection, setActiveSection] = useState<WorkSection>(() =>
    parseSection(searchParams.get("section")),
  );

  const handleSectionChange = (section: WorkSection) => {
    setActiveSection(section);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("section", section);
      window.history.replaceState({}, "", url.toString());
    }
  };

  return (
    <main className="min-h-screen">
      {/* Custom work-page floating nav */}
      <WorkNav
        activeSection={activeSection}
        onSectionChange={handleSectionChange}
      />

      {/* Section content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeSection}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={kineticsSpring}
        >
          {activeSection === "interface" && (
            <InterfaceSection projects={projects} />
          )}

          {activeSection === "visual" && (
            <VisualSection projects={projects} />
          )}

          {activeSection === "motion" && (
            <MotionSection projects={projects} />
          )}
        </motion.div>
      </AnimatePresence>

      <Footer />
    </main>
  );
}
