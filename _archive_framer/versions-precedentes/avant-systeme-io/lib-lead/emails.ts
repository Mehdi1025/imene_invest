/* =====================================================================
   M&B by Reign — textes et mise en page des e-mails (envoyés par Brevo)
   Ces textes sont recopiés dans MODELES_EMAILS.md pour validation.
   Tutoiement, aucun prix, aucune promesse de revenus ni d'économies d'impôts.
   ===================================================================== */
import { recap, type Demande, type Profil, type Score } from './regles';

export const LIENS = {
  CALENDLY: 'https://calendly.com/imene-fraa/30min',
  CALENDLY_VIP: 'https://calendly.com/imene-fraa/30min', // un créneau « prioritaire » distinct peut être mis ici
  WHATSAPP: '33625224790',
  INSTAGRAM: 'https://www.instagram.com/imene.reign/',
  SITE: 'https://www.reign-invest.com',
  LOGO: 'https://www.reign-invest.com/installation/logo-blanc.png',
};

export const COMMUN = {
  recapTitre: "Ce que tu m'as indiqué",
  phraseDevis: "Ton devis chiffré détaillé t'est présenté lors de notre appel (frais officiels + accompagnement).",
  signature: ['À très vite,', 'Imène', 'Fondatrice de M&B by Reign · Dubaï'],
  piedDePage: "Tu reçois cet e-mail parce que tu as demandé un devis sur reign-invest.com. Pour ne plus recevoir de message, réponds simplement « stop ». Informations indicatives, non constitutives d'un conseil juridique, fiscal ou financier.",
};

type Niveau = { titre: string; points: string[] };
export const NIVEAUX: Record<'SOCIÉTÉ SEULE' | 'SOCIÉTÉ + VISA' | 'VIP' | 'IMMO', Niveau> = {
  'SOCIÉTÉ SEULE': {
    titre: 'Le niveau Société seule comprend',
    points: [
      'Le choix de ta freezone et de ton activité',
      "Ton dossier de société, jusqu'à la remise de ta licence, à distance",
      'Tes obligations de chaque année, expliquées clairement : renouvellement de la licence, impôt sur les sociétés',
      'Un suivi sur WhatsApp à chaque étape',
    ],
  },
  'SOCIÉTÉ + VISA': {
    titre: 'Le niveau Société + visa comprend',
    points: [
      'Tout le niveau Société seule : freezone, activité et licence',
      'Ton visa de résident : permis d\'entrée, visite médicale et Emirates ID (quelques jours sur place suffisent)',
      'Ton dossier bancaire préparé et présenté à deux banques',
      "La mise en relation avec un comptable pour l'impôt sur les sociétés",
    ],
  },
  VIP: {
    titre: "L'accompagnement complet (VIP) comprend",
    points: [
      'Tout le niveau Société + visa',
      'Les visas de ta famille et leurs Emirates ID',
      "Si tu viens vivre ici : la recherche de ton logement avec DRN, l'école et l'assurance santé",
      'Ton accueil à l\'aéroport et un appel par semaine pendant tes 3 premiers mois',
      'Un rappel prioritaire sous 24 h, puis un suivi personnel à chaque étape',
    ],
  },
  IMMO: {
    titre: 'Mon accompagnement immobilier comprend',
    points: [
      "Une sélection de biens adaptée à ton projet, avec l'agence DRN Real Estate",
      "Tous les frais d'achat détaillés à part, avant toute décision",
      'Les visites, sur place ou à distance',
      'La mise en relation avec notaires, avocats et banques',
      'La mise en location et le suivi de ton bien avec DRN, si tu le souhaites',
    ],
  },
};

const FISCALITE = "Si tu continues à vivre dans ton pays, ta fiscalité et celle de ta société se vérifient avec ton conseiller fiscal. Je peux te mettre en relation avec des experts qui connaissent les deux systèmes.";

