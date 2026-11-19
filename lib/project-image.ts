import { urlFor } from "./sanity";

/**
 * Source URL for a project card image. Sanity serves a 1600px, q80 image in the browser's best format;
 * next/image then picks the width the card actually needs from its `sizes`.
 * Mock data (plain URLs / inline asset URLs) is passed through unchanged.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function getCardImageUrl(mainImage: any): string | null {
  if (!mainImage) return null;
  if (mainImage?.asset?.url) return mainImage.asset.url;
  try {
    const builder = urlFor(mainImage);
    // urlFor returns a minimal stub (width/quality/url only) for non-Sanity sources
    const sized = builder.width(1600).quality(80);
    return typeof sized.auto === "function" ? sized.auto("format").url() : sized.url();
  } catch {
    return null;
  }
}
