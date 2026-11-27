import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Don't write AGENTS.md into the project on dev start.
  agentRules: false,
  // The repository root has its own lockfile (Steady); keep ECHO self-contained.
  turbopack: { root: path.resolve(__dirname) },
};

export default nextConfig;
