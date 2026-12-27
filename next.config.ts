import type { NextConfig } from "next";

/** What the server draws the pictures of shared links with (play/ui/picture). Nothing imports these files, so the build has to be told. */
const PICTURE_FILES = [
  "public/sprites/{furniture,wall,door,surfaces,dishes}/*.webp",
  "public/sprites/backdrop/arvore_*.webp",
  "public/sprites/actors/*/*_{frente,frente_sentado,costas_sentado}.webp",
  "public/ui/{logo,icon_star}.png",
  "src/modules/play/ui/picture/*.ttf",
];

/**
 * The names in public/ never change, so who has an old art keeps it for a day, and sees it once more while the new one
 * comes when they are back within a week. In development it is always checked.
 */
const ART_CACHE = [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }];

const nextConfig: NextConfig = {
  headers: async () =>
    process.env.NODE_ENV === "production"
      ? ["/sprites/:path*", "/ui/:path*", "/sounds/:path*"].map((source) => ({ source, headers: ART_CACHE }))
      : [],
  cacheComponents: true,
  // `npm run dev:lan`: let the other computers at home load dev assets/HMR.
  // Each `*` is one hostname label, so these cover the private IPv4 ranges.
  allowedDevOrigins: [
    "192.168.*.*",
    "10.*.*.*",
    ...Array.from({ length: 16 }, (_, i) => `172.${16 + i}.*.*`),
    "*.local",
  ],
  partialPrefetching: true,
  outputFileTracingIncludes: { "/opengraph-image*": PICTURE_FILES, "/cafe/*/opengraph-image*": PICTURE_FILES },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
