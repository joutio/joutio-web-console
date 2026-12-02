import { useState } from "react"
import { Link } from "react-router-dom"
import { RefreshCw } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { formatDateTime } from "@/lib/format"
import { ApplicationSelect } from "@/shared/components/ApplicationSelect"
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/shared/components/DataState"
import { FilterBar, FilterField } from "@/shared/components/FilterBar"
import { PageHeader } from "@/shared/components/PageHeader"
import { useApplications } from "@/features/applications"
import { useProcessors } from "../hooks/useProcessors"
import type { ProcessorView } from "../lib/processors"

interface ProcessorGroup {
  application: string
  name: string
  mode: string
  instances: ProcessorView[]
  updatedAt: string
}

/** Un processor par application : ses instances sont des répliques qui se partagent les segments. */
function groupByProcessor(processors: ProcessorView[]): ProcessorGroup[] {
  const groups = new Map<string, ProcessorGroup>()
  for (const processor of processors) {
    const key = `${processor.application}/${processor.name}`
    const group = groups.get(key)
    if (group) {
      group.instances.push(processor)
      if (processor.updatedAt > group.updatedAt) group.updatedAt = processor.updatedAt
    } else {
      groups.set(key, {
        application: processor.application,
        name: processor.name,
        mode: processor.mode,
        instances: [processor],
        updatedAt: processor.updatedAt,
      })
    }
  }
  return [...groups.values()]
}

export function ProcessorsPage() {
  const { data: instances } = useApplications()
  const applications = [
    ...new Set((instances ?? []).map((instance) => instance.application)),
  ].sort()

  const [application, setApplication] = useState("")
  const [nameFilter, setNameFilter] = useState("")
  const [errorsOnly, setErrorsOnly] = useState(false)
  const { data, isPending, error, refetch, isFetching } = useProcessors(
    application || undefined,
  )

  const processors = groupByProcessor(data ?? []).filter(
    (group) =>
      (!nameFilter || group.name.toLowerCase().includes(nameFilter.toLowerCase())) &&
      (!errorsOnly || group.instances.some((instance) => instance.error)),
  )

  return (
    <section className="space-y-4">
      <PageHeader
        title="Event processors"
        description="État des processors par application, toutes instances confondues (segments, replay, erreurs)."
        actions={
          <Button
            variant="outline"
            size="sm"
            disabled={isFetching}
            onClick={() => void refetch()}
          >
            <RefreshCw
              className={isFetching ? "size-4 animate-spin" : "size-4"}
              aria-hidden
            />
            Rafraîchir
          </Button>
        }
      />

      <FilterBar>
        <FilterField label="Application">
          <ApplicationSelect
            applications={applications}
            value={application}
            onChange={setApplication}
            includeAll
          />
        </FilterField>
        <FilterField label="Nom du processor" className="min-w-[240px] flex-1">
          <Input
            value={nameFilter}
            onChange={(event) => setNameFilter(event.target.value)}
            placeholder="Filtrer par nom (ex. game-projection)"
          />
        </FilterField>
        <FilterField label="État">
          <Button
            type="button"
            variant={errorsOnly ? "destructive" : "outline"}
            size="sm"
            className="h-9"
            onClick={() => setErrorsOnly((current) => !current)}
          >
            En erreur uniquement
          </Button>
        </FilterField>
        <span className="ml-auto text-xs text-muted-foreground">
          {processors.length} processor(s)
        </span>
      </FilterBar>

      {isPending ? (
        <LoadingState />
      ) : error ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : processors.length === 0 ? (
        <EmptyState
          title="Aucun processor"
          description="Aucune remontée d'agent pour ce filtre."
        />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border bg-background">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs tracking-wide text-muted-foreground uppercase">
              <tr>
                <th className="px-4 py-2 font-medium">Application</th>
                <th className="px-4 py-2 font-medium">Processor</th>
                <th className="px-4 py-2 font-medium">Mode</th>
                <th className="px-4 py-2 font-medium">Instances</th>
                <th className="px-4 py-2 font-medium">État</th>
                <th className="px-4 py-2 font-medium">MAJ</th>
                <th className="px-4 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {processors.map((group) => {
                const running = group.instances.filter((instance) => instance.running).length
                return (
                  <tr key={`${group.application}/${group.name}`}>
                    <td className="px-4 py-2 font-medium">{group.application}</td>
                    <td className="px-4 py-2 font-mono text-xs">{group.name}</td>
                    <td className="px-4 py-2">{group.mode}</td>
                    <td className="px-4 py-2 text-xs tabular-nums">
                      {running} / {group.instances.length} démarrée(s)
                    </td>
                    <td className="px-4 py-2">
                      <div className="flex flex-wrap gap-1">
                        {group.instances.some((instance) => instance.error) ? (
                          <Badge variant="destructive">erreur</Badge>
                        ) : null}
                        {group.instances.some((instance) => instance.replaying) ? (
                          <Badge variant="outline">replay</Badge>
                        ) : null}
                        {running === group.instances.length ? (
                          <Badge variant="secondary">démarré</Badge>
                        ) : (
                          <Badge variant="outline">arrêté</Badge>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-2 whitespace-nowrap">{formatDateTime(group.updatedAt)}</td>
                    <td className="px-4 py-2 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        render={
                          <Link
                            to={`/processors/${encodeURIComponent(group.application)}/${encodeURIComponent(group.name)}`}
                          />
                        }
                      >
                        Détail
                      </Button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