type ModeleProfil = { objet: string; intro: string[]; apres: string[]; bouton: string; lien: 'CALENDLY' | 'CALENDLY_VIP' };
export const PROFILS: Record<Profil, ModeleProfil> = {
  VIP: {
    objet: '{prenom}, ton projet à Dubaï : je te rappelle sous 24 h',
    intro: [
      'Bonjour {prenom},',
      "Merci pour ta demande. Ton projet mérite qu'on s'en occupe vite et bien : je te rappelle personnellement sous 24 h.",
      'Si tu préfères choisir ton créneau dès maintenant, tu peux réserver ton appel prioritaire juste en dessous.',
    ],
    apres: ["Pendant cet appel, on valide ensemble ton activité, ta freezone, ton calendrier et, si tu viens vivre ici, l'organisation de ta vie sur place."],
    bouton: 'Réserver mon appel prioritaire',
    lien: 'CALENDLY_VIP',
  },
  'SOCIÉTÉ + VISA': {
    objet: '{prenom}, ton devis pour ta société et ton visa à Dubaï',
    intro: [
      'Bonjour {prenom},',
      "Merci pour ta demande ! Créer ta société et obtenir ton visa de résident, que tu vives à Dubaï ou non : c'est exactement ce que couvre le niveau Société + visa.",
      "Voici ce qu'il comprend, d'après ce que tu m'as indiqué.",
    ],
    apres: [FISCALITE, 'Choisis ton créneau de 30 minutes : on regarde ensemble ton activité, ta freezone et ton calendrier.'],
    bouton: 'Réserver mon appel',
    lien: 'CALENDLY',
  },
  'SOCIÉTÉ SEULE': {
    objet: '{prenom}, ton devis pour créer ta société à Dubaï',
    intro: [
      'Bonjour {prenom},',
      "Merci pour ta demande ! Tu veux aller à l'essentiel : créer ta société, même à distance, simplement et sans erreur. C'est ce que couvre le niveau Société seule.",
    ],
    apres: [FISCALITE, 'Choisis ton créneau de 30 minutes : on valide ton activité, ta freezone et les prochaines étapes.'],
    bouton: 'Réserver mon appel',
    lien: 'CALENDLY',
  },
  IMMO: {
    objet: '{prenom}, ton projet immobilier à Dubaï',
    intro: [
      'Bonjour {prenom},',
      "Merci pour ta demande ! Acheter à Dubaï, c'est d'abord savoir où acheter, comment acheter et qui avoir à tes côtés. Avec l'agence DRN Real Estate, je te présente des biens adaptés à ton projet.",
      'Aucune promesse de rendement : on regarde ensemble les faits, les frais et les risques de chaque bien. Ta fiscalité dépend de ton pays de résidence : vérifie-la avec ton conseiller.',
    ],
    apres: ['Choisis ton créneau de 30 minutes : on parle de ton budget, du quartier qui te correspond et de ton calendrier.'],
    bouton: 'Réserver mon appel',
    lien: 'CALENDLY',
  },
  'À NOURRIR': {
    objet: '{prenom}, ton guide pour créer ta société à Dubaï (5 étapes)',
    intro: [
      'Bonjour {prenom},',
      "Merci pour ta demande ! Tu te renseignes, et c'est la meilleure façon de commencer. Voici le guide que j'envoie aux personnes qui préparent leur projet : les 5 grandes étapes et la checklist des documents.",
    ],
    apres: ['Quand tu te sens prêt·e, réserve un appel de 30 minutes : on fait le point sur ton projet, sans engagement.'],
    bouton: 'Réserver mon appel',
    lien: 'CALENDLY',
  },
};

