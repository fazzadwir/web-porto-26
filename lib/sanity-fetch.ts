import { client } from "./sanity";
import { isSanityConfigured } from "./env";

/**
 * Fetches page content from Sanity at build time. Mock data is only used when Sanity isn't configured
 * (local dev). When Sanity is configured, errors are NOT swallowed: the build fails, so Workers Builds
 * keeps the current deployment live instead of shipping mock projects.
 */
export async function fetchContent<T>(
  query: string,
  params: Record<string, unknown>,
  mockFallback: () => T,
): Promise<T> {
  if (!isSanityConfigured) return mockFallback();
  return client.fetch<T>(query, params);
}
