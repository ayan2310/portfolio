import type { NextConfig } from "next";

// Cache Components (the Next 16 scaffold default) is off on purpose: the page uses the
// classic ISR model with `export const revalidate = 86400` in src/app/page.tsx.
const config: NextConfig = {
  output: "standalone",
  images: { remotePatterns: [{ protocol: "https", hostname: "avatars.githubusercontent.com" }] },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default config;