export const GUIDE = {
  titre: 'Les 5 étapes pour créer ta société à Dubaï',
  etapes: [
    ['Choisir ton activité et ta freezone', "L'activité inscrite sur ta licence détermine la freezone, le budget et ce que tu as le droit de faire."],
    ['Créer ta société', 'Dépôt du dossier, réservation du nom, puis remise de la licence. Tout cela peut se faire à distance, que tu vives à Dubaï ou non.'],
    ['Obtenir ton visa de résident, si tu le souhaites', "Il n'est pas obligatoire pour avoir ta société, mais il facilite beaucoup l'ouverture du compte bancaire. Quelques jours sur place suffisent pour la visite médicale et l'Emirates ID."],
    ['Ouvrir le compte bancaire de ta société', "Chaque banque a ses exigences, plus strictes si tu n'es pas résident. Un dossier bien préparé (activité, origine des fonds, justificatifs) fait toute la différence."],
    ['Respecter tes obligations de chaque année', 'Renouvellement de la licence, inscription et déclaration à l\'impôt sur les sociétés. Ta fiscalité personnelle dépend de ton pays de résidence : vérifie-la avec ton conseiller.'],
  ] as [string, string][],
  checklistTitre: 'La checklist des documents',
  checklist: [
    'Ton passeport, valable encore au moins 6 mois',
    "Une photo d'identité récente sur fond blanc",
    'Un justificatif de domicile actuel',
    'Une courte présentation de ton activité (quelques lignes suffisent)',
    "Tes relevés bancaires récents, pour l'ouverture du compte",
    "Si ta famille a aussi besoin d'un visa : ton acte de mariage et les actes de naissance des enfants, légalisés et traduits (je t'explique la démarche)",
  ],
};

// Relance à 48 h : modèle à coller dans Brevo (scénario), {{ contact.PRENOM }} est rempli par Brevo
export const RELANCE = {
  objet: '{prenom}, on en parle ?',
  paragraphes: [
    'Bonjour {prenom},',
    "Il y a deux jours, tu m'as envoyé ta demande de devis pour ton projet à Dubaï. As-tu pu lire mon e-mail ?",
    "Ton devis chiffré se présente pendant un appel de 30 minutes : c'est le moment de poser toutes tes questions, même petites.",
    "Si tu as déjà réservé ton appel, ne tiens pas compte de ce message. Et si ce n'est pas le bon moment, réponds simplement « plus tard » : je ne t'écrirai plus à ce sujet.",
  ],
  bouton: 'Réserver mon appel',
};

// ---------------------------------------------------------------------
// Mise en page (tableaux + styles en ligne : lisible dans Gmail, Outlook, Apple Mail)
// ---------------------------------------------------------------------
export function esc(s: unknown): string {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));
}
const remplir = (txt: string, prenom: string) => txt.replace(/\{prenom\}/g, prenom);

const P = (txt: string) => '<p style="margin:0 0 16px;font:16px/1.65 Helvetica,Arial,sans-serif;color:#3a2a3d">' + txt + '</p>';
const H = (txt: string) => '<p style="margin:28px 0 12px;font:600 11px/1.3 Helvetica,Arial,sans-serif;letter-spacing:2px;text-transform:uppercase;color:#8A6A2E">' + esc(txt) + '</p>';
const liste = (items: string[]) => '<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%">' + items.map((i) =>
  '<tr><td style="width:22px;vertical-align:top;padding:7px 0;color:#C9A96E">—</td><td style="padding:7px 0;font:15px/1.55 Helvetica,Arial,sans-serif;color:#3a2a3d">' + esc(i) + '</td></tr>').join('') + '</table>';
const bouton = (txt: string, url: string, plein: boolean) => '<a href="' + esc(url) + '" style="display:inline-block;margin:6px 8px 6px 0;padding:15px 26px;font:600 12px/1 Helvetica,Arial,sans-serif;letter-spacing:2px;text-transform:uppercase;text-decoration:none;' +
  (plein ? 'background:#C9A96E;color:#260029' : 'border:1px solid #C9A96E;color:#260029') + '">' + esc(txt) + '</a>';
const signature = () => '<p style="margin:0;font:16px/1.6 Helvetica,Arial,sans-serif;color:#3a2a3d">' +
  COMMUN.signature.map((l, i) => i === 1 ? '<b style="font:italic 22px Georgia,serif;color:#260029">' + esc(l) + '</b>' : esc(l)).join('<br>') + '</p>';

