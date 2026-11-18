import { fetchContent } from "@/lib/sanity-fetch";
import { MOCK_PROJECTS } from "@/lib/mock-projects";
import PortfolioWrapper from "@/components/ui/PortfolioWrapper";

export const revalidate = 60;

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

  const projects = await fetchContent<unknown[]>(query, {}, () => MOCK_PROJECTS);

  return (
    <main className="min-h-screen bg-zinc-800">
      <PortfolioWrapper projects={projects as any} />
    </main>
  );
}

