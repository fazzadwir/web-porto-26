import type { SanityImage } from "./sanity";

/** A Portable Text node (block, image…) in a project's `body`. */
export interface PortableTextNode {
  _type: string;
  _key?: string;
  [key: string]: unknown;
}

/** A project document as the GROQ queries return it (each query selects a subset of these fields). */
export interface Project {
  _id: string;
  title: string;
  slug: { current: string };
  status?: string;
  section?: string;
  subcategory?: string;
  shortDescription?: string;
  projectOverview?: string;
  closingStatement?: string;
  timeline?: string;
  company?: string;
  roles?: string[];
  category?: string;
  categories?: string[];
  technologies?: string[];
  mainImage?: SanityImage;
  showcaseImage1?: SanityImage;
  showcaseImagesTwoColumn?: SanityImage[];
  showcaseImageLast?: SanityImage;
  body?: PortableTextNode[];
  /** Blur placeholder of mainImage (only the /work query selects it). */
  lqip?: string | null;
}
