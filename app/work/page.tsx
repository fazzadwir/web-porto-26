import { Suspense } from "react";
import WorkClient from "./WorkClient";
import WorkSkeleton from "@/components/ui/WorkSkeleton";
import { fetchContent } from "@/lib/sanity-fetch";
import { MOCK_PROJECTS } from "@/lib/mock-projects";
import type { Project } from "@/lib/types";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Explore my work across Interface Design, Visual Design, and Motion Design — crafted with precision and purpose.",
};

// Static + ISR: the ?section= param is read on the client (WorkClient), so one cached page serves all sections.
export default async function WorkPage() {
  const query = `*[_type == "project"] | order(publishedAt desc) {
    _id,
    title,
    slug,
    status,
    mainImage,
    "lqip": mainImage.asset->metadata.lqip,
    category,
    categories,
    subcategory,
    section
  }`;

  const projects = await fetchContent<Project[]>(query, {}, () => MOCK_PROJECTS);

  return (
    // useSearchParams needs a Suspense boundary on a static route; the skeleton is what the cached HTML holds.
    <Suspense fallback={<WorkSkeleton />}>
      <WorkClient projects={projects} />
    </Suspense>
  );
}
