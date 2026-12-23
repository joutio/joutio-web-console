import type { components, paths } from "@/lib/contract"

/**
 * Types tirés du contrat admin du BFF (`lib/contract.ts`, généré par `npm run contract`) : un schéma par son nom, les
 * paramètres d'une lecture par son chemin.
 */
export type Schema<Name extends keyof components["schemas"]> =
  components["schemas"][Name]

type ReadPath = {
  [Path in keyof paths]: paths[Path] extends {
    get: { parameters: { query?: unknown } }
  }
    ? Path
    : never
}[keyof paths]

/** Paramètres de requête d'une lecture `GET` du contrat. */
export type ReadParams<Path extends ReadPath> = NonNullable<
  paths[Path]["get"]["parameters"]["query"]
>
