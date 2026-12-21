import type { NextConfig } from "next";

const extraHost = process.env.NEXT_PUBLIC_STORAGE_HOSTNAME?.trim();

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  allowedDevOrigins: [
    "127.94.0.1",
    "192.168.29.208",
    "localhost",
    "voters-pending-smile-freebsd.trycloudflare.com",
    "*.trycloudflare.com",
  ],
  ...(process.env.VERCEL
    ? {}
    : {
        experimental: {
          turbopackPluginRuntimeStrategy: "forceWorkerThreads",
        },
      }),
  images: {
    unoptimized: !process.env.VERCEL,
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "theflabbergastcreations.com",
        pathname: "/wp-content/uploads/**",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
      {
        protocol: "https",
        hostname: "*.amazonaws.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "*.r2.dev",
        pathname: "/**",
      },
      ...(extraHost
        ? [
            {
              protocol: "https" as const,
              hostname: extraHost,
              pathname: "/**",
            },
          ]
        : []),
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
