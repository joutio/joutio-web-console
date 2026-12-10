import type { SearchResponse } from "@joutio/client"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useMemo } from "react"
import { toast } from "sonner"
import { useProfiles, useTopics, type TopicResource } from "@/lib/joutio"
import { queryKeys } from "@/lib/query-keys"
import {
  questionsService,
  type AdminQuestionDetailView,
  type AdminQuestionSummaryView,
  type AdminQuestionView,
  type CreateQuestionInput,
  type Language,
  type QuestionEdit,
  type QuestionEditorResponse,
  type QuestionListParams,
  type QuestionModerationInput,
  type QuestionQueueParams,
  type ResolveQuestionReportsInput,
} from "../lib/questions"

/** La question de theme, avec le nom de son sujet (ressource `topic`). */
function withTopic(
  question: QuestionEditorResponse,
  topics: Map<string, TopicResource>
): AdminQuestionView {
  return {
    ...question,
    topic: {
      topicId: question.topicId,
      names: (topics.get(question.topicId)?.names ?? {}) as Partial<
        Record<Language, string>
      >,
    },
  }
}

/** Une page de theme, chaque question composée avec son sujet. */
function useComposedPage(
  page: SearchResponse<QuestionEditorResponse> | undefined
) {
  const topics = useTopics(
    page?.content.map((question) => question.topicId) ?? []
  )
  return useMemo(
    () =>
      page
        ? {
            ...page,
            content: page.content.map((question) =>
              withTopic(question, topics)
            ),
          }
        : undefined,
    [page, topics]
  )
}

/** Ligne de la file : la question composée, et ses énoncés par langue. */
const toSummary = (question: AdminQuestionView): AdminQuestionSummaryView => ({
  ...question,
  texts: Object.fromEntries(
    Object.values(question.contents).map((content) => [
      content.language,
      content.text,
    ])
  ),
})

export function useQuestionSummary() {
  return useQuery({
    queryKey: queryKeys.questions.summary(),
    queryFn: () => questionsService.summary(),
    refetchInterval: 60_000,
  })
}

export function useQuestionQueue(params: QuestionQueueParams) {
  const query = useQuery({
    queryKey: queryKeys.questions.queue(params),
    queryFn: () => questionsService.queue(params),
  })
  const page = useComposedPage(query.data)
  const data = useMemo(
    () =>
      page ? { ...page, content: page.content.map(toSummary) } : undefined,
    [page]
  )
  return { ...query, data }
}

export function useQuestionList(params: QuestionListParams) {
  const query = useQuery({
    queryKey: queryKeys.questions.list(params),
    queryFn: () => questionsService.list(params),
  })
  return { ...query, data: useComposedPage(query.data) }
}

export function useQuestionTopics() {
  return useQuery({
    queryKey: queryKeys.questions.topics(),
    queryFn: () => questionsService.topics(),
    staleTime: 60_000,
  })
}

/** Dossier de theme, composé avec le sujet et le pseudonyme de chaque signalant. */
export function useQuestionDetail(questionId: string) {
  const query = useQuery({
    queryKey: queryKeys.questions.detail(questionId),
    queryFn: () => questionsService.detail(questionId),
    enabled: Boolean(questionId),
    refetchInterval: 30_000,
  })
  const dossier = query.data
  const topics = useTopics([dossier?.question.topicId])
  const profiles = useProfiles(
    dossier?.reports.map((staff) => staff.reporterId) ?? []
  )
  const data = useMemo<AdminQuestionDetailView | undefined>(
    () =>
      dossier && {
        question: withTopic(dossier.question, topics),
        reports: dossier.reports.map((staff) => ({
          ...staff.report,
          reporterId: staff.reporterId,
          reviewedBy: staff.reviewedBy,
          reporterPseudonym: profiles.get(staff.reporterId)?.pseudonym ?? null,
        })),
      },
    [dossier, topics, profiles]
  )
  return { ...query, data }
}

function useInvalidateQuestions() {
  const queryClient = useQueryClient()
  return () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.questions.all })
  }
}

export function useCreateQuestion(topicId: string | null) {
  const invalidate = useInvalidateQuestions()
  return useMutation({
    mutationFn: (input: CreateQuestionInput) => {
      if (!topicId) throw new Error("Choisis un sujet")
      return questionsService.create(topicId, input)
    },
    onSuccess: () => {
      toast.success("Question créée")
      invalidate()
    },
  })
}

/** Enregistre l'édition d'une question : une commande par champ changé. */
export function useEditQuestion(question: QuestionEditorResponse) {
  const invalidate = useInvalidateQuestions()
  return useMutation({
    mutationFn: (change: QuestionEdit) =>
      questionsService.edit(question, change),
    onSuccess: () => {
      toast.success("Question mise à jour")
      invalidate()
    },
    onError: () => {
      toast.error("Impossible d'enregistrer la question")
    },
  })
}

export type QuestionModerationAction =
  | "approve"
  | "reject"
  | "suspend"
  | "reinstate"
  | "delete"
  | "archive"
  | "restore"

export function useQuestionModeration(questionId: string) {
  const invalidate = useInvalidateQuestions()
  return useMutation({
    mutationFn: async ({
      action,
      input,
    }: {
      action: QuestionModerationAction
      input?: QuestionModerationInput
    }) => {
      switch (action) {
        case "approve":
          return questionsService.approve(questionId)
        case "reject":
          return questionsService.reject(questionId)
        case "suspend":
          return questionsService.suspend(questionId, input ?? {})
        case "reinstate":
          return questionsService.reinstate(questionId, input ?? {})
        case "delete":
          return questionsService.deleteQuestion(questionId)
        case "archive":
          return questionsService.archive(questionId, input ?? {})
        case "restore":
          return questionsService.restore(questionId)
      }
    },
    onSuccess: (_result, variables) => {
      toast.success(actionLabel(variables.action))
      invalidate()
    },
  })
}

export function useResolveQuestionReports(questionId: string) {
  const invalidate = useInvalidateQuestions()
  return useMutation({
    mutationFn: ({
      report,
      input,
    }: {
      report?: { reportId: string }
      input: ResolveQuestionReportsInput
    }): Promise<unknown> =>
      report
        ? questionsService.resolveReport(report, input)
        : questionsService.resolveReports(questionId, input),
    onSuccess: () => {
      toast.success("Signalements clôturés")
      invalidate()
    },
  })
}

export function useUploadQuestionImage() {
  return useMutation({
    mutationFn: (file: File) => questionsService.uploadImage(file),
    onSuccess: () => toast.success("Image téléversée"),
  })
}

function actionLabel(action: QuestionModerationAction): string {
  switch (action) {
    case "approve":
      return "Question approuvée"
    case "reject":
      return "Question rejetée"
    case "suspend":
      return "Question suspendue"
    case "reinstate":
      return "Question réactivée"
    case "delete":
      return "Question supprimée"
    case "archive":
      return "Question archivée"
    case "restore":
      return "Question restaurée"
  }
}
