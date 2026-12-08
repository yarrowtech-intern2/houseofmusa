/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@hausofmusa/ui", "@hausofmusa/types", "@hausofmusa/schemas", "@hausofmusa/data", "@hausofmusa/meadow-scene"],
};

export default nextConfig;
