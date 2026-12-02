import { catalogCommand } from "@joutio/client"

import { bffApi } from "@/lib/bff-api"
import { ENDPOINTS } from "@/lib/endpoints"
import { sendCommand } from "@/lib/joutio"
import type { IdResponse, Page } from "@/shared/types/api"

export type QuestionStatus =
  "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED" | "ARCHIVED"
export type QuestionDifficulty = "EASY" | "MEDIUM" | "HARD" | "EXPERT"
export type QuestionChoice = "A" | "B" | "C" | "D"
export type QuestionReportReason = "QUESTION" | "IMAGE" | "ANSWERS" | "COPYRIGHT"
export type QuestionReportStatus = "OPEN" | "RESOLVED" | "DISMISSED"
export type QuestionReportResolution = "RESOLVED" | "DISMISSED"
export type QuestionSuspensionReason = "AUTO_REPORT_THRESHOLD" | "MANUAL"
export type QuestionModeration = "ALL" | "ACTIVE" | "SUSPENDED" | "ARCHIVED"
export type QuestionAdminSort = "RECENT_UPDATED" | "OLDEST_UPDATED"
export type QuestionReportSort =
  "RECENT_REPORT" | "OLDEST_REPORT" | "MOST_REPORTED"
export type Language = "fr" | "en"

export interface TopicRef {
  topicId: string
  names: Partial<Record<Language, string>>
}

export interface AnswerView {
  choice: QuestionChoice
  text: string
}

export interface ContentView {
  language: Language
  text: string
  answers: AnswerView[]
}

export interface SnapshotView {
  questionText: string
  imageUrl: string | null
  answers: { choice: string; text: string }[]
  translations: {
    language: Language
    text: string
    answers: { choice: string; text: string }[]
  }[]
  correctAnswer: string | null
  language: string | null
  source: "PLAYED" | "CURRENT" | null
}

/** Question servie par theme (`QuestionEditorResponse`) : le nom du sujet est composé par la console (`topic`). */
export interface QuestionEditorResponse {
  questionId: string
  topicId: string
  contents: ContentView[]
  correctAnswer: QuestionChoice
  imageUrl: string | null
  status: QuestionStatus
  difficulty: QuestionDifficulty | null
  suspended: boolean
  suspensionReason: QuestionSuspensionReason | null
  suspensionNote: string | null
  suspendedAt: string | null
  reinstatedAt: string | null
  archived: boolean
  archiveNote: string | null
  archivedAt: string | null
  restoredAt: string | null
  createdAt: string
  updatedAt: string | null
  creatorId: string
  rejectionReason: string | null
  openReportCount: number
  totalReportCount: number
  lastReportedAt: string | null
}

export interface AdminQuestionView extends QuestionEditorResponse {
  topic: TopicRef
}

export interface AdminQuestionSummaryView {
  questionId: string
  topic: TopicRef
  texts: Partial<Record<Language, string>>
  imageUrl: string | null
  status: QuestionStatus
  difficulty: QuestionDifficulty | null
  suspended: boolean
  archived: boolean
  openReportCount: number
  totalReportCount: number
  lastReportedAt: string | null
}

/** Signalement servi par theme, avec le signalant et le relecteur réservés à l'administration. */
export interface StaffQuestionReport {
  reporterId: string
  reviewedBy: string | null
  report: {
    reportId: string
    reasons: QuestionReportReason[]
    comment: string | null
    language: Language | null
    snapshot: SnapshotView | null
    status: QuestionReportStatus
    createdAt: string
    reviewedAt: string | null
    resolutionNote: string | null
  }
}

export interface AdminQuestionReportView {
  reportId: string
  reporterId: string
  reporterPseudonym: string | null
  reasons: QuestionReportReason[]
  comment: string | null
  language: Language | null
  snapshot: SnapshotView | null
  status: QuestionReportStatus
  createdAt: string
  reviewedAt: string | null
  reviewedBy: string | null
  resolutionNote: string | null
}

/** Dossier servi par theme. */
export interface AdminQuestionDossier {
  question: QuestionEditorResponse
  reports: StaffQuestionReport[]
}

export interface AdminQuestionDetailView {
  question: AdminQuestionView
  reports: AdminQuestionReportView[]
}

export interface AdminTopicOptionView {
  topicId: string
  names: Partial<Record<Language, string>>
  status: "DRAFT" | "PUBLISHED"
  /** Questions approuvées. */
  approvedQuestions: number
  /** Badge « Officiel » (2026-11-15). */
  official?: boolean
  /** Fermé par la modération (2026-11-15). */
  closed?: boolean
}

export interface QuestionReportSummaryView {
  openReports: number
  reportedQuestions: number
  suspendedQuestions: number
  archivedQuestions: number
}

export interface QuestionListParams {
  q?: string
  topicId?: string
  status?: QuestionStatus
  difficulty?: QuestionDifficulty
  moderation?: QuestionModeration
  reportedOnly?: boolean
  sort?: QuestionAdminSort
  page?: number
  size?: number
}

export interface QuestionQueueParams {
  status?: QuestionReportStatus
  topicId?: string
  suspended?: boolean
  sort?: QuestionReportSort
  page?: number
  size?: number
}

export interface ResolveQuestionReportsInput {
  resolution: QuestionReportResolution
  note?: string
}

export interface CreateQuestionInput {
  contents: {
    language: Language
    text: string
    answers: { choice: QuestionChoice; text: string }[]
  }[]
  correctAnswer: QuestionChoice
  imageUrl?: string | null
}

export interface QuestionModerationInput {
  note?: string
  resolveOpenReports?: boolean
}

