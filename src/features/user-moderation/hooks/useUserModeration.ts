import type { SearchResponse } from "@joutio/client"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useMemo } from "react"
import { toast } from "sonner"

import { useProfiles, type ProfileResource } from "@/lib/joutio"
import { queryKeys } from "@/lib/query-keys"
import {
  userModerationService,
  type AdminUserCatalogueView,
  type AdminUserDetailView,
  type AdminUserRow,
  type ResolveUserReportsInput,
  type SuspendUserInput,
  type UserCatalogueParams,
  type UserReport,
  type UserReportQueueParams,
} from "../lib/user-moderation"

/** Lignes d'identity complétées du pseudonyme et de l'avatar de la ressource `profile`. */
function withProfiles(
  rows: readonly AdminUserRow[],
  profiles: Map<string, ProfileResource>
): AdminUserCatalogueView[] {
  return rows.map((row) => {
    const profile = profiles.get(row.userId)
    return {
      ...row,
      suspended: row.status === "SUSPENDED",
      pseudonym: profile?.pseudonym ?? null,
      avatarOptions: profile?.avatarOptions ?? null,
    }
  })
}

/** Une page d'identity, ses lignes composées avec les profils. */
function useComposedPage(page: SearchResponse<AdminUserRow> | undefined) {
  const profiles = useProfiles(page?.content.map((row) => row.userId) ?? [])
  return useMemo(
    () =>
      page
        ? { ...page, content: withProfiles(page.content, profiles) }
        : undefined,
    [page, profiles]
  )
}

export function useUserModerationSummary() {
  return useQuery({
    queryKey: queryKeys.userModeration.summary(),
    queryFn: () => userModerationService.summary(),
    refetchInterval: 60_000,
  })
}

export function useUserCatalogue(params: UserCatalogueParams) {
  const query = useQuery({
    queryKey: queryKeys.userModeration.catalogue(params),
    queryFn: () => userModerationService.catalogue(params),
  })
  return { ...query, data: useComposedPage(query.data) }
}

export function useReportedUserQueue(params: UserReportQueueParams) {
  const query = useQuery({
    queryKey: queryKeys.userModeration.queue(params),
    queryFn: () => userModerationService.queue(params),
  })
  return { ...query, data: useComposedPage(query.data) }
}

/** Recherche rapide : les 10 premiers comptes du catalogue pour un pseudonyme, un e-mail ou un id. */
export function useUserModerationSearch(query: string) {
  const trimmed = query.trim()
  const search = useQuery({
    queryKey: queryKeys.userModeration.search(trimmed),
    queryFn: () =>
      userModerationService.catalogue({ q: trimmed, page: 0, size: 10 }),
    enabled: trimmed.length >= 2,
    staleTime: 15_000,
  })
  return { ...search, data: useComposedPage(search.data)?.content }
}

/** Dossier d'identity, composé avec le profil du joueur et le pseudonyme de chaque signalant. */
export function useUserModerationDetail(userId: string) {
  const query = useQuery({
    queryKey: queryKeys.userModeration.detail(userId),
    queryFn: () => userModerationService.detail(userId),
    enabled: Boolean(userId),
    refetchInterval: 30_000,
  })
  const dossier = query.data
  const profiles = useProfiles([
    userId,
    ...(dossier?.reports.map((report: UserReport) => report.reporterId) ?? []),
  ])
  const data = useMemo<AdminUserDetailView | undefined>(() => {
    if (!dossier) return undefined
    const profile = profiles.get(userId)
    return {
      account: dossier.account,
      profile: profile
        ? {
            pseudonym: profile.pseudonym,
            bio: profile.bio,
            country: profile.country,
            avatarOptions: profile.avatarOptions,
            bannerUrl: profile.bannerUrl,
          }
        : null,
      reports: dossier.reports.map((report) => ({
        ...report,
        reporterPseudonym: profiles.get(report.reporterId)?.pseudonym ?? null,
      })),
    }
  }, [dossier, profiles, userId])
  return { ...query, data }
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
        input.permanent
          ? "Compte suspendu définitivement"
          : "Compte suspendu jusqu'à l'échéance"
      )
      invalidate()
    },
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
    mutationFn: (premiumUntil: string | null) =>
      userModerationService.grantPremium(userId, premiumUntil),
    onSuccess: (_, premiumUntil) => {
      toast.success(
        premiumUntil
          ? "Premium accordé jusqu'à l'échéance"
          : "Premium accordé sans échéance"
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
      report?: Pick<UserReport, "threadId" | "reportId">
      input: ResolveUserReportsInput
    }): Promise<unknown> =>
      report
        ? userModerationService.resolveReport(report, input)
        : userModerationService.resolveReports(userId, input),
    onSuccess: () => {
      toast.success("Signalements clôturés")
      invalidate()
    },
  })
}
