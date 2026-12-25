/**
 * Chemins de la surface admin de `joutio-app` (`VITE_BFF_URL`) : écrans et actions de `/api/admin/**`, plus les actions des
 * questions et le dépôt d'image partagés avec les apps. Les corps et les réponses sont typés par le contrat admin
 * (`lib/contract.ts`).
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
} as const
