import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Make sure the KJV text files are available at runtime on the reading route.
  outputFileTracingIncludes: {
    "/read/**": ["./data/kjv/**/*.json"],
  },
};

export default nextConfig;
