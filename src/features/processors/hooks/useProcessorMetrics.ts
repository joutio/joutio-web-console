import { keepPreviousData, useQuery } from "@tanstack/react-query"

import type { MetricsRange } from "@/shared/components/RangeSelector"
import { queryKeys } from "@/lib/query-keys"
import { processorsService } from "../lib/processors"

/** Séries du processor sur toutes ses répliques. */
export function useProcessorMetrics(application: string, name: string, range: MetricsRange) {
  return useQuery({
    queryKey: queryKeys.metrics.processor(application, name, range),
    queryFn: () => processorsService.metrics(application, name, range),
    placeholderData: keepPreviousData,
    enabled: Boolean(application && name),
  })
}
