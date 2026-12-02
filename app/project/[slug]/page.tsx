import { urlFor, type ImageSource, type SanityImage, type SanityImageBuilder } from "@/lib/sanity";
import { fetchContent } from "@/lib/sanity-fetch";
import { MOCK_PROJECTS } from "@/lib/mock-projects";
import type { Project } from "@/lib/types";
import { PortableText } from "@portabletext/react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { ZoomProvider } from "@/context/ZoomContext";
import ZoomableImage from "@/components/ui/ZoomableImage";
import ExploreMoreWork from "@/components/ui/ExploreMoreWork";
import ProjectThemeWrapper from "@/components/project/ProjectThemeWrapper";
import { getProjectSection } from "@/lib/project-category";
import type { Metadata } from "next";

// Only slugs known at build time exist. Pages are served from a read-only build cache, so an
// on-demand render couldn't be cached; a newly published project appears after the rebuild that
// the Sanity webhook triggers (its /work card appears in that same build).
export const dynamicParams = false;

/** Prerender every published project. A Sanity error fails the build, so the live site stays as is. */
export async function generateStaticParams(): Promise<{ slug: string }[]> {
  const slugs = await fetchContent<(string | null)[]>(
    `*[_type == "project" && defined(slug.current)].slug.current`,
    {},
    () => MOCK_PROJECTS.map((p) => p.slug.current),
  );
  return slugs.filter((slug): slug is string => Boolean(slug)).map((slug) => ({ slug }));
}

// Define params type for Next.js 15
type Props = {
  params: Promise<{ slug: string }>;
};

const SITE_OG = { url: "/og.jpg", width: 1200, height: 630, alt: "Fazza Dwi Riandy, UI/UX Designer" };

/** 1200×630 JPEG of a project image (Sanity crops around its hotspot); null if it has no asset. */
function ogImageFor(source: ImageSource, alt: string) {
  if (!source) return null;
  try {
    // urlFor returns a full builder for Sanity assets and a minimal stub for plain URLs (mock data)
    const b = urlFor(source);
    const url: string =
      "height" in b
        ? (b as SanityImageBuilder).width(1200).height(630).fit("crop").format("jpg").quality(80).url()
        : b.url();
    return url ? { url, width: 1200, height: 630, alt } : null;
  } catch {
    return null;
  }
}

