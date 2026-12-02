import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { queryKeys } from "@/lib/query-keys"
import type { ApiError } from "@/shared/types/api"
import { processorActionsService, type ResetPayload } from "../lib/processors"

function useInvalidate() {
  const queryClient = useQueryClient()
  return (message: string) => {
    toast.success(message)
    void queryClient.invalidateQueries({ queryKey: queryKeys.processors.all })
    void queryClient.invalidateQueries({ queryKey: queryKeys.dlq.all })
  }
}

const onError = (error: ApiError) => toast.error(error.message)

/** Actions sur un processor d'une instance : pause, démarrage, split et merge de segment. */
export function useProcessorActions(application: string, instanceId: string, name: string) {
  const onSuccess = useInvalidate()
  return {
    pause: useMutation({
      mutationFn: () => processorActionsService.pause(application, instanceId, name),
      onSuccess: () => onSuccess("Processor mis en pause"),
      onError,
    }),
    start: useMutation({
      mutationFn: () => processorActionsService.start(application, instanceId, name),
      onSuccess: () => onSuccess("Processor démarré"),
      onError,
    }),
    split: useMutation({
      mutationFn: (segmentId: number) =>
        processorActionsService.split(application, instanceId, name, segmentId),
      onSuccess: () => onSuccess("Split demandé"),
      onError,
    }),
    merge: useMutation({
      mutationFn: (segmentId: number) =>
        processorActionsService.merge(application, instanceId, name, segmentId),
      onSuccess: () => onSuccess("Merge demandé"),
      onError,
    }),
  }
}

/** Actions sur un processor dans tout le cluster : pause, démarrage, replay, libération d'un segment. */
export function useProcessorClusterActions(application: string, name: string) {
  const onSuccess = useInvalidate()
  return {
    pauseAll: useMutation({
      mutationFn: () => processorActionsService.pauseAll(application, name),
      onSuccess: (result) => onSuccess(`${result.succeeded}/${result.instances} instance(s) en pause`),
      onError,
    }),
    startAll: useMutation({
      mutationFn: () => processorActionsService.startAll(application, name),
      onSuccess: (result) => onSuccess(`${result.succeeded}/${result.instances} instance(s) démarrée(s)`),
      onError,
    }),
    replay: useMutation({
      mutationFn: (payload: ResetPayload) => processorActionsService.replay(application, name, payload),
      onSuccess: (result) =>
        result.startFailures.length === 0
          ? onSuccess(`Replay lancé sur ${result.instances} instance(s)`)
          : toast.warning(
              `Replay lancé, mais ${result.startFailures.length} instance(s) n'ont pas redémarré : ${result.startFailures.join(", ")}`,
            ),
      onError,
    }),
    release: useMutation({
      mutationFn: (segmentId: number) => processorActionsService.release(application, name, segmentId),
      onSuccess: () => onSuccess("Segment libéré : une autre instance va le reprendre"),
      onError,
    }),
  }
}
