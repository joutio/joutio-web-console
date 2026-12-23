/**
 * Chemins des surfaces admin : `joutio-console` (Axon, `ROLE_ADMIN`) et BFF (`VITE_BFF_URL`) : écrans et actions de
 * `/api/admin/**`, plus les actions des questions et le dépôt d'image partagés avec les apps. Les corps et les réponses
 * du BFF sont typés par son contrat admin (`lib/contract.ts`).
 */
const segment = (value: string) => encodeURIComponent(value)

export const ENDPOINTS = {
  bff: {
    users: {
      list: "/api/admin/users",
      dossier: (userId: string) => `/api/admin/users/${segment(userId)}`,
      suspension: (userId: string) =>
        `/api/admin/users/${segment(userId)}/suspension`,
      reinstatement: (userId: string) =>
        `/api/admin/users/${segment(userId)}/reinstatement`,
      premium: (userId: string) =>
        `/api/admin/users/${segment(userId)}/premium`,
      reports: "/api/admin/user-reports",
      reportStats: "/api/admin/user-reports/stats",
      reportResolution: (threadId: string, reportId: string) =>
        `/api/admin/user-report-threads/${segment(threadId)}/reports/${segment(reportId)}/resolution`,
    },
    questions: {
      list: "/api/admin/questions",
      dossier: (questionId: string) =>
        `/api/admin/questions/${segment(questionId)}`,
      suspension: (questionId: string) =>
        `/api/admin/questions/${segment(questionId)}/suspension`,
      reports: "/api/admin/question-reports",
      reportStats: "/api/admin/question-reports/stats",
      /** Actions de l'atelier, que theme ouvre au staff. */
      create: (topicId: string) => `/api/topics/${segment(topicId)}/questions`,
      question: (questionId: string) => `/api/questions/${segment(questionId)}`,
      content: (questionId: string, language: string) =>
        `/api/questions/${segment(questionId)}/contents/${segment(language)}`,
      correctAnswer: (questionId: string) =>
        `/api/questions/${segment(questionId)}/correct-answer`,
      image: (questionId: string) =>
        `/api/questions/${segment(questionId)}/image`,
      approval: (questionId: string) =>
        `/api/questions/${segment(questionId)}/approval`,
      rejection: (questionId: string) =>
        `/api/questions/${segment(questionId)}/rejection`,
      reinstatement: (questionId: string) =>
        `/api/questions/${segment(questionId)}/reinstatement`,
      archive: (questionId: string) =>
        `/api/questions/${segment(questionId)}/archive`,
      reportsClosure: (questionId: string) =>
        `/api/questions/${segment(questionId)}/reports/closure`,
    },
    topics: {
      list: "/api/admin/topics",
      official: (topicId: string) =>
        `/api/admin/topics/${segment(topicId)}/official`,
      closure: (topicId: string) =>
        `/api/admin/topics/${segment(topicId)}/closure`,
    },
    /** Dépôt d'une image (formulaire multipart), partagé avec les apps. */
    upload: "/api/media",
    media: {
      objects: "/api/admin/media/objects",
      stats: "/api/admin/media/stats",
      orphans: "/api/admin/media/orphans",
      usage: "/api/admin/media/usage",
      asset: (mediaId: string) => `/api/admin/media/assets/${segment(mediaId)}`,
      purgeOrphans: "/api/admin/media/purge-orphans",
    },
    /** Notifications de contenu illicite (LCEN/DSA, 2026-11-15). */
    contentNotices: {
      list: "/api/admin/content-notices",
      summary: "/api/admin/content-notices/summary",
      decide: (noticeId: string) =>
        `/api/admin/content-notices/${segment(noticeId)}/decision`,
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
      retryDlqSequence: (
        application: string,
        processor: string,
        sequenceId: string
      ) =>
        `/api/console/actions/dlq/${segment(application)}/${segment(processor)}/sequences/${segment(sequenceId)}/retry`,
      deleteDlqSequence: (
        application: string,
        processor: string,
        sequenceId: string
      ) =>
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
        taskInstance: string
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
        segmentId: number
      ) =>
        `/api/console/actions/processors/${segment(application)}/${segment(instanceId)}/${segment(name)}/segments/${segmentId}/split`,
      mergeSegment: (
        application: string,
        instanceId: string,
        name: string,
        segmentId: number
      ) =>
        `/api/console/actions/processors/${segment(application)}/${segment(instanceId)}/${segment(name)}/segments/${segmentId}/merge`,
    },
  },
} as const
