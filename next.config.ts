import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {

    ignoreBuildErrors: true,
  },
  eslint: {
    // This allows the build to continue even if there are linting warnings/errors
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
        port: '',
        pathname: '**',
      },
      {
        protocol: 'http',
        hostname: '**',
        port: '',
        pathname: '**',
      },
    ],
  },
};

export default nextConfig;