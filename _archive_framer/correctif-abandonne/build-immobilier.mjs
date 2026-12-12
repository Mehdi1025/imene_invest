// Génère public/immobilier.html à partir de l'export Framer public/index.html.
// À relancer après chaque nouvel export Framer :  node scripts/build-immobilier.mjs
// - adapte le <head> (canonical, og:url, hreflang, données structurées) à /immobilier ;
// - insère le bloc scripts/snippets/immobilier-extras.html juste après <body>,
//   HORS de div#main (l'arbre React de Framer), pour que l'hydratation ne l'efface pas.
// Les textes Framer ne sont pas modifiés.
import { readFileSync, writeFileSync } from "fs";
import { join } from "path";

const root = join(import.meta.dirname, "..");
const SITE = "https://www.reign-invest.com";
const src = join(root, "public", "index.html");
const dest = join(root, "public", "immobilier.html");

let html = readFileSync(src, "utf8");
const must = (re, label) => {
  if (!re.test(html)) {
    console.error(`Motif introuvable dans index.html : ${label}`);
    process.exit(1);
  }
};

// 1. URLs de la page
const urlTags = [
  [/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${SITE}/immobilier">`, "canonical"],
  [/<link rel="alternate" hreflang="fr" href="[^"]*">/, `<link rel="alternate" hreflang="fr" href="${SITE}/immobilier">`, "hreflang fr"],
  [/<link rel="alternate" hreflang="x-default" href="[^"]*">/, `<link rel="alternate" hreflang="x-default" href="${SITE}/immobilier">`, "hreflang x-default"],
  [/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${SITE}/immobilier">`, "og:url"],
];
for (const [re, rep, label] of urlTags) {
  must(re, label);
  html = html.replace(re, rep);
}

// 2. Données structurées : graphe commun + nœuds propres à /immobilier
const data = JSON.parse(readFileSync(join(root, "public", "structured-data.json"), "utf8"));
const keep = (id) => id === `${SITE}/#website` || id === `${SITE}/#organization` || id.startsWith(`${SITE}/immobilier#`);
const ld = JSON.stringify({ "@context": "https://schema.org", "@graph": data["@graph"].filter((n) => keep(n["@id"])) });
must(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, "JSON-LD");
html = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, () => `<script type="application/ld+json">${ld.replace(/<\//g, "<\\/")}</script>`);

// 3. Bandeau « Installation », bouton WhatsApp et correctif des liens, hors de div#main
const extras = readFileSync(join(root, "scripts", "snippets", "immobilier-extras.html"), "utf8");
const marker = "<!-- End of bodyStart -->";
if (!html.includes(marker)) {
  console.error("Repère <!-- End of bodyStart --> introuvable");
  process.exit(1);
}
html = html.replace(marker, () => `${marker}\n${extras}`);
if (html.indexOf('id="mbr-extras"') > html.indexOf('<div id="main"')) {
  console.error("Le bloc d'ajouts se retrouverait dans div#main : abandon");
  process.exit(1);
}

writeFileSync(dest, html, "utf8");
console.log("public/immobilier.html généré depuis public/index.html");
