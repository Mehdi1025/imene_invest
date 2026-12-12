import type { Metadata } from "next";
import { SEO, SITE_URL } from "@/lib/seo";

// Next.js ne rend plus que la page 404 : « / » et « /immobilier » sont des fichiers HTML
// statiques (public/index-installation.html et public/immobilier.html) avec leur propre <head>.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Page introuvable | M&B by Reign",
  description: SEO.description,
  keywords: [...SEO.keywords],
  authors: [{ name: SEO.siteName }],
  creator: SEO.siteName,
  publisher: SEO.siteName,
  applicationName: SEO.brand,
  category: "Real Estate",
  robots: {
    index: false,
    follow: true,
  },
  openGraph: {
    type: "website",
    locale: SEO.locale,
    siteName: SEO.siteName,
    title: SEO.title,
    description: SEO.description,
    url: `${SITE_URL}/`,
    images: [
      {
        url: SEO.ogImage,
        width: SEO.ogImageWidth,
        height: SEO.ogImageHeight,
        alt: SEO.ogImageAlt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SEO.title,
    description: SEO.description,
    images: [SEO.ogImage],
  },
  icons: {
    icon: [
      { url: SEO.icon, sizes: "32x32", type: "image/png" },
      { url: SEO.icon, sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: SEO.appleIcon, sizes: "180x180" }],
    shortcut: SEO.favicon,
  },
  manifest: "/site.webmanifest",
  other: {
    "geo.region": "AE-DU",
    "geo.placename": "Dubai",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  );
}
