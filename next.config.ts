import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'media.assettype.com', // For Ujjwala
      },
      {
        protocol: 'https',
        hostname: 'akm-img-a-in.tosshub.com', // For Ladki Bahin (India Today)
      },
      {
        protocol: 'https',
        hostname: 'img.clerk.com', // For User Profiles
      },
      // Tip: If you want to allow ANY image from any site for testing (less secure)
      // { protocol: 'https', hostname: '**' }
    ],
  },
};

export default nextConfig;