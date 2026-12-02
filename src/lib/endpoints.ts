/**
 * Chemins des surfaces admin : `joutio-console` (Axon, `ROLE_ADMIN`) et BFF
 * (`/api/admin/{media,questions,users}`, `ROLE_ADMIN` — appelé en direct sur `VITE_BFF_URL`).
 */
const segment = (value: string) => encodeURIComponent(value)

export const ENDPOINTS = {
  bff: {
    media: {
      objects: "/api/admin/media/objects",
      stats: "/api/admin/media/stats",
      orphans: "/api/admin/media/orphans",
      usage: "/api/admin/media/usage",
      asset: (mediaId: string) => `/api/admin/media/assets/${segment(mediaId)}`,
      purgeOrphans: "/api/admin/media/purge-orphans",
    },
    questions: {
      list: "/api/admin/questions",
      detail: (questionId: string) =>
        `/api/admin/questions/${segment(questionId)}`,
      topics: "/api/admin/question-topics",
      reports: "/api/admin/question-reports",
      reportSummary: "/api/admin/question-reports/summary",
      /** Route de l'atelier (`ROLE_ADMIN` : création en staff). */
      create: (topicId: string) => `/api/topics/${segment(topicId)}/questions`,
    },
    /** Badge « Officiel », fermeture et réouverture d'un sujet (2026-11-15). */
    /** Notifications de contenu illicite (LCEN/DSA, 2026-11-15). */
    contentNotices: {
      list: "/api/admin/content-notices",
      summary: "/api/admin/content-notices/summary",
      decide: (noticeId: string) => `/api/admin/content-notices/${segment(noticeId)}/decision`,
    },
    userModeration: {
      catalogue: "/api/admin/users",
      queue: "/api/admin/user-reports",
      summary: "/api/admin/user-reports/summary",
      playerSuggestions: "/api/admin/player-suggestions",
      detail: (userId: string) => `/api/admin/users/${segment(userId)}`,
    },
  },
  console: {
    version: "/api/console/version",
    dashboard: "/api/console/dashboard",
    applications: "/api/console/applications",
    application: (application: string) =>
      `/api/console/applications/${segment(application)}`,
    processors: "/api/console/processors",
    processor: (application: string, instanceId: string, name: string) =>
      `/api/console/processors/${segment(application)}/${segment(instanceId)}/${segment(name)}`,
    /** Le processor sur toutes ses répliques (segment → pod, claims, replay). */
    processorCluster: (application: string, name: string) =>
      `/api/console/processors/${segment(application)}/${segment(name)}`,
    commandsInFlight: "/api/console/commands/in-flight",
    dlq: "/api/console/dlq",
    dlqSequences: (application: string, processor: string) =>
      `/api/console/dlq/${segment(application)}/${segment(processor)}/sequences`,
    audit: "/api/console/audit",
    users: "/api/console/users",
    metrics: {
      application: (application: string) =>
        `/api/console/metrics/applications/${segment(application)}`,
      processor: (application: string, name: string) =>
        `/api/console/metrics/processors/${segment(application)}/${segment(name)}`,
      messages: (application: string) =>
        `/api/console/metrics/messages/${segment(application)}`,
    },
    search: {
      events: "/api/console/search/events",
      eventsByType: "/api/console/search/events/by-type",
      eventTypes: "/api/console/search/event-types",
      snapshots: "/api/console/search/snapshots",
      scheduledEvents: "/api/console/scheduled-events",
    },
    actions: {
      retryDlqSequence: (application: string, processor: string, sequenceId: string) =>
        `/api/console/actions/dlq/${segment(application)}/${segment(processor)}/sequences/${segment(sequenceId)}/retry`,
      deleteDlqSequence: (application: string, processor: string, sequenceId: string) =>
        `/api/console/actions/dlq/${segment(application)}/${segment(processor)}/sequences/${segment(sequenceId)}`,
      /** Rejoue toutes les séquences retenues par les filtres. */
      retryDlq: (application: string, processor: string) =>
        `/api/console/actions/dlq/${segment(application)}/${segment(processor)}/retry`,
      clearDlq: (application: string, processor: string) =>
        `/api/console/actions/dlq/${segment(application)}/${segment(processor)}/clear`,
      pauseProcessor: (application: string, instanceId: string, name: string) =>
        `/api/console/actions/processors/${segment(application)}/${segment(instanceId)}/${segment(name)}/pause`,
      startProcessor: (application: string, instanceId: string, name: string) =>
        `/api/console/actions/processors/${segment(application)}/${segment(instanceId)}/${segment(name)}/start`,
      pauseAllProcessor: (application: string, name: string) =>
        `/api/console/actions/processors/${segment(application)}/${segment(name)}/pause-all`,
      startAllProcessor: (application: string, name: string) =>
        `/api/console/actions/processors/${segment(application)}/${segment(name)}/start-all`,
      cancelScheduledEvent: (
        application: string,
        taskName: string,
        taskInstance: string,
      ) =>
        `/api/console/actions/scheduled-events/${segment(application)}/${segment(taskName)}/${segment(taskInstance)}`,
      /** Pause, reset et redémarrage sur toutes les répliques. */
      replayProcessor: (application: string, name: string) =>
        `/api/console/actions/processors/${segment(application)}/${segment(name)}/replay`,
      releaseSegment: (application: string, name: string, segmentId: number) =>
        `/api/console/actions/processors/${segment(application)}/${segment(name)}/segments/${segmentId}/release`,
      splitSegment: (
        application: string,
        instanceId: string,
        name: string,
        segmentId: number,
      ) =>
        `/api/console/actions/processors/${segment(application)}/${segment(instanceId)}/${segment(name)}/segments/${segmentId}/split`,
      mergeSegment: (
        application: string,
        instanceId: string,
        name: string,
        segmentId: number,
      ) =>
        `/api/console/actions/processors/${segment(application)}/${segment(instanceId)}/${segment(name)}/segments/${segmentId}/merge`,
    },
  },
} as const
