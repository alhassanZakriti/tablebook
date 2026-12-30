import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Bundle only the files the server needs, which keeps the production image small.
  output: "standalone",
  // Pages are a static shell; anything that depends on the request streams in via <Suspense>.
  cacheComponents: true,
  partialPrefetching: true,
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
