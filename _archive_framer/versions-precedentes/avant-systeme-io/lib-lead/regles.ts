/* =====================================================================
   M&B by Reign — règles des demandes de devis (côté serveur)
   Profil, score et nettoyage des réponses du formulaire.
   Les mêmes règles sont recopiées dans public/commun/devis.js
   (seulement pour l'aperçu en mode test).
   ===================================================================== */

export type Profil = 'VIP' | 'SOCIÉTÉ + VISA' | 'SOCIÉTÉ SEULE' | 'IMMO' | 'À NOURRIR';
export type Score = 'CHAUD' | 'TIÈDE' | 'FROID';

export interface Demande {
  projet: string; projet_label: string;
  residence: string; residence_label: string;
  situation: string; situation_label: string;
  activite: string;
  visas_label: string; nb_visas: number; conjoint: number; enfants: number;
  quand: string; quand_label: string;
  budget: string; budget_label: string;
  niveau: string; niveau_label: string;
  pays: string;
  prenom: string; email: string; whatsapp: string;
  consentement: string; page: string;
  utm_source: string; utm_medium: string; utm_campaign: string; utm_content: string; utm_term: string;
  referrer: string; landing: string;
  hp: string; duree_s: number;
}

// Règle VIP « famille avec 2 visas ou plus » (toi compris·e). Imène peut passer à 3.
export const VIP_MIN_VISAS_FAMILLE = 2;

const TEXTES = ['projet', 'projet_label', 'residence', 'residence_label', 'situation', 'situation_label', 'activite', 'visas_label',
  'quand', 'quand_label', 'budget', 'budget_label', 'niveau', 'niveau_label', 'pays', 'prenom', 'email', 'whatsapp', 'consentement',
  'page', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'referrer', 'landing', 'hp'] as const;
const NOMBRES = ['nb_visas', 'conjoint', 'enfants', 'duree_s'] as const;

export function nettoyer(brut: Record<string, unknown>): Demande {
  const t = (v: unknown, max: number) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
  const d = {} as Record<string, string | number>;
  TEXTES.forEach((k) => { d[k] = t(brut[k], k === 'referrer' ? 300 : 200); });
  NOMBRES.forEach((k) => { d[k] = Math.max(0, Math.min(999, parseInt(String(brut[k]), 10) || 0)); });
  d.email = String(d.email).toLowerCase();
  return d as unknown as Demande;
}

export function verifier(d: Demande): { ok: true } | { ok: false; message: string } {
  if (d.prenom.length < 2) return { ok: false, message: 'Indique ton prénom.' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) return { ok: false, message: 'Vérifie ton adresse e-mail.' };
  if (d.whatsapp.replace(/\D/g, '').length < 8) return { ok: false, message: 'Indique ton numéro WhatsApp avec l\'indicatif.' };
  if (!/^Oui/.test(d.consentement)) return { ok: false, message: 'Coche la case pour que je puisse te recontacter.' };
  if (!d.projet) return { ok: false, message: 'Une réponse manque. Recharge la page et recommence.' };
  return { ok: true };
}

// Robot probable : piège rempli, ou formulaire de 10 questions rempli en moins de 4 secondes
export function estRobot(d: Demande): boolean {
  return Boolean(d.hp) || (d.duree_s > 0 && d.duree_s < 4);
}

export function calculerProfil(d: Demande): Profil {
  if (d.projet === 'immo') return 'IMMO';
  const famille = (d.conjoint || 0) + (d.enfants || 0);
  if (d.budget === 'plus-40k' || d.niveau === 'a-z' || (famille > 0 && d.nb_visas >= VIP_MIN_VISAS_FAMILLE)) return 'VIP';
  if (d.quand === 'renseigne' || d.quand === '3-6-mois') return 'À NOURRIR';
  if (d.budget === 'moins-15k' || d.niveau === 'bases') return 'SOCIÉTÉ SEULE';
  return 'SOCIÉTÉ + VISA';
}

// CHAUD = projet dans moins de 3 mois ET (budget d'au moins 15 000 € OU profil VIP).
// Pour l'immobilier (pas de question budget), un achat prévu dans moins de 3 mois compte comme CHAUD.
export function calculerScore(d: Demande, profil: Profil): Score {
  const bientot = d.quand === 'moins-1-mois' || d.quand === '1-3-mois';
  const budgetOk = ['15-25k', '25-40k', 'plus-40k'].includes(d.budget);
  if (bientot && (budgetOk || profil === 'VIP' || profil === 'IMMO')) return 'CHAUD';
  if (d.quand === 'renseigne') return 'FROID';
  return 'TIÈDE';
}

export function calculerTags(d: Demande): string {
  return [d.projet === 'immo' || d.projet === 'les-deux' ? 'IMMO' : '', d.residence === 'non' ? 'À DISTANCE' : ''].filter(Boolean).join(' · ');
}

// Nom de la liste Brevo de chaque profil (créée automatiquement si elle n'existe pas)
export const LISTES: Record<Profil, string> = {
  'VIP': 'Site · VIP',
  'SOCIÉTÉ + VISA': 'Site · Société + visa',
  'SOCIÉTÉ SEULE': 'Site · Société seule',
  'IMMO': 'Site · Immo',
  'À NOURRIR': 'Site · À nourrir',
};

// Le récapitulatif des réponses (e-mails, alerte)
export function recap(d: Demande): [string, string][] {
  return ([
    ['Projet', d.projet_label], ['Vivre à Dubaï', d.residence_label], ['Situation', d.situation_label], ['Activité', d.activite],
    ['Visas', d.visas_label], ['Calendrier', d.quand_label], ['Budget', d.budget_label], ['Accompagnement souhaité', d.niveau_label],
    ['Pays de résidence', d.pays],
  ] as [string, string][]).filter((l) => l[1]);
}
