/* =====================================================================
   M&B by Reign — connexion à Systeme.io (côté serveur uniquement)
   API publique : https://developer.systeme.io/reference
   La clé est lue dans la variable d'environnement SYSTEME_API_KEY :
   elle n'est jamais envoyée au navigateur ni écrite dans le code.
   ===================================================================== */

const BASE = () => (process.env.SYSTEME_API_URL || 'https://api.systeme.io/api').replace(/\/$/, '');

// Champs personnalisés créés automatiquement dans Systeme.io (Contacts > Champs) s'ils n'existent pas.
// first_name et phone_number sont des champs standards de Systeme.io.
export const CHAMPS_PERSO: [string, string][] = [
  ['mb_projet', 'Projet'], ['mb_vivre_dubai', 'Vivre à Dubaï'], ['mb_situation', 'Situation'], ['mb_activite', 'Activité'],
  ['mb_visas', 'Visas'], ['mb_delai', 'Délai'], ['mb_budget', 'Budget'], ['mb_niveau', 'Niveau souhaité'], ['mb_pays', 'Pays de résidence'],
  ['mb_profil', 'Profil'], ['mb_score', 'Score'], ['mb_tags', 'Étiquettes'], ['mb_source', 'Source (UTM)'], ['mb_page', 'Page du formulaire'],
  ['mb_date_demande', 'Date de la demande'], ['mb_consentement', 'Consentement'],
  ['mb_guide_source', 'Guide immo : source'], ['mb_guide_date', 'Guide immo : date'],
];
const STANDARDS = new Set(['first_name', 'phone_number']);

export class ErreurSysteme extends Error {
  constructor(public statut: number, public etape: string, public detail: string) {
    super('Systeme.io ' + etape + ' : ' + statut + ' ' + detail.slice(0, 300));
  }
}

async function api<T = unknown>(etape: string, methode: string, chemin: string, corps?: unknown, type = 'application/json'): Promise<T> {
  const r = await fetch(BASE() + chemin, {
    method: methode,
    headers: { 'X-API-Key': process.env.SYSTEME_API_KEY || '', accept: 'application/json', ...(corps ? { 'content-type': type } : {}) },
    body: corps ? JSON.stringify(corps) : undefined,
    signal: AbortSignal.timeout(9000),
    cache: 'no-store',
  });
  const texte = await r.text();
  if (!r.ok) throw new ErreurSysteme(r.status, etape, texte);
  try { return (texte ? JSON.parse(texte) : {}) as T; } catch { return {} as T; }
}

// ---------------------------------------------------------------------
// Préparation (une fois par démarrage du serveur) : champs personnalisés et tags
// ---------------------------------------------------------------------
let champsPrets: Promise<Set<string>> | null = null;
function preparerChamps(): Promise<Set<string>> {
  if (!champsPrets) champsPrets = (async () => {
    const connus = new Set(STANDARDS);
    try {
      const { items = [] } = await api<{ items?: { slug: string }[] }>('lecture des champs', 'GET', '/contact_fields?limit=100');
      items.forEach((c) => connus.add(c.slug));
    } catch (e) {
      // Lecture impossible : on n'utilise que les champs standards plutôt que de créer des doublons
      console.error('[lead]', (e as Error).message);
      return connus;
    }
    for (const [slug, fieldName] of CHAMPS_PERSO) {
      if (connus.has(slug)) continue;
      try { await api('création du champ ' + slug, 'POST', '/contact_fields', { fieldName, slug }); connus.add(slug); }
      catch (e) { console.error('[lead]', (e as Error).message); }
    }
    return connus;
  })().catch((e) => { champsPrets = null; throw e; });
  return champsPrets;
}

const tags = new Map<string, Promise<number>>();

/** IDs fixes sur Vercel si le forfait Systeme.io ne permet plus de créer des tags via l'API. */
const TAG_ID_ENV: Record<string, string> = {
  'devis-dubai': 'SYSTEME_TAG_DEVIS_ID',
  'guide-immo': 'SYSTEME_TAG_GUIDE_ID',
};

