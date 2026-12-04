import { ANALYTICS_ACTIVITY_ROWS } from '../../data/dashboardAnalyticsMock'
import type { CreateDashboardPayload } from './CreateDashboardModal'

/** Maps scoped modal values to analytics row ids where they differ. */
function normalizeScopedActivityId(value: string): string {
  if (value === 'compaction-cmv-mdp') return 'compaction-activity'
  if (ANALYTICS_ACTIVITY_ROWS.some((row) => row.id === value)) return value
  return value
}

/** Activity rows included on a dashboard tab from the create-modal configuration. */
export function resolveDashboardActivityIds(config: CreateDashboardPayload): string[] {
  if (config.scope === 'all') {
    const selected = config.selectedActivityIds?.filter(Boolean) ?? []
    if (selected.length > 0) {
      return selected.filter((id) => ANALYTICS_ACTIVITY_ROWS.some((row) => row.id === id))
    }
    return ANALYTICS_ACTIVITY_ROWS.map((row) => row.id)
  }
  const scoped = config.activitiesValue
  if (!scoped) return []
  return [normalizeScopedActivityId(scoped)]
}

export function defaultActivityFilterForTab(activityIds: string[]): string {
  return activityIds.length === 1 ? activityIds[0] : 'all'
}