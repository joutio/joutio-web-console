import {
  catalogCommand,
  catalogCreation,
  type SearchResponse,
} from "@joutio/client"

import { bffApi } from "@/lib/bff-api"
import { ENDPOINTS } from "@/lib/endpoints"
import { sendCommand } from "@/lib/joutio"

export type QuestionStatus =
  "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED" | "ARCHIVED"
export type QuestionDifficulty = "EASY" | "MEDIUM" | "HARD" | "EXPERT"
export type QuestionChoice = "A" | "B" | "C" | "D"
export type QuestionReportReason =
  "QUESTION" | "IMAGE" | "ANSWERS" | "COPYRIGHT"
export type QuestionReportStatus = "OPEN" | "RESOLVED" | "DISMISSED"
/** Clôture d'un signalement : `resolve-question-report` ou `dismiss-question-report`. */
export type QuestionReportResolution = "RESOLVED" | "DISMISSED"
export type QuestionSuspensionReason = "AUTO_REPORT_THRESHOLD" | "MANUAL"
export type QuestionAdminSort = "RECENT_UPDATED" | "RECENT_CREATED"
/** File des signalements : les questions à signalements ouverts, ou toutes celles déjà signalées. */
export type QuestionReportQueue = "OPEN" | "ALL"
export type QuestionReportSort = "RECENT_REPORT" | "MOST_REPORTS"
export type Language = "fr" | "en"

export const QUESTION_CHOICES: QuestionChoice[] = ["A", "B", "C", "D"]

export interface TopicRef {
  topicId: string
  names: Partial<Record<Language, string>>
}

/** Contenu d'une question dans une langue (`QuestionContent` de theme). */
export interface QuestionContentView {
  language: Language
  text: string
  answers: Record<QuestionChoice, string>
  imageAlt: string | null
}

/** Contenus d'une question, rangés par langue (`QuestionContents` de theme). */
export type QuestionContentsView = Partial<
  Record<Language, QuestionContentView>
>

/** La question telle que le joueur l'a jouée au moment du signalement (`QuestionReportSnapshot` de theme). */
export interface SnapshotView {
  contents: QuestionContentsView
  correctAnswer: QuestionChoice
  imageUrl: string | null
}

/** Question servie par theme (`EditorQuestion`) : le nom du sujet est composé par la console (`topic`). */
export interface QuestionEditorResponse {
  questionId: string
  topicId: string
  contents: QuestionContentsView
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
  openReportCount: number
  totalReportCount: number
  lastReportedAt: string | null
  createdAt: string
  updatedAt: string
  creatorId: string
  rejectionReason: string | null
}

export interface AdminQuestionView extends QuestionEditorResponse {
  topic: TopicRef
}

export interface AdminQuestionSummaryView extends AdminQuestionView {
  texts: Partial<Record<Language, string>>
}

/** Signalement vu par l'équipe du sujet (`TeamQuestionReport` de theme). */
export interface TeamQuestionReport {
  reportId: string
  reasons: QuestionReportReason[]
  comment: string | null
  /** Langue dans laquelle la partie a été jouée. */
  language: Language
  snapshot: SnapshotView
  status: QuestionReportStatus
  createdAt: string
  reviewedAt: string | null
  resolutionNote: string | null
}

/** Signalement servi par theme (`StaffQuestionReport`), avec le signalant et le relecteur réservés à l'administration. */
export interface StaffQuestionReport {
  reporterId: string
  reviewedBy: string | null
  report: TeamQuestionReport
}

export interface AdminQuestionReportView extends TeamQuestionReport {
  reporterId: string
  reporterPseudonym: string | null
  reviewedBy: string | null
}

/** Dossier servi par theme (`StaffQuestionDetail`). */
export interface AdminQuestionDossier {
  question: QuestionEditorResponse
  reports: StaffQuestionReport[]
}

export interface AdminQuestionDetailView {
  question: AdminQuestionView
  reports: AdminQuestionReportView[]
}

/** Sujet des filtres et de la création (`StaffTopicOption` de theme). */
export interface AdminTopicOptionView {
  topicId: string
  names: Partial<Record<Language, string>>
  status: "DRAFT" | "PUBLISHED"
  /** Questions approuvées. */
  approvedQuestions: number
  /** Badge « Officiel ». */
  official: boolean
  /** Fermé par la modération. */
  closed: boolean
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
  reportedOnly?: boolean
  sort?: QuestionAdminSort
  page?: number
  size?: number
}

