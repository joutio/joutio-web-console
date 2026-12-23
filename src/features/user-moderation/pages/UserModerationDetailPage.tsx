import { useState } from "react"
import { Link, useParams } from "react-router-dom"
import {
  ArrowLeft,
  Check,
  Crown,
  Flag,
  ShieldAlert,
  ShieldCheck,
  X,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { formatDateTime } from "@/lib/format"
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/shared/components/DataState"
import { Modal } from "@/shared/components/Modal"
import { PageHeader } from "@/shared/components/PageHeader"
import {
  useGrantPremium,
  useReinstateUser,
  useResolveUserReports,
  useRevokePremium,
  useSuspendUser,
  useUserModerationDossier,
} from "../hooks/useUserModeration"
import {
  PREMIUM_SOURCE_LABELS,
  USER_REPORT_REASON_LABELS,
  type AdminUserDossier,
  USER_SUSPENSION_REASON_LABELS,
  type AdminUserReportItem,
  type UserReportResolution,
  type UserSuspensionReason,
} from "../lib/user-moderation"

export function UserModerationDetailPage() {
  const { userId = "" } = useParams<{ userId: string }>()
  const detail = useUserModerationDossier(userId)
  const [suspendOpen, setSuspendOpen] = useState(false)
  const [reinstateOpen, setReinstateOpen] = useState(false)
  const [premiumOpen, setPremiumOpen] = useState(false)

  if (detail.isLoading) {
    return <LoadingState rows={8} />
  }
  if (detail.isError) {
    return (
      <ErrorState error={detail.error} onRetry={() => void detail.refetch()} />
    )
  }
  if (!detail.data) {
    return <EmptyState title="Joueur introuvable" />
  }

  const dossier = detail.data
  const { account, profile, reports, currentSuspension, currentPremium } =
    dossier
  const suspended = account.status === "SUSPENDED"
  const name = profile?.player.pseudonym ?? account.email
  const openReports = reports.filter(
    (item) => item.report.status === "OPEN"
  ).length

  return (
    <section className="space-y-4">
      <Button
        variant="ghost"
        size="sm"
        className="px-0"
        nativeButton={false}
        render={<Link to="/user-reports" />}
      >
        <ArrowLeft className="size-4" />
        Retour
      </Button>

      <PageHeader
        title={name}
        description={`Dossier joueur · ${account.email}`}
        actions={
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={account.protectedAccount}
              onClick={() => setPremiumOpen(true)}
            >
              <Crown className="size-4" />
              {currentPremium ? "Gérer Premium" : "Offrir Premium"}
            </Button>
            {suspended ? (
              <Button
                variant="outline"
                size="sm"
                disabled={account.protectedAccount}
                onClick={() => setReinstateOpen(true)}
              >
                <ShieldCheck className="size-4" />
                Réactiver
              </Button>
            ) : (
              <Button
                variant="destructive"
                size="sm"
                disabled={account.protectedAccount}
                onClick={() => setSuspendOpen(true)}
              >
                <ShieldAlert className="size-4" />
                Suspendre
              </Button>
            )}
          </div>
        }
      />

      {account.protectedAccount ? (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800">
          Compte système protégé : aucune sanction ne peut être appliquée.
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div className="space-y-4">
          <div className="rounded-lg border border-border bg-background p-4">
            <h2 className="text-sm font-semibold">Compte</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <Row label="Statut">
                <StatusBadge
                  suspended={suspended}
                  until={account.suspendedUntil}
                />
              </Row>
              <Row label="Email">{account.email}</Row>
              <Row label="Identifiant">
                <span className="font-mono text-xs">{account.userId}</span>
              </Row>
              <Row label="Créé le">{formatDateTime(account.createdAt)}</Row>
              <Row label="Premium">
                <PremiumBadge dossier={dossier} />
              </Row>
              {currentPremium ? (
                <Row label="Origine Premium">
                  {PREMIUM_SOURCE_LABELS[currentPremium.source]}
                  {` · ${currentPremium.grantedBy}`}
                </Row>
              ) : null}
              {currentSuspension ? (
                <>
                  <Row label="Motif">
                    {USER_SUSPENSION_REASON_LABELS[currentSuspension.reason]}
                  </Row>
                  <Row label="Échéance">
                    {currentSuspension.suspendedUntil
                      ? formatDateTime(currentSuspension.suspendedUntil)
                      : "Définitive"}
                  </Row>
                  <Row label="Suspendu par">
                    {currentSuspension.suspendedBy}
                  </Row>
                  <Row label="Note interne">
                    {currentSuspension.note ?? "—"}
                  </Row>
                </>
              ) : (
                <LastReinstatement suspensions={dossier.suspensions} />
              )}
            </dl>
          </div>

          <div className="rounded-lg border border-border bg-background p-4">
            <h2 className="text-sm font-semibold">Profil public</h2>
            {profile ? (
              <dl className="mt-3 space-y-2 text-sm">
                <Row label="Pseudonyme">{profile.player.pseudonym}</Row>
                <Row label="Bio">{profile.bio ?? "—"}</Row>
                <Row label="Pays">{profile.country ?? "—"}</Row>
              </dl>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">
                Profil indisponible.
              </p>
            )}
          </div>
        </div>

        <ReportsPanel
          userId={userId}
          reports={reports}
          openReports={openReports}
        />
      </div>

      {suspendOpen ? (
        <SuspendUserModal
          userId={userId}
          open
          onClose={() => setSuspendOpen(false)}
        />
      ) : null}
      <ReinstateUserModal
        userId={userId}
        open={reinstateOpen}
        onClose={() => setReinstateOpen(false)}
      />
      {premiumOpen ? (
        <PremiumModal
          dossier={dossier}
          open
          onClose={() => setPremiumOpen(false)}
        />
      ) : null}
    </section>
  )
}

function ReportsPanel({
  userId,
  reports,
  openReports,
}: {
  userId: string
  reports: AdminUserReportItem[]
  openReports: number
}) {
  const resolve = useResolveUserReports(userId)
  const [note, setNote] = useState("")

  return (
    <div className="space-y-3 rounded-lg border border-border bg-background p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">
          Signalements{" "}
          <Badge variant="secondary" className="ml-1">
            <Flag className="size-3" />
            {openReports} ouverts / {reports.length}
          </Badge>
        </h2>
        {openReports > 0 ? (
          <Button
            size="sm"
            variant="outline"
            disabled={resolve.isPending}
            onClick={() =>
              resolve.mutate({
                input: {
                  resolution: "RESOLVED",
                  note: note.trim() || undefined,
                },
              })
            }
          >
            <Check className="size-4" />
            Tout clôturer
          </Button>
        ) : null}
      </div>

      {openReports > 0 ? (
        <Textarea
          value={note}
          onChange={(event) => setNote(event.target.value)}
          maxLength={500}
          placeholder="Note de clôture commune (optionnel)"
        />
      ) : null}

      {reports.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aucun signalement.</p>
      ) : (
        <div className="space-y-3">
          {reports.map((item) => (
            <ReportCard
              key={item.report.reportId}
              item={item}
              pending={resolve.isPending}
              onResolve={(resolution) =>
                resolve.mutate({
                  report: item.report,
                  input: {
                    resolution,
                    note: note.trim() || undefined,
                  },
                })
              }
            />
          ))}
        </div>
      )}
    </div>
  )
}

function ReportCard({
  item,
  pending,
  onResolve,
}: {
  item: AdminUserReportItem
  pending: boolean
  onResolve: (resolution: UserReportResolution) => void
}) {
  const report = item.report
  return (
    <article className="rounded-lg border border-border p-3">
      <div className="flex flex-wrap items-center gap-2">
        {report.reasons.map((reason) => (
          <Badge key={reason} variant="secondary">
            {USER_REPORT_REASON_LABELS[reason]}
          </Badge>
        ))}
        <ReportStatusBadge status={report.status} />
        <span className="ml-auto text-xs text-muted-foreground">
          {formatDateTime(report.createdAt)}
        </span>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        Signalé par{" "}
        <span className="font-medium text-foreground">
          {item.reporter?.pseudonym ?? report.reporterId}
        </span>
        {report.context === "GAME" && report.gameId
          ? ` · partie ${report.gameId}`
          : " · depuis le profil"}
      </p>
      <div className="mt-2 rounded-md bg-muted/50 p-2 text-xs">
        <p className="font-medium">Pseudonyme au moment du signalement</p>
        <p>{report.snapshot}</p>
      </div>
      {report.comment ? (
        <p className="mt-2 text-sm whitespace-pre-wrap">{report.comment}</p>
      ) : null}
      {report.resolutionNote ? (
        <p className="mt-2 rounded-md bg-emerald-50 p-2 text-xs text-emerald-800">
          Clôture : {report.resolutionNote}
        </p>
      ) : null}
      {report.status === "OPEN" ? (
        <div className="mt-3 flex justify-end gap-2">
          <Button
            variant="ghost"
            size="sm"
            disabled={pending}
            onClick={() => onResolve("DISMISSED")}
          >
            <X className="size-4" />
            Ignorer
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={pending}
            onClick={() => onResolve("RESOLVED")}
          >
            <Check className="size-4" />
            Résoudre
          </Button>
        </div>
      ) : null}
    </article>
  )
}

type CustomDurationUnit = "hours" | "days" | "weeks" | "months"

const CUSTOM_DURATION_UNITS: Record<
  CustomDurationUnit,
  { label: string; max: number; toDays: (value: number) => number }
> = {
  hours: { label: "Heures", max: 3650 * 24, toDays: (value) => value / 24 },
  days: { label: "Jours", max: 3650, toDays: (value) => value },
  weeks: { label: "Semaines", max: 521, toDays: (value) => value * 7 },
  months: { label: "Mois (30 j)", max: 121, toDays: (value) => value * 30 },
}

interface DurationOption {
  value: string
  label: string
  hours?: number
  days?: number
}

const SUSPENSION_DURATION_GROUPS: Array<{
  label: string
  options: DurationOption[]
}> = [
  {
    label: "Court terme",
    options: [
      { value: "PT1H", label: "1 heure", hours: 1 },
      { value: "PT6H", label: "6 heures", hours: 6 },
      { value: "P1D", label: "24 heures", days: 1 },
      { value: "P3D", label: "3 jours", days: 3 },
    ],
  },
  {
    label: "Moyen terme",
    options: [
      { value: "P7D", label: "7 jours", days: 7 },
      { value: "P14D", label: "14 jours", days: 14 },
      { value: "P30D", label: "30 jours", days: 30 },
    ],
  },
  {
    label: "Long terme",
    options: [
      { value: "P90D", label: "90 jours", days: 90 },
      { value: "P180D", label: "6 mois", days: 180 },
      { value: "P365D", label: "1 an", days: 365 },
    ],
  },
  {
    label: "Autre",
    options: [
      { value: "custom", label: "Personnalisée…" },
      { value: "permanent", label: "Définitive" },
    ],
  },
]

const SUSPENSION_REASON_GROUPS: Array<{
  label: string
  reasons: UserSuspensionReason[]
}> = [
  {
    label: "Comportement",
    reasons: [
      "HARASSMENT",
      "HATE_SPEECH",
      "THREATS",
      "IMPERSONATION",
      "PRIVACY_VIOLATION",
    ],
  },
  {
    label: "Contenu",
    reasons: ["INAPPROPRIATE_CONTENT", "SPAM", "COPYRIGHT"],
  },
  {
    label: "Intégrité du jeu",
    reasons: ["CHEATING", "EXPLOIT_ABUSE", "MULTIPLE_ACCOUNTS"],
  },
  {
    label: "Plateforme",
    reasons: ["TERMS_VIOLATION", "MINOR_SAFETY", "FRAUD"],
  },
  {
    label: "Autre",
    reasons: ["OTHER"],
  },
]

function durationPreview(
  mode: string,
  customValue: string,
  customUnit: CustomDurationUnit
): { error?: string; ms?: number; permanent: boolean } {
  if (mode === "permanent") {
    return { permanent: true }
  }
  if (mode !== "custom") {
    const option = SUSPENSION_DURATION_GROUPS.flatMap(
      (group) => group.options
    ).find((candidate) => candidate.value === mode)
    const ms =
      (option?.hours ?? 0) * 3_600_000 + (option?.days ?? 0) * 86_400_000
    return { ms, permanent: false }
  }
  const value = Number(customValue)
  if (!Number.isInteger(value) || value < 1) {
    return {
      error: "La durée doit être un nombre entier positif.",
      permanent: false,
    }
  }
  const unit = CUSTOM_DURATION_UNITS[customUnit]
  if (value > unit.max) {
    return {
      error: `Maximum ${unit.max.toLocaleString("fr-FR")} ${unit.label.toLowerCase()}.`,
      permanent: false,
    }
  }
  return { ms: unit.toDays(value) * 86_400_000, permanent: false }
}

function SuspendUserModal({
  userId,
  open,
  onClose,
}: {
  userId: string
  open: boolean
  onClose: () => void
}) {
  const suspend = useSuspendUser(userId)
  const [reason, setReason] = useState<UserSuspensionReason>("HARASSMENT")
  const [mode, setMode] = useState("P7D")
  const [customValue, setCustomValue] = useState("7")
  const [customUnit, setCustomUnit] = useState<CustomDurationUnit>("days")
  const [note, setNote] = useState("")
  const [resolveOpenReports, setResolveOpenReports] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [openedAt] = useState(() => Date.now())

  const permanent = mode === "permanent"
  const custom = mode === "custom"
  const customUnitConfig = CUSTOM_DURATION_UNITS[customUnit]
  const durationInfo = durationPreview(mode, customValue, customUnit)
  const until =
    !durationInfo.permanent && durationInfo.ms
      ? new Date(openedAt + durationInfo.ms).toISOString()
      : null

  const submit = () => {
    if (durationInfo.error) {
      setError(durationInfo.error)
      return
    }
    setError(null)
    const durationHours = Math.round((durationInfo.ms ?? 0) / 3_600_000)
    suspend.mutate(
      {
        reason,
        note: note.trim() || undefined,
        durationHours: permanent ? null : durationHours,
        resolveOpenReports,
      },
      {
        onSuccess: () => {
          setNote("")
          onClose()
        },
      }
    )
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Suspendre le compte"
      description="Le joueur sera déconnecté immédiatement et ne pourra plus se connecter."
      footer={
        <>
          <Button
            variant="ghost"
            onClick={onClose}
            disabled={suspend.isPending}
          >
            Annuler
          </Button>
          <Button
            variant="destructive"
            onClick={submit}
            disabled={suspend.isPending || Boolean(durationInfo.error)}
          >
            {suspend.isPending ? "Suspension…" : "Suspendre"}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">Motif</label>
          <Select
            value={reason}
            onValueChange={(value) =>
              setReason((value ?? "HARASSMENT") as UserSuspensionReason)
            }
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SUSPENSION_REASON_GROUPS.map((group) => (
                <SelectGroup key={group.label}>
                  <SelectLabel>{group.label}</SelectLabel>
                  {group.reasons.map((value) => (
                    <SelectItem key={value} value={value}>
                      {USER_SUSPENSION_REASON_LABELS[value]}
                    </SelectItem>
                  ))}
                </SelectGroup>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">Durée</label>
          <Select
            value={mode}
            onValueChange={(value) => setMode(value ?? "P7D")}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SUSPENSION_DURATION_GROUPS.map((group) => (
                <SelectGroup key={group.label}>
                  <SelectLabel>{group.label}</SelectLabel>
                  {group.options.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              ))}
            </SelectContent>
          </Select>
        </div>

        {custom ? (
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-2">
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">Valeur</label>
              <Input
                type="number"
                min={1}
                max={customUnitConfig.max}
                value={customValue}
                onChange={(event) => setCustomValue(event.target.value)}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">Unité</label>
              <Select
                value={customUnit}
                onValueChange={(value) =>
                  setCustomUnit((value ?? "days") as CustomDurationUnit)
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(CUSTOM_DURATION_UNITS).map(
                    ([value, unit]) => (
                      <SelectItem key={value} value={value}>
                        {unit.label}
                      </SelectItem>
                    )
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>
        ) : null}

        {durationInfo.error ? (
          <p className="text-xs text-destructive">{durationInfo.error}</p>
        ) : permanent ? (
          <p className="rounded-md bg-amber-50 p-2 text-xs text-amber-800">
            Suspension définitive : elle ne pourra être levée que par une
            réactivation manuelle.
          </p>
        ) : until ? (
          <p className="text-xs text-muted-foreground">
            Fin prévue : {formatDateTime(until)}
          </p>
        ) : null}

        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">
            Note interne (jamais visible par le joueur)
          </label>
          <Textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            maxLength={500}
            placeholder="Contexte de la décision…"
          />
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={resolveOpenReports}
            onChange={(event) => setResolveOpenReports(event.target.checked)}
          />
          Clôturer les signalements ouverts après la suspension
        </label>

        {error ? <p className="text-xs text-destructive">{error}</p> : null}
      </div>
    </Modal>
  )
}

function ReinstateUserModal({
  userId,
  open,
  onClose,
}: {
  userId: string
  open: boolean
  onClose: () => void
}) {
  const reinstate = useReinstateUser(userId)
  const [note, setNote] = useState("")

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Réactiver le compte"
      description="Le joueur pourra se reconnecter immédiatement."
      footer={
        <>
          <Button
            variant="ghost"
            onClick={onClose}
            disabled={reinstate.isPending}
          >
            Annuler
          </Button>
          <Button
            onClick={() =>
              reinstate.mutate(note.trim() || undefined, {
                onSuccess: () => {
                  setNote("")
                  onClose()
                },
              })
            }
            disabled={reinstate.isPending}
          >
            {reinstate.isPending ? "Réactivation…" : "Réactiver"}
          </Button>
        </>
      }
    >
      <div className="space-y-1">
        <label className="text-xs text-muted-foreground">
          Note interne (optionnel)
        </label>
        <Textarea
          value={note}
          onChange={(event) => setNote(event.target.value)}
          maxLength={500}
        />
      </div>
    </Modal>
  )
}

function PremiumBadge({ dossier }: { dossier: AdminUserDossier }) {
  const premium = dossier.currentPremium
  if (!premium) {
    return <span className="text-muted-foreground">Non</span>
  }
  if (!dossier.premium) {
    return (
      <span className="text-muted-foreground">Neutralisé (suspension)</span>
    )
  }
  return (
    <Badge variant="outline">
      <Crown className="size-3" />
      {premium.premiumUntil
        ? `Jusqu'au ${formatDateTime(premium.premiumUntil)}`
        : "Sans échéance"}
    </Badge>
  )
}

/** La dernière réactivation, quand le compte n'est pas suspendu. */
function LastReinstatement({
  suspensions,
}: {
  suspensions: AdminUserDossier["suspensions"]
}) {
  const last = suspensions.at(-1)
  if (!last?.reinstatedAt) {
    return null
  }
  return (
    <>
      <Row label="Réactivé le">{formatDateTime(last.reinstatedAt)}</Row>
      <Row label="Réactivé par">{last.reinstatedBy ?? "—"}</Row>
    </>
  )
}

const PREMIUM_MAX_DAYS = 3650

function PremiumModal({
  dossier,
  open,
  onClose,
}: {
  dossier: AdminUserDossier
  open: boolean
  onClose: () => void
}) {
  const userId = dossier.account.userId
  const granted = dossier.currentPremium !== null
  const grant = useGrantPremium(userId)
  const revoke = useRevokePremium(userId)
  const [days, setDays] = useState("")
  const pending = grant.isPending || revoke.isPending
  const durationDays = days.trim() === "" ? null : Number(days)
  const invalid =
    durationDays !== null &&
    (!Number.isInteger(durationDays) ||
      durationDays < 1 ||
      durationDays > PREMIUM_MAX_DAYS)

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={granted ? "Gérer Premium" : "Offrir Premium"}
      description="Attribution manuelle (support, testeurs). Le droit court à partir de maintenant ; il est actif en quelques secondes, sans reconnexion du joueur."
      footer={
        <>
          {granted ? (
            <Button
              variant="destructive"
              className="mr-auto"
              onClick={() => revoke.mutate(undefined, { onSuccess: onClose })}
              disabled={pending}
            >
              {revoke.isPending ? "Retrait…" : "Retirer Premium"}
            </Button>
          ) : null}
          <Button variant="ghost" onClick={onClose} disabled={pending}>
            Annuler
          </Button>
          <Button
            onClick={() => grant.mutate(durationDays, { onSuccess: onClose })}
            disabled={pending || invalid}
          >
            {grant.isPending
              ? "Enregistrement…"
              : granted
                ? "Remplacer le droit"
                : "Offrir Premium"}
          </Button>
        </>
      }
    >
      <div className="space-y-1">
        <label className="text-xs text-muted-foreground" htmlFor="premium-days">
          Durée en jours (vide = sans échéance)
        </label>
        <Input
          id="premium-days"
          type="number"
          min={1}
          max={PREMIUM_MAX_DAYS}
          value={days}
          onChange={(event) => setDays(event.target.value)}
        />
        {invalid ? (
          <p className="text-xs text-destructive">
            Un nombre entier de jours, de 1 à {PREMIUM_MAX_DAYS}.
          </p>
        ) : null}
        {dossier.account.status === "SUSPENDED" ? (
          <p className="text-xs text-muted-foreground">
            Compte suspendu : le droit sera enregistré mais neutralisé jusqu'à
            la réactivation.
          </p>
        ) : null}
      </div>
    </Modal>
  )
}

function StatusBadge({
  suspended,
  until,
}: {
  suspended: boolean
  until: string | null
}) {
  return suspended ? (
    <Badge
      variant="destructive"
      title={until ? `Jusqu'au ${formatDateTime(until)}` : "Définitive"}
    >
      <ShieldAlert className="size-3" />
      Suspendu
    </Badge>
  ) : (
    <Badge variant="outline">Actif</Badge>
  )
}

function ReportStatusBadge({
  status,
}: {
  status: "OPEN" | "RESOLVED" | "DISMISSED"
}) {
  if (status === "OPEN") {
    return <Badge variant="destructive">Ouvert</Badge>
  }
  if (status === "RESOLVED") {
    return <Badge variant="outline">Résolu</Badge>
  }
  return <Badge variant="outline">Ignoré</Badge>
}

function Row({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right">{children}</dd>
    </div>
  )
}
