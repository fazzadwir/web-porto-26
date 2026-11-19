/**
 * Global next/image loader (next.config.ts `images.loaderFile`).
 *
 * On Cloudflare Workers the built-in /_next/image optimizer re-encodes every request (~1s) and
 * sends no Cache-Control, so images arrived after their entrance animations had finished.
 * Instead:
 * - Sanity images use Sanity's image CDN (resized, best format for the browser, cached globally).
 * - Unsplash (mock data) uses its own resize params.
 * - Local files in /public are served as-is from the Worker's static assets (edge/browser cached);
 *   they are already compressed WebP/SVG sized for their slot.
 */
export default function imageLoader({
  src,
  width,
  quality,
}: {
  src: string;
  width: number;
  quality?: number;
}): string {
  if (src.startsWith("https://cdn.sanity.io/") || src.startsWith("https://images.unsplash.com/")) {
    const url = new URL(src);
    url.searchParams.set("w", String(width));
    url.searchParams.set("q", String(quality ?? 75));
    url.searchParams.set("auto", "format");
    url.searchParams.set("fit", "max");
    return url.toString();
  }
  return src;
}
