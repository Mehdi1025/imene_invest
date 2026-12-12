# Modèles d'e-mails : demandes de devis M&B by Reign (Brevo)

> **À valider par Imène avant activation.** Ces textes sont générés automatiquement depuis `code/imene_invest-main/lib/lead/emails.ts`, le fichier qui envoie réellement les e-mails. Pour modifier un texte, dis-moi la correction : je change le fichier et je régénère ce document, pour que les deux restent identiques.
>
> Tant que la variable `ENVOI_CLIENT` vaut `non` (réglage par défaut), **aucun e-mail ne part chez un client**. Tu reçois seulement l'alerte de chaque nouvelle demande. Avec `ENVOI_CLIENT=test`, l'e-mail client t'est envoyé à toi, pour vérifier. Avec `oui`, il part chez le client.

## Comment les e-mails partent

- **E-mail immédiat au client** : envoyé par le site, via Brevo, juste après la demande. Il contient le récapitulatif de ses réponses, donc il est écrit ici et non dans Brevo.
- **Relance à 48 h** : c'est un **scénario Brevo** (voir `brevo/GUIDE_BREVO.md`). Le modèle à coller dans Brevo est `brevo/modele-relance-48h.html` (texte plus bas).
- **Alerte pour toi** : à chaque demande, avec « 🔥 CHAUD » en tête de l'objet quand il faut rappeler sous 24 h, et un bouton WhatsApp direct vers le client.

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

## Profils, listes Brevo et score

