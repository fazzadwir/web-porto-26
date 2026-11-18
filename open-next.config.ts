import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";
import { withRegionalCache } from "@opennextjs/cloudflare/overrides/incremental-cache/regional-cache";
import doQueue from "@opennextjs/cloudflare/overrides/queue/do-queue";

// ISR pages (revalidate = 60) are stored in R2 and served stale-while-revalidate.
// short-lived regional cache keeps reads fast without outliving the 60s freshness window.
// Time-based revalidation only, so no tag cache (that is only for revalidateTag/revalidatePath).
export default defineCloudflareConfig({
  incrementalCache: withRegionalCache(r2IncrementalCache, { mode: "short-lived" }),
  queue: doQueue,
  enableCacheInterception: true,
});