/** Liste les tags (limit API : 10–100, pagination si besoin). */
async function listerTags(): Promise<{ id: number; name: string }[]> {
  const parId = new Map<number, { id: number; name: string }>();
  for (let page = 1; page <= 20; page++) {
    const chemin = page === 1 ? '/tags?limit=100' : `/tags?limit=100&page=${page}`;
    let items: { id: number; name: string }[];
    try {
      ({ items = [] } = await api<{ items?: { id: number; name: string }[] }>('liste des tags', 'GET', chemin));
    } catch (e) {
      if (page === 1) throw e;
      break;
    }
    items.forEach((t) => parId.set(t.id, t));
    if (items.length < 100) break;
  }
  return [...parId.values()];
}

function idDuTag(nom: string): Promise<number> {
  if (!tags.has(nom)) tags.set(nom, (async () => {
    const varEnv = TAG_ID_ENV[nom];
    if (varEnv) {
      const brut = (process.env[varEnv] || '').trim();
      const id = parseInt(brut, 10);
      if (id > 0) return id;
    }
    const existant = (await listerTags()).find((x) => x.name === nom);
    if (existant) return existant.id;
    // Pas de POST /tags : certains forfaits renvoient 422 « upgrade your plan to create more tags ».
    throw new ErreurSysteme(
      422,
      'tag introuvable',
      `Tag « ${nom} » absent de Systeme.io. Crée-le dans Contacts > Tags (ou supprime d'anciens tags si la limite est atteinte), ou définis ${varEnv || 'SYSTEME_TAG_*_ID'} sur Vercel avec l'ID numérique du tag.`,
    );
  })().catch((e) => { tags.delete(nom); throw e; }));
  return tags.get(nom) as Promise<number>;
}

// ---------------------------------------------------------------------
// Contact + tag
// ---------------------------------------------------------------------
type Champ = { slug: string; value: string };

export async function enregistrerContact(email: string, valeurs: Record<string, string>, nomDuTag: string): Promise<{ contactId: number; champsIgnores: boolean }> {
  const [connus, tagId] = await Promise.all([preparerChamps(), idDuTag(nomDuTag)]);
  const tous: Champ[] = Object.entries(valeurs).filter(([k, v]) => v !== '' && connus.has(k)).map(([slug, value]) => ({ slug, value: value.slice(0, 250) }));
  const essais: Champ[][] = [tous, tous.filter((c) => STANDARDS.has(c.slug)), []];

  const { items = [] } = await api<{ items?: { id: number }[] }>('recherche du contact', 'GET', '/contacts?email=' + encodeURIComponent(email));
  let contactId = items[0]?.id;
  let champsIgnores = false;

  // Un champ refusé ne doit pas faire perdre le prospect : on réessaie avec moins de champs
  for (let i = 0; i < essais.length; i++) {
    try {
      if (contactId) {
        if (essais[i].length) await api('mise à jour du contact', 'PATCH', '/contacts/' + contactId, { fields: essais[i] }, 'application/merge-patch+json');
      } else {
        contactId = (await api<{ id: number }>('création du contact', 'POST', '/contacts', { email, locale: 'fr', ...(essais[i].length ? { fields: essais[i] } : {}) })).id;
      }
      champsIgnores = i > 0;
      break;
    } catch (e) {
      if (!(e instanceof ErreurSysteme) || (e.statut !== 400 && e.statut !== 422) || i === essais.length - 1) throw e;
      console.error('[lead]', e.message, '→ nouvel essai avec moins de champs');
    }
  }
  if (!contactId) throw new ErreurSysteme(0, 'création du contact', 'aucun identifiant renvoyé');

  try {
    await api('ajout du tag ' + nomDuTag, 'POST', '/contacts/' + contactId + '/tags', { tagId });
  } catch (e) {
    // 422 : le tag est sans doute déjà sur ce contact (demande renvoyée) : ce n'est pas une erreur
    if (!(e instanceof ErreurSysteme) || e.statut !== 422) throw e;
  }
  return { contactId, champsIgnores };
}
