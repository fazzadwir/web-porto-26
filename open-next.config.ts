import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Pages are prerendered at build time and served read-only from the Worker's static assets:
// no R2/KV/Durable Objects needed. Fresh content comes from a rebuild, triggered by a Sanity
// webhook calling the Workers Builds deploy hook (see CLAUDE.md). There is no ISR revalidation,
// so no queue or tag cache either.
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});
