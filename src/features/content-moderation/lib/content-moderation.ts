import { questionsService } from "@/features/questions"
import type { ReadParams, Schema } from "@/lib/admin-contract"
import { bffApi } from "@/lib/bff-api"
import { ENDPOINTS } from "@/lib/endpoints"

/** Notification de contenu illicite (donnée du BFF). */
export type ContentNoticeView = Schema<"ContentNoticeEntry">
export type ContentNoticeStatus = NonNullable<
  ReadParams<"/api/admin/content-notices">["status"]
>
export type ContentNoticeDecision =
  Schema<"DecideContentNoticeRequest">["decision"]

const topics = ENDPOINTS.bff.topics
const notices = ENDPOINTS.bff.contentNotices

export const contentModerationService = {
  topics: () => questionsService.topics(),
  setOfficial: (topicId: string, official: boolean) =>
    official
      ? bffApi.put<void>(topics.official(topicId))
      : bffApi.delete<void>(topics.official(topicId)),
  close: (topicId: string, reason: string) =>
    bffApi.put<void>(topics.closure(topicId), {
      reason,
    } satisfies Schema<"CloseTopicRequest">),
  reopen: (topicId: string) => bffApi.delete<void>(topics.closure(topicId)),
  notices: (status: ContentNoticeStatus | "ALL") =>
    bffApi.get<ContentNoticeView[]>(notices.list, {
      params:
        status === "ALL"
          ? {}
          : ({
              status,
              size: 100,
            } satisfies ReadParams<"/api/admin/content-notices">),
    }),
  summary: () => bffApi.get<Schema<"ContentNoticeSummary">>(notices.summary),
  decide: (noticeId: string, decision: ContentNoticeDecision, reason: string) =>
    bffApi.post<ContentNoticeView>(notices.decide(noticeId), {
      decision,
      reason,
    } satisfies Schema<"DecideContentNoticeRequest">),
}
