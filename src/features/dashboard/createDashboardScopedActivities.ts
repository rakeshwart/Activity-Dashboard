import type { DashboardTemplateKind } from '../../data/dashboardTemplatesMock'

export type DashboardActivityScope = 'all' | DashboardTemplateKind

export type ScopedActivityOption = { label: string; value: string }

/** Activity choices when Type is not All Activities (Figma 321:27787). */
export const SCOPED_ACTIVITY_OPTIONS: Record<DashboardTemplateKind, ScopedActivityOption[]> = {
  compaction: [
    { label: 'Compaction Activity', value: 'compaction-activity' },
    { label: 'Compaction - CMV', value: 'compaction-cmv-mdp' },
  ],
  earthworks: [
    { label: 'North Cut Layer A', value: 'cut-n-a' },
    { label: 'Embankment Zone B - Lift 2', value: 'emb-b-l2' },
  ],
  landfill: [
    { label: 'Paving Zone B - Subgrade', value: 'pave-b-sub' },
    { label: 'Paving Zone C - Base Layer', value: 'haul-s-1' },
  ],
}

export function scopedActivitiesForScope(
  scope: DashboardActivityScope,
): ScopedActivityOption[] {
  if (scope === 'all') return []
  return SCOPED_ACTIVITY_OPTIONS[scope]
}