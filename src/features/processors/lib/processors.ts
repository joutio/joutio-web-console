import { api } from "@/lib/api"
import { ENDPOINTS } from "@/lib/endpoints"
import type { PrometheusResult } from "@/lib/metrics"

export interface ProcessorView {
  application: string
  instanceId: string
  name: string
  mode: string
  running: boolean
  error: boolean
  replaying: boolean
  supportsReset: boolean
  canPause: boolean
  canPlay: boolean
  canSplit: boolean
  canMerge: boolean
  tokenStoreIdentifier: string | null
  activeThreads: number
  capacity: number
  warnings: string[]
  updatedAt: string
}

export interface SegmentView {
  segmentId: number
  mask: number
  caughtUp: boolean
  replaying: boolean
  merging: boolean
  errorState: boolean
  currentPosition: number | null
  resetPosition: number | null
  /** Messages de la tête du flux pas encore lus (calculé par l'agent toutes les 15 s). */
  lag: number | null
  onePartOf: number
  errorType: string | null
  errorMessage: string | null
}

export interface ProcessorDetailView {
  processor: ProcessorView
  segments: SegmentView[]
}

/** État d'un claim du token store : tenu, libre, ou figé (pas renouvelé, pod bloqué ou disparu). */
export type ClaimState = "CLAIMED" | "UNCLAIMED" | "STALE"

export interface ClusterInstanceView {
  instanceId: string
  tokenOwner: string | null
  lastSeen: string | null
  running: boolean
  error: boolean
  replaying: boolean
  activeThreads: number
  capacity: number
}

export interface ClusterSegmentView {
  segmentId: number
  onePartOf: number | null
  owner: string | null
  instanceId: string | null
  claimedAt: string | null
  claim: ClaimState
  caughtUp: boolean | null
  replaying: boolean
  errorState: boolean
  errorType: string | null
  errorMessage: string | null
  currentPosition: number | null
  resetPosition: number | null
  lag: number | null
  /** Part du replay déjà rejouée (0 à 1). */
  replayProgress: number | null
}

/** Un processor vu sur toutes les répliques de son application. */
export interface ProcessorClusterView {
  application: string
  name: string
  supportsReset: boolean
  instances: ClusterInstanceView[]
  segments: ClusterSegmentView[]
  unclaimed: number
  staleClaims: number
  freeThreads: number
  maxLag: number | null
  replay: { segments: number; progress: number | null } | null
}

/** Séries Prometheus du processor, toutes répliques confondues. */
export interface ProcessorMetricsView {
  processed: PrometheusResult
  durationP90: PrometheusResult
  dlqSize: PrometheusResult
  lag: PrometheusResult
  eventAgeP95: PrometheusResult
  replaying: PrometheusResult
}

export interface ResetPayload {
  position: "TAIL" | "HEAD" | "INSTANT"
  instant?: string
}

export interface ReplayResult {
  instances: number
  position: string
  instant: string | null
  startFailures: string[]
}

export interface AllInstancesResult {
  instances: number
  succeeded: number
  failures: string[]
}

export const processorsService = {
  list: (application?: string): Promise<ProcessorView[]> =>
    api.get<ProcessorView[]>(ENDPOINTS.console.processors, {
      params: { application },
    }),
  detail: (
    application: string,
    instanceId: string,
    name: string,
  ): Promise<ProcessorDetailView> =>
    api.get<ProcessorDetailView>(
      ENDPOINTS.console.processor(application, instanceId, name),
    ),
  cluster: (application: string, name: string): Promise<ProcessorClusterView> =>
    api.get<ProcessorClusterView>(ENDPOINTS.console.processorCluster(application, name)),
  metrics: (
    application: string,
    name: string,
    range: string,
  ): Promise<ProcessorMetricsView> =>
    api.get<ProcessorMetricsView>(
      ENDPOINTS.console.metrics.processor(application, name),
      { params: { range } },
    ),
}

/** Pause et attente de l'arrêt sur chaque instance : plus long qu'une lecture. */
const LONG_ACTION_TIMEOUT_MS = 120_000

export const processorActionsService = {
  pause: (application: string, instanceId: string, name: string) =>
    api.post<void>(ENDPOINTS.console.actions.pauseProcessor(application, instanceId, name)),
  start: (application: string, instanceId: string, name: string) =>
    api.post<void>(ENDPOINTS.console.actions.startProcessor(application, instanceId, name)),
  pauseAll: (application: string, name: string) =>
    api.post<AllInstancesResult>(ENDPOINTS.console.actions.pauseAllProcessor(application, name)),
  startAll: (application: string, name: string) =>
    api.post<AllInstancesResult>(ENDPOINTS.console.actions.startAllProcessor(application, name)),
  replay: (application: string, name: string, payload: ResetPayload) =>
    api.post<ReplayResult>(ENDPOINTS.console.actions.replayProcessor(application, name), payload, {
      timeoutMs: LONG_ACTION_TIMEOUT_MS,
    }),
  release: (application: string, name: string, segmentId: number) =>
    api.post<unknown>(ENDPOINTS.console.actions.releaseSegment(application, name, segmentId)),
  split: (
    application: string,
    instanceId: string,
    name: string,
    segmentId: number,
  ) =>
    api.post<unknown>(
      ENDPOINTS.console.actions.splitSegment(application, instanceId, name, segmentId),
    ),
  merge: (
    application: string,
    instanceId: string,
    name: string,
    segmentId: number,
  ) =>
    api.post<unknown>(
      ENDPOINTS.console.actions.mergeSegment(application, instanceId, name, segmentId),
    ),
}
