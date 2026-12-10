/**
 * Contrats transverses de la console : erreur HTTP. Les pages du BFF sont les `SearchResponse` de `@joutio/client`.
 */

export interface ApiError {
  message: string
  statusCode?: number
  title?: string
  detail?: string
  /** URI d'identification du problème RFC 7807 (ex. `urn:joutio:challenge:…`). */
  type?: string
}
