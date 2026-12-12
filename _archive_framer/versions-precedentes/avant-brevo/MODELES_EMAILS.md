# Modèles d'e-mails : demandes de devis M&B by Reign

> **À valider par Imène avant activation.** Ces textes sont générés automatiquement depuis `automatisation/Code.gs` (bloc `TEXTES`). Pour modifier un texte, dis-moi la correction : je change le script et je régénère ce fichier, pour que les deux restent identiques.
>
> Tant que `ENVOI_CLIENT_ACTIF` vaut `false` dans le script, **aucun e-mail ne part chez un client**. Tu reçois seulement la notification de chaque nouvelle demande.

## Ce que contient chaque e-mail client

1. Le prénom du client (`{prenom}` est remplacé automatiquement).
2. Le texte d'introduction de son profil.
3. Pour le profil À NOURRIR seulement : le guide en 5 étapes et la checklist.
4. **Ce que tu m'as indiqué** : le récapitulatif de ses réponses (projet, vivre à Dubaï ou non, situation, activité, visas, calendrier, budget, accompagnement souhaité, pays).
5. Ce que comprend le niveau qui lui correspond.
6. La phrase obligatoire : *« Ton devis chiffré détaillé t'est présenté lors de notre appel (frais officiels + accompagnement). »*
7. Le texte de fin, le bouton de réservation (Calendly) et le bouton WhatsApp.
8. La signature : À très vite, / Imène / Fondatrice de M&B by Reign · Dubaï.
9. Le pied de page : *« Tu reçois cet e-mail parce que tu as demandé un devis sur reign-invest.com. Pour ne plus recevoir de message, réponds simplement « stop ». Informations indicatives, non constitutives d'un conseil juridique, fiscal ou financier. »*

Aucun prix n'apparaît dans ces e-mails : les montants sont présentés seulement dans le devis, pendant l'appel.

## Règles de profil

