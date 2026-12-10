import {
  catalogCommand,
  readCatalog,
  type ReadParams,
  type ReadResult,
  type SearchResponse,
} from "@joutio/client"

import { bffHttp, sendCommand } from "@/lib/joutio"

export type AccountStatus = "ACTIVE" | "SUSPENDED" | "DELETED"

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
/** File des signalements : les joueurs à signalements ouverts, ou tous ceux déjà signalés. */
export type UserReportQueue = "OPEN" | "ALL"
export type UserReportSort = "RECENT_REPORT" | "MOST_REPORTS"
export type SuspensionReinstatementReason = "MANUAL" | "EXPIRED"

export type UserReportSnapshotView = UserReport["snapshot"]

/** Signalement servi par identity ; le pseudonyme du signalant est composé par la console (`profile`). */
export type UserReport = AdminUserDetail["reports"][number]

export type AdminUserReportView = UserReport & {
  reporterPseudonym: string | null
}

/** Ligne de joueur servie par identity (`AdminUser` : compte et compteurs de signalements). */
export type AdminUserRow = ReadResult<"admin-users">["content"][number]

/** Ligne affichée : la ligne d'identity, avec le pseudonyme et l'avatar du profil. */
export type AdminUserCatalogueView = AdminUserRow & {
  suspended: boolean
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
  reinstatementReason: SuspensionReinstatementReason | null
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

/** Une suspension de l'historique du compte (`UserSuspension` d'identity). */
export type UserSuspension = AdminUserDetail["suspensions"][number]

/** Un droit Premium de l'historique du compte (`UserPremium` d'identity). */
export type UserPremium = AdminUserDetail["premiums"][number]

/** Dossier servi par identity (`AdminUserDetail`) : historiques du plus ancien au plus récent. */
type AdminUserDetail = ReadResult<"admin-user">

/** Dossier lu par la console : le compte résumé (suspension et droit Premium en cours) et ses signalements. */
export interface AdminUserDossier {
  account: AdminUserAccountView
  reports: UserReport[]
}

export interface AdminUserDetailView {
  account: AdminUserAccountView
  profile: AdminUserProfileView | null
  reports: AdminUserReportView[]
}

export type AdminUserModerationSummaryView = ReadResult<"admin-user-report-stats">

export type UserReportQueueParams = ReadParams<"admin-user-reports">

export type UserCatalogueParams = Omit<ReadParams<"admin-users">, "userIds">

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

/** Un terme sans `@` ni forme d'id est un pseudonyme : player le résout en ids, identity sert les comptes. */
const isPseudonym = (term: string) => !term.includes("@") && !UUID.test(term)

async function userIdsByPseudonym(term: string): Promise<string[]> {
  const profiles = await readCatalog(bffHttp, "admin-player-suggestions", {
    q: term,
    limit: 50,
  })
  return profiles.map((profile) => profile.playerId)
}

async function catalogue(
  params: UserCatalogueParams
): Promise<SearchResponse<AdminUserRow>> {
  const term = params.q?.trim() || undefined
  const userIds =
    term && isPseudonym(term) ? await userIdsByPseudonym(term) : undefined
  return readCatalog(bffHttp, "admin-users", {
    q: userIds ? undefined : term,
    userIds,
    status: params.status,
    reportedOnly: params.reportedOnly,
    page: params.page,
    size: params.size,
  })
}

const isSuspended = (user: AdminUserRow) => user.status === "SUSPENDED"

/** Droit en cours : ni retiré, ni échu. */
const isActivePremium = (premium: UserPremium, now: Date) =>
  !premium.revokedAt &&
  (!premium.premiumUntil || new Date(premium.premiumUntil) > now)

/**
 * Le compte résumé depuis les historiques : la dernière suspension, et le dernier droit Premium s'il n'a pas été
 * retiré. Le Premium est neutralisé pendant une suspension, comme le droit effectif d'identity.
 */
export function accountOf(
  detail: AdminUserDetail,
  now: Date
): AdminUserAccountView {
  const user = detail.user
  const suspended = isSuspended(user)
  const suspension = detail.suspensions.at(-1)
  const lastPremium = detail.premiums.at(-1)
  const premium =
    lastPremium && !lastPremium.revokedAt ? lastPremium : undefined
  const current = suspended ? suspension : undefined
  return {
    userId: user.userId,
    email: user.email,
    createdAt: user.createdAt,
    status: user.status,
    suspended,
    suspendedUntil: user.suspendedUntil,
    suspensionReason: current?.reason ?? null,
    suspensionNote: current?.note ?? null,
    suspendedAt: current?.suspendedAt ?? null,
    suspendedBy: current?.suspendedBy ?? null,
    reinstatedAt: suspension?.reinstatedAt ?? null,
    reinstatedBy: suspension?.reinstatedBy ?? null,
    reinstatementReason: suspension?.reinstatementReason ?? null,
    reinstatementNote: suspension?.reinstatementNote ?? null,
    protectedAccount: user.protectedAccount,
    premium: Boolean(premium && isActivePremium(premium, now) && !suspended),
    premiumUntil: premium?.premiumUntil ?? null,
    premiumSource: premium?.source ?? null,
    premiumGrantedAt: premium?.grantedAt ?? null,
    premiumGrantedBy: premium?.grantedBy ?? null,
  }
}

const detail = async (userId: string): Promise<AdminUserDossier> => {
  const dossier = await readCatalog(bffHttp, "admin-user", { userId })
  return {
    account: accountOf(dossier, new Date()),
    reports: dossier.reports,
  }
}

const resolve = (
  report: Pick<UserReport, "threadId" | "reportId">,
  input: ResolveUserReportsInput
) =>
  sendCommand(resolveUserReport, {
    threadId: report.threadId,
    reportId: report.reportId,
    resolution: input.resolution,
    note: input.note?.trim() || null,
  })

/** Clôt les signalements ouverts du joueur, relus à l'instant ; renvoie leur nombre. */
async function resolveOpenReports(
  userId: string,
  input: ResolveUserReportsInput
): Promise<number> {
  const open = (await detail(userId)).reports.filter(
    (report) => report.status === "OPEN"
  )
  await Promise.all(open.map((report) => resolve(report, input)))
  return open.length
}

export const userModerationService = {
  catalogue,
  queue: (
    params: UserReportQueueParams
  ): Promise<SearchResponse<AdminUserRow>> =>
    readCatalog(bffHttp, "admin-user-reports", params),
  summary: (): Promise<AdminUserModerationSummaryView> =>
    readCatalog(bffHttp, "admin-user-report-stats", {}),
  detail,
  /** Suspension ; les signalements ouverts sont clos ensuite si demandé. */
  suspend: async (
    userId: string,
    input: SuspendUserInput
  ): Promise<{ resolvedReports: number }> => {
    await sendCommand(suspendUser, {
      userId,
      reason: input.reason,
      note: input.note?.trim() || null,
      durationHours: input.permanent ? null : (input.durationHours ?? null),
      permanent: input.permanent,
    })
    return {
      resolvedReports: input.resolveOpenReports
        ? await resolveOpenReports(userId, {
            resolution: "RESOLVED",
            note: "Suspension du compte",
          })
        : 0,
    }
  },
  reinstate: (userId: string, note?: string) =>
    sendCommand(reinstateUser, { userId, note: note?.trim() || null }),
  grantPremium: (userId: string, premiumUntil: string | null) =>
    sendCommand(grantPremium, { userId, premiumUntil }),
  revokePremium: (userId: string) =>
    sendCommand(revokePremium, { userId, note: null }),
  resolveReport: resolve,
  resolveReports: resolveOpenReports,
}
