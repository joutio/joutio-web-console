import { Link, useParams } from "react-router-dom"
import { ArrowLeft, Merge, Network, Pause, Play, RefreshCw, Scissors } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatDateTime, formatPosition } from "@/lib/format"
import { ErrorState, LoadingState } from "@/shared/components/DataState"
import { useProcessorActions } from "../hooks/useProcessorActions"
import { useProcessorDetail } from "../hooks/useProcessors"

export function ProcessorDetailPage() {
  const params = useParams<{
    application: string
    instanceId: string
    name: string
  }>()
  const application = params.application ?? ""
  const instanceId = params.instanceId ?? ""
  const name = params.name ?? ""

  const { data, isPending, error, refetch, isFetching } = useProcessorDetail(
    application,
    instanceId,
    name,
  )
  const actions = useProcessorActions(application, instanceId, name)

  if (isPending) {
    return <LoadingState />
  }
  if (error || !data) {
    return <ErrorState error={error} onRetry={() => void refetch()} />
  }

  const { processor, segments } = data
  const busy =
    actions.pause.isPending ||
    actions.start.isPending ||
    actions.split.isPending ||
    actions.merge.isPending
  const maxLag = segments.reduce<number | null>(
    (max, segment) => (segment.lag === null ? max : Math.max(max ?? 0, segment.lag)),
    null,
  )

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Button variant="link" size="sm" className="px-0" render={<Link to="/processors" />}>
            <ArrowLeft className="size-4" aria-hidden />
            Processors
          </Button>
          <h1 className="font-heading font-mono text-xl font-semibold">{processor.name}</h1>
          <p className="text-sm text-muted-foreground">
            {processor.application} / <span className="font-mono">{processor.instanceId}</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={isFetching}
            onClick={() => void refetch()}
          >
            <RefreshCw className={isFetching ? "size-4 animate-spin" : "size-4"} aria-hidden />
            Rafraîchir
          </Button>
          {processor.running ? (
            <Button
              variant="outline"
              size="sm"
              disabled={busy}
              onClick={() => actions.pause.mutate()}
            >
              <Pause className="size-4" aria-hidden />
              Pause
            </Button>
          ) : (
            <Button
              variant="outline"
              size="sm"
              disabled={busy}
              onClick={() => actions.start.mutate()}
            >
              <Play className="size-4" aria-hidden />
              Start
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            title="Segments, replay et métriques sur toutes les instances"
            render={
              <Link
                to={`/processors/${encodeURIComponent(application)}/${encodeURIComponent(name)}`}
              />
            }
          >
            <Network className="size-4" aria-hidden />
            Vue cluster
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">État</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-muted-foreground">Mode</p>
            <p>{processor.mode}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Statut</p>
            <div className="mt-1 flex flex-wrap gap-1">
              {processor.error ? <Badge variant="destructive">erreur</Badge> : null}
              {processor.replaying ? <Badge variant="outline">replay</Badge> : null}
              {processor.running ? (
                <Badge variant="secondary">démarré</Badge>
              ) : (
                <Badge variant="outline">arrêté</Badge>
              )}
            </div>
          </div>
          <div>
            <p className="text-muted-foreground">Reset supporté</p>
            <p>{processor.supportsReset ? "oui" : "non"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Dernière remontée</p>
            <p>{formatDateTime(processor.updatedAt)}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Token store</p>
            <p className="truncate font-mono text-xs" title={processor.tokenStoreIdentifier ?? undefined}>
              {processor.tokenStoreIdentifier ?? "—"}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Segments / capacité / threads</p>
            <p>
              {segments.length} / {processor.capacity || "—"} / {processor.activeThreads}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Lag (messages de retard)</p>
            <p>
              {maxLag !== null ? (
                <Badge variant={maxLag > 0 ? "destructive" : "secondary"}>
                  {maxLag.toLocaleString("fr-FR")}
                </Badge>
              ) : (
                "—"
              )}
            </p>
          </div>
          {processor.warnings.length > 0 ? (
            <div className="sm:col-span-2 lg:col-span-4">
              <p className="text-muted-foreground">Warnings</p>
              <div className="mt-1 flex flex-wrap gap-1">
                {processor.warnings.map((warning) => (
                  <Badge key={warning} variant="destructive">
                    {warning}
                  </Badge>
                ))}
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <div className="overflow-x-auto rounded-lg border border-border bg-background">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs tracking-wide text-muted-foreground uppercase">
            <tr>
              <th className="px-4 py-2 font-medium">Segment</th>
              <th className="px-4 py-2 font-medium">Position</th>
              <th className="px-4 py-2 font-medium">Lag</th>
              <th className="px-4 py-2 font-medium">État</th>
              <th className="px-4 py-2 font-medium">Détail</th>
              <th className="px-4 py-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {segments.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-muted-foreground">
                  Aucun segment remonté.
                </td>
              </tr>
            ) : (
              segments.map((segment) => (
                <tr key={segment.segmentId}>
                  <td className="px-4 py-2 font-mono text-xs">
                    {segment.segmentId} (mask {segment.mask}, {segment.onePartOf} segment(s))
                  </td>
                  <td className="px-4 py-2 text-xs">
                    <div>courante : {formatPosition(segment.currentPosition)}</div>
                    {segment.resetPosition !== null ? (
                      <div className="text-muted-foreground">
                        reset : {formatPosition(segment.resetPosition)}
                      </div>
                    ) : null}
                  </td>
                  <td className="px-4 py-2 text-xs">
                    {segment.lag === null ? "—" : segment.lag.toLocaleString("fr-FR")}
                  </td>
                  <td className="px-4 py-2">
                    <div className="flex flex-wrap gap-1">
                      {segment.errorState ? (
                        <Badge variant="destructive">erreur</Badge>
                      ) : null}
                      {segment.replaying ? <Badge variant="outline">replay</Badge> : null}
                      {segment.merging ? <Badge variant="outline">merge</Badge> : null}
                      {segment.caughtUp ? (
                        <Badge variant="secondary">à jour</Badge>
                      ) : (
                        <Badge variant="default">en retard</Badge>
                      )}
                    </div>
                  </td>
                  <td className="max-w-md px-4 py-2 text-xs text-muted-foreground">
                    {segment.errorState ? (
                      <>
                        <div>{segment.errorType}</div>
                        <div className="line-clamp-2">{segment.errorMessage}</div>
                      </>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-4 py-2 text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={busy}
                        title="Split du segment"
                        onClick={() => actions.split.mutate(segment.segmentId)}
                      >
                        <Scissors className="size-4" aria-hidden />
                        Split
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={busy}
                        title="Merge du segment"
                        onClick={() => actions.merge.mutate(segment.segmentId)}
                      >
                        <Merge className="size-4" aria-hidden />
                        Merge
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

    </section>
  )
}
