import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

/**
 * Module boundaries (see docs/architecture.md):
 * - from outside, a module is reached only through `@/modules/<m>` or `@/modules/<m>/client`;
 * - game modules never import each other (only catalog + shared); `play` orchestrates;
 * - domain code is pure.
 */
const noDeepModuleImports = {
  regex: "^@/modules/[^/]+/(?!client$).+",
  message: "Import a module only via '@/modules/<m>' or '@/modules/<m>/client'.",
};

const noCrossModuleImports = {
  regex: "^@/modules/(?!catalog(/|$))",
  message: "Game modules must not import each other. Orchestrate in the 'play' module.",
};

const pureDomain = [
  { group: ["@/shared/db", "@/shared/db/*", "postgres", "server-only"], message: "Domain code has no I/O." },
  { group: ["react", "react-dom", "next", "next/*", "pixi.js"], message: "Domain code has no UI/framework." },
  { group: ["../application/*", "../infrastructure/*", "../ui/*"], message: "Domain depends on nothing outward." },
];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": ["error", { patterns: [noDeepModuleImports] }],
    },
  },
  {
    files: ["src/modules/**/*.{ts,tsx}"],
    ignores: ["src/modules/play/**"],
    rules: {
      "no-restricted-imports": ["error", { patterns: [noDeepModuleImports, noCrossModuleImports] }],
    },
  },
  {
    files: ["src/modules/*/domain/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: [noDeepModuleImports, noCrossModuleImports, ...pureDomain] },
      ],
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "asset-drafts/**"]),
]);

export default eslintConfig;
