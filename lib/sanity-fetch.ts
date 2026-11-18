import { client } from "./sanity";
import { isSanityConfigured } from "./env";

/** Matches the pages' `export const revalidate`; ISR refreshes cached pages after this many seconds. */
export const CONTENT_REVALIDATE = 60;

/**
 * Fetches page content from Sanity. Mock data is only used when Sanity isn't configured (local dev).
 * When Sanity is configured, errors are NOT swallowed: during ISR regeneration a thrown error makes
 * Next keep serving the last good cached page instead of caching mock projects in production.
 */
export async function fetchContent<T>(
  query: string,
  params: Record<string, unknown>,
  mockFallback: () => T,
): Promise<T> {
  if (!isSanityConfigured) return mockFallback();
  return client.fetch<T>(query, params, { next: { revalidate: CONTENT_REVALIDATE } });
}