Le site applique ces règles dans cet ordre (la première qui correspond l'emporte), puis range le contact dans la liste Brevo du profil :

| Ordre | Profil | Liste Brevo | Règle |
|---|---|---|---|
| 1 | **IMMO** | Site · Immo | Projet « Acheter un bien immobilier » uniquement. Un projet « Les deux » reçoit en plus l'étiquette IMMO. |
| 2 | **VIP** (Accompagnement complet) | Site · VIP | Budget « Plus de 40 000 € », OU « Accompagnement complet : tu gères tout, de A à Z », OU famille avec 2 visas ou plus (toi compris·e). |
| 3 | **À NOURRIR** | Site · À nourrir | « Je me renseigne » ou « Dans 3 à 6 mois ». |
| 4 | **SOCIÉTÉ SEULE** | Site · Société seule | Budget « Moins de 15 000 € » OU « Société seule : juste ma société ». |
| 5 | **SOCIÉTÉ + VISA** | Site · Société + visa | Tous les autres cas (en pratique : budget 15 000 à 40 000 €, « Société + visa »). |

**Score** (attribut SCORE dans Brevo) :
- **CHAUD** : projet dans moins de 3 mois ET (budget d'au moins 15 000 € OU profil VIP). Pour l'immobilier, où le budget n'est pas demandé, un achat prévu dans moins de 3 mois compte comme CHAUD. Règle : à rappeler sous 24 h.
- **FROID** : « Je me renseigne ».
- **TIÈDE** : tous les autres cas.

**Étiquettes** (attribut TAGS) : **À DISTANCE** = la personne a répondu « Non, je reste dans mon pays ». **IMMO** = projet « Les deux : ma société et un achat immobilier ».

> **À trancher :** avec la règle du brief, une personne qui vient avec son conjoint (2 visas) est classée VIP. Si tu préfères réserver le VIP aux familles de 3 personnes ou plus, il suffit de passer `VIP_MIN_VISAS_FAMILLE` à 3 dans `lib/lead/regles.ts`.

---

## 1. Profil VIP

**Objet :** {prenom}, ton projet à Dubaï : je te rappelle sous 24 h

Bonjour {prenom},

Merci pour ta demande. Ton projet mérite qu'on s'en occupe vite et bien : je te rappelle personnellement sous 24 h.

Si tu préfères choisir ton créneau dès maintenant, tu peux réserver ton appel prioritaire juste en dessous.

**Ce que tu m'as indiqué** : *(récapitulatif automatique de ses réponses)*

**L'accompagnement complet (VIP) comprend**

- Tout le niveau Société + visa
- Les visas de ta famille et leurs Emirates ID
- Si tu viens vivre ici : la recherche de ton logement avec DRN, l'école et l'assurance santé
- Ton accueil à l'aéroport et un appel par semaine pendant tes 3 premiers mois
- Un rappel prioritaire sous 24 h, puis un suivi personnel à chaque étape

> Ton devis chiffré détaillé t'est présenté lors de notre appel (frais officiels + accompagnement).

Pendant cet appel, on valide ensemble ton activité, ta freezone, ton calendrier et, si tu viens vivre ici, l'organisation de ta vie sur place.

**[ Réserver mon appel prioritaire ]** **[ WhatsApp ]**

À très vite,  
Imène  
Fondatrice de M&B by Reign · Dubaï

---

## 2. Profil SOCIÉTÉ + VISA

**Objet :** {prenom}, ton devis pour ta société et ton visa à Dubaï

Bonjour {prenom},

Merci pour ta demande ! Créer ta société et obtenir ton visa de résident, que tu vives à Dubaï ou non : c'est exactement ce que couvre le niveau Société + visa.

Voici ce qu'il comprend, d'après ce que tu m'as indiqué.

**Ce que tu m'as indiqué** : *(récapitulatif automatique de ses réponses)*

**Le niveau Société + visa comprend**

- Tout le niveau Société seule : freezone, activité et licence
- Ton visa de résident : permis d'entrée, visite médicale et Emirates ID (quelques jours sur place suffisent)
- Ton dossier bancaire préparé et présenté à deux banques
- La mise en relation avec un comptable pour l'impôt sur les sociétés

> Ton devis chiffré détaillé t'est présenté lors de notre appel (frais officiels + accompagnement).

Si tu continues à vivre dans ton pays, ta fiscalité et celle de ta société se vérifient avec ton conseiller fiscal. Je peux te mettre en relation avec des experts qui connaissent les deux systèmes.

Choisis ton créneau de 30 minutes : on regarde ensemble ton activité, ta freezone et ton calendrier.

**[ Réserver mon appel ]** **[ WhatsApp ]**

À très vite,  
Imène  
Fondatrice de M&B by Reign · Dubaï

---

## 3. Profil SOCIÉTÉ SEULE

**Objet :** {prenom}, ton devis pour créer ta société à Dubaï

Bonjour {prenom},

Merci pour ta demande ! Tu veux aller à l'essentiel : créer ta société, même à distance, simplement et sans erreur. C'est ce que couvre le niveau Société seule.

**Ce que tu m'as indiqué** : *(récapitulatif automatique de ses réponses)*

**Le niveau Société seule comprend**

- Le choix de ta freezone et de ton activité
- Ton dossier de société, jusqu'à la remise de ta licence, à distance
- Tes obligations de chaque année, expliquées clairement : renouvellement de la licence, impôt sur les sociétés
- Un suivi sur WhatsApp à chaque étape

> Ton devis chiffré détaillé t'est présenté lors de notre appel (frais officiels + accompagnement).

Si tu continues à vivre dans ton pays, ta fiscalité et celle de ta société se vérifient avec ton conseiller fiscal. Je peux te mettre en relation avec des experts qui connaissent les deux systèmes.

Choisis ton créneau de 30 minutes : on valide ton activité, ta freezone et les prochaines étapes.

**[ Réserver mon appel ]** **[ WhatsApp ]**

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

**[ Réserver mon appel ]** **[ WhatsApp ]**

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
2. **Créer ta société** : Dépôt du dossier, réservation du nom, puis remise de la licence. Tout cela peut se faire à distance, que tu vives à Dubaï ou non.
3. **Obtenir ton visa de résident, si tu le souhaites** : Il n'est pas obligatoire pour avoir ta société, mais il facilite beaucoup l'ouverture du compte bancaire. Quelques jours sur place suffisent pour la visite médicale et l'Emirates ID.
4. **Ouvrir le compte bancaire de ta société** : Chaque banque a ses exigences, plus strictes si tu n'es pas résident. Un dossier bien préparé (activité, origine des fonds, justificatifs) fait toute la différence.
5. **Respecter tes obligations de chaque année** : Renouvellement de la licence, inscription et déclaration à l'impôt sur les sociétés. Ta fiscalité personnelle dépend de ton pays de résidence : vérifie-la avec ton conseiller.

**La checklist des documents**

- Ton passeport, valable encore au moins 6 mois
- Une photo d'identité récente sur fond blanc
- Un justificatif de domicile actuel
- Une courte présentation de ton activité (quelques lignes suffisent)
- Tes relevés bancaires récents, pour l'ouverture du compte
- Si ta famille a aussi besoin d'un visa : ton acte de mariage et les actes de naissance des enfants, légalisés et traduits (je t'explique la démarche)

**Ce que tu m'as indiqué** : *(récapitulatif automatique de ses réponses)*

*(Ce que comprend le niveau qu'elle a choisi dans le formulaire, s'il l'a indiqué.)*

> Ton devis chiffré détaillé t'est présenté lors de notre appel (frais officiels + accompagnement).

Quand tu te sens prêt·e, réserve un appel de 30 minutes : on fait le point sur ton projet, sans engagement.

**[ Réserver mon appel ]** **[ WhatsApp ]**

À très vite,  
Imène  
Fondatrice de M&B by Reign · Dubaï

---

## 6. Relance à 48 h (scénario Brevo, si pas de rendez-vous)

**Objet :** {{ contact.PRENOM }}, on en parle ?

Bonjour {{ contact.PRENOM }},

Il y a deux jours, tu m'as envoyé ta demande de devis pour ton projet à Dubaï. As-tu pu lire mon e-mail ?

Ton devis chiffré se présente pendant un appel de 30 minutes : c'est le moment de poser toutes tes questions, même petites.

Si tu as déjà réservé ton appel, ne tiens pas compte de ce message. Et si ce n'est pas le bon moment, réponds simplement « plus tard » : je ne t'écrirai plus à ce sujet.

**[ Réserver mon appel ]** **[ WhatsApp ]**

À très vite,  
Imène  
Fondatrice de M&B by Reign · Dubaï

*Dans Brevo, `{{ contact.PRENOM }}` est remplacé par le prénom du contact.*

---

## 7. Alerte pour toi

**Objet :** 🔥 CHAUD · [Lead VIP] Prénom · Projet · Pays *(« 🔥 CHAUD · » seulement pour les prospects chauds)*

Contenu : le profil, le score, toutes les réponses, la source (UTM), et trois boutons : **Écrire sur WhatsApp** (message déjà rédigé vers son numéro), **Répondre par e-mail**, **Ouvrir Brevo**.
