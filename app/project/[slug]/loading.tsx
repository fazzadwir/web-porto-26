/** Placeholder for a project page while it renders: title block, then the hero image. CSS only. */
export default function Loading() {
  return (
    <main
      className="min-h-screen bg-[#F9F5F0] dark:bg-[#121212]"
      aria-busy="true"
      aria-label="Loading project"
    >
      <section className="mx-auto max-w-7xl px-6 pb-12 pt-32">
        <div className="h-14 w-3/4 max-w-2xl animate-pulse rounded-xl bg-stone-200 sm:h-20 dark:bg-white/10" />
        <div className="mt-5 h-6 w-1/2 max-w-xl animate-pulse rounded-lg bg-stone-200/70 dark:bg-white/5" />
        <div className="my-12 h-32 animate-pulse rounded-xl bg-stone-200/60 dark:bg-white/5" />
        <div className="aspect-[16/10] w-full animate-pulse rounded-2xl bg-stone-200 dark:bg-white/10" />
      </section>
    </main>
  );
}
