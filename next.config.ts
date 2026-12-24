import type { NextConfig } from "next";

/** What the server draws the pictures of shared links with (play/ui/picture). Nothing imports these files, so the build has to be told. */
const PICTURE_FILES = [
  "public/sprites/{furniture,wall,door,surfaces,dishes}/*.png",
  "public/sprites/backdrop/arvore_*.png",
  "public/sprites/actors/*/*_{frente,frente_sentado,costas_sentado}.png",
  "public/ui/{logo,icon_star}.png",
  "src/modules/play/ui/picture/*.ttf",
];

const nextConfig: NextConfig = {
  /* config options here */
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
