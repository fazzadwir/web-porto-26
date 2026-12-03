import { createClient } from 'next-sanity'
import imageUrlBuilder from '@sanity/image-url'
import { type SanityImageSource } from "@sanity/image-url/lib/types/types";

import { apiVersion, dataset, projectId, useCdn } from './env'

export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn,
  perspective: 'published',
})

const builder = imageUrlBuilder(client)

/** The full @sanity/image-url builder (crop, format, height…), only for real Sanity assets. */
export type SanityImageBuilder = ReturnType<typeof builder.image>

/** An image field as GROQ returns it: a Sanity asset reference, or an inline URL in mock data. */
export interface SanityImage {
  _type?: string;
  _key?: string;
  asset?: { _ref?: string; _id?: string; url?: string };
  alt?: string;
  caption?: string;
}

export type ImageSource = SanityImage | string | null | undefined;

/** The part of the @sanity/image-url builder the site uses; plain URLs get a stub with the same shape. */
export interface ImageUrl {
  width(width: number): ImageUrl;
  quality(quality: number): ImageUrl;
  auto(value: "format"): ImageUrl;
  url(): string;
}

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&q=80";

/** A builder stub that ignores sizing and always returns the given URL. */
function staticUrl(url: string): ImageUrl {
  const stub: ImageUrl = {
    width: () => stub,
    quality: () => stub,
    auto: () => stub,
    url: () => url,
  };
  return stub;
}

export function urlFor(source: ImageSource): ImageUrl | SanityImageBuilder {
  if (!source) return staticUrl(FALLBACK_IMAGE);
  if (typeof source === "string") return staticUrl(source);
  if (source.asset && !source.asset._ref && typeof source.asset.url === "string") {
    return staticUrl(source.asset.url);
  }
  const inlineUrl = (source as { url?: unknown }).url;
  if (typeof inlineUrl === "string") return staticUrl(inlineUrl);

  try {
    return builder.image(source as SanityImageSource);
  } catch {
    return staticUrl(FALLBACK_IMAGE);
  }
}
