# Forms Starter Pack — Vue 3 · Vite · Sass

Collection de **10 formulaires prêts à l'emploi** (inscription, contact, newsletter, paiement, sondage, recherche avancée,
dépôt de contenu…) avec validation, sauvegarde automatique des brouillons et un **back-office** complet pour gérer
les soumissions, les documents légaux, la newsletter et la recherche.

L'application est 100 % front : les données sont stockées dans le `localStorage` du navigateur, ce qui permet de la
déployer sur n'importe quel hébergement statique sans serveur.

![Accueil](screenshots/accueil.png)

## Fonctionnalités

**Formulaires publics**
- Inscription, contact, newsletter, question, demande de projet, paiement, sondage, dépôt de contenu.
- Validation champ par champ (`useValidation`, `utils/validators.js`) et brouillon conservé entre deux visites.
- Consentements RGPD : CGU, CGV et politique de confidentialité affichées en modale, uniquement si une version est publiée.
- **Recherche avancée** sur un catalogue JSON (produits et articles) : autocomplétion, aperçu, filtres par prix,
  taille, couleur, auteur, date, et tri.
- Espace utilisateur : connexion et historique de ses demandes.

**Back-office** (`/admin`)
- Tableau de bord des soumissions : statistiques par type, recherche, filtre, archivage, export CSV.
- **CGU / CGV / politique de confidentialité** versionnées : création, édition, activation d'une version.
- **Newsletter** : versions de la newsletter, et gestion des **abonnés** avec recherche (nom, prénom, e-mail),
  filtres par période et par consentement, modification (avec détection des doublons), suppression et export CSV.
- **Recherche** : activation ou désactivation de chaque filtre avancé du formulaire public, statistiques
  (nombre de recherches, recherches sans résultat, termes les plus recherchés, dernières recherches).

| Gestion des abonnés | Gestion de la recherche |
|---|---|
| ![Abonnés](screenshots/admin-newsletter-abonnes.png) | ![Recherche](screenshots/admin-recherche.png) |

| Tableau de bord | Connexion admin |
|---|---|
| ![Dashboard](screenshots/admin-dashboard.png) | ![Connexion](screenshots/admin-login.png) |

## Stack

| | |
|---|---|
| Framework | Vue 3 (Composition API, `<script setup>`), Vue Router 4 |
| Build | Vite 7 |
| Styles | Sass (variables, mixins, design responsive mobile-first) |
| Tests | Vitest + jsdom |
| Déploiement | Netlify ou Vercel (configuration incluse) |

## Démarrer

Prérequis : Node.js 20.19+ ou 22.12+.

```bash
npm install
npm run dev       # http://localhost:5173
npm test          # tests unitaires
npm run build     # build de production dans dist/
npm run preview   # sert le build localement
```

**Accès admin de démonstration** : `/admin/login`, avec `admin@example.com` / `Admin123!`.
Ces identifiants sont volontairement codés en dur : c'est une démo sans serveur, pas un système d'authentification.

## Déploiement

- **GitHub Pages** (gratuit) : `npm run deploy` compile le site et le publie sur la branche `gh-pages`,
  servie sur <https://sc0rpi0v.github.io/sass-form/>.
- **Netlify** : importer le dépôt, `netlify.toml` fournit la commande de build et le dossier `dist`.
  `public/_redirects` renvoie toutes les routes vers `index.html` (routage côté client).
- **Vercel** : importer le dépôt (preset Vite détecté), `vercel.json` gère la même réécriture.

## Architecture

```
src/
  components/
    ui/base/          composants de formulaire réutilisables (BaseInput, BaseSelect, BaseCheckbox…)
    ui/modals/        modales (documents légaux, aide, aperçu de recherche…)
    forms/            formulaires publics et métier
    admin/            briques du back-office (listes, éditeurs, tableau des abonnés…)
  composables/
    forms/            useForm, useValidation, useSearchApi, useSearchForm
    manager/          useVersionManager (fabrique générique), useCGU/CGV/Policy/Newsletter,
                      useNewsletterSubscribers, useSearchFiltersConfig
    submissions/      useSubmissions : stockage, statistiques, export CSV
    auth/             authentification admin et utilisateur (démo)
  views/              pages publiques, Admin/, Users/
  __tests__/          tests Vitest
public/searchApi/     catalogue JSON utilisé par la recherche
```

La logique métier (filtrage des abonnés, validation, statistiques de recherche, gestion des versions) est isolée dans
des fonctions pures et des composables, testés indépendamment des composants.
