import type { ReadParams, Schema } from "@/lib/admin-contract"
import { bffApi } from "@/lib/bff-api"
import { ENDPOINTS } from "@/lib/endpoints"

/** Question servie par theme, vue par le staff. */
export type EditorQuestion = Schema<"EditorQuestion">
export type QuestionStatus = EditorQuestion["status"]
export type QuestionDifficulty = NonNullable<EditorQuestion["difficulty"]>
export type QuestionChoice = EditorQuestion["correctAnswer"]
export type QuestionContent = Schema<"QuestionContent">
export type Language = QuestionContent["language"]

/** Ligne des listes : la question et le nom français de son sujet. */
export type AdminQuestionRow = Schema<"AdminQuestionRow">
/** Dossier : la ligne et les signalements, chacun avec la carte de son signalant. */
export type AdminQuestionDossier = Schema<"AdminQuestionDossier">
export type AdminQuestionReportItem = Schema<"AdminQuestionReportItem">
export type QuestionReport = Schema<"TeamQuestionReport">
export type QuestionReportReason = QuestionReport["reasons"][number]
export type QuestionReportResolution =
  Schema<"CloseOpenQuestionReportsRequest">["outcome"]
/** Sujet des filtres et de la création. */
export type AdminTopicOption = Schema<"StaffTopicOption">
export type QuestionReportStats = Schema<"QuestionReportStats">
export type QuestionPage = Schema<"SearchResponseAdminQuestionRow">

export type QuestionListParams = ReadParams<"/api/admin/questions">
export type QuestionQueueParams = ReadParams<"/api/admin/question-reports">
export type QuestionReportQueue = NonNullable<QuestionQueueParams["queue"]>
export type QuestionReportSort = NonNullable<QuestionQueueParams["sort"]>

export const QUESTION_CHOICES: QuestionChoice[] = ["A", "B", "C", "D"]

export interface ResolveQuestionReportsInput {
  resolution: QuestionReportResolution
  note?: string
}

/** Contenu complet d'une langue, tel que l'édite la console. */
export interface QuestionContentEdit {
  language: Language
  text: string
  answers: Record<QuestionChoice, string>
}

export interface CreateQuestionInput {
  contents: QuestionContentEdit[]
  correctAnswer: QuestionChoice
  imageUrl: string | null
}

export interface QuestionEdit {
  /** Contenu complet de chaque langue envoyée ; une langue nouvelle est une traduction. */
  contents: QuestionContentEdit[]
  correctAnswer: QuestionChoice
  imageUrl: string | null
}

export interface QuestionModerationInput {
  note?: string
  /** Clore aussi les signalements ouverts, avec la même note. */
  resolveOpenReports?: boolean
}

const routes = ENDPOINTS.bff.questions

const note = (value?: string) => value?.trim() || null

const closeOpenReports = (
  questionId: string,
  input: ResolveQuestionReportsInput
) =>
  bffApi.put<void>(routes.reportsClosure(questionId), {
    outcome: input.resolution,
    note: note(input.note),
  } satisfies Schema<"CloseOpenQuestionReportsRequest">)

/** L'action, puis la clôture des signalements ouverts si demandée, avec la même note. */
async function thenClosingReports(
  questionId: string,
  input: QuestionModerationInput,
  action: () => Promise<unknown>
) {
  await action()
  if (input.resolveOpenReports) {
    await closeOpenReports(questionId, {
      resolution: "RESOLVED",
      note: input.note,
    })
  }
}

const sameContent = (content: QuestionContentEdit, original: QuestionContent) =>
  content.text === original.text &&
  QUESTION_CHOICES.every(
    (choice) => content.answers[choice] === original.answers[choice]
  )

/**
 * Enregistre une édition par les actions de l'atelier : une par champ changé seulement, l'une après l'autre (contenu
 * entier de chaque langue changée ou ajoutée, bonne réponse, image). La description de l'image d'une langue existante
 * est gardée.
 */
async function edit(question: EditorQuestion, change: QuestionEdit) {
  const id = question.questionId
  for (const content of change.contents) {
    const original = question.contents[content.language]
    if (original && sameContent(content, original)) continue
    await bffApi.put<void>(routes.content(id, content.language), {
      text: content.text,
      answers: content.answers,
      imageAlt: original?.imageAlt ?? null,
    } satisfies Schema<"UpdateQuestionContentRequest">)
  }
  if (change.correctAnswer !== question.correctAnswer) {
    await bffApi.put<void>(routes.correctAnswer(id), {
      correctAnswer: change.correctAnswer,
    } satisfies Schema<"UpdateQuestionCorrectAnswerRequest">)
  }
  if (change.imageUrl !== question.imageUrl) {
    await (change.imageUrl
      ? bffApi.put<void>(routes.image(id), {
          url: change.imageUrl,
        } satisfies Schema<"UpdateQuestionImageRequest">)
      : bffApi.delete<void>(routes.image(id)))
  }
}

export const questionsService = {
  list: (params: QuestionListParams) =>
    bffApi.get<QuestionPage>(routes.list, { params }),
  queue: (params: QuestionQueueParams) =>
    bffApi.get<QuestionPage>(routes.reports, { params }),
  summary: () => bffApi.get<QuestionReportStats>(routes.reportStats),
  topics: () => bffApi.get<AdminTopicOption[]>(ENDPOINTS.bff.topics.list),
  dossier: (questionId: string) =>
    bffApi.get<AdminQuestionDossier>(routes.dossier(questionId)),
  /** Un administrateur crée en staff, hors limites du plan. */
  create: (topicId: string, input: CreateQuestionInput) =>
    bffApi.post<Schema<"QuestionCreated">>(routes.create(topicId), {
      contents: Object.fromEntries(
        input.contents.map((content) => [
          content.language,
          { text: content.text, answers: content.answers, imageAlt: null },
        ])
      ),
      correctAnswer: input.correctAnswer,
      imageUrl: input.imageUrl,
    } satisfies Schema<"CreateQuestionRequest">),
  edit,
  approve: (questionId: string) =>
    bffApi.put<void>(routes.approval(questionId)),
  reject: (questionId: string, reason: string) =>
    bffApi.put<void>(routes.rejection(questionId), {
      reason: reason.trim(),
    } satisfies Schema<"RejectQuestionRequest">),
  suspend: (questionId: string, input: QuestionModerationInput) =>
    thenClosingReports(questionId, input, () =>
      bffApi.put<void>(routes.suspension(questionId), {
        note: note(input.note),
      } satisfies Schema<"SuspendQuestionRequest">)
    ),
  reinstate: (questionId: string, input: QuestionModerationInput) =>
    thenClosingReports(questionId, input, () =>
      bffApi.put<void>(routes.reinstatement(questionId), {
        note: note(input.note),
      } satisfies Schema<"ReinstateQuestionRequest">)
    ),
  archive: (questionId: string, input: QuestionModerationInput) =>
    thenClosingReports(questionId, input, () =>
      bffApi.put<void>(routes.archive(questionId), {
        note: note(input.note),
      } satisfies Schema<"ArchiveQuestionRequest">)
    ),
  restore: (questionId: string) =>
    bffApi.delete<void>(routes.archive(questionId)),
  remove: (questionId: string) =>
    bffApi.delete<void>(routes.question(questionId)),
  closeOpenReports,
  uploadImage: (file: File) => {
    const form = new FormData()
    form.append("file", file)
    return bffApi.postForm<Schema<"UploadedMedia">>(ENDPOINTS.bff.upload, form)
  },
}
