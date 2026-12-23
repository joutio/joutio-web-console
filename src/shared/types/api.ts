/**
 * Contrats transverses de la console : erreur HTTP. Les corps et réponses du BFF sont typés par son contrat (`lib/contract.ts`).
 */

export interface ApiError {
  message: string
  statusCode?: number
  title?: string
  detail?: string
  /** URI d'identification du problème RFC 7807 (ex. `urn:joutio:challenge:…`). */
  type?: string
}
