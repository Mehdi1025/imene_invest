/* =====================================================================
   POST /api/lead — reçoit les formulaires du site et les envoie dans
   Systeme.io (fonction serveur Vercel).
     • formulaire « devis »      (accueil et page immobilier) → tag « devis-dubai »
     • formulaire « guide-immo » (page immobilier)            → tag « guide-immo »
   Les e-mails (devis, guide, relances) partent ensuite des automatisations
   de Systeme.io, déclenchées par l'ajout du tag.

   Variables d'environnement (Vercel > Settings > Environment Variables) :
     SYSTEME_API_KEY       la clé API publique Systeme.io (secrète). Absente = MODE TEST : rien n'est envoyé.
     SYSTEME_TAG_DEVIS_ID  facultatif : ID numérique du tag « devis-dubai » si création auto impossible (limite forfait).
     SYSTEME_TAG_GUIDE_ID  facultatif : ID numérique du tag « guide-immo ».
     SHEET_WEBHOOK_URL     facultatif : copie de secours des devis vers le Google Apps Script (…/exec)
   ===================================================================== */
import { NextResponse } from 'next/server';
import { calculerProfil, calculerScore, calculerTags, estRobot, nettoyer, verifier, type Demande } from '@/lib/lead/regles';
import { enregistrerContact } from '@/lib/lead/systeme';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const TAG_DEVIS = 'devis-dubai';
const TAG_GUIDE = 'guide-immo';
const env = (k: string, defaut = '') => (process.env[k] || defaut).trim();

// Origines autorisées : le site, les aperçus Vercel et l'ordinateur en local
function origineOk(req: Request): boolean {
  const o = req.headers.get('origin');
  if (!o) return true; // certains navigateurs n'envoient pas d'origine sur une requête du même site
  try {
    const h = new URL(o).hostname;
    return h === 'reign-invest.com' || h === 'www.reign-invest.com' || h.endsWith('.vercel.app') || h === 'localhost' || h === '127.0.0.1';
  } catch { return false; }
}

// Limites simples (par instance du serveur) : 6 envois / 10 min par adresse IP, et pas deux fois le même formulaire en 15 min
const parIp = new Map<string, number[]>();
const derniers = new Map<string, number>();
function tropDeDemandes(ip: string): boolean {
  const maintenant = Date.now();
  const liste = (parIp.get(ip) || []).filter((t) => maintenant - t < 10 * 60000);
  liste.push(maintenant);
  parIp.set(ip, liste);
  if (parIp.size > 5000) parIp.clear();
  return liste.length > 6;
}
function dejaRecu(cle: string): boolean {
  const maintenant = Date.now();
  const avant = derniers.get(cle);
  derniers.set(cle, maintenant);
  if (derniers.size > 5000) derniers.clear();
  return avant !== undefined && maintenant - avant < 15 * 60000;
}

const json = (corps: object, statut = 200) => NextResponse.json(corps, { status: statut, headers: { 'cache-control': 'no-store' } });
const ERREUR = "L'envoi n'a pas fonctionné. Réessaie dans un instant, ou écris-moi directement sur WhatsApp.";
const source = (d: Demande) => [d.utm_source, d.utm_medium, d.utm_campaign, d.utm_content, d.utm_term].filter(Boolean).join(' / ') || (d.referrer ? 'lien : ' + d.referrer : 'directe');

export async function GET() {
  // État de la configuration, sans aucun secret (utile pour vérifier après la mise en ligne)
  return json({ ok: true, outil: 'systeme.io', mode: env('SYSTEME_API_KEY') ? 'systeme.io' : 'test', tags: [TAG_DEVIS, TAG_GUIDE], copieSheet: Boolean(env('SHEET_WEBHOOK_URL')) });
}

export async function POST(req: Request) {
  if (!origineOk(req)) return json({ ok: false, message: 'Origine refusée.' }, 403);
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'inconnue';
  if (tropDeDemandes(ip)) return json({ ok: false, message: 'Trop de demandes. Réessaie dans quelques minutes, ou écris-moi sur WhatsApp.' }, 429);

  const texte = await req.text();
  if (texte.length > 12000) return json({ ok: false, message: 'Demande trop longue.' }, 413);
  let brut: Record<string, unknown>;
  try { brut = JSON.parse(texte); } catch { return json({ ok: false, message: 'Demande illisible.' }, 400); }

  const guide = brut.formulaire === TAG_GUIDE;
  const d = nettoyer(brut);
  if (estRobot(d)) return json({ ok: true }); // on ignore sans rien dire

  if (guide) {
    if (d.prenom.length < 2) return json({ ok: false, message: 'Indique ton prénom.' }, 400);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) return json({ ok: false, message: 'Vérifie ton adresse e-mail.' }, 400);
    if (!/^Oui/.test(d.consentement)) return json({ ok: false, message: 'Coche la case pour recevoir le guide.' }, 400);
  } else {
    const v = verifier(d);
    if (!v.ok) return json({ ok: false, message: v.message }, 400);
  }

  const profil = guide ? null : calculerProfil(d);
  const score = profil ? calculerScore(d, profil) : null;
  const tag = guide ? TAG_GUIDE : TAG_DEVIS;

  // ---------- MODE TEST : pas de clé Systeme.io, rien ne part ----------
  if (!env('SYSTEME_API_KEY')) {
    console.info('[lead] MODE TEST (aucune clé Systeme.io) :', { formulaire: tag, profil, score, projet: d.projet, quand: d.quand });
    return json({ ok: true, test: true, tag, profil, score });
  }

  if (dejaRecu(tag + ':' + d.email)) return json({ ok: true }); // double clic ou renvoi immédiat : déjà traité

  const valeurs: Record<string, string> = guide
    ? { first_name: d.prenom, mb_guide_source: source(d), mb_guide_date: new Date().toISOString().slice(0, 10), mb_consentement: d.consentement }
    : {
        first_name: d.prenom, phone_number: d.whatsapp, mb_projet: d.projet_label, mb_vivre_dubai: d.residence_label, mb_situation: d.situation_label,
        mb_activite: d.activite, mb_visas: d.visas_label, mb_delai: d.quand_label, mb_budget: d.budget_label, mb_niveau: d.niveau_label,
        mb_pays: d.pays, mb_profil: profil || '', mb_score: score || '', mb_tags: calculerTags(d), mb_source: source(d), mb_page: d.page,
        mb_date_demande: new Date().toISOString().slice(0, 10), mb_consentement: d.consentement,
      };

  const taches: Promise<unknown>[] = [enregistrerContact(d.email, valeurs, tag)];
  const sheet = env('SHEET_WEBHOOK_URL');
  if (sheet && !guide) {
    taches.push(fetch(sheet, { method: 'POST', headers: { 'content-type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ ...d, hp: '' }), signal: AbortSignal.timeout(9000) }));
  }
  const [contact, copie] = await Promise.allSettled(taches);
  if (copie && copie.status === 'rejected') console.error('[lead] copie Sheet :', (copie.reason as Error)?.message || copie.reason);
  if (contact.status === 'rejected') {
    // Les réponses restent dans les journaux Vercel (Logs) pour pouvoir saisir la demande à la main
    console.error('[lead] contact non enregistré :', (contact.reason as Error)?.message || contact.reason, JSON.stringify({ formulaire: tag, ...valeurs, email: d.email }));
    return json({ ok: false, message: ERREUR }, 502);
  }
  return json({ ok: true });
}
