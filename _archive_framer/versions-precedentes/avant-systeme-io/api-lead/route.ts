/* =====================================================================
   POST /api/lead — reçoit une demande de devis du formulaire du site
   et l'envoie dans Brevo (fonction serveur Vercel).

   Variables d'environnement (à mettre dans Vercel > Settings > Environment Variables) :
     BREVO_API_KEY           la clé API Brevo (secrète). Absente = MODE TEST : rien n'est envoyé.
     BREVO_EXPEDITEUR_EMAIL  l'adresse expéditrice validée dans Brevo (ex. ton adresse pro)
     BREVO_EXPEDITEUR_NOM    facultatif, « Imène Reign · M&B by Reign » par défaut
     ALERTE_EMAIL            l'adresse qui reçoit l'alerte à chaque demande
     ALERTE                  « tous » (par défaut) ou « chauds » (alerte seulement pour les prospects CHAUDS)
     ENVOI_CLIENT            « non » (par défaut), « test » (l'e-mail client t'est envoyé à toi) ou « oui »
     BREVO_AFFAIRES          « oui » (par défaut) : crée une affaire dans le pipeline ; « non » pour désactiver
     SHEET_WEBHOOK_URL       facultatif : copie de secours vers le Google Apps Script (…/exec)
   ===================================================================== */
import { NextResponse } from 'next/server';
import { calculerProfil, calculerScore, calculerTags, estRobot, nettoyer, verifier } from '@/lib/lead/regles';
import { emailAlerte, emailClient, texteBrut } from '@/lib/lead/emails';
import { creerAffaire, enregistrerContact, envoyerEmail, preparer } from '@/lib/lead/brevo';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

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

// Limites simples (par instance du serveur) : 6 demandes / 10 min par adresse IP, et pas deux envois du même e-mail en 15 min
const parIp = new Map<string, number[]>();
const derniersEmails = new Map<string, number>();
function tropDeDemandes(ip: string): boolean {
  const maintenant = Date.now();
  const liste = (parIp.get(ip) || []).filter((t) => maintenant - t < 10 * 60000);
  liste.push(maintenant);
  parIp.set(ip, liste);
  if (parIp.size > 5000) parIp.clear();
  return liste.length > 6;
}
function dejaRecu(email: string): boolean {
  const maintenant = Date.now();
  const avant = derniersEmails.get(email);
  derniersEmails.set(email, maintenant);
  if (derniersEmails.size > 5000) derniersEmails.clear();
  return avant !== undefined && maintenant - avant < 15 * 60000;
}

const json = (corps: object, statut = 200) => NextResponse.json(corps, { status: statut, headers: { 'cache-control': 'no-store' } });

export async function GET() {
  // État de la configuration, sans aucun secret (utile pour vérifier après la mise en ligne)
  return json({
    ok: true,
    mode: env('BREVO_API_KEY') ? 'brevo' : 'test',
    expediteur: Boolean(env('BREVO_EXPEDITEUR_EMAIL')),
    alerte: env('ALERTE_EMAIL') ? env('ALERTE', 'tous') : 'désactivée',
    envoiClient: env('ENVOI_CLIENT', 'non'),
    affaires: env('BREVO_AFFAIRES', 'oui'),
    copieSheet: Boolean(env('SHEET_WEBHOOK_URL')),
  });
}

