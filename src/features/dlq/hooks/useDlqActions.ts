import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { queryKeys } from "@/lib/query-keys"
import type { ApiError } from "@/shared/types/api"
import { dlqActionsService, type DlqFilters } from "../lib/dlq"

/** Actions sur la DLQ d'un processor (toutes répliques) ; invalide l'état DLQ après succès. */
export function useDlqActions(application: string, processor: string) {
  const queryClient = useQueryClient()

  const onSuccess = (message: string) => {
    toast.success(message)
    void queryClient.invalidateQueries({ queryKey: queryKeys.dlq.all })
    void queryClient.invalidateQueries({ queryKey: queryKeys.processors.all })
  }
  const onError = (error: ApiError) => toast.error(error.message)

  return {
    retry: useMutation({
      mutationFn: (sequenceId: string) =>
        dlqActionsService.retrySequence(application, processor, sequenceId),
      onSuccess: (result) =>
        result.processed
          ? onSuccess("Séquence relancée")
          : toast.warning("Séquence non traitée (nouvel échec, ou déjà en cours)"),
      onError,
    }),
    retryAll: useMutation({
      mutationFn: (filters: DlqFilters) => dlqActionsService.retryAll(application, processor, filters),
      onSuccess: (result) =>
        onSuccess(
          `${result.processed}/${result.attempted} séquence(s) traitée(s), ${result.remainingSequences} restante(s)`,
        ),
      onError,
    }),
    remove: useMutation({
      mutationFn: (sequenceId: string) =>
        dlqActionsService.deleteSequence(application, processor, sequenceId),
      onSuccess: (result) => onSuccess(`${result.deleted} message(s) supprimé(s)`),
      onError,
    }),
    clear: useMutation({
      mutationFn: () => dlqActionsService.clear(application, processor),
      onSuccess: () => onSuccess("Dead-letter queue vidée"),
      onError,
    }),
  }
}
