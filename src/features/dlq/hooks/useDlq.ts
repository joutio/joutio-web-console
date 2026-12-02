import { keepPreviousData, useQuery } from "@tanstack/react-query"

import { CONSOLE_POLL_MS } from "@/lib/query-client"
import { queryKeys } from "@/lib/query-keys"
import { dlqService, type DlqFilters } from "../lib/dlq"

export function useDlqStats() {
  return useQuery({
    queryKey: queryKeys.dlq.stats(),
    queryFn: () => dlqService.stats(),
    refetchInterval: CONSOLE_POLL_MS,
  })
}

export function useDlqSequences(
  application: string,
  processor: string,
  page: number,
  filters: DlqFilters,
  size = 20,
) {
  return useQuery({
    queryKey: queryKeys.dlq.sequences(application, processor, page, filters),
    queryFn: () => dlqService.sequences(application, processor, page, filters, size),
    enabled: Boolean(application && processor),
    placeholderData: keepPreviousData,
  })
}
