import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /*
   * Emits .next/standalone with a self-contained server.js and only the
   * traced subset of node_modules, so the runtime Docker image doesn't need
   * a production `npm install`. See Dockerfile.
   */
  output: "standalone",
};

export default nextConfig;