export function enveloppe(corps: string): string {
  return '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;background:#F6F0E6">' +
    '<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;background:#F6F0E6"><tr><td align="center" style="padding:28px 12px">' +
    '<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff">' +
    '<tr><td style="background:#260029;padding:26px 32px"><img src="' + LIENS.LOGO + '" width="64" alt="M&amp;B by Reign" style="display:block;border:0"></td></tr>' +
    '<tr><td style="padding:34px 32px 30px">' + corps + '</td></tr>' +
    '<tr><td style="background:#1a001c;padding:22px 32px;font:12px/1.6 Helvetica,Arial,sans-serif;color:#a996ae">' +
    'M&amp;B by Reign FZCO · Dubaï · en partenariat avec DRN Real Estate<br>' +
    '<a href="' + LIENS.SITE + '" style="color:#C9A96E">reign-invest.com</a> · <a href="' + LIENS.INSTAGRAM + '" style="color:#C9A96E">Instagram</a><br><br>' +
    esc(COMMUN.piedDePage) + '</td></tr></table></td></tr></table></body></html>';
}

function recapHtml(d: Demande): string {
  return '<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-top:1px solid #E4D9C6">' + recap(d).map((l) =>
    '<tr><td style="padding:9px 12px 9px 0;border-bottom:1px solid #E4D9C6;font:13px/1.4 Helvetica,Arial,sans-serif;color:#8A6A2E;width:42%">' + esc(l[0]) +
    '</td><td style="padding:9px 0;border-bottom:1px solid #E4D9C6;font:14px/1.4 Helvetica,Arial,sans-serif;color:#260029">' + esc(l[1]) + '</td></tr>').join('') + '</table>';
}

// Niveau présenté dans l'e-mail : celui du profil, ou celui choisi par une personne « À NOURRIR »
function niveauPourEmail(d: Demande, profil: Profil): Niveau | null {
  if (profil !== 'À NOURRIR') return NIVEAUX[profil];
  const k = ({ bases: 'SOCIÉTÉ SEULE', essentiel: 'SOCIÉTÉ + VISA', 'a-z': 'VIP' } as const)[d.niveau as 'bases' | 'essentiel' | 'a-z'];
  return k ? NIVEAUX[k] : null;
}

export function emailClient(d: Demande, profil: Profil): { objet: string; html: string } {
  const t = PROFILS[profil];
  const prenom = d.prenom;
  let corps = t.intro.map((x) => P(esc(remplir(x, prenom)))).join('');
  if (profil === 'À NOURRIR') {
    corps += H(GUIDE.titre);
    corps += '<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%">' + GUIDE.etapes.map((e, i) =>
      '<tr><td style="width:40px;vertical-align:top;padding:9px 0;font:22px/1 Georgia,serif;color:#C9A96E">' + (i + 1) + '</td><td style="padding:9px 0;font:15px/1.55 Helvetica,Arial,sans-serif;color:#3a2a3d"><b style="color:#260029">' + esc(e[0]) + '</b><br>' + esc(e[1]) + '</td></tr>').join('') + '</table>';
    corps += H(GUIDE.checklistTitre) + liste(GUIDE.checklist);
  }
  corps += H(COMMUN.recapTitre) + recapHtml(d);
  const niv = niveauPourEmail(d, profil);
  if (niv) corps += H(niv.titre) + liste(niv.points);
  corps += '<p style="margin:26px 0 18px;padding:16px 18px;border-left:2px solid #C9A96E;background:#FBF8F2;font:15px/1.6 Helvetica,Arial,sans-serif;color:#260029">' + esc(COMMUN.phraseDevis) + '</p>';
  corps += t.apres.map((x) => P(esc(remplir(x, prenom)))).join('');
  const wa = 'https://wa.me/' + LIENS.WHATSAPP + '?text=' + encodeURIComponent('Bonjour Imène, je suis ' + prenom + ". J'ai reçu ton e-mail au sujet de mon projet.");
  corps += '<div style="margin:8px 0 26px">' + bouton(t.bouton, LIENS[t.lien], true) + bouton('WhatsApp', wa, false) + '</div>';
  corps += signature();
  return { objet: remplir(t.objet, prenom), html: enveloppe(corps) };
}

