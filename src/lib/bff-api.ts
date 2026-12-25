import { toast } from "sonner"

import { createApiClient } from "@/lib/api-client"
import { config } from "@/lib/config"
import { sessionGateway } from "@/lib/session"

/**
 * Client de la surface admin de `joutio-app` (`/api/admin/**`, `ROLE_ADMIN`) : seul client HTTP de la console. Purge de
 * session sur 401 ; toasts d'erreur globaux sauf 401/404/408 (gérés localement par les écrans).
 */
export const bffApi = createApiClient({
  baseUrl: config.bffUrl,
  defaultTimeoutMs: 30_000,
  getAuthToken: () => sessionGateway.getAccessToken(),
  onUnauthorized: () => sessionGateway.onUnauthorized(),
  onError: (error) => {
    if (error.statusCode === 401) {
      return
    }
    if (error.statusCode !== 404 && error.statusCode !== 408) {
      toast.error(error.message)
    }
  },
})
