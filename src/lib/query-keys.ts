/**
 * Clés React Query hiérarchiques de la console.
 */
export const queryKeys = {
  contentModeration: {
    topics: () => ["bff", "content-moderation", "topics"] as const,
    notices: (status: string) => ["bff", "content-moderation", "notices", status] as const,
    summary: () => ["bff", "content-moderation", "summary"] as const,
  },
  media: {
    all: ["media"] as const,
    objects: (origin: string, q: string) =>
      ["media", "objects", origin, q] as const,
    stats: () => ["media", "stats"] as const,
    orphans: () => ["media", "orphans"] as const,
    usage: (page: number, size: number) =>
      ["media", "usage", page, size] as const,
  },
  questions: {
    all: ["questions"] as const,
    list: (params: unknown) => ["questions", "list", params] as const,
    queue: (params: unknown) => ["questions", "queue", params] as const,
    summary: () => ["questions", "summary"] as const,
    topics: () => ["questions", "topics"] as const,
    detail: (questionId: string) =>
      ["questions", "detail", questionId] as const,
  },
  userModeration: {
    all: ["user-moderation"] as const,
    catalogue: (params: unknown) =>
      ["user-moderation", "catalogue", params] as const,
    queue: (params: unknown) =>
      ["user-moderation", "queue", params] as const,
    summary: () => ["user-moderation", "summary"] as const,
    search: (query: string) =>
      ["user-moderation", "search", query] as const,
    detail: (userId: string) =>
      ["user-moderation", "detail", userId] as const,
  },
} as const
