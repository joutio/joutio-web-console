import {
  readQueryValue,
  sendJoutioCommand,
  type CommandResult,
  type HttpClient,
  type JoutioCommand,
  type QueryName,
  type QueryPayload,
} from "@joutio/client"
import { useQueries } from "@tanstack/react-query"

import { bffApi } from "@/lib/bff-api"

/**
 * Catalogue du BFF (ADR 0002, avenant du 2026-12-02) vu par la console : commandes `POST /api/commands/<nom>` et
 * ressources lues une fois (`GET /api/queries/<requête>/{clé}`), sans temps réel. Les lectures se relisent à
 * l'ouverture d'un écran et après chaque action.
 */
/** `HttpClient` de `@joutio/client` sur le client du BFF de la console (session, 401, toasts). */
export const bffHttp: HttpClient = {
  get: (path, options) => bffApi.get(path, { params: options?.query }),
  post: (path, options) =>
    bffApi.post(path, options?.body, { params: options?.query }),
  put: (path, options) =>
    bffApi.put(path, options?.body, { params: options?.query }),
  patch: (path, options) =>
    bffApi.patch(path, options?.body, { params: options?.query }),
  delete: (path, options) => bffApi.delete(path, { params: options?.query }),
}

/** Envoie une commande du catalogue ; l'accès `ADMIN` est vérifié par le BFF depuis le jeton. */
export const sendCommand = <Body, Result extends CommandResult = CommandResult>(
  command: JoutioCommand<Body, Result>,
  body: Body
) => sendJoutioCommand(bffHttp, command, body)

export type ProfileResource = QueryPayload<"profile">
export type TopicResource = QueryPayload<"topic">

export const resourceKey = (name: QueryName, key: string) =>
  ["bff", "resource", name, key] as const

/** Valeur d'une ressource, `null` si elle n'existe pas (compte ou sujet supprimé). */
async function readResource(name: QueryName, key: string): Promise<unknown> {
  return (await readQueryValue<unknown>(bffHttp, name, key))?.payload ?? null
}

/**
 * Les valeurs d'une ressource pour une liste de clés, lues une fois par clé et partagées entre écrans. Une clé encore
 * en lecture, ou sans ressource, est absente.
 */
function useResources(
  name: QueryName,
  keys: readonly (string | null | undefined)[]
): Map<string, unknown> {
  const unique = [...new Set(keys.filter((key): key is string => Boolean(key)))]
  return useQueries({
    queries: unique.map((key) => ({
      queryKey: resourceKey(name, key),
      queryFn: () => readResource(name, key),
    })),
    combine: (results) => {
      const values = new Map<string, unknown>()
      results.forEach((result, index) => {
        if (result.data) values.set(unique[index], result.data)
      })
      return values
    },
  })
}

/** Profils publics (pseudonyme, avatar) d'une liste de joueurs, par id. */
export const useProfiles = (userIds: readonly (string | null | undefined)[]) =>
  useResources("profile", userIds) as Map<string, ProfileResource>

/** Sujets (noms par langue) d'une liste d'ids, par id. */
export const useTopics = (topicIds: readonly (string | null | undefined)[]) =>
  useResources("topic", topicIds) as Map<string, TopicResource>
