import { catalogCommand } from "@joutio/client"

import { bffApi } from "@/lib/bff-api"
import { ENDPOINTS } from "@/lib/endpoints"
import { sendCommand } from "@/lib/joutio"
import type { Page } from "@/shared/types/api"

export type AccountStatus = "ACTIVE" | "SUSPENDED"

export type UserReportReason =
  | "HARASSMENT"
  | "HATE_SPEECH"
  | "INAPPROPRIATE_CONTENT"
  | "CHEATING"
  | "SPAM"
  | "OTHER"

export type UserSuspensionReason =
  | UserReportReason
  | "THREATS"
  | "IMPERSONATION"
  | "PRIVACY_VIOLATION"
  | "COPYRIGHT"
  | "EXPLOIT_ABUSE"
  | "MULTIPLE_ACCOUNTS"
  | "TERMS_VIOLATION"
  | "MINOR_SAFETY"
  | "FRAUD"

export type UserReportStatus = "OPEN" | "RESOLVED" | "DISMISSED"
export type UserReportResolution = "RESOLVED" | "DISMISSED"
export type UserReportContext = "PROFILE" | "GAME"
export type UserReportSort =
  | "RECENT_REPORT"
  | "OLDEST_REPORT"
  | "MOST_REPORTED"

export interface UserReportSnapshotView {
  pseudonym: string | null
  avatarOptions: string | null
}

/** Signalement servi par identity ; le pseudonyme du signalant est composé par la console (`profile`). */
export interface UserReport {
  reportId: string
  /** Fil signalant × joueur signalé : cible de `resolve-user-report`. */
  threadId: string
  reporterId: string
  reasons: UserReportReason[]
  comment: string | null
  context: UserReportContext
  gameId: string | null
  snapshot: UserReportSnapshotView | null
  status: UserReportStatus
  createdAt: string
  reviewedBy: string | null
  reviewedAt: string | null
  resolutionNote: string | null
}

export interface AdminUserReportView extends UserReport {
  reporterPseudonym: string | null
}

/** Ligne de joueur servie par identity (compte et compteurs de signalements). */
export interface AdminUserRow {
  userId: string
  email: string
  status: AccountStatus
  suspended: boolean
  suspendedUntil: string | null
  createdAt: string
  protectedAccount: boolean
  openReportCount: number
  totalReportCount: number
  lastReportedAt: string | null
}

/** Ligne affichée : la ligne d'identity, avec le pseudonyme et l'avatar du profil. */
export interface AdminUserCatalogueView extends AdminUserRow {
  pseudonym: string | null
  avatarOptions: string | null
}

export type AdminReportedUserSummaryView = AdminUserCatalogueView
export type AdminUserSearchResultView = AdminUserCatalogueView

export interface AdminUserAccountView {
  userId: string
  email: string
  createdAt: string
  status: AccountStatus
  suspended: boolean
  suspendedUntil: string | null
  suspensionReason: UserSuspensionReason | null
  suspensionNote: string | null
  suspendedAt: string | null
  suspendedBy: string | null
  reinstatedAt: string | null
  reinstatedBy: string | null
  reinstatementReason: string | null
  reinstatementNote: string | null
  protectedAccount: boolean
  /** Droit Premium effectif accordé (hors rôle admin). */
  premium: boolean
  /** Échéance du droit ; `null` = sans échéance ou aucun droit. */
  premiumUntil: string | null
  premiumSource: PremiumSource | null
  premiumGrantedAt: string | null
  premiumGrantedBy: string | null
}

export type PremiumSource = "MANUAL" | "APP_STORE" | "PLAY" | "WEB"

export const PREMIUM_SOURCE_LABELS: Record<PremiumSource, string> = {
  MANUAL: "Attribution manuelle",
  APP_STORE: "App Store",
  PLAY: "Google Play",
  WEB: "Web (Stripe)",
}

export interface AdminUserProfileView {
  pseudonym: string | null
  bio: string | null
  country: string | null
  avatarOptions: string | null
  bannerUrl: string | null
}

/** Dossier servi par identity : compte et signalements reçus. */
export interface AdminUserDossier {
  account: AdminUserAccountView
  reports: UserReport[]
}

export interface AdminUserDetailView {
  account: AdminUserAccountView
  profile: AdminUserProfileView | null
  reports: AdminUserReportView[]
}

export interface AdminUserModerationSummaryView {
  openReports: number
  reportedUsers: number
  suspendedUsers: number
}

export interface UserReportQueueParams {
  status?: UserReportStatus
  suspended?: boolean
  sort?: UserReportSort
  page?: number
  size?: number
}