/** Link previews (WhatsApp, LinkedIn, X…) show the project's own title, summary and thumbnail. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await fetchContent<Project | null>(
    `*[_type == "project" && slug.current == $slug][0]{
      title, shortDescription, projectOverview, status,
      mainImage, showcaseImage1, showcaseImagesTwoColumn, showcaseImageLast, body
    }`,
    { slug },
    () => MOCK_PROJECTS.find((p) => p.slug.current === slug) || null,
  );
  if (!project) return {};

  const isPrivate = project.status === "private";
  const title: string = project.title;
  const description: string | undefined = isPrivate
    ? "This project is under NDA. Get in touch to see the full case study."
    : project.shortDescription || project.projectOverview?.slice(0, 160);
  // First image that appears on the page, in page order; the generic site image only when the
  // project has none. NDA projects always keep the site image so their visuals don't leak.
  const pageImages: ImageSource[] = [
    project.mainImage,
    ...((project.body || []).filter((b) => b?._type === "image") as SanityImage[]),
    project.showcaseImage1,
    ...(project.showcaseImagesTwoColumn || []),
    project.showcaseImageLast,
  ];
  const image =
    (!isPrivate && pageImages.map((img) => ogImageFor(img, title)).find(Boolean)) || SITE_OG;
  const url = `/project/${slug}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: `${title} | Fazzadwr`,
      description,
      url,
      siteName: "Fazzadwr",
      type: "article",
      locale: "en_US",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | Fazzadwr`,
      description,
      images: [image.url],
    },
  };
}

const ptComponents = {
  types: {
    image: ({ value }: { value: SanityImage }) => {
      if (!value?.asset?._ref && !value?.asset?.url) {
        return null;
      }
      return (
        <figure className="my-10 relative">
          <div className="relative w-full aspect-[16/10] rounded-2xl overflow-hidden bg-stone-100 shadow-sm border border-stone-100">
            <ZoomableImage
              src={urlFor(value).url()}
              alt={value.alt || "Project Detail"}
              fill
              className="object-cover"
              sizes="(max-width: 800px) 100vw, 800px"
              suppressHydrationWarning
            />
          </div>
          {value.caption && (
            <figcaption className="mt-3 text-center text-sm text-stone-500 font-medium tracking-wide">
              {value.caption}
            </figcaption>
          )}
        </figure>
      );
    },
  },
};

export default async function ProjectPage({ params }: Props) {
  // Await params in Next.js 15
  const { slug } = await params;

  const query = `*[_type == "project" && slug.current == $slug][0] {
    title,
    shortDescription,
    projectOverview,
    roles,
    timeline,
    company,
    technologies,
    mainImage,
    category,
    categories,
    body,
    showcaseImage1,
    showcaseImagesTwoColumn,
    showcaseImageLast,
    closingStatement,
    status
  }`;

  const [project, allProjects] = await Promise.all([
    fetchContent<Project | null>(query, { slug }, () => MOCK_PROJECTS.find((p) => p.slug.current === slug) || null),
    fetchContent<Project[]>(
      `*[_type == "project"] | order(publishedAt desc) {
        _id, title, slug, status, mainImage, category, categories
      }`,
      {},
      () => MOCK_PROJECTS,
    ),
  ]);

  if (!project) notFound();

  // "Back to Projects" returns to the /work section the project is listed in
  const section = getProjectSection(project);
  const backHref = section ? `/work?section=${section}` : "/work";

  // Check if the project is private
  if (project.status === "private") {
    return (
      <main className="min-h-screen bg-[#F9F5F0] text-zinc-800 font-sans flex items-center justify-center p-6">
        <div className="max-w-md text-center">
          <div className="bg-stone-200/50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg
              className="w-10 h-10 text-stone-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
              />
            </svg>
          </div>
          <h1 className="text-3xl font-semibold mb-4">Project Restricted</h1>
          <p className="text-stone-500 mb-8 leading-relaxed">
            This project cannot be shown yet because it is under an NDA
            (Non-Disclosure Agreement) or is still in development.
          </p>
          <Link
            href={backHref}
            className="inline-flex items-center gap-2 bg-zinc-800 text-white px-6 py-3 rounded-full hover:bg-zinc-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Projects</span>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <ZoomProvider>
      <ProjectThemeWrapper backHref={backHref}>
        <main className="text-zinc-800 dark:text-zinc-200 font-sans selection:bg-stone-200 dark:selection:bg-zinc-800 selection:text-zinc-800 dark:selection:text-zinc-200">
          {/* Main Content */}
          <section className="pt-32 pb-12 px-6 max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-5xl sm:text-6xl md:text-8xl font-semibold mb-4 tracking-tighter leading-none break-words">
                {project.title}
              </h1>
              {project.shortDescription && (
                <p className="text-xl md:text-2xl text-stone-600 dark:text-zinc-300 font-medium max-w-3xl">
                  {project.shortDescription}
                </p>
              )}
            </div>

            {/* Overview Box */}
            {project.projectOverview && (
              <div className="border border-stone-300 dark:border-white/10 p-8 rounded-xl my-12 bg-transparent dark:bg-white/5">
                <p className="text-lg md:text-xl leading-relaxed text-stone-800 dark:text-zinc-200">
                  {project.projectOverview}
                </p>
              </div>
            )}

            {/* Metadata Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 py-8 mb-16 border-t border-b border-transparent md:border-stone-200 md:dark:border-white/10">
              {/* Role */}
              <div className="space-y-2">
                <h2 className="text-sm font-semibold text-stone-900 dark:text-zinc-200">
                  Role
                </h2>
                <div className="flex flex-col gap-1">
                  {project.roles && project.roles.length > 0 ? (
                    project.roles.map((role: string) => (
                      <span
                        key={role}
                        className="text-stone-600 dark:text-zinc-300 font-medium block"
                      >
                        {role}
                      </span>
                    ))
                  ) : (
                    <span className="text-stone-500 dark:text-zinc-500 italic">
                      N/A
                    </span>
                  )}
                </div>
              </div>

              {/* Timeline */}
              <div className="space-y-2">
                <h2 className="text-sm font-semibold text-stone-900 dark:text-zinc-200">
                  Timeline
                </h2>
                <p className="text-stone-600 dark:text-zinc-300 font-medium">
                  {project.timeline || (
                    <span className="text-stone-500 dark:text-zinc-500 italic">
                      N/A
                    </span>
                  )}
                </p>
              </div>

              {/* Company */}
              <div className="space-y-2">
                <h2 className="text-sm font-semibold text-stone-900 dark:text-zinc-200">
                  Company
                </h2>
                <p className="text-stone-600 dark:text-zinc-300 font-medium">
                  {project.company || (
                    <span className="text-stone-500 dark:text-zinc-500 italic">
                      N/A
                    </span>
                  )}
                </p>
              </div>

              {/* Tools */}
              <div className="space-y-2">
                <h2 className="text-sm font-semibold text-stone-900 dark:text-zinc-200">
                  Tools
                </h2>
                <div className="flex flex-wrap gap-2">
                  {project.technologies && project.technologies.length > 0 ? (
                    <p className="text-stone-600 dark:text-zinc-300 font-medium">
                      {project.technologies.join(", ")}
                    </p>
                  ) : (
                    <span className="text-stone-500 dark:text-zinc-500 italic">
                      N/A
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Hero Image */}
            {project.mainImage && (
              <div className="relative w-full aspect-[16/9] md:aspect-[21/9] rounded-2xl overflow-hidden bg-stone-200 dark:bg-white/5 mb-24 cursor-zoom-in shadow-sm">
                <ZoomableImage
                  src={urlFor(project.mainImage).url()}
                  alt={project.title}
                  fill
                  className="object-cover"
                  priority
                  sizes="95vw"
                  suppressHydrationWarning
                />
              </div>
            )}

            {/* Body Content */}
            <div className="max-w-4xl mx-auto mb-24">
              <div className="prose prose-lg prose-stone dark:prose-invert max-w-none prose-headings:font-semibold prose-headings:text-zinc-800 dark:prose-headings:text-zinc-200 prose-p:text-stone-600 dark:prose-p:text-zinc-300 prose-li:text-stone-600 dark:prose-li:text-zinc-300 prose-ul:list-disc prose-ol:list-decimal prose-img:rounded-xl prose-img:shadow-sm prose-a:text-blue-600 prose-a:no-underline hover:prose-a:underline">
                {project.body ? (
                  <PortableText
                    value={project.body}
                    components={ptComponents}
                  />
                ) : null}
              </div>
            </div>

            {/* Showcase Image 1 (Full Width) */}
            {project.showcaseImage1 && (
              <div className="relative w-full aspect-[16/9] md:aspect-[21/9] rounded-2xl overflow-hidden bg-stone-200 dark:bg-white/5 mb-8 shadow-sm">
                <ZoomableImage
                  src={urlFor(project.showcaseImage1).url()}
                  alt={project.showcaseImage1.alt || "Showcase 1"}
                  fill
                  className="object-cover"
                  sizes="95vw"
                  suppressHydrationWarning
                />
              </div>
            )}

            {/* Showcase Images (Two Column) */}
            {project.showcaseImagesTwoColumn && project.showcaseImagesTwoColumn.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                {project.showcaseImagesTwoColumn
                  .slice(0, 2)
                  .map((img, idx) => (
                    <div
                      key={idx}
                      className="relative w-full aspect-square md:aspect-[4/3] rounded-2xl overflow-hidden bg-stone-200 dark:bg-white/5 shadow-sm"
                    >
                      <ZoomableImage
                        src={urlFor(img).url()}
                        alt={img.alt || `Showcase Grid ${idx + 1}`}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 50vw"
                        suppressHydrationWarning
                      />
                    </div>
                  ))}
              </div>
            )}

            {/* Showcase Image Last (Full Width) */}
            {project.showcaseImageLast && (
              <div className="relative w-full aspect-[16/9] md:aspect-[21/9] rounded-2xl overflow-hidden bg-stone-200 dark:bg-white/5 mb-24 shadow-sm">
                <ZoomableImage
                  src={urlFor(project.showcaseImageLast).url()}
                  alt={project.showcaseImageLast.alt || "Showcase Last"}
                  fill
                  className="object-cover"
                  sizes="95vw"
                  suppressHydrationWarning
                />
              </div>
            )}

            {/* Closing Statement */}
            {project.closingStatement && (
              <div className="text-center max-w-2xl mx-auto py-12 border-t border-stone-200 dark:border-white/10">
                <p className="text-2xl md:text-3xl font-medium text-stone-800 dark:text-zinc-200 leading-snug">
                  &ldquo;{project.closingStatement}&rdquo;
                </p>
              </div>
            )}
          </section>

          {/* Explore More Work */}
          <ExploreMoreWork projects={allProjects} currentSlug={slug} />
        </main>
      </ProjectThemeWrapper>
    </ZoomProvider>
  );
}
