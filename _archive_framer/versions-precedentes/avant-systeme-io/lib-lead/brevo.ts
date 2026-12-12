/* =====================================================================
   M&B by Reign — connexion à Brevo (côté serveur uniquement)
   La clé est lue dans la variable d'environnement BREVO_API_KEY :
   elle n'est jamais envoyée au navigateur ni écrite dans le code.
   ===================================================================== */
import { LISTES, type Demande, type Profil, type Score } from './regles';

const BASE = () => (process.env.BREVO_API_URL || 'https://api.brevo.com/v3').replace(/\/$/, '');
const DOSSIER = 'Site reign-invest';

// Attributs créés automatiquement dans Brevo (Contacts > Paramètres > Attributs) s'ils n'existent pas
export const ATTRIBUTS: [string, 'text' | 'float' | 'date' | 'boolean'][] = [
  ['PRENOM', 'text'], ['TEL_WHATSAPP', 'text'], ['PAYS', 'text'], ['PROJET', 'text'], ['VIVRE_DUBAI', 'text'],
  ['SITUATION', 'text'], ['ACTIVITE', 'text'], ['VISAS', 'text'], ['NB_VISAS', 'float'], ['DELAI', 'text'],
  ['BUDGET', 'text'], ['NIVEAU', 'text'], ['PROFIL', 'text'], ['SCORE', 'text'], ['TAGS', 'text'],
  ['RDV_PRIS', 'boolean'], ['DATE_DEMANDE', 'date'],
  ['UTM_SOURCE', 'text'], ['UTM_MEDIUM', 'text'], ['UTM_CAMPAIGN', 'text'], ['UTM_CONTENT', 'text'], ['UTM_TERM', 'text'],
  ['PAGE_ORIGINE', 'text'], ['PROVENANCE', 'text'], ['CONSENTEMENT', 'text'],
];

export class ErreurBrevo extends Error {
  constructor(public statut: number, public etape: string, public detail: string) {
    super('Brevo ' + etape + ' : ' + statut + ' ' + detail.slice(0, 300));
  }
}

async function api<T = unknown>(etape: string, methode: string, chemin: string, corps?: unknown): Promise<{ statut: number; data: T }> {
  const r = await fetch(BASE() + chemin, {
    method: methode,
    headers: { 'api-key': process.env.BREVO_API_KEY || '', accept: 'application/json', ...(corps ? { 'content-type': 'application/json' } : {}) },
    body: corps ? JSON.stringify(corps) : undefined,
    signal: AbortSignal.timeout(9000),
    cache: 'no-store',
  });
  const texte = await r.text();
  if (!r.ok) throw new ErreurBrevo(r.status, etape, texte);
  let data = {} as T;
  try { if (texte) data = JSON.parse(texte) as T; } catch { /* réponse vide */ }
  return { statut: r.status, data };
}

// ---------------------------------------------------------------------
// Préparation (une fois par démarrage du serveur) : attributs, dossier et listes
// ---------------------------------------------------------------------
type Preparation = { attributs: Set<string>; listes: Record<Profil, number> };
let enCours: Promise<Preparation> | null = null;

export function preparer(): Promise<Preparation> {
  if (!enCours) enCours = faireLaPreparation().catch((e) => { enCours = null; throw e; });
  return enCours;
}

async function faireLaPreparation(): Promise<Preparation> {
  const { data: a } = await api<{ attributes?: { name: string; category: string }[] }>('lecture des attributs', 'GET', '/contacts/attributes');
  const existants = new Set((a.attributes || []).map((x) => x.name.toUpperCase()));
  for (const [nom, type] of ATTRIBUTS) {
    if (existants.has(nom)) continue;
    try {
      await api('création de l\'attribut ' + nom, 'POST', '/contacts/attributes/normal/' + nom, { type });
      existants.add(nom);
    } catch (e) { console.error('[lead]', (e as Error).message); }
  }

  // Dossier « Site reign-invest »
  let dossierId: number | undefined;
  for (let offset = 0; offset < 500 && dossierId === undefined; offset += 50) {
    const { data } = await api<{ folders?: { id: number; name: string }[] }>('lecture des dossiers', 'GET', '/contacts/folders?limit=50&offset=' + offset);
    const f = (data.folders || []).find((x) => x.name === DOSSIER);
    if (f) dossierId = f.id;
    if (!data.folders || data.folders.length < 50) break;
  }
  if (dossierId === undefined) dossierId = (await api<{ id: number }>('création du dossier', 'POST', '/contacts/folders', { name: DOSSIER })).data.id;

  // Une liste par profil
  const parNom = new Map<string, number>();
  for (let offset = 0; offset < 1000; offset += 50) {
    const { data } = await api<{ lists?: { id: number; name: string }[] }>('lecture des listes', 'GET', '/contacts/lists?limit=50&offset=' + offset);
    (data.lists || []).forEach((l) => parNom.set(l.name, l.id));
    if (!data.lists || data.lists.length < 50) break;
  }
  const listes = {} as Record<Profil, number>;
  for (const profil of Object.keys(LISTES) as Profil[]) {
    const nom = LISTES[profil];
    listes[profil] = parNom.get(nom) ?? (await api<{ id: number }>('création de la liste ' + nom, 'POST', '/contacts/lists', { name: nom, folderId: dossierId })).data.id;
  }
  return { attributs: existants, listes };
}

