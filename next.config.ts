import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  ...(process.env.DOCKER_BUILD === "1" ? { output: "standalone" as const } : {}),
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "localhost" },
      { protocol: "http", hostname: "127.0.0.1" },
    ],
  },
  async redirects() {
    return [
      {
        source: "/news/mukhay_samachar",
        destination: "/category/mukhya-samachar",
        permanent: true,
      },
      {
        source: "/news/business",
        destination: "/category/udyog",
        permanent: true,
      },
      {
        source: "/news/sanpadak",
        destination: "/category/editorial",
        permanent: true,
      },
      {
        source: "/news/company_samachar",
        destination: "/category/company-news",
        permanent: true,
      },
      {
        source: "/news/company_news",
        destination: "/category/company-news",
        permanent: true,
      },
      {
        source: "/news/vyapar_textile",
        destination: "/category/vyapar-textile",
        permanent: true,
      },
      {
        source: "/news/stanbh_lekh",
        destination: "/category/columns",
        permanent: true,
      },
      {
        source: "/news/taaza_khabar",
        destination: "/latest",
        permanent: true,
      },
      {
        source: "/news/:slug",
        destination: "/category/:slug",
        permanent: true,
      },
      {
        source: "/daily_epaper",
        destination: "/epaper?tab=daily-pdf",
        permanent: false,
      },
    ];
  },
  async rewrites() {
    const backendUrl =
      process.env.NEXT_PUBLIC_API_BASE_URL ||
      (process.env.NODE_ENV === "development" ? "http://127.0.0.1:4001" : "");
    if (!backendUrl) return [];
    return {
      fallback: [
        {
          source: "/api/v1/:path*",
          destination: `${backendUrl}/api/v1/:path*`,
        },
        {
          source: "/uploads/:path*",
          destination: `${backendUrl}/uploads/:path*`,
        },
      ],
    };
  },
};

export default nextConfig;