export interface UserCatalogueParams {
  q?: string
  status?: AccountStatus
  reportedOnly?: boolean
  page?: number
  size?: number
}

export interface ResolveUserReportsInput {
  resolution: UserReportResolution
  note?: string
}

export interface SuspendUserInput {
  reason: UserSuspensionReason
  note?: string
  /** Durée d'une suspension temporaire ; absente si définitive. */
  durationHours?: number
  permanent: boolean
  resolveOpenReports: boolean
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

const suspendUser = catalogCommand("suspend-user")
const reinstateUser = catalogCommand("reinstate-user")
const grantPremium = catalogCommand("grant-premium")
const revokePremium = catalogCommand("revoke-premium")
const resolveUserReport = catalogCommand("resolve-user-report")

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Page d'identity, complétée de `first`/`last`. */
const toPage = <T>(page: Omit<Page<T>, "first" | "last">): Page<T> => ({
  ...page,
  first: page.page === 0,
  last: page.page >= page.totalPages - 1,
})

/** Un terme sans `@` ni forme d'id est un pseudonyme : player le résout en ids, identity sert les comptes. */
const isPseudonym = (term: string) => !term.includes("@") && !UUID.test(term)

async function userIdsByPseudonym(term: string): Promise<string[]> {
  const profiles = await bffApi.get<{ userId: string }[]>(
    ENDPOINTS.bff.userModeration.playerSuggestions,
    { params: { q: term, limit: 50 } },
  )
  return profiles.map((profile) => profile.userId)
}

async function catalogue(params: UserCatalogueParams): Promise<Page<AdminUserRow>> {
  const term = params.q?.trim() || undefined
  const userIds = term && isPseudonym(term) ? await userIdsByPseudonym(term) : undefined
  return toPage(
    await bffApi.get<Omit<Page<AdminUserRow>, "first" | "last">>(
      ENDPOINTS.bff.userModeration.catalogue,
      {
        params: {
          q: userIds ? undefined : term,
          userIds: userIds?.join(","),
          status: params.status,
          reportedOnly: params.reportedOnly,
          page: params.page,
          size: params.size,
        },
      },
    ),
  )
}

const detail = (userId: string): Promise<AdminUserDossier> =>
  bffApi.get<AdminUserDossier>(ENDPOINTS.bff.userModeration.detail(userId))

const resolve = (report: Pick<UserReport, "threadId" | "reportId">, input: ResolveUserReportsInput) =>
  sendCommand(resolveUserReport, {
    threadId: report.threadId,
    reportId: report.reportId,
    resolution: input.resolution,
    note: input.note?.trim() || null,
  })

/** Clôt les signalements ouverts du joueur, relus à l'instant ; renvoie leur nombre. */
async function resolveOpenReports(userId: string, input: ResolveUserReportsInput): Promise<number> {
  const open = (await detail(userId)).reports.filter((report) => report.status === "OPEN")
  await Promise.all(open.map((report) => resolve(report, input)))
  return open.length
}

export const userModerationService = {
  catalogue,
  queue: async (params: UserReportQueueParams): Promise<Page<AdminUserRow>> =>
    toPage(
      await bffApi.get<Omit<Page<AdminUserRow>, "first" | "last">>(
        ENDPOINTS.bff.userModeration.queue,
        { params: { ...params } },
      ),
    ),
  summary: (): Promise<AdminUserModerationSummaryView> =>
    bffApi.get<AdminUserModerationSummaryView>(
      ENDPOINTS.bff.userModeration.summary,
    ),
  detail,
  /** Suspension ; les signalements ouverts sont clos ensuite si demandé. */
  suspend: async (userId: string, input: SuspendUserInput): Promise<{ resolvedReports: number }> => {
    await sendCommand(suspendUser, {
      userId,
      reason: input.reason,
      note: input.note?.trim() || null,
      durationHours: input.permanent ? null : (input.durationHours ?? null),
      permanent: input.permanent,
    })
    return {
      resolvedReports: input.resolveOpenReports
        ? await resolveOpenReports(userId, { resolution: "RESOLVED", note: "Suspension du compte" })
        : 0,
    }
  },
  reinstate: (userId: string, note?: string) =>
    sendCommand(reinstateUser, { userId, note: note?.trim() || null }),
  grantPremium: (userId: string, premiumUntil: string | null) =>
    sendCommand(grantPremium, { userId, premiumUntil }),
  revokePremium: (userId: string) => sendCommand(revokePremium, { userId, note: null }),
  resolveReport: resolve,
  resolveReports: resolveOpenReports,
}
