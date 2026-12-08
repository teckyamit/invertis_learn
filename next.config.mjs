/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 86400,
  },
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  async rewrites() {
    return [{ source: "/uploads/:path*", destination: "/api/files/:path*" }];
  },
  async redirects() {
    return [
      // Universal Lateral Entry Consolidation 301 Redirects
      // B.Tech CSE (Regular) Lateral Entry aliases
      { source: "/programmes/BTECH-CSE-LAT", destination: "/programmes/BTECH-CSE?entry=lateral", permanent: true },
      { source: "/programmes/BTECH-CSE-LE", destination: "/programmes/BTECH-CSE?entry=lateral", permanent: true },
      { source: "/syllabus/BTECH-CSE-LAT", destination: "/syllabus/BTECH-CSE?entry=lateral", permanent: true },
      { source: "/syllabus/BTECH-CSE-LE", destination: "/syllabus/BTECH-CSE?entry=lateral", permanent: true },
      { source: "/syllabus/BTECH-CSE-LAT/semester/:sem", destination: "/syllabus/BTECH-CSE/semester/:sem?entry=lateral", permanent: true },
      { source: "/syllabus/BTECH-CSE-LE/semester/:sem", destination: "/syllabus/BTECH-CSE/semester/:sem?entry=lateral", permanent: true },
      { source: "/pyq/BTECH-CSE-LAT", destination: "/pyq/BTECH-CSE?entry=lateral", permanent: true },
      { source: "/pyq/BTECH-CSE-LAT/:path*", destination: "/pyq/BTECH-CSE/:path*?entry=lateral", permanent: true },
      { source: "/pyq/BTECH-CSE-LE", destination: "/pyq/BTECH-CSE?entry=lateral", permanent: true },
      { source: "/pyq/BTECH-CSE-LE/:path*", destination: "/pyq/BTECH-CSE/:path*?entry=lateral", permanent: true },
      { source: "/notes/BTECH-CSE-LAT", destination: "/notes/BTECH-CSE?entry=lateral", permanent: true },
      { source: "/notes/BTECH-CSE-LAT/:path*", destination: "/notes/BTECH-CSE/:path*?entry=lateral", permanent: true },
      { source: "/notes/BTECH-CSE-LE", destination: "/notes/BTECH-CSE?entry=lateral", permanent: true },
      { source: "/notes/BTECH-CSE-LE/:path*", destination: "/notes/BTECH-CSE/:path*?entry=lateral", permanent: true },
      { source: "/labs/BTECH-CSE-LAT", destination: "/labs/BTECH-CSE?entry=lateral", permanent: true },
      { source: "/labs/BTECH-CSE-LAT/:path*", destination: "/labs/BTECH-CSE/:path*?entry=lateral", permanent: true },
      { source: "/labs/BTECH-CSE-LE", destination: "/labs/BTECH-CSE?entry=lateral", permanent: true },
      { source: "/labs/BTECH-CSE-LE/:path*", destination: "/labs/BTECH-CSE/:path*?entry=lateral", permanent: true },

      // B.Tech CSE (Cloud Computing) official code alias BTECH-019
      { source: "/programmes/BTECH-019", destination: "/programmes/BTECH-CSE-CC", permanent: false },
      { source: "/syllabus/BTECH-019", destination: "/programmes/BTECH-CSE-CC", permanent: false },
      { source: "/programmes/BTECH-CSE-AI-LE", destination: "/programmes/BTECH-CSE-AI?entry=lateral", permanent: true },
      { source: "/syllabus/BTECH-CSE-AI-LE", destination: "/syllabus/BTECH-CSE-AI?entry=lateral", permanent: true },
      { source: "/syllabus/BTECH-CSE-AI-LE/semester/:sem", destination: "/syllabus/BTECH-CSE-AI/semester/:sem?entry=lateral", permanent: true },
      { source: "/pyq/BTECH-CSE-AI-LE", destination: "/pyq/BTECH-CSE-AI?entry=lateral", permanent: true },
      { source: "/pyq/BTECH-CSE-AI-LE/:path*", destination: "/pyq/BTECH-CSE-AI/:path*?entry=lateral", permanent: true },
      { source: "/notes/BTECH-CSE-AI-LE", destination: "/notes/BTECH-CSE-AI?entry=lateral", permanent: true },
      { source: "/notes/BTECH-CSE-AI-LE/:path*", destination: "/notes/BTECH-CSE-AI/:path*?entry=lateral", permanent: true },
      { source: "/labs/BTECH-CSE-AI-LE", destination: "/labs/BTECH-CSE-AI?entry=lateral", permanent: true },
      { source: "/labs/BTECH-CSE-AI-LE/:path*", destination: "/labs/BTECH-CSE-AI/:path*?entry=lateral", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/_next/static/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        source: "/images/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" },
        ],
      },
      {
        source: "/icons/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" },
        ],
      },
      {
        source: "/manifest.json",
        headers: [
          { key: "Cache-Control", value: "public, max-age=0, must-revalidate" },
          { key: "Content-Type", value: "application/manifest+json; charset=utf-8" },
        ],
      },
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://*.goatcounter.com https://gc.zgo.at",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' https://fonts.gstatic.com data:",
              "img-src 'self' data: blob: https:",
              "connect-src 'self' https://*.goatcounter.com https://*.neon.tech",
              "frame-src 'self' blob: https://www.youtube.com https://www.youtube-nocookie.com",
              "object-src 'self' blob:",
              "worker-src 'self'",
              "manifest-src 'self'",
              "frame-ancestors 'self'",
              "base-uri 'self'",
              "form-action 'self'",
            ].join("; "),
          },
        ],
      },
    ];
  },
};

// Development must never overwrite the output served by `next start`.
export default (phase) => ({
  ...nextConfig,
  distDir: phase === "phase-development-server" ? ".next-dev" : ".next",
});
