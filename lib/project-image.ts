import { urlFor, type ImageSource } from "./sanity";

/**
 * Source URL for a project card image. Sanity serves a 1600px, q80 image in the browser's best format;
 * next/image then picks the width the card actually needs from its `sizes`.
 * Mock data (plain URLs / inline asset URLs) is passed through unchanged.
 */
export function getCardImageUrl(mainImage: ImageSource): string | null {
  if (!mainImage) return null;
  if (typeof mainImage !== "string" && mainImage.asset?.url) return mainImage.asset.url;
  try {
    // For non-Sanity sources urlFor returns a stub that ignores sizing and returns the URL as is
    return urlFor(mainImage).width(1600).quality(80).auto("format").url();
  } catch {
    return null;
  }
}
