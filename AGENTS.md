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
  - `lib/bff-api.ts` → surfaces admin du BFF (`VITE_BFF_URL`, CORS du SDK).
- **Catalogue du BFF** ([avenant du 2026-12-02 de l'ADR 0002](../../docs/backend/decisions/0002-vues-servies-bff-passerelle.md#avenant-du-2026-12-02--administration)),
  par `@joutio/client` (cœur `core/catalog` seulement, version épinglée `0.6.0`, `.npmrc` GitHub Packages) et `lib/joutio.ts` :
  - actions de modération = commandes `catalogCommand(nom)` envoyées par `sendCommand` (corps typés par le contrat) ;
    création d'une question par `catalogCreation("create-question")` ; une édition n'envoie que les commandes de ce
    qui a changé (`update-question-content` par langue, `update-question-correct-answer`, `update-question-image`) ;
    un signalement de question se clôt par `resolve-question-report` ou `dismiss-question-report` ;
  - lectures admin = REST d'une seule requête, relues à l'ouverture et après chaque action ; les listes sont des
    `SearchResponse` du SDK (`pageNumber`…), types de `@joutio/client` ; DTOs écrits à la main dans les `lib/` des
    features, calqués sur les records des services (`EditorQuestion`, `AdminUser`, `AdminUserDetail`…), non vérifiés
    par le typecheck : à relire contre le BFF à chaque évolution ;
  - dossier joueur : compte résumé par `accountOf` depuis les historiques de suspensions et de droits Premium ;
  - pseudonymes, avatars et noms de sujets composés dans les hooks par `useProfiles` et `useTopics` (ressources
    `profile` et `topic` lues une fois, sans temps réel) ;
  - « clore les signalements ouverts » avec une action = une commande de résolution par signalement ouvert du dossier.
- Les badges de navigation (signalements ouverts, contenus à traiter) se relisent toutes les 60 s.

## Structure

```
src/
  features/  auth, shell, dashboard, applications, processors, messages, scheduled, search, dlq,
             media, questions, content-moderation, user-moderation, users, audit
             (chaque feature : hooks/ lib/ pages/ index.ts ; imports internes interdits par ESLint)
  lib/       api-client, bff-api, joutio (catalogue du BFF), api, config, endpoints, metrics (Prometheus), query-keys,
             session, format
  routes/    AppRoutes (pages lazy derrière AdminGate + AppShell)
  shared/    DataState, Modal, PageHeader, Pagination, SegmentedTabs, StatCard, TimeSeriesChart, JsonViewer…
  components/ui/  primitives shadcn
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
npm run typecheck && npm run lint && npm run test && npm run build
```

Déploiement : `frontend-release.yml`, puis `devops/joutio-gitops/apps/joutio-web-console/`. L'ingress
est partagé avec `joutio-console` (`/` → SPA, `/api/console` → API).
