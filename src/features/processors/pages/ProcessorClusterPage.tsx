import { useState } from "react"
import { Link, useParams } from "react-router-dom"
import { ArrowLeft, LogOut, Pause, Play, RefreshCw, RotateCcw } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { formatDateTime, formatPosition } from "@/lib/format"
import { ErrorState, LoadingState } from "@/shared/components/DataState"
import { Modal } from "@/shared/components/Modal"
import { RangeSelector, type MetricsRange } from "@/shared/components/RangeSelector"
import { StatCard } from "@/shared/components/StatCard"
import { TimeSeriesChart } from "@/shared/components/TimeSeriesChart"
import { useProcessorClusterActions } from "../hooks/useProcessorActions"
import { useProcessorMetrics } from "../hooks/useProcessorMetrics"
import { useProcessorCluster } from "../hooks/useProcessors"
import type { ClaimState, ClusterSegmentView } from "../lib/processors"

type ResetPosition = "TAIL" | "HEAD" | "INSTANT"

const CLAIM_LABELS: Record<ClaimState, string> = {
  CLAIMED: "tenu",
  UNCLAIMED: "libre",
  STALE: "figé",
}

function claimVariant(claim: ClaimState): "secondary" | "outline" | "destructive" {
  if (claim === "STALE") return "destructive"
  if (claim === "UNCLAIMED") return "outline"
  return "secondary"
}

function ProgressBar({ value }: { value: number }) {
  const percent = Math.round(value * 100)
  return (
    <div className="flex items-center gap-2" title={`${percent} %`}>
      <div className="h-1.5 w-24 overflow-hidden rounded-full bg-muted">
        <div className="h-full bg-primary" style={{ width: `${percent}%` }} />
      </div>
      <span className="text-xs tabular-nums text-muted-foreground">{percent} %</span>
    </div>
  )
}

function SegmentState({ segment }: { segment: ClusterSegmentView }) {
  return (
    <div className="flex flex-wrap gap-1">
      {segment.errorState ? <Badge variant="destructive">erreur</Badge> : null}
      {segment.replaying ? <Badge variant="outline">replay</Badge> : null}
      {segment.caughtUp === true ? <Badge variant="secondary">à jour</Badge> : null}
      {segment.caughtUp === false && !segment.replaying ? (
        <Badge variant="default">en retard</Badge>
      ) : null}
      {segment.caughtUp === null ? (
        <span className="text-xs text-muted-foreground">non traité</span>
      ) : null}
    </div>
  )
}

