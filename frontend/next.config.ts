import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  turbopack: {},
  async rewrites() {
    return [
      {
        source: "/api/odoo/:path*",
        destination: "http://odoo:8069/:path*",
      },
    ];
  },
};

export default nextConfig;
