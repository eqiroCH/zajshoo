import type { NextConfig } from "next";

// Cache Components bewusst aus: Konto, Buchung und Admin sind durchgehend
// request-abhängig. Seiten, die Daten aus Netlify Blobs lesen, sind
// mit `dynamic = "force-dynamic"` markiert.
const nextConfig: NextConfig = {
  poweredByHeader: false,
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
