import type { NextConfig } from "next";
import path from "node:path";

const routerCompatPath = path.resolve(process.cwd(), "src/lib/router-compat.tsx");

const isProd = process.env.NODE_ENV === "production";

const CSP = [
  "default-src 'self'",
  isProd
    ? "script-src 'self' 'unsafe-inline' https://player.twitch.tv https://embed.twitch.tv"
    : "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://player.twitch.tv https://embed.twitch.tv",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: https: blob:",
  "connect-src 'self'",
  "frame-src 'self' https://player.twitch.tv https://clips.twitch.tv",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isProd ? ["upgrade-insecure-requests"] : []),
].join("; ");

const nextConfig: NextConfig = {
  outputFileTracingRoot: process.cwd(),
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  reactStrictMode: true,
  images: {
    unoptimized: true,
  },
  turbopack: {
    resolveAlias: {
      "react-router-dom": "./src/lib/router-compat.tsx",
    },
  },
  webpack: (config) => {
    config.resolve = config.resolve || {};
    config.resolve.alias = {
      ...(config.resolve.alias || {}),
      "react-router-dom": routerCompatPath,
    };
    return config;
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Content-Security-Policy", value: CSP },
          ...(isProd
            ? [{ key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" }]
            : []),
          { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      { source: "/arena", destination: "/", permanent: true },
      { source: "/arena/fantasy", destination: "/fantasy", permanent: true },
      { source: "/arena/pickem", destination: "/pickem", permanent: true },
      { source: "/arena/valogrid", destination: "/valogrid", permanent: true },
      { source: "/arena/guess-player", destination: "/guess-player", permanent: true },
      { source: "/arena/guess-org", destination: "/guess-org", permanent: true },
      { source: "/arena/guess-career", destination: "/guess-career", permanent: true },
      { source: "/arena/:path*", destination: "/", permanent: false },
    ];
  },
};

export default nextConfig;
