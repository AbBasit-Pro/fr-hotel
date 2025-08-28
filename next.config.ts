/** @type {import('next').NextConfig} */
const nextConfig = {
  // ESLint config
  eslint: {
    ignoreDuringBuilds: true, // allow build even with lint/type errors
  },

  // Rewrites for API proxy
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "http://localhost:5000/api/:path*", // Proxy to backend
      },
    ];
  },

  // Images config
  images: {
    domains: ["localhost"], // allow localhost in dev
  },
};

module.exports = nextConfig;
