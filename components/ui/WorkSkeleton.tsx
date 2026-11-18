/**
 * Placeholder for /work while the page (or its section from the URL) is loading.
 * Mirrors the real layout (cover, heading + chips, card grid) so content swaps in without a jump.
 * CSS only, no Framer Motion, so it costs nothing to render.
 */
export default function WorkSkeleton() {
  return (
    <main className="min-h-screen bg-[#FAF9F6]" aria-busy="true" aria-label="Loading projects">
      {/* Cover, same height as CoverCollage */}
      <div className="w-full animate-pulse bg-[#E4E2DD]" style={{ height: "max(320px, 26.74vw)" }} />

      <div className="mx-auto max-w-[1220px] px-5 pb-8 pt-10 sm:px-8 lg:px-16">
        <div className="h-10 w-64 animate-pulse rounded-lg bg-[#E4E2DD]" />
        <div className="mt-3 h-4 w-48 animate-pulse rounded bg-[#ECEAE5]" />
        <div className="mt-6 flex flex-wrap gap-2">
          {[64, 88, 72, 96].map((w) => (
            <div key={w} className="h-8 animate-pulse rounded-full bg-[#ECEAE5]" style={{ width: w }} />
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-[1220px] px-5 pb-24 sm:px-8 lg:px-16">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div
              key={i}
              className="animate-pulse rounded-2xl bg-[#ECEAE5]"
              style={{ aspectRatio: "4/4.2" }}
            />
          ))}
        </div>
      </div>
    </main>
  );
}
