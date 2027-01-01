import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // the old address of the main page
  redirects: async () => [{ source: "/simple", destination: "/", permanent: false }],
};

export default nextConfig;
