import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { queryKeys } from "@/lib/query-keys"
import {
  questionsService,
  type CreateQuestionInput,
  type EditorQuestion,
  type QuestionEdit,
  type QuestionListParams,
  type QuestionModerationInput,
  type QuestionQueueParams,
  type ResolveQuestionReportsInput,
} from "../lib/questions"

export function useQuestionSummary() {
  return useQuery({
    queryKey: queryKeys.questions.summary(),
    queryFn: () => questionsService.summary(),
    refetchInterval: 60_000,
  })
}

export function useQuestionQueue(params: QuestionQueueParams) {
  return useQuery({
    queryKey: queryKeys.questions.queue(params),
    queryFn: () => questionsService.queue(params),
  })
}

export function useQuestionList(params: QuestionListParams) {
  return useQuery({
    queryKey: queryKeys.questions.list(params),
    queryFn: () => questionsService.list(params),
  })
}

export function useQuestionTopics() {
  return useQuery({
    queryKey: queryKeys.questions.topics(),
    queryFn: () => questionsService.topics(),
    staleTime: 60_000,
  })
}

export function useQuestionDossier(questionId: string) {
  return useQuery({
    queryKey: queryKeys.questions.detail(questionId),
    queryFn: () => questionsService.dossier(questionId),
    enabled: Boolean(questionId),
    refetchInterval: 30_000,
  })
}

/** Les lectures des questions sont relues après chaque action. */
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

/** Enregistre l'édition d'une question : une action par champ changé. */
export function useEditQuestion(question: EditorQuestion) {
  const invalidate = useInvalidateQuestions()
  return useMutation({
    mutationFn: (change: QuestionEdit) =>
      questionsService.edit(question, change),
    onSuccess: () => {
      toast.success("Question mise à jour")
    },
    onError: () => {
      toast.error("Impossible d'enregistrer la question")
    },
    // Une édition interrompue a pu enregistrer une partie des champs : la question est relue dans les deux cas.
    onSettled: invalidate,
  })
}

export type QuestionModeration =
  | { action: "approve" }
  | { action: "reject"; reason: string }
  | { action: "suspend"; input: QuestionModerationInput }
  | { action: "reinstate"; input: QuestionModerationInput }
  | { action: "archive"; input: QuestionModerationInput }
  | { action: "restore" }
  | { action: "delete" }

export type QuestionModerationAction = QuestionModeration["action"]

function moderate(questionId: string, moderation: QuestionModeration) {
  switch (moderation.action) {
    case "approve":
      return questionsService.approve(questionId)
    case "reject":
      return questionsService.reject(questionId, moderation.reason)
    case "suspend":
      return questionsService.suspend(questionId, moderation.input)
    case "reinstate":
      return questionsService.reinstate(questionId, moderation.input)
    case "archive":
      return questionsService.archive(questionId, moderation.input)
    case "restore":
      return questionsService.restore(questionId)
    case "delete":
      return questionsService.remove(questionId)
  }
}

const MODERATION_DONE: Record<QuestionModerationAction, string> = {
  approve: "Question approuvée",
  reject: "Question rejetée",
  suspend: "Question suspendue",
  reinstate: "Question réactivée",
  archive: "Question archivée",
  restore: "Question restaurée",
  delete: "Question supprimée",
}

export function useQuestionModeration(questionId: string) {
  const invalidate = useInvalidateQuestions()
  return useMutation({
    mutationFn: (moderation: QuestionModeration) =>
      moderate(questionId, moderation),
    onSuccess: (_result, moderation) => {
      toast.success(MODERATION_DONE[moderation.action])
      invalidate()
    },
  })
}

/** Clôt tous les signalements ouverts de la question (un fait par signalement chez theme). */
export function useCloseQuestionReports(questionId: string) {
  const invalidate = useInvalidateQuestions()
  return useMutation({
    mutationFn: (input: ResolveQuestionReportsInput) =>
      questionsService.closeOpenReports(questionId, input),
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
