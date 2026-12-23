import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { queryKeys } from "@/lib/query-keys"
import {
  userModerationService,
  type ResolveUserReportsInput,
  type SuspendUserInput,
  type UserCatalogueParams,
  type UserReport,
  type UserReportQueueParams,
} from "../lib/user-moderation"

export function useUserModerationSummary() {
  return useQuery({
    queryKey: queryKeys.userModeration.summary(),
    queryFn: () => userModerationService.summary(),
    refetchInterval: 60_000,
  })
}

export function useUserCatalogue(params: UserCatalogueParams) {
  return useQuery({
    queryKey: queryKeys.userModeration.catalogue(params),
    queryFn: () => userModerationService.catalogue(params),
  })
}

export function useReportedUserQueue(params: UserReportQueueParams) {
  return useQuery({
    queryKey: queryKeys.userModeration.queue(params),
    queryFn: () => userModerationService.queue(params),
  })
}

/** Recherche rapide : les 10 premiers comptes du catalogue pour un pseudonyme, un e-mail ou un id. */
export function useUserModerationSearch(query: string) {
  const trimmed = query.trim()
  return useQuery({
    queryKey: queryKeys.userModeration.search(trimmed),
    queryFn: () =>
      userModerationService.catalogue({ q: trimmed, page: 0, size: 10 }),
    enabled: trimmed.length >= 2,
    staleTime: 15_000,
    select: (page) => page.content,
  })
}

export function useUserModerationDossier(userId: string) {
  return useQuery({
    queryKey: queryKeys.userModeration.detail(userId),
    queryFn: () => userModerationService.dossier(userId),
    enabled: Boolean(userId),
    refetchInterval: 30_000,
  })
}

/** Les lectures de la modération sont relues après chaque action. */
function useInvalidateUserModeration() {
  const queryClient = useQueryClient()
  return () => {
    void queryClient.invalidateQueries({
      queryKey: queryKeys.userModeration.all,
    })
  }
}

export function useSuspendUser(userId: string) {
  const invalidate = useInvalidateUserModeration()
  return useMutation({
    mutationFn: (input: SuspendUserInput) =>
      userModerationService.suspend(userId, input),
    onSuccess: (_, input) => {
      toast.success(
        input.durationHours === null
          ? "Compte suspendu définitivement"
          : "Compte suspendu jusqu'à l'échéance"
      )
    },
    // La suspension a pu passer avant l'échec d'une clôture de signalement : le dossier est relu dans les deux cas.
    onSettled: invalidate,
  })
}

export function useReinstateUser(userId: string) {
  const invalidate = useInvalidateUserModeration()
  return useMutation({
    mutationFn: (note?: string) =>
      userModerationService.reinstate(userId, note),
    onSuccess: () => {
      toast.success("Compte réactivé")
      invalidate()
    },
  })
}

export function useGrantPremium(userId: string) {
  const invalidate = useInvalidateUserModeration()
  return useMutation({
    mutationFn: (durationDays: number | null) =>
      userModerationService.grantPremium(userId, durationDays),
    onSuccess: (_, durationDays) => {
      toast.success(
        durationDays === null
          ? "Premium accordé sans échéance"
          : "Premium accordé jusqu'à l'échéance"
      )
      invalidate()
    },
  })
}

export function useRevokePremium(userId: string) {
  const invalidate = useInvalidateUserModeration()
  return useMutation({
    mutationFn: () => userModerationService.revokePremium(userId),
    onSuccess: () => {
      toast.success("Premium retiré")
      invalidate()
    },
  })
}

/** Un signalement (`report`), ou tous les signalements ouverts du joueur. */
export function useResolveUserReports(userId: string) {
  const invalidate = useInvalidateUserModeration()
  return useMutation({
    mutationFn: ({
      report,
      input,
    }: {
      report?: UserReport
      input: ResolveUserReportsInput
    }): Promise<unknown> =>
      report
        ? userModerationService.resolveReport(report, input)
        : userModerationService.resolveOpenReports(userId, input),
    onSuccess: () => {
      toast.success("Signalements clôturés")
    },
    onSettled: invalidate,
  })
}