/** Un processor sur toutes ses répliques : qui tient quel segment, claims, capacité, lag, replay. */
export function ProcessorClusterPage() {
  const params = useParams<{ application: string; name: string }>()
  const application = params.application ?? ""
  const name = params.name ?? ""

  const { data, isPending, error, refetch, isFetching } = useProcessorCluster(application, name)
  const actions = useProcessorClusterActions(application, name)
  const [range, setRange] = useState<MetricsRange>("1h")
  const metrics = useProcessorMetrics(application, name, range)
  const [replayOpen, setReplayOpen] = useState(false)
  const [position, setPosition] = useState<ResetPosition>("TAIL")
  const [instant, setInstant] = useState("")

  if (isPending) {
    return <LoadingState />
  }
  if (error || !data) {
    return <ErrorState error={error} onRetry={() => void refetch()} />
  }

  const busy =
    actions.pauseAll.isPending ||
    actions.startAll.isPending ||
    actions.replay.isPending ||
    actions.release.isPending
  const running = data.instances.filter((instance) => instance.running).length
  const instancePath = (instanceId: string) =>
    `/processors/${encodeURIComponent(application)}/${encodeURIComponent(instanceId)}/${encodeURIComponent(name)}`

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Button variant="link" size="sm" className="px-0" render={<Link to="/processors" />}>
            <ArrowLeft className="size-4" aria-hidden />
            Processors
          </Button>
          <h1 className="font-heading font-mono text-xl font-semibold">{name}</h1>
          <p className="text-sm text-muted-foreground">
            {application} — {data.instances.length} instance(s), {running} démarrée(s)
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" disabled={isFetching} onClick={() => void refetch()}>
            <RefreshCw className={isFetching ? "size-4 animate-spin" : "size-4"} aria-hidden />
            Rafraîchir
          </Button>
          <Button variant="outline" size="sm" disabled={busy} onClick={() => actions.pauseAll.mutate()}>
            <Pause className="size-4" aria-hidden />
            Pause partout
          </Button>
          <Button variant="outline" size="sm" disabled={busy} onClick={() => actions.startAll.mutate()}>
            <Play className="size-4" aria-hidden />
            Démarrer partout
          </Button>
          <Button
            variant="destructive"
            size="sm"
            disabled={busy || !data.supportsReset || data.replay !== null}
            title={data.supportsReset ? undefined : "Ce processor ne supporte pas le reset"}
            onClick={() => setReplayOpen(true)}
          >
            <RotateCcw className="size-4" aria-hidden />
            Replay
          </Button>
        </div>
      </div>

      {data.replay ? (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-muted/40 px-4 py-3 text-sm">
          <Badge variant="outline">replay en cours</Badge>
          <span>{data.replay.segments} segment(s) en replay</span>
          {data.replay.progress !== null ? <ProgressBar value={data.replay.progress} /> : null}
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="Segments" value={data.segments.length} />
        <StatCard
          label="Segments libres"
          value={data.unclaimed}
          tone={data.unclaimed > 0 ? "warning" : "default"}
          hint="sans propriétaire dans le token store"
        />
        <StatCard
          label="Claims figés"
          value={data.staleClaims}
          tone={data.staleClaims > 0 ? "danger" : "default"}
          hint="claim non renouvelé (pod bloqué ou disparu)"
        />
        <StatCard label="Threads libres" value={data.freeThreads} hint="toutes instances" />
        <StatCard
          label="Lag max"
          value={data.maxLag === null ? "—" : data.maxLag.toLocaleString("fr-FR")}
          tone={data.maxLag !== null && data.maxLag > 0 ? "warning" : "default"}
          hint="messages non lus"
        />
      </div>

      <div className="overflow-x-auto rounded-lg border border-border bg-background">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs tracking-wide text-muted-foreground uppercase">
            <tr>
              <th className="px-4 py-2 font-medium">Segment</th>
              <th className="px-4 py-2 font-medium">Instance</th>
              <th className="px-4 py-2 font-medium">Claim</th>
              <th className="px-4 py-2 font-medium">État</th>
              <th className="px-4 py-2 font-medium">Position</th>
              <th className="px-4 py-2 font-medium">Lag</th>
              <th className="px-4 py-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data.segments.map((segment) => (
              <tr key={segment.segmentId}>
                <td className="px-4 py-2 font-mono text-xs">
                  {segment.segmentId}
                  {segment.onePartOf ? (
                    <span className="text-muted-foreground"> (1/{segment.onePartOf})</span>
                  ) : null}
                </td>
                <td className="px-4 py-2 text-xs">
                  {segment.instanceId ? (
                    <Link className="font-mono underline-offset-2 hover:underline" to={instancePath(segment.instanceId)}>
                      {segment.instanceId}
                    </Link>
                  ) : (
                    <span className="font-mono text-muted-foreground">{segment.owner ?? "—"}</span>
                  )}
                </td>
                <td className="px-4 py-2 text-xs">
                  <Badge variant={claimVariant(segment.claim)}>{CLAIM_LABELS[segment.claim]}</Badge>
                  {segment.claimedAt ? (
                    <div className="mt-1 text-muted-foreground">{formatDateTime(segment.claimedAt)}</div>
                  ) : null}
                </td>
                <td className="px-4 py-2">
                  <SegmentState segment={segment} />
                  {segment.replayProgress !== null ? (
                    <div className="mt-1">
                      <ProgressBar value={segment.replayProgress} />
                    </div>
                  ) : null}
                  {segment.errorState ? (
                    <div className="mt-1 max-w-xs text-xs text-muted-foreground">
                      <div>{segment.errorType}</div>
                      <div className="line-clamp-2">{segment.errorMessage}</div>
                    </div>
                  ) : null}
                </td>
                <td className="px-4 py-2 text-xs">
                  <div>{formatPosition(segment.currentPosition)}</div>
                  {segment.resetPosition !== null ? (
                    <div className="text-muted-foreground">reset : {formatPosition(segment.resetPosition)}</div>
                  ) : null}
                </td>
                <td className="px-4 py-2 text-xs tabular-nums">
                  {segment.lag === null ? "—" : segment.lag.toLocaleString("fr-FR")}
                </td>
                <td className="px-4 py-2 text-right">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={busy || segment.claim === "UNCLAIMED" || segment.instanceId === null}
                    title="Libérer le segment : une autre instance le reprend"
                    onClick={() => actions.release.mutate(segment.segmentId)}
                  >
                    <LogOut className="size-4" aria-hidden />
                    Libérer
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="overflow-x-auto rounded-lg border border-border bg-background">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs tracking-wide text-muted-foreground uppercase">
            <tr>
              <th className="px-4 py-2 font-medium">Instance</th>
              <th className="px-4 py-2 font-medium">État</th>
              <th className="px-4 py-2 font-medium">Threads</th>
              <th className="px-4 py-2 font-medium">Dernière remontée</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data.instances.map((instance) => (
              <tr key={instance.instanceId}>
                <td className="px-4 py-2">
                  <Link className="font-mono text-xs underline-offset-2 hover:underline" to={instancePath(instance.instanceId)}>
                    {instance.instanceId}
                  </Link>
                  <div className="font-mono text-xs text-muted-foreground">{instance.tokenOwner ?? "—"}</div>
                </td>
                <td className="px-4 py-2">
                  <div className="flex flex-wrap gap-1">
                    {instance.error ? <Badge variant="destructive">erreur</Badge> : null}
                    {instance.replaying ? <Badge variant="outline">replay</Badge> : null}
                    {instance.running ? (
                      <Badge variant="secondary">démarré</Badge>
                    ) : (
                      <Badge variant="outline">arrêté</Badge>
                    )}
                  </div>
                </td>
                <td className="px-4 py-2 text-xs tabular-nums">
                  {instance.activeThreads} / {instance.capacity}
                </td>
                <td className="px-4 py-2 text-xs whitespace-nowrap">{formatDateTime(instance.lastSeen)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium">Métriques (toutes instances)</h2>
          <RangeSelector value={range} onChange={setRange} />
        </div>
        <div className="grid gap-3 lg:grid-cols-2">
          <TimeSeriesChart title="Lag par segment (messages)" result={metrics.data?.lag} labelKey="segment" />
          <TimeSeriesChart
            title="Âge des événements au traitement (p95)"
            result={metrics.data?.eventAgeP95}
            labelKey="__none"
            unit="s"
          />
          <TimeSeriesChart title="Événements traités (par résultat)" result={metrics.data?.processed} unit="/s" />
          <TimeSeriesChart
            title="Durée de traitement p90"
            result={metrics.data?.durationP90}
            labelKey="__none"
            unit="s"
          />
          <TimeSeriesChart title="Dead-letter queue (messages)" result={metrics.data?.dlqSize} labelKey="__none" />
          <TimeSeriesChart title="Replay en cours (1 = oui)" result={metrics.data?.replaying} labelKey="__none" />
        </div>
      </div>

      <Modal
        open={replayOpen}
        onClose={() => setReplayOpen(false)}
        title="Replay du processor"
        description={`La console met le processor en pause sur les ${data.instances.length} instance(s), attend leur arrêt, remet les tokens à la position choisie (les @ResetHandler s'exécutent), puis redémarre partout. Une seule entrée d'audit.`}
        footer={
          <>
            <Button variant="outline" onClick={() => setReplayOpen(false)}>
              Annuler
            </Button>
            <Button
              variant="destructive"
              disabled={actions.replay.isPending || (position === "INSTANT" && !instant)}
              onClick={() =>
                actions.replay.mutate(
                  {
                    position,
                    instant: position === "INSTANT" ? new Date(instant).toISOString() : undefined,
                  },
                  { onSuccess: () => setReplayOpen(false) },
                )
              }
            >
              {actions.replay.isPending ? "Replay en préparation…" : "Lancer le replay"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="space-y-1">
            <Label htmlFor="replay-position">Position de départ</Label>
            <select
              id="replay-position"
              value={position}
              onChange={(event) => setPosition(event.target.value as ResetPosition)}
              className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="TAIL">Début du flux (tout rejouer)</option>
              <option value="HEAD">Fin du flux (ignorer le passé)</option>
              <option value="INSTANT">Instant précis</option>
            </select>
          </div>
          {position === "INSTANT" ? (
            <div className="space-y-1">
              <Label htmlFor="replay-instant">Instant</Label>
              <input
                id="replay-instant"
                type="datetime-local"
                value={instant}
                onChange={(event) => setInstant(event.target.value)}
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              />
            </div>
          ) : null}
        </div>
      </Modal>
    </section>
  )
}