const editQuestion = catalogCommand("edit-question")
const approveQuestion = catalogCommand("approve-question")
const rejectQuestion = catalogCommand("reject-question")
const suspendQuestion = catalogCommand("suspend-question")
const reinstateQuestion = catalogCommand("reinstate-question")
const archiveQuestion = catalogCommand("archive-question")
const restoreQuestion = catalogCommand("restore-question")
const deleteQuestion = catalogCommand("delete-question")
const resolveQuestionReport = catalogCommand("resolve-question-report")

type ServerPage<T> = Omit<Page<T>, "first" | "last">

/** Page de theme, complétée de `first`/`last`. */
const toPage = <T>(page: ServerPage<T>): Page<T> => ({
  ...page,
  first: page.page === 0,
  last: page.page >= page.totalPages - 1,
})

const note = (value?: string) => value?.trim() || null

const detail = (questionId: string): Promise<AdminQuestionDossier> =>
  bffApi.get<AdminQuestionDossier>(ENDPOINTS.bff.questions.detail(questionId))

/** Le BFF retrouve le fil (question × signalant) depuis l'id du signalement. */
const resolveReport = (report: { reportId: string }, input: ResolveQuestionReportsInput) =>
  sendCommand(resolveQuestionReport, {
    reportId: report.reportId,
    resolution: input.resolution,
    note: note(input.note),
  })

/** Clôt les signalements ouverts de la question, relus à l'instant ; renvoie leur nombre. */
async function resolveOpenReports(
  questionId: string,
  input: ResolveQuestionReportsInput
): Promise<number> {
  const open = (await detail(questionId)).reports.filter(
    (staff) => staff.report.status === "OPEN"
  )
  await Promise.all(
    open.map((staff) =>
      resolveReport({ reportId: staff.report.reportId }, input)
    )
  )
  return open.length
}

/** Les signalements ouverts sont clos avant l'action si demandé, avec la même note. */
async function closingReports(
  questionId: string,
  input: QuestionModerationInput,
  action: () => Promise<unknown>
) {
  if (input.resolveOpenReports) {
    await resolveOpenReports(questionId, { resolution: "RESOLVED", note: input.note })
  }
  await action()
}

export interface QuestionEdit {
  /** Contenu complet de chaque langue envoyée ; une langue nouvelle est une traduction. */
  contents: {
    language: Language
    text: string
    answers: { choice: QuestionChoice; text: string }[]
  }[]
  correctAnswer: QuestionChoice
  imageUrl: string | null
}

export const questionsService = {
  list: async (params: QuestionListParams): Promise<Page<QuestionEditorResponse>> =>
    toPage(
      await bffApi.get<ServerPage<QuestionEditorResponse>>(ENDPOINTS.bff.questions.list, {
        params: { ...params, reportedOnly: params.reportedOnly || undefined },
      })
    ),
  queue: async (params: QuestionQueueParams): Promise<Page<QuestionEditorResponse>> =>
    toPage(
      await bffApi.get<ServerPage<QuestionEditorResponse>>(ENDPOINTS.bff.questions.reports, {
        params: { ...params },
      })
    ),
  summary: (): Promise<QuestionReportSummaryView> =>
    bffApi.get<QuestionReportSummaryView>(ENDPOINTS.bff.questions.reportSummary),
  topics: (): Promise<AdminTopicOptionView[]> =>
    bffApi.get<AdminTopicOptionView[]>(ENDPOINTS.bff.questions.topics),
  detail,
  /** Route de l'atelier ; un administrateur crée en staff, hors limites du plan. */
  create: async (topicId: string, input: CreateQuestionInput): Promise<{ questionId: string }> => {
    const created = await bffApi.post<IdResponse>(ENDPOINTS.bff.questions.create(topicId), input)
    return { questionId: created.id }
  },
  edit: (questionId: string, edit: QuestionEdit) =>
    sendCommand(editQuestion, {
      questionId,
      contents: Object.fromEntries(
        edit.contents.map((content) => [
          content.language,
          {
            text: content.text,
            answers: Object.fromEntries(content.answers.map((answer) => [answer.choice, answer.text])),
            imageAlt: null,
          },
        ])
      ),
      correctAnswer: edit.correctAnswer,
      imageUrl: edit.imageUrl ?? "",
    }),
  approve: (questionId: string) => sendCommand(approveQuestion, { questionId, note: null }),
  reject: (questionId: string, reason?: string) =>
    sendCommand(rejectQuestion, { questionId, reason: reason?.trim() ?? "" }),
  suspend: (questionId: string, input: QuestionModerationInput) =>
    closingReports(questionId, input, () =>
      sendCommand(suspendQuestion, { questionId, note: note(input.note) })
    ),
  reinstate: (questionId: string, input: QuestionModerationInput) =>
    closingReports(questionId, input, () =>
      sendCommand(reinstateQuestion, { questionId, note: note(input.note) })
    ),
  deleteQuestion: (questionId: string) => sendCommand(deleteQuestion, { questionId, note: null }),
  archive: (questionId: string, input: QuestionModerationInput) =>
    closingReports(questionId, input, () =>
      sendCommand(archiveQuestion, { questionId, note: note(input.note) })
    ),
  restore: (questionId: string) => sendCommand(restoreQuestion, { questionId, note: null }),
  resolveReport,
  resolveReports: resolveOpenReports,
  uploadImage: async (file: File): Promise<{ url: string }> => {
    const form = new FormData()
    form.append("file", file)
    return bffApi.postForm<{ url: string }>("/api/media", form)
  },
}
