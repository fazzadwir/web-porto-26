import { fetchContent } from "@/lib/sanity-fetch";
import { MOCK_PROJECTS } from "@/lib/mock-projects";
import type { Project } from "@/lib/types";
import PortfolioWrapper from "@/components/ui/PortfolioWrapper";

export default async function Home() {
  const query = `*[_type == "project"] | order(publishedAt desc) {
    _id,
    title,
    slug,
    status,
    mainImage,
    category,
    categories,
    timeline,
    company,
    projectOverview,
    closingStatement,
    technologies,
    showcaseImage1,
    showcaseImagesTwoColumn,
    showcaseImageLast
  }`;

  const projects = await fetchContent<Project[]>(query, {}, () => MOCK_PROJECTS);

  return (
    <main className="min-h-screen bg-zinc-800">
      <PortfolioWrapper projects={projects} />
    </main>
  );
}