Le script les applique dans cet ordre (la première qui correspond l'emporte) :

| Ordre | Profil | Règle |
|---|---|---|
| 1 | **IMMO** | Projet « Acheter un bien immobilier » uniquement. Un projet « Les deux » reçoit en plus l'étiquette IMMO dans la Sheet. |
| 2 | **VIP** (niveau Installation A à Z) | Budget « Plus de 40 000 € », OU « Tout, jusqu'à mon installation à Dubaï », OU famille avec 2 visas ou plus (toi compris·e). |
| 3 | **À NOURRIR** | « Je me renseigne » ou « Dans 3 à 6 mois ». Relance automatique à J+7 si le statut est encore « Nouveau » ou « Contacté ». |
| 4 | **ESSENTIEL** (niveau Société) | Budget « Moins de 15 000 € » OU « Juste la société ». |
| 5 | **INSTALLATION** (niveau Société + Banque) | Tous les autres cas (en pratique : budget 15 000 à 40 000 €, « La société et le compte bancaire »). |

> **À trancher :** avec la règle du brief, une personne qui vient avec son conjoint (2 visas) est classée VIP. Si tu préfères réserver le VIP aux familles de 3 personnes ou plus, il suffit de passer `VIP_MIN_VISAS_FAMILLE` à 3 dans le script.
Les noms de profil de la Sheet restent ESSENTIEL, INSTALLATION et VIP. Sur le site, ils correspondent aux niveaux **Société**, **Société + Banque** et **Installation A à Z**.

Étiquette **À DISTANCE** dans la colonne Tags : la personne a répondu « Non, juste la société » à la question « Tu prévois de vivre à Dubaï ? ». Étiquette **IMMO** : projet « Les deux : ma société et un achat immobilier ».

---

## 1. Profil VIP

**Objet :** {prenom}, ton projet à Dubaï : je te rappelle sous 24 h

Bonjour {prenom},

Merci pour ta demande. Ton projet mérite qu'on s'en occupe vite et bien : je te rappelle personnellement sous 24 h.

Si tu préfères choisir ton créneau dès maintenant, tu peux réserver ton appel prioritaire juste en dessous.

**Ce que tu m'as indiqué** : *(récapitulatif automatique de ses réponses)*

**Le niveau Installation A à Z comprend**

- Tout le niveau Société + Banque
- Les visas de ta famille et les Emirates ID
- La recherche de ton logement avec DRN, l'école et l'assurance santé
- Ton accueil à l'aéroport et un appel par semaine pendant tes 3 premiers mois

> Ton devis chiffré détaillé t'est présenté lors de notre appel (frais officiels + accompagnement).

Pendant cet appel, on valide ensemble ton activité, ta freezone, ton calendrier et, si tu viens vivre ici, l'organisation de ta vie sur place.

**[ Réserver mon appel prioritaire ]** → https://calendly.com/imene-fraa/30min · **[ WhatsApp ]**

À très vite,  
Imène  
Fondatrice de M&B by Reign · Dubaï

---

## 2. Profil INSTALLATION

**Objet :** {prenom}, ton devis pour ta société à Dubaï

Bonjour {prenom},

Merci pour ta demande ! Créer ta société, ouvrir son compte bancaire et, si tu le souhaites, obtenir ton visa : c'est exactement ce que couvre l'accompagnement Société + Banque.

Voici ce qu'il comprend, d'après ce que tu m'as indiqué.

**Ce que tu m'as indiqué** : *(récapitulatif automatique de ses réponses)*

**Le niveau Société + Banque comprend**

- Tout le niveau Société : freezone, activité et licence
- Ton dossier bancaire préparé et présenté à deux banques
- La mise en relation avec un comptable pour l'impôt sur les sociétés
- Ton visa de résident, si tu le souhaites : permis d'entrée, visite médicale, Emirates ID

> Ton devis chiffré détaillé t'est présenté lors de notre appel (frais officiels + accompagnement).

Si tu continues à vivre dans ton pays, ta fiscalité et celle de ta société se vérifient avec ton conseiller fiscal. Je peux te mettre en relation avec des experts qui connaissent les deux systèmes.

Choisis ton créneau de 30 minutes : on regarde ensemble ton activité, ta freezone et ton calendrier.

**[ Réserver mon appel ]** → https://calendly.com/imene-fraa/30min · **[ WhatsApp ]**

À très vite,  
Imène  
Fondatrice de M&B by Reign · Dubaï

---

## 3. Profil ESSENTIEL

**Objet :** {prenom}, ton devis pour créer ta société à Dubaï

Bonjour {prenom},

Merci pour ta demande ! Tu veux aller à l'essentiel : créer ta société, même à distance, simplement et sans erreur. C'est ce que couvre le niveau Société.

**Ce que tu m'as indiqué** : *(récapitulatif automatique de ses réponses)*

**Le niveau Société comprend**

- Le choix de ta freezone et de ton activité
- Ton dossier de société, jusqu'à la remise de ta licence, à distance
- Tes obligations de chaque année, expliquées clairement : renouvellement de la licence, impôt sur les sociétés
- Un suivi sur WhatsApp à chaque étape

> Ton devis chiffré détaillé t'est présenté lors de notre appel (frais officiels + accompagnement).

Si tu continues à vivre dans ton pays, ta fiscalité et celle de ta société se vérifient avec ton conseiller fiscal. Je peux te mettre en relation avec des experts qui connaissent les deux systèmes.

Choisis ton créneau de 30 minutes : on valide ton activité, ta freezone et les prochaines étapes.

**[ Réserver mon appel ]** → https://calendly.com/imene-fraa/30min · **[ WhatsApp ]**

À très vite,  
Imène  
Fondatrice de M&B by Reign · Dubaï

---

## 4. Profil IMMO

**Objet :** {prenom}, ton projet immobilier à Dubaï

Bonjour {prenom},

Merci pour ta demande ! Acheter à Dubaï, c'est d'abord savoir où acheter, comment acheter et qui avoir à tes côtés. Avec l'agence DRN Real Estate, je te présente des biens adaptés à ton projet.

Aucune promesse de rendement : on regarde ensemble les faits, les frais et les risques de chaque bien. Ta fiscalité dépend de ton pays de résidence : vérifie-la avec ton conseiller.

**Ce que tu m'as indiqué** : *(récapitulatif automatique de ses réponses)*

**Mon accompagnement immobilier comprend**

- Une sélection de biens adaptée à ton projet, avec l'agence DRN Real Estate
- Tous les frais d'achat détaillés à part, avant toute décision
- Les visites, sur place ou à distance
- La mise en relation avec notaires, avocats et banques
- La mise en location et le suivi de ton bien avec DRN, si tu le souhaites

> Ton devis chiffré détaillé t'est présenté lors de notre appel (frais officiels + accompagnement).

Choisis ton créneau de 30 minutes : on parle de ton budget, du quartier qui te correspond et de ton calendrier.

**[ Réserver mon appel ]** → https://calendly.com/imene-fraa/30min · **[ WhatsApp ]**

À très vite,  
Imène  
Fondatrice de M&B by Reign · Dubaï

---

## 5. Profil À NOURRIR

**Objet :** {prenom}, ton guide pour créer ta société à Dubaï (5 étapes)

Bonjour {prenom},

Merci pour ta demande ! Tu te renseignes, et c'est la meilleure façon de commencer. Voici le guide que j'envoie aux personnes qui préparent leur projet : les 5 grandes étapes et la checklist des documents.

**Les 5 étapes pour créer ta société à Dubaï**

1. **Choisir ton activité et ta freezone** : L'activité inscrite sur ta licence détermine la freezone, le budget et ce que tu as le droit de faire.
2. **Créer ta société** : Dépôt du dossier, réservation du nom, puis remise de la licence. Tout cela peut se faire à distance, sans visa de résident.
3. **Ouvrir le compte bancaire de ta société** : Chaque banque a ses exigences, plus strictes si tu n'es pas résident. Un dossier bien préparé (activité, origine des fonds, justificatifs) fait toute la différence.
4. **Respecter tes obligations de chaque année** : Renouvellement de la licence, inscription et déclaration à l'impôt sur les sociétés. Ta fiscalité personnelle dépend de ton pays de résidence : vérifie-la avec ton conseiller.
5. **Et si tu viens vivre à Dubaï** : Visa de résident, visite médicale et Emirates ID sur place en quelques jours, puis logement et école si tu viens en famille.

**La checklist des documents**

- Ton passeport, valable encore au moins 6 mois
- Une photo d'identité récente sur fond blanc
- Un justificatif de domicile actuel
- Une courte présentation de ton activité (quelques lignes suffisent)
- Tes relevés bancaires récents, pour l'ouverture du compte
- Si tu viens vivre ici en famille : ton acte de mariage et les actes de naissance des enfants, légalisés et traduits (je t'explique la démarche)

**Ce que tu m'as indiqué** : *(récapitulatif automatique de ses réponses)*

*(Le niveau correspondant à l'accompagnement qu'il ou elle a choisi : Société, Société + Banque ou Installation A à Z, avec la même liste que ci-dessus.)*

> Ton devis chiffré détaillé t'est présenté lors de notre appel (frais officiels + accompagnement).

Quand tu te sens prêt·e, réserve un appel de 30 minutes : on fait le point sur ton projet, sans engagement.

**[ Réserver mon appel ]** → https://calendly.com/imene-fraa/30min · **[ WhatsApp ]**

À très vite,  
Imène  
Fondatrice de M&B by Reign · Dubaï

---

## 6. Relance automatique à J+7 (profil À NOURRIR)

Envoyée une seule fois, 7 jours après la demande, seulement si le statut est encore « Nouveau » ou « Contacté » (pas « RDV pris », « Stop »…). Désactivée tant que `RELANCE_ACTIVE` vaut `false`.

**Objet :** {prenom}, on en parle ?

Bonjour {prenom},

Il y a une semaine, tu m'as envoyé ta demande pour ton projet à Dubaï. As-tu pu parcourir le guide ?

Si tu as des questions, même petites, je te réponds avec plaisir. Un appel de 30 minutes suffit souvent pour y voir clair.

Et si ce n'est pas le bon moment, aucun souci : réponds simplement « plus tard » et je ne t'écrirai plus à ce sujet.

**[ Réserver mon appel ]** → https://calendly.com/imene-fraa/30min

À très vite,  
Imène  
Fondatrice de M&B by Reign · Dubaï

---

## 7. Notification pour Imène (à chaque demande)

**Objet :** `[Lead PROFIL] Prénom · Projet · Pays`

Contenu : le profil et les étiquettes, le statut, toutes les réponses, la source (UTM : publicité, vidéo, campagne) et trois boutons :
- **Écrire sur WhatsApp** : ouvre directement la conversation avec le client, avec le message « Bonjour Prénom, c'est Imène de M&B by Reign. Merci pour ta demande de devis ! » ;
- **Répondre par e-mail** ;
- **Ouvrir la ligne** dans la Google Sheet.
