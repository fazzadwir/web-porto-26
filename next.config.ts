import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Not the built-in /_next/image optimizer: it is uncached and ~1s per request on Workers.
    // Sanity images go to Sanity's CDN, local files are served as static assets (see the loader).
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
    ],
  },
  compiler: {
    styledComponents: true,
  },
  // Studio is hosted by Sanity now (kept out of the Worker bundle); old links still work.
  async redirects() {
    return [
      { source: "/studio", destination: "https://fazzadwr.sanity.studio", permanent: true },
      { source: "/studio/:path*", destination: "https://fazzadwr.sanity.studio/:path*", permanent: true },
    ];
  },
};

export default nextConfig;
