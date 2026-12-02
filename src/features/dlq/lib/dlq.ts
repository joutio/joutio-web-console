import { api } from "@/lib/api"
import { ENDPOINTS } from "@/lib/endpoints"

/** Une file par application et processor : la DLQ est une table partagée par les répliques. */
export interface DlqStatView {
  application: string
  processor: string
  size: number
  sequences: number
  updatedAt: string
}

export interface DlqEntryView {
  id: string
  index: number | null
  payloadType: string | null
  causeType: string | null
  causeMessage: string | null
  enqueuedAt: string
  lastTouched: string
  eventTimestamp: string | null
  /** Traitements en échec (0 : placé derrière un message en échec de la même séquence). */
  attempts: number
  /** JSON tronqué à 4 000 caractères. */
  payload: string | null
  metadata: Record<string, string | null>
}

export interface DlqSequenceView {
  sequenceId: string
  size: number
  truncated: boolean
  entries: DlqEntryView[]
}

export interface DlqSequencesPage {
  page: number
  size: number
  totalSequences: number
  totalSize: number
  /** Séquences retenues par les filtres. */
  matchingSequences: number
  sequences: DlqSequenceView[]
}

/** Filtres d'une file, appliqués au premier message de chaque séquence (celui qui la bloque). */
export interface DlqFilters {
  cause?: string
  enqueuedBefore?: string
  minAttempts?: number
}

export interface DlqBulkRetryResult {
  attempted: number
  processed: number
  remainingSequences: number
}

function params(filters: DlqFilters) {
  return {
    cause: filters.cause || undefined,
    enqueuedBefore: filters.enqueuedBefore,
    minAttempts: filters.minAttempts,
  }
}

export const dlqService = {
  stats: (): Promise<DlqStatView[]> => api.get<DlqStatView[]>(ENDPOINTS.console.dlq),
  sequences: (
    application: string,
    processor: string,
    page: number,
    filters: DlqFilters,
    size = 20,
  ): Promise<DlqSequencesPage> =>
    api.get<DlqSequencesPage>(ENDPOINTS.console.dlqSequences(application, processor), {
      params: { page, size, ...params(filters) },
    }),
}

export const dlqActionsService = {
  retrySequence: (application: string, processor: string, sequenceId: string) =>
    api.post<{ processed: boolean }>(
      ENDPOINTS.console.actions.retryDlqSequence(application, processor, sequenceId),
    ),
  retryAll: (application: string, processor: string, filters: DlqFilters) =>
    api.post<DlqBulkRetryResult>(ENDPOINTS.console.actions.retryDlq(application, processor), undefined, {
      params: params(filters),
      timeoutMs: 120_000,
    }),
  deleteSequence: (application: string, processor: string, sequenceId: string) =>
    api.delete<{ deleted: number }>(
      ENDPOINTS.console.actions.deleteDlqSequence(application, processor, sequenceId),
    ),
  clear: (application: string, processor: string) =>
    api.post<{ cleared: boolean }>(ENDPOINTS.console.actions.clearDlq(application, processor)),
}