export interface QuestionQueueParams {
  status?: QuestionReportQueue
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

/** Contenu complet d'une langue, tel que l'édite la console. */
export interface QuestionContentEdit {
  language: Language
  text: string
  answers: Record<QuestionChoice, string>
}

export interface QuestionEdit {
  /** Contenu complet de chaque langue envoyée ; une langue nouvelle est une traduction. */
  contents: QuestionContentEdit[]
  correctAnswer: QuestionChoice
  imageUrl: string | null
}

const createQuestion = catalogCreation("create-question")
const updateQuestionContent = catalogCommand("update-question-content")
const updateQuestionCorrectAnswer = catalogCommand(
  "update-question-correct-answer"
)
const updateQuestionImage = catalogCommand("update-question-image")
const approveQuestion = catalogCommand("approve-question")
const rejectQuestion = catalogCommand("reject-question")
const suspendQuestion = catalogCommand("suspend-question")
const reinstateQuestion = catalogCommand("reinstate-question")
const archiveQuestion = catalogCommand("archive-question")
const restoreQuestion = catalogCommand("restore-question")
const deleteQuestion = catalogCommand("delete-question")
const resolveQuestionReport = catalogCommand("resolve-question-report")
const dismissQuestionReport = catalogCommand("dismiss-question-report")

const note = (value?: string) => value?.trim() || null

const detail = (questionId: string): Promise<AdminQuestionDossier> =>
  bffApi.get<AdminQuestionDossier>(ENDPOINTS.bff.questions.detail(questionId))

/** Le BFF retrouve le fil (question × signalant) depuis l'id du signalement. */
const resolveReport = (
  report: { reportId: string },
  input: ResolveQuestionReportsInput
) => {
  const body = {
    reportId: report.reportId,
    note: note(input.note),
  }
  if (input.resolution === "DISMISSED") {
    return sendCommand(dismissQuestionReport, body)
  }
  return sendCommand(resolveQuestionReport, body)
}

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
    await resolveOpenReports(questionId, {
      resolution: "RESOLVED",
      note: input.note,
    })
  }
  await action()
}

const answersOf = (answers: Record<QuestionChoice, string>) =>
  QUESTION_CHOICES.map((choice) => ({
    choice,
    text: answers[choice],
  }))

const sameContent = (
  content: QuestionContentEdit,
  original: QuestionContentView
) =>
  content.text === original.text &&
  QUESTION_CHOICES.every(
    (choice) => content.answers[choice] === original.answers[choice]
  )

/**
 * Enregistre une édition : une commande par champ changé seulement, l'une après l'autre (contenu entier de chaque
 * langue changée ou ajoutée, bonne réponse, image). La description de l'image d'une langue existante est gardée.
 */
async function edit(question: QuestionEditorResponse, change: QuestionEdit) {
  for (const content of change.contents) {
    const original = question.contents[content.language]
    if (original && sameContent(content, original)) continue
    await sendCommand(updateQuestionContent, {
      questionId: question.questionId,
      content: {
        language: content.language,
        text: content.text,
        answers: answersOf(content.answers),
        imageAlt: original?.imageAlt ?? null,
      },
    })
  }
  if (change.correctAnswer !== question.correctAnswer) {
    await sendCommand(updateQuestionCorrectAnswer, {
      questionId: question.questionId,
      correctAnswer: change.correctAnswer,
    })
  }
  if (change.imageUrl !== question.imageUrl) {
    await sendCommand(updateQuestionImage, {
      questionId: question.questionId,
      imageUrl: change.imageUrl,
    })
  }
}

export const questionsService = {
  list: (
    params: QuestionListParams
  ): Promise<SearchResponse<QuestionEditorResponse>> =>
    bffApi.get<SearchResponse<QuestionEditorResponse>>(
      ENDPOINTS.bff.questions.list,
      {
        params: { ...params, reportedOnly: params.reportedOnly || undefined },
      }
    ),
  queue: (
    params: QuestionQueueParams
  ): Promise<SearchResponse<QuestionEditorResponse>> =>
    bffApi.get<SearchResponse<QuestionEditorResponse>>(
      ENDPOINTS.bff.questions.reports,
      {
        params: { ...params },
      }
    ),
  summary: (): Promise<QuestionReportSummaryView> =>
    bffApi.get<QuestionReportSummaryView>(
      ENDPOINTS.bff.questions.reportSummary
    ),
  topics: (): Promise<AdminTopicOptionView[]> =>
    bffApi.get<AdminTopicOptionView[]>(ENDPOINTS.bff.questions.topics),
  detail,
  /** `create-question` ; un administrateur crée en staff, hors limites du plan. */
  create: async (
    topicId: string,
    input: CreateQuestionInput
  ): Promise<{ questionId: string }> => {
    const created = await sendCommand(createQuestion, {
      topicId,
      contents: input.contents.map((content) => ({
        ...content,
        imageAlt: null,
      })),
      correctAnswer: input.correctAnswer,
      imageUrl: input.imageUrl ?? null,
    })
    return { questionId: created.id }
  },
  edit,
  approve: (questionId: string) =>
    sendCommand(approveQuestion, { questionId, note: null }),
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
  deleteQuestion: (questionId: string) =>
    sendCommand(deleteQuestion, { questionId, note: null }),
  archive: (questionId: string, input: QuestionModerationInput) =>
    closingReports(questionId, input, () =>
      sendCommand(archiveQuestion, { questionId, note: note(input.note) })
    ),
  restore: (questionId: string) =>
    sendCommand(restoreQuestion, { questionId, note: null }),
  resolveReport,
  resolveReports: resolveOpenReports,
  uploadImage: async (file: File): Promise<{ url: string }> => {
    const form = new FormData()
    form.append("file", file)
    return bffApi.postForm<{ url: string }>("/api/media", form)
  },
}