// Modèle de relance pour Brevo (le prénom est rempli par Brevo au moment de l'envoi)
export function emailRelanceBrevo(): { objet: string; html: string } {
  const prenom = '{{ contact.PRENOM }}';
  const corps = RELANCE.paragraphes.map((x) => P(esc(remplir(x, '\u0000')).replace(/\u0000/g, prenom))).join('') +
    '<div style="margin:8px 0 26px">' + bouton(RELANCE.bouton, LIENS.CALENDLY, true) +
    bouton('WhatsApp', 'https://wa.me/' + LIENS.WHATSAPP + '?text=' + encodeURIComponent('Bonjour Imène, je reviens vers toi au sujet de ma demande de devis.'), false) + '</div>' + signature();
  return { objet: remplir(RELANCE.objet, prenom), html: enveloppe(corps) };
}

// Alerte envoyée à Imène pour chaque demande (objet « CHAUD » en tête quand il faut rappeler sous 24 h)
export function emailAlerte(d: Demande, profil: Profil, score: Score, tags: string, etatClient: string): { objet: string; html: string } {
  const chiffres = d.whatsapp.replace(/\D/g, '');
  const wa = 'https://wa.me/' + chiffres + '?text=' + encodeURIComponent('Bonjour ' + d.prenom + ", c'est Imène de M&B by Reign. Merci pour ta demande de devis !");
  const infos: [string, string][] = ([
    ['Profil', profil + (tags ? ' · ' + tags : '')], ['Score', score], ['Prénom', d.prenom], ['E-mail', d.email], ['WhatsApp', d.whatsapp],
    ...recap(d),
    ['Source', [d.utm_source, d.utm_medium, d.utm_campaign, d.utm_content].filter(Boolean).join(' / ') || '(directe)'],
    ['Page', d.page], ['E-mail au client', etatClient],
  ] as [string, string][]).filter((l) => l[1]);
  const couleur = score === 'CHAUD' ? '#B3261E' : score === 'TIÈDE' ? '#C77700' : '#6b5a6e';
  const html = '<div style="font:15px/1.5 Helvetica,Arial,sans-serif;color:#260029">' +
    (score === 'CHAUD' ? '<p style="margin:0 0 12px;padding:10px 14px;background:#FBE9E7;color:#B3261E;font-weight:bold">Prospect CHAUD : à rappeler sous 24 h.</p>' : '') +
    '<p style="font:22px Georgia,serif;margin:0 0 14px">Nouvelle demande : ' + esc(d.prenom) + ' · <b>' + esc(profil) + '</b> · <span style="color:' + couleur + '">' + esc(score) + '</span></p>' +
    '<p><a href="' + esc(wa) + '" style="display:inline-block;background:#C9A96E;color:#260029;padding:12px 18px;text-decoration:none;font-weight:bold">Écrire sur WhatsApp</a> ' +
    '<a href="mailto:' + esc(d.email) + '" style="display:inline-block;border:1px solid #C9A96E;color:#260029;padding:12px 18px;text-decoration:none">Répondre par e-mail</a> ' +
    '<a href="https://app.brevo.com/" style="display:inline-block;border:1px solid #C9A96E;color:#260029;padding:12px 18px;text-decoration:none">Ouvrir Brevo</a></p>' +
    '<table cellpadding="6" style="border-collapse:collapse">' + infos.map((l) => '<tr><td style="color:#8A6A2E;border-bottom:1px solid #eee">' + esc(l[0]) + '</td><td style="border-bottom:1px solid #eee">' + esc(l[1]) + '</td></tr>').join('') + '</table></div>';
  const objet = (score === 'CHAUD' ? '🔥 CHAUD · ' : '') + '[Lead ' + profil + '] ' + d.prenom + ' · ' + (d.projet_label || '') + ' · ' + (d.pays || '');
  return { objet, html };
}

export function texteBrut(html: string): string {
  return html.replace(/<br\s*\/?>/g, '\n').replace(/<\/(p|tr|table|div)>/g, '\n').replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\n{3,}/g, '\n\n').trim();
}
