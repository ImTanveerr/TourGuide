import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pages that were merged into others: keep old links and bookmarks working.
  async redirects() {
    return [
      { source: "/dashboard/trips", destination: "/dashboard/tourist/bookings", permanent: true },
      { source: "/dashboard/reports", destination: "/dashboard/guide/analytics", permanent: true },
      { source: "/dashboard/playbooks", destination: "/dashboard", permanent: false },
      { source: "/dashboard/data", destination: "/dashboard", permanent: false },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
};

export default nextConfig;
