# AGENTS.md — joutio-web-console

Console d'exploitation (admin, `console.joutio.com`) :
- **Axon** : applications, processors et segments, messages, événements planifiés, recherche
  dans l'event store, DLQ, audit ;
- **modération** : questions et signalements, sujets (officiel, fermeture), joueurs (suspension,
  Premium manuel), contenus illicites ;
- **médias** MinIO.

Lire : `../../AGENTS.md`, [`docs/frontend/`](../../docs/frontend/architecture.md), les API consommées :
`services/joutio-console/AGENTS.md` et [`docs/api/admin.md`](../../docs/api/admin.md).

## Particularités

- Pas de lab : design maison sur shadcn (preset Base UI `base-luma`), primitives dans
  `components/ui/`, graphiques `recharts`.
- Auth : `oidc-client-ts` (Authorization Code + PKCE, renouvellement silencieux `/silent-callback`),
  client public `console`.
- **`AdminGate`** : session valide **et** `ROLE_ADMIN` dans `roles`, sinon `/login` ou « Accès
  refusé ». Ce n'est qu'un confort d'UX : chaque API revérifie le rôle.
- **Deux clients HTTP** :
  - `lib/api-client.ts` → `joutio-console` (`VITE_API_URL`) ;
  - `lib/bff-api.ts` → API admin du BFF (`VITE_BFF_URL`, CORS du SDK).
- **API admin du BFF** ([admin](../../docs/api/admin.md), [ADR 0005](../../docs/backend/decisions/0005-ecrans-assembles-par-le-bff.md)),
  typée par son contrat généré :
  - `npm run contract` tire `openapi-admin.json` de la release du BFF épinglée (`package.json › joutio.bff`), ou
    `-- --file <chemin>` d'un build local (`mvn test -Dtest=AdminApiContractTest`) ; il écrit `lib/contract.ts`
    (openapi-typescript, commité, ignoré par ESLint et Prettier) ; `lib/admin-contract.ts` en tire `Schema<"Nom">` et
    `ReadParams<"/api/admin/…">`. Aucun type d'API écrit à la main ;
  - chemins dans `lib/endpoints.ts`, appels par `bffApi` ; corps envoyés vérifiés par `satisfies Schema<…>` ;
  - écrans servis composés par le BFF (cartes des joueurs, nom français du sujet, droits en cours du compte) : la
    console ne compose rien ; listes en `SearchResponse` du SDK (`pageNumber`…) ;
  - suspension d'un compte en `durationHours`, Premium en `durationDays` (`null` : sans échéance) : identity fixe
    l'échéance ;
  - questions éditées par les actions de l'atelier (une par champ changé : contenu par langue, bonne réponse, image),
    que theme ouvre au staff ; leurs signalements se clôturent tous ensemble (`PUT …/reports/closure`, résolus ou
    ignorés) ; ceux d'un joueur un par un (« tout clôturer » = une résolution par signalement ouvert, relus à
    l'instant) ;
  - lectures relues à l'ouverture et après chaque action (invalidation TanStack Query).
- Les badges de navigation (signalements ouverts, contenus à traiter) se relisent toutes les 60 s.

## Structure

```
src/
  features/  auth, shell, dashboard, applications, processors, messages, scheduled, search, dlq,
             media, questions, content-moderation, user-moderation, users, audit
             (chaque feature : hooks/ lib/ pages/, et index.ts seulement si une autre feature la lit ; imports
             internes interdits par ESLint)
  lib/       api-client, bff-api, contract (généré) et admin-contract, api, config, endpoints, metrics (Prometheus),
             query-keys, session, format
  routes/    AppRoutes (pages lazy derrière AdminGate + AppShell)
  shared/    DataState, Modal, PageHeader, Pagination, SegmentedTabs, StatCard, TimeSeriesChart, JsonViewer…
  components/ui/  primitives shadcn
scripts/     contract.mjs (types de l'API admin du BFF)
```

**Routes** :
- publiques : `/login`, `/callback`, `/silent-callback` ;
- sous garde admin :
  - Axon : `/` (tableau de bord), `/applications[/:application]`, `/processors` (un processor par application),
    `/processors/:application/:name` (vue cluster : segment → instance, claims, replay, libération, courbes),
    `/processors/:application/:instanceId/:name` (un pod : pause, split, merge), `/commands`, `/queries`,
    `/scheduled-events`, `/search`, `/dlq`, `/dlq/:application/:processor` (filtres, relance en masse, contenu) ;
  - modération : `/questions[/:id]` (Signalements, Catalogue), `/topics`, `/content-notices`,
    `/user-reports[/:userId]` (Signalements, Catalogue des joueurs) ;
  - médias, utilisateurs et audit : `/media`, `/users`, `/audit`.

**Règles d'écran** :
- le replay se lance depuis la vue cluster (une action, toutes les instances) ; la vue se relit toutes les 5 s
  pendant un replay ;
- un média référencé ne se supprime qu'avec une confirmation « forcer » ;
- la suspension d'un joueur choisit un motif groupé, une durée (1 h à 1 an, personnalisée ou
  définitive) et une note **interne** ;
- un contenu illicite se retire depuis Sujets, Médias ou Questions, puis la décision motivée
  s'enregistre.

## Configuration

| Variable | Dev | Prod |
|---|---|---|
| `VITE_API_URL` | `http://localhost:8094` | `https://console.joutio.com` |
| `VITE_BFF_URL` | `http://localhost:8092` | `https://api.joutio.com` |
| `VITE_OIDC_AUTHORITY` | `http://localhost:8085` | `https://identity.joutio.com` |
| `VITE_OIDC_CLIENT_ID` | `console` | `console` |
| `VITE_OIDC_REDIRECT_URI` | `http://localhost:5174/callback` | `https://console.joutio.com/callback` |

## Commandes

```bash
npm install
npm run dev          # http://localhost:5174
npm run contract     # types de l'API admin du BFF (release épinglée, ou -- --file <openapi-admin.json>)
npm run typecheck && npm run lint && npm run test && npm run build
```

Déploiement : `frontend-release.yml`, puis `devops/joutio-gitops/apps/joutio-web-console/`. L'ingress
est partagé avec `joutio-console` (`/` → SPA, `/api/console` → API).