export async function POST(req: Request) {
  if (!origineOk(req)) return json({ ok: false, message: 'Origine refusée.' }, 403);
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'inconnue';
  if (tropDeDemandes(ip)) return json({ ok: false, message: 'Trop de demandes. Réessaie dans quelques minutes, ou écris-moi sur WhatsApp.' }, 429);

  const texte = await req.text();
  if (texte.length > 12000) return json({ ok: false, message: 'Demande trop longue.' }, 413);
  let brut: Record<string, unknown>;
  try { brut = JSON.parse(texte); } catch { return json({ ok: false, message: 'Demande illisible.' }, 400); }

  const d = nettoyer(brut);
  if (estRobot(d)) return json({ ok: true }); // on ignore sans rien dire
  const v = verifier(d);
  if (!v.ok) return json({ ok: false, message: v.message }, 400);

  const profil = calculerProfil(d);
  const score = calculerScore(d, profil);
  const tags = calculerTags(d);

  // ---------- MODE TEST : pas de clé Brevo, rien ne part ----------
  if (!env('BREVO_API_KEY')) {
    console.info('[lead] MODE TEST (aucune clé Brevo) :', { profil, score, tags, projet: d.projet, quand: d.quand, budget: d.budget, niveau: d.niveau });
    return json({ ok: true, test: true, profil, score });
  }

  if (dejaRecu(d.email)) return json({ ok: true }); // double clic ou renvoi immédiat : déjà traité

  // ---------- 1. Le contact dans Brevo (indispensable) ----------
  let contactId: number | null = null;
  let erreurContact: string | null = null;
  try {
    const prep = await preparer();
    contactId = await enregistrerContact(d, profil, score, tags, prep);
  } catch (e) {
    erreurContact = (e as Error).message;
    console.error('[lead] contact non enregistré :', erreurContact, JSON.stringify({ ...d, hp: undefined }));
  }

  // ---------- 2. Le reste, en parallèle (une erreur ici ne bloque pas la demande) ----------
  const taches: Promise<unknown>[] = [];
  let alerteEnvoyee: Promise<boolean> = Promise.resolve(false);
  const envoiClient = env('ENVOI_CLIENT', 'non').toLowerCase();
  const alerteA = env('ALERTE_EMAIL');
  let etatClient = 'désactivé (ENVOI_CLIENT=non)';

  if (!erreurContact && (envoiClient === 'oui' || (envoiClient === 'test' && alerteA))) {
    const m = emailClient(d, profil);
    const test = envoiClient === 'test';
    etatClient = test ? 'test (envoyé à toi)' : 'envoyé';
    taches.push(envoyerEmail({
      a: test ? alerteA : d.email, nom: test ? undefined : d.prenom,
      objet: (test ? '[TEST pour ' + d.email + '] ' : '') + m.objet, html: m.html, texte: texteBrut(m.html),
      repondreA: alerteA || undefined, tags: ['devis', 'profil ' + profil],
    }));
  }
  if (contactId && env('BREVO_AFFAIRES', 'oui').toLowerCase() !== 'non') taches.push(creerAffaire(contactId, d, profil, score));
  if (alerteA && (env('ALERTE', 'tous').toLowerCase() !== 'chauds' || score === 'CHAUD' || erreurContact)) {
    const m = emailAlerte(d, profil, score, tags, erreurContact ? 'non envoyé : le contact n\'a pas pu être créé dans Brevo' : etatClient);
    const p = envoyerEmail({ a: alerteA, objet: (erreurContact ? '⚠️ À SAISIR À LA MAIN · ' : '') + m.objet, html: m.html, texte: texteBrut(m.html), repondreA: d.email, tags: ['alerte'] });
    taches.push(p);
    alerteEnvoyee = p.then(() => true, () => false);
  }
  const sheet = env('SHEET_WEBHOOK_URL');
  if (sheet) {
    taches.push(fetch(sheet, { method: 'POST', headers: { 'content-type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ ...d, hp: '' }), signal: AbortSignal.timeout(9000) }));
  }
  const resultats = await Promise.allSettled(taches);
  resultats.forEach((r) => { if (r.status === 'rejected') console.error('[lead]', (r.reason as Error)?.message || r.reason); });

  if (erreurContact) {
    // Si l'alerte est partie, Imène a quand même la demande : on remercie la personne normalement
    if (!(await alerteEnvoyee)) return json({ ok: false, message: 'L\'envoi n\'a pas fonctionné. Réessaie dans un instant, ou écris-moi directement sur WhatsApp.' }, 502);
  }
  return json({ ok: true });
}
