import type { ReadParams, Schema } from "@/lib/admin-contract"
import { bffApi } from "@/lib/bff-api"
import { ENDPOINTS } from "@/lib/endpoints"

/** Compte servi par identity, avec ses compteurs de signalements. */
export type AdminUser = Schema<"AdminUser">
export type AccountStatus = AdminUser["status"]
/** Ligne des listes : le compte et la carte du joueur (`null` sans profil). */
export type AdminUserRow = Schema<"AdminUserRow">
export type AdminUserPage = Schema<"SearchResponseAdminUserRow">
/** Dossier : compte, droits en cours, profil, historiques et signalements reçus. */
export type AdminUserDossier = Schema<"AdminUserDossier">
export type AdminUserReportItem = Schema<"AdminUserReportItem">
export type UserReport = Schema<"UserReport">
export type UserReportReason = UserReport["reasons"][number]
export type UserSuspension = Schema<"UserSuspension">
export type UserSuspensionReason = UserSuspension["reason"]
export type UserPremium = Schema<"UserPremium">
export type PremiumSource = UserPremium["source"]
export type UserReportResolution =
  Schema<"ResolveUserReportRequest">["resolution"]
export type UserReportStats = Schema<"UserReportStats">

export type UserCatalogueParams = ReadParams<"/api/admin/users">
export type UserReportQueueParams = ReadParams<"/api/admin/user-reports">
export type UserReportQueue = NonNullable<UserReportQueueParams["queue"]>
export type UserReportSort = NonNullable<UserReportQueueParams["sort"]>

export interface ResolveUserReportsInput {
  resolution: UserReportResolution
  note?: string
}

export interface SuspendUserInput {
  reason: UserSuspensionReason
  note?: string
  /** Durée en heures ; absente pour une suspension définitive. */
  durationHours: number | null
  /** Clore ensuite les signalements ouverts du joueur. */
  resolveOpenReports: boolean
}

export const PREMIUM_SOURCE_LABELS: Record<PremiumSource, string> = {
  MANUAL: "Attribution manuelle",
  APP_STORE: "App Store",
  PLAY: "Google Play",
  WEB: "Web (Stripe)",
}

export const USER_REPORT_REASON_LABELS: Record<UserReportReason, string> = {
  HARASSMENT: "Harcèlement",
  HATE_SPEECH: "Discours haineux",
  INAPPROPRIATE_CONTENT: "Contenu inapproprié",
  CHEATING: "Triche",
  SPAM: "Spam",
  OTHER: "Autre",
}

export const USER_SUSPENSION_REASON_LABELS: Record<
  UserSuspensionReason,
  string
> = {
  ...USER_REPORT_REASON_LABELS,
  THREATS: "Menaces ou violence",
  IMPERSONATION: "Usurpation d'identité",
  PRIVACY_VIOLATION: "Atteinte à la vie privée",
  COPYRIGHT: "Atteinte au droit d'auteur",
  EXPLOIT_ABUSE: "Exploitation de faille",
  MULTIPLE_ACCOUNTS: "Comptes multiples / contournement",
  TERMS_VIOLATION: "Violation des conditions d'utilisation",
  MINOR_SAFETY: "Mise en danger de mineurs",
  FRAUD: "Fraude ou arnaque",
}

const routes = ENDPOINTS.bff.users

const note = (value?: string) => value?.trim() || null

const resolveReport = (report: UserReport, input: ResolveUserReportsInput) =>
  bffApi.put<void>(routes.reportResolution(report.threadId, report.reportId), {
    resolution: input.resolution,
    note: note(input.note),
  } satisfies Schema<"ResolveUserReportRequest">)

/**
 * Clôt les signalements ouverts du joueur, relus à l'instant : identity juge un signalement à la fois. Renvoie leur
 * nombre.
 */
async function resolveOpenReports(
  userId: string,
  input: ResolveUserReportsInput
): Promise<number> {
  const dossier = await bffApi.get<AdminUserDossier>(routes.dossier(userId))
  const open = dossier.reports
    .map((item) => item.report)
    .filter((report) => report.status === "OPEN")
  await Promise.all(open.map((report) => resolveReport(report, input)))
  return open.length
}

export const userModerationService = {
  catalogue: (params: UserCatalogueParams) =>
    bffApi.get<AdminUserPage>(routes.list, { params }),
  queue: (params: UserReportQueueParams) =>
    bffApi.get<AdminUserPage>(routes.reports, { params }),
  summary: () => bffApi.get<UserReportStats>(routes.reportStats),
  dossier: (userId: string) =>
    bffApi.get<AdminUserDossier>(routes.dossier(userId)),
  /** Suspension ; identity en fixe l'échéance. Les signalements ouverts sont clos ensuite si demandé. */
  suspend: async (userId: string, input: SuspendUserInput) => {
    await bffApi.put<void>(routes.suspension(userId), {
      reason: input.reason,
      note: note(input.note),
      durationHours: input.durationHours,
    } satisfies Schema<"SuspendUserRequest">)
    if (input.resolveOpenReports) {
      await resolveOpenReports(userId, {
        resolution: "RESOLVED",
        note: "Suspension du compte",
      })
    }
  },
  reinstate: (userId: string, reinstatementNote?: string) =>
    bffApi.put<void>(routes.reinstatement(userId), {
      note: note(reinstatementNote),
    } satisfies Schema<"ReinstateUserRequest">),
  /** Premium manuel ; identity en fixe l'échéance (`null` : sans échéance). */
  grantPremium: (userId: string, durationDays: number | null) =>
    bffApi.put<void>(routes.premium(userId), {
      durationDays,
    } satisfies Schema<"GrantPremiumRequest">),
  revokePremium: (userId: string) =>
    bffApi.delete<void>(routes.premium(userId)),
  resolveReport,
  resolveOpenReports,
}
