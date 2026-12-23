import type { ReadParams, Schema } from "@/lib/admin-contract"
import { bffApi } from "@/lib/bff-api"
import { ENDPOINTS } from "@/lib/endpoints"

/** Filtre d'origine des objets du bucket ; un objet lu porte aussi `OTHER` (ni dépôt, ni seed). */
export type MediaOrigin = NonNullable<MediaObjectsQuery["origin"]>
export type MediaObjectsQuery = ReadParams<"/api/admin/media/objects">

export type MediaObjectView = Schema<"AdminMediaObject">
export type MediaObjectsPage = Schema<"AdminMediaObjects">
export type MediaStatsView = Schema<"AdminMediaStats">
export type MediaAssetView = Schema<"AdminMediaAsset">
export type MediaOrphansView = Schema<"AdminMediaOrphans">
export type MediaUsageView = Schema<"AdminMediaUsage">
export type MediaUsagePage = Schema<"AdminMediaUsagePage">
export type MediaDeleteResult = Schema<"AdminMediaDeleteResult">
export type MediaPurgeResult = Schema<"AdminMediaPurge">

export const mediaService = {
  objects: (query: MediaObjectsQuery): Promise<MediaObjectsPage> =>
    bffApi.get<MediaObjectsPage>(ENDPOINTS.bff.media.objects, {
      params: query,
    }),
  stats: (): Promise<MediaStatsView> =>
    bffApi.get<MediaStatsView>(ENDPOINTS.bff.media.stats),
  orphans: (): Promise<MediaOrphansView> =>
    bffApi.get<MediaOrphansView>(ENDPOINTS.bff.media.orphans),
  usage: (page: number, size = 50): Promise<MediaUsagePage> =>
    bffApi.get<MediaUsagePage>(ENDPOINTS.bff.media.usage, {
      params: { page, size },
    }),
}

export const mediaActionsService = {
  deleteObject: (key: string, force: boolean): Promise<MediaDeleteResult> =>
    bffApi.delete<MediaDeleteResult>(ENDPOINTS.bff.media.objects, {
      params: { key, force },
    }),
  deleteAsset: (mediaId: string): Promise<MediaDeleteResult> =>
    bffApi.delete<MediaDeleteResult>(ENDPOINTS.bff.media.asset(mediaId)),
  purgeOrphans: (): Promise<MediaPurgeResult> =>
    bffApi.post<MediaPurgeResult>(ENDPOINTS.bff.media.purgeOrphans),
}
