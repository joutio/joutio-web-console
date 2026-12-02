import { useState, type MouseEvent } from "react"
import { Link, useParams } from "react-router-dom"
import { ArrowLeft, Eraser, RefreshCw, RotateCcw, Trash2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { formatDateTime } from "@/lib/format"
import { EmptyState, ErrorState, LoadingState } from "@/shared/components/DataState"
import { FilterBar, FilterField } from "@/shared/components/FilterBar"
import { JsonViewer } from "@/shared/components/JsonViewer"
import { Modal } from "@/shared/components/Modal"
import { PageHeader } from "@/shared/components/PageHeader"
import { useDlqActions } from "../hooks/useDlqActions"
import { useDlqSequences } from "../hooks/useDlq"
import type { DlqEntryView, DlqFilters } from "../lib/dlq"

const PAGE_SIZE = 20

/** Ancienneté minimale du premier message d'une séquence. */
const AGES: Array<{ label: string; ms: number | null }> = [
  { label: "Toutes", ms: null },
  { label: "> 1 h", ms: 3_600_000 },
  { label: "> 24 h", ms: 86_400_000 },
  { label: "> 7 j", ms: 604_800_000 },
]

function parsePayload(payload: string | null): unknown {
  if (payload === null) return null
  try {
    return JSON.parse(payload)
  } catch {
    return payload
  }
}

function EntryDetail({ entry }: { entry: DlqEntryView }) {
  return (
    <div className="grid gap-3 px-4 pb-4 lg:grid-cols-2">
      <div className="space-y-1">
        <p className="text-xs text-muted-foreground">Contenu</p>
        {entry.payload === null ? (
          <p className="text-xs text-muted-foreground">Contenu non sérialisable.</p>
        ) : (
          <JsonViewer value={parsePayload(entry.payload)} />
        )}
      </div>
      <div className="space-y-1">
        <p className="text-xs text-muted-foreground">Métadonnées</p>
        <JsonViewer value={entry.metadata} />
      </div>
    </div>
  )
}

/** File DLQ d'un processor, partagée par ses instances. */
export function DlqProcessorPage() {
  const params = useParams<{ application: string; processor: string }>()
  const application = params.application ?? ""
  const processor = params.processor ?? ""

  const [page, setPage] = useState(0)
  const [cause, setCause] = useState("")
  const [ageMs, setAgeMs] = useState<number | null>(null)
  const [minAttempts, setMinAttempts] = useState("")
  const [now] = useState(() => Date.now())
  const filters: DlqFilters = {
    cause: cause.trim() || undefined,
    enqueuedBefore: ageMs === null ? undefined : new Date(now - ageMs).toISOString(),
    minAttempts: minAttempts ? Number(minAttempts) : undefined,
  }
  const filtered = Boolean(filters.cause || filters.enqueuedBefore || filters.minAttempts)

  const { data, isPending, error, refetch, isFetching } = useDlqSequences(
    application,
    processor,
    page,
    filters,
    PAGE_SIZE,
  )
  const actions = useDlqActions(application, processor)
  const [clearOpen, setClearOpen] = useState(false)
  const [retryAllOpen, setRetryAllOpen] = useState(false)

  const stop = (event: MouseEvent) => event.preventDefault()
  const totalPages = data ? Math.max(1, Math.ceil(data.matchingSequences / PAGE_SIZE)) : 1
  const resetPage = <T,>(setter: (value: T) => void) => (value: T) => {
    setter(value)
    setPage(0)
  }

  return (
    <section className="space-y-4">
      <PageHeader
        title="Dead Letters"
        description={`${application} — ${processor}`}
        actions={
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" render={<Link to="/dlq" />}>
              <ArrowLeft className="size-4" aria-hidden />
              Files
            </Button>
            <Button variant="outline" size="sm" disabled={isFetching} onClick={() => void refetch()}>
              <RefreshCw className={isFetching ? "size-4 animate-spin" : "size-4"} aria-hidden />
              Rafraîchir
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={actions.retryAll.isPending || (data?.matchingSequences ?? 0) === 0}
              onClick={() => setRetryAllOpen(true)}
            >
              <RotateCcw className="size-4" aria-hidden />
              {filtered ? "Relancer la sélection" : "Tout relancer"}
            </Button>
            <Button
              variant="destructive"
              size="sm"
              disabled={actions.clear.isPending || (data?.totalSize ?? 0) === 0}
              onClick={() => setClearOpen(true)}
            >
              <Eraser className="size-4" aria-hidden />
              Vider
            </Button>
          </div>
        }
      />

      <FilterBar>
        <FilterField label="Cause" className="min-w-[240px] flex-1">
          <Input
            value={cause}
            onChange={(event) => resetPage(setCause)(event.target.value)}
            placeholder="Type ou message d'erreur"
          />
        </FilterField>
        <FilterField label="Ancienneté">
          <select
            value={ageMs ?? ""}
            onChange={(event) =>
              resetPage(setAgeMs)(event.target.value === "" ? null : Number(event.target.value))
            }
            className="h-9 rounded-md border border-input bg-background px-3 text-sm"
          >
            {AGES.map((age) => (
              <option key={age.label} value={age.ms ?? ""}>
                {age.label}
              </option>
            ))}
          </select>
        </FilterField>
        <FilterField label="Essais minimum">
          <Input
            type="number"
            min={1}
            className="w-28"
            value={minAttempts}
            onChange={(event) => resetPage(setMinAttempts)(event.target.value)}
          />
        </FilterField>
      </FilterBar>

      {isPending ? (
        <LoadingState />
      ) : error ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : data.sequences.length === 0 ? (
        <EmptyState
          title={filtered ? "Aucune séquence pour ces filtres" : "Aucune séquence en échec"}
        />
      ) : (
        <>
          <div className="space-y-2">
            {data.sequences.map((sequence) => {
              const first = sequence.entries[0]
              return (
                <details key={sequence.sequenceId} className="rounded-lg border border-border bg-background">
                  <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2 px-4 py-3">
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <span className="truncate font-mono text-xs">{sequence.sequenceId}</span>
                      <Badge variant="destructive">{sequence.size} message(s)</Badge>
                      {first ? <Badge variant="outline">{first.attempts} essai(s)</Badge> : null}
                      {first ? (
                        <span className="text-xs text-muted-foreground">
                          depuis {formatDateTime(first.enqueuedAt)}
                        </span>
                      ) : null}
                      {sequence.truncated ? <Badge variant="outline">aperçu tronqué</Badge> : null}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={actions.retry.isPending}
                        onClick={(event) => {
                          stop(event)
                          actions.retry.mutate(sequence.sequenceId)
                        }}
                      >
                        <RotateCcw className="size-4" aria-hidden />
                        Relancer
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        disabled={actions.remove.isPending}
                        onClick={(event) => {
                          stop(event)
                          actions.remove.mutate(sequence.sequenceId)
                        }}
                      >
                        <Trash2 className="size-4" aria-hidden />
                        Supprimer
                      </Button>
                    </div>
                  </summary>
                  <div className="divide-y divide-border border-t border-border">
                    {sequence.entries.map((entry, index) => (
                      <details key={entry.id}>
                        <summary className="grid cursor-pointer gap-2 px-4 py-2 text-sm md:grid-cols-[3rem_1fr_1fr_auto]">
                          <span className="text-xs text-muted-foreground">#{entry.index ?? index}</span>
                          <div className="min-w-0">
                            <div className="truncate text-xs font-medium">{entry.payloadType ?? "—"}</div>
                            <div className="truncate font-mono text-xs text-muted-foreground">{entry.id}</div>
                          </div>
                          <div className="min-w-0 text-xs text-muted-foreground">
                            <div className="truncate">{entry.causeType ?? "—"}</div>
                            <div className="line-clamp-2">{entry.causeMessage ?? ""}</div>
                          </div>
                          <div className="text-xs whitespace-nowrap text-muted-foreground">
                            <div>publié {formatDateTime(entry.eventTimestamp)}</div>
                            <div>en DLQ {formatDateTime(entry.enqueuedAt)}</div>
                            <div>{entry.attempts} essai(s)</div>
                          </div>
                        </summary>
                        <EntryDetail entry={entry} />
                      </details>
                    ))}
                  </div>
                </details>
              )
            })}
          </div>

          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>
              Page {page + 1} / {totalPages} — {data.matchingSequences}
              {filtered ? ` séquence(s) retenue(s) sur ${data.totalSequences}` : " séquence(s)"},{" "}
              {data.totalSize} message(s) dans la file
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page === 0}
                onClick={() => setPage((current) => Math.max(0, current - 1))}
              >
                Précédent
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page + 1 >= totalPages}
                onClick={() => setPage((current) => current + 1)}
              >
                Suivant
              </Button>
            </div>
          </div>
        </>
      )}

      <Modal
        open={retryAllOpen}
        onClose={() => setRetryAllOpen(false)}
        title={filtered ? "Relancer les séquences retenues ?" : "Relancer toute la file ?"}
        description={`${data?.matchingSequences ?? 0} séquence(s) seront rejouées, une tentative chacune ; une séquence qui échoue encore reste dans la file. L'action est auditée.`}
        footer={
          <>
            <Button variant="outline" onClick={() => setRetryAllOpen(false)}>
              Annuler
            </Button>
            <Button
              disabled={actions.retryAll.isPending}
              onClick={() => actions.retryAll.mutate(filters, { onSuccess: () => setRetryAllOpen(false) })}
            >
              {actions.retryAll.isPending ? "Relance en cours…" : "Relancer"}
            </Button>
          </>
        }
      />

      <Modal
        open={clearOpen}
        onClose={() => setClearOpen(false)}
        title="Vider la dead-letter queue ?"
        description="Toutes les séquences de ce processor seront supprimées définitivement, quels que soient les filtres. L'action est auditée."
        footer={
          <>
            <Button variant="outline" onClick={() => setClearOpen(false)}>
              Annuler
            </Button>
            <Button
              variant="destructive"
              disabled={actions.clear.isPending}
              onClick={() => actions.clear.mutate(undefined, { onSuccess: () => setClearOpen(false) })}
            >
              Vider la DLQ
            </Button>
          </>
        }
      />
    </section>
  )
}
