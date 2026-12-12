export const SITE_URL = "https://www.reign-invest.com";

export const SEO = {
  siteName: "M&B by Reign",
  brand: "Reign Invest",
  // Utilisé seulement par les pages rendues par Next.js (la 404).
  // Les pages « / » et « /immobilier » sont des fichiers HTML statiques avec leur propre <head>.
  title: "Créer ta société à Dubaï, en français | M&B by Reign",
  description:
    "Création de société à Dubaï, même sans y vivre, et achat immobilier : Imène Reign t'accompagne en français, en partenariat avec DRN Real Estate.",
  keywords: [
    "investir à Dubaï",
    "investissement immobilier Dubaï",
    "acheter appartement Dubaï",
    "immobilier Dubai francophone",
    "Golden Visa UAE",
    "rendement locatif Dubaï",
    "expatriation Dubaï",
    "M&B by Reign",
    "Imène Reign",
    "Reign Invest",
    "DRN Real Estate",
    "gestion locative Dubaï",
    "immobilier off-plan Dubai",
    "Dubai Marina investissement",
    "JVC Dubai",
    "Palm Jumeirah",
  ],
  locale: "fr_FR",
  themeColor: "#260029",
  ogImage: "/assets/images/image-d71134b3.png",
  ogImageWidth: 1420,
  ogImageHeight: 710,
  ogImageAlt:
    "Skyline de Dubaï — Investissement immobilier avec M&B by Reign",
  icon: "/icon.png",
  appleIcon: "/apple-touch-icon.png",
  favicon: "/favicon.png",
} as const;

export function absoluteUrl(path: string) {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
