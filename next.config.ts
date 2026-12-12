import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingRoot: import.meta.dirname,
  trailingSlash: false,
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return {
      beforeFiles: [
        // Accueil : page Installation à Dubaï + simulateur
        {
          source: "/",
          destination: "/index-installation.html",
        },
        // Page immobilier (export Framer d'origine)
        {
          source: "/immobilier",
          destination: "/immobilier.html",
        },
        // Mentions légales et confidentialité (lien du formulaire de devis)
        {
          source: "/mentions-legales",
          destination: "/mentions-legales.html",
        },
      ],
    };
  },
  async redirects() {
    return [
      // reign-invest.com -> www.reign-invest.com (comme dans vercel.json)
      {
        source: "/:path*",
        has: [{ type: "host", value: "reign-invest.com" }],
        destination: "https://www.reign-invest.com/:path*",
        permanent: true,
      },
      // Ancienne adresse technique de la page immo (fichier conservé jusqu'à validation)
      { source: "/index.html", destination: "/immobilier", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-DNS-Prefetch-Control", value: "on" },
        ],
      },
    ];
  },
};

export default nextConfig;