// ---------------------------------------------------------------------
// Contact, affaire, e-mails
// ---------------------------------------------------------------------
export async function enregistrerContact(d: Demande, profil: Profil, score: Score, tags: string, prep: Preparation): Promise<number | null> {
  const valeurs: Record<string, string | number> = {
    PRENOM: d.prenom, FIRSTNAME: d.prenom, TEL_WHATSAPP: d.whatsapp, PAYS: d.pays, PROJET: d.projet_label, VIVRE_DUBAI: d.residence_label,
    SITUATION: d.situation_label, ACTIVITE: d.activite, VISAS: d.visas_label, NB_VISAS: d.nb_visas, DELAI: d.quand_label,
    BUDGET: d.budget_label, NIVEAU: d.niveau_label, PROFIL: profil, SCORE: score, TAGS: tags,
    DATE_DEMANDE: new Date().toISOString().slice(0, 10),
    UTM_SOURCE: d.utm_source, UTM_MEDIUM: d.utm_medium, UTM_CAMPAIGN: d.utm_campaign, UTM_CONTENT: d.utm_content, UTM_TERM: d.utm_term,
    PAGE_ORIGINE: d.page, PROVENANCE: d.referrer, CONSENTEMENT: d.consentement,
  };
  const attributes: Record<string, string | number> = {};
  Object.entries(valeurs).forEach(([k, v]) => { if (prep.attributs.has(k) && v !== '') attributes[k] = v; });
  const listIds = [prep.listes[profil]];

  let r: { statut: number; data: { id?: number } };
  try {
    r = await api<{ id?: number }>('enregistrement du contact', 'POST', '/contacts', { email: d.email, attributes, listIds, updateEnabled: true });
  } catch (e) {
    if (!(e instanceof ErreurBrevo) || e.statut !== 400) throw e;
    // Un attribut refusé ne doit pas faire perdre le prospect : on réessaie avec le strict minimum
    console.error('[lead]', e.message, '→ nouvel essai sans attributs');
    r = await api<{ id?: number }>('enregistrement du contact (minimum)', 'POST', '/contacts', { email: d.email, listIds, updateEnabled: true });
  }
  if (r.data && r.data.id) return r.data.id;
  try {
    const { data } = await api<{ id?: number }>('lecture du contact', 'GET', '/contacts/' + encodeURIComponent(d.email));
    return data.id ?? null;
  } catch { return null; }
}

// Une affaire dans le pipeline « Affaires » (étape d'arrivée : la première, à nommer « Nouveau » dans Brevo)
export async function creerAffaire(contactId: number, d: Demande, profil: Profil, score: Score): Promise<void> {
  await api('création de l\'affaire', 'POST', '/crm/deals', {
    name: d.prenom + ' · ' + profil + (score === 'CHAUD' ? ' · CHAUD' : ''),
    linkedContactsIds: [contactId],
  });
}

export async function envoyerEmail(o: { a: string; nom?: string; objet: string; html: string; texte: string; repondreA?: string; tags: string[] }): Promise<void> {
  const expediteur = process.env.BREVO_EXPEDITEUR_EMAIL;
  if (!expediteur) throw new Error('BREVO_EXPEDITEUR_EMAIL manquant');
  await api('envoi de l\'e-mail « ' + o.tags.join(', ') + ' »', 'POST', '/smtp/email', {
    sender: { email: expediteur, name: process.env.BREVO_EXPEDITEUR_NOM || 'Imène Reign · M&B by Reign' },
    to: [{ email: o.a, ...(o.nom ? { name: o.nom } : {}) }],
    ...(o.repondreA ? { replyTo: { email: o.repondreA } } : {}),
    subject: o.objet,
    htmlContent: o.html,
    textContent: o.texte,
    tags: o.tags,
  });
}
