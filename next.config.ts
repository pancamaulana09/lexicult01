  // next.config.ts
  import type { NextConfig } from "next";

  const nextConfig: NextConfig = {
    images: {
          domains: ['img.clerk.com'],
          remotePatterns: [
        {
          protocol: 'https',
          hostname: 'source.unsplash.com',
        },
        {
          protocol: 'https',
          hostname: 'images.unsplash.com',
        },
        {
          protocol: 'https',
          hostname: 'getstream.io',
        },
        {
          protocol: 'https',
          hostname: 'thispersondoesnotexist.com',
        },
        {
          protocol: 'https',
          hostname: 'cdn.discordapp.com',
        },
        {
          protocol: 'https',
          hostname: 'static.wikia.nocookie.net',
        },
        {
          protocol: 'https',
          hostname: 'starwars.fandom.com',
        },
      ],


    },
  };

  export default nextConfig;
