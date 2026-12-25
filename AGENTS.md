# AGENTS.md — joutio-web-console

Console d'administration (`console.joutio.com`) :
- **modération** : questions et signalements, sujets (officiel, fermeture), joueurs (suspension,
  Premium manuel), contenus illicites ;
- **médias** MinIO.

Lire : `../../AGENTS.md`, [`docs/frontend/`](../../docs/frontend/architecture.md), l'API consommée :
[`docs/api/admin.md`](../../docs/api/admin.md), servie par [`services/joutio-app`](../../services/joutio-app/AGENTS.md).

## Particularités

- Pas de lab : design maison sur shadcn (preset Base UI `base-luma`), primitives dans
  `components/ui/`.
- Auth : `oidc-client-ts` (Authorization Code + PKCE, renouvellement silencieux `/silent-callback`),
  client public `console`.
- **`AdminGate`** : session valide **et** `ROLE_ADMIN` dans `roles`, sinon `/login` ou « Accès
  refusé ». Ce n'est qu'un confort d'UX : chaque API revérifie le rôle.
- **Un seul client HTTP** : `lib/bff-api.ts` → `joutio-app` (`VITE_BFF_URL`), sur `lib/api-client.ts`.
- **API admin** ([admin](../../docs/api/admin.md)), typée par son contrat généré :
  - `npm run contract` tire `openapi-admin.json` de la release de `joutio/joutio-app` épinglée
    (`package.json › joutio.app`), ou `-- --file <chemin>` d'un build local (`mvn test -Dtest=ContractTests`,
    `target/openapi-admin.json`) ; il écrit `lib/contract.ts` (openapi-typescript, commité, ignoré par ESLint et
    Prettier) ; `lib/admin-contract.ts` en tire `Schema<"Nom">` et `ReadParams<"/api/admin/…">`. Aucun type d'API écrit
    à la main ;
  - chemins dans `lib/endpoints.ts`, appels par `bffApi` ; corps envoyés vérifiés par `satisfies Schema<…>` ;
  - écrans servis composés par le serveur (cartes des joueurs, nom français du sujet, droits en cours du compte) : la
    console ne compose rien ; listes en `SearchResponse` (`pageNumber`…) ;
  - suspension d'un compte en `durationHours`, Premium en `durationDays` (`null` : sans échéance) : le serveur fixe
    l'échéance ;
  - questions éditées par les actions de l'atelier (une par champ changé : contenu par langue, bonne réponse, image),
    ouvertes au staff ; leurs signalements se clôturent tous ensemble (`PUT …/reports/closure`, résolus ou
    ignorés) ; ceux d'un joueur un par un (« tout clôturer » = une résolution par signalement ouvert, relus à
    l'instant) ;
  - lectures relues à l'ouverture et après chaque action (invalidation TanStack Query).
- Les badges de navigation (signalements ouverts, contenus à traiter) se relisent toutes les 60 s.

## Structure

```
src/
  features/  auth, shell, media, questions, content-moderation, user-moderation
             (chaque feature : hooks/ lib/ pages/, et index.ts seulement si une autre feature la lit ; imports
             internes interdits par ESLint)
  lib/       api-client, bff-api, contract (généré) et admin-contract, config, endpoints, query-keys, session, format
  routes/    AppRoutes (pages lazy derrière AdminGate + AppShell)
  shared/    DataState, Modal, PageHeader, Pagination, SegmentedTabs, StatCard, FilterBar
  components/ui/  primitives shadcn
scripts/     contract.mjs (types de l'API admin)
```

**Routes** :
- publiques : `/login`, `/callback`, `/silent-callback` ;
- sous garde admin :
  - `/` mène à la file des signalements de questions ;
  - modération : `/questions[/:id]` (Signalements, Catalogue), `/topics`, `/content-notices`,
    `/user-reports[/:userId]` (Signalements, Catalogue des joueurs) ;
  - médias : `/media`.

**Règles d'écran** :
- un média référencé ne se supprime qu'avec une confirmation « forcer » ;
- la suspension d'un joueur choisit un motif groupé, une durée (1 h à 1 an, personnalisée ou
  définitive) et une note **interne** ;
- un contenu illicite se retire depuis Sujets, Médias ou Questions, puis la décision motivée
  s'enregistre.

## Configuration

| Variable | Dev | Prod |
|---|---|---|
| `VITE_BFF_URL` | `http://localhost:8092` | `https://api.joutio.com` |
| `VITE_OIDC_AUTHORITY` | `http://localhost:8092` | `https://identity.joutio.com` |
| `VITE_OIDC_CLIENT_ID` | `console` | `console` |
| `VITE_OIDC_REDIRECT_URI` | `http://localhost:5174/callback` | `https://console.joutio.com/callback` |

## Commandes

```bash
npm install
npm run dev          # http://localhost:5174
npm run contract     # types de l'API admin (release épinglée, ou -- --file <openapi-admin.json>)
npm run typecheck && npm run lint && npm run test && npm run build
```

Déploiement : `frontend-release.yml`, puis `devops/joutio-gitops/apps/joutio-web-console/`.