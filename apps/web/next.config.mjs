/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: "export",
  transpilePackages: ["@hausofmusa/ui", "@hausofmusa/types", "@hausofmusa/schemas", "@hausofmusa/data", "@hausofmusa/meadow-scene"],
  eslint: {
    ignoreDuringBuilds: false,
  },
};

export default nextConfig;
// redeploy marker: 2026-12-08
