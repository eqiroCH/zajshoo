import type { NextConfig } from "next";

// Cache Components bewusst aus: Konto, Buchung und Admin sind durchgehend
// request-abhängig. Seiten, die Daten aus Netlify Blobs lesen, sind
// mit `dynamic = "force-dynamic"` markiert.
const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Alte Pfade aus der ersten Version (bis 30.11.2026 live)
  async redirects() {
    return [
      { source: "/coaching", destination: "/coach/buchen", permanent: true },
      { source: "/shop/trainingsplan", destination: "/coach/plaene/trainingsplan", permanent: true },
      { source: "/shop/ernaehrungsplan", destination: "/coach/plaene/ernaehrungsplan", permanent: true },
      { source: "/konto/plan", destination: "/konto/trainingsplan", permanent: true },
    ];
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
