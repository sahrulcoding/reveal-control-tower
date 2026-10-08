import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: { cpus: 1, proxyClientMaxBodySize: "3mb" },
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
