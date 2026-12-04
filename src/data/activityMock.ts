import { PROJECT_DEVICES } from './devices'

export type ActivityType = 'compaction' | 'earthworks' | 'landfill'

export type ActivityRow = {
  id: string
  name: string
  type: ActivityType
  status: 'Draft' | 'Active' | 'Complete'
  areaM2?: number
  templateId?: string
}

export const TERRAIN_FILTERS = [
  { label: 'Default terrain', value: 'default-terrain' },
  { label: 'Last month surface', value: 'last-month' },
  { label: 'Design surface A', value: 'surface-a' },
]

export const BOUNDARIES: { id: string; label: string }[] = [
  { id: 'boundary-ortho', label: 'Ortho boundary' },
  { id: 'boundary-site', label: 'Site boundary' },
  { id: 'boundary-drawn', label: 'Custom drawn boundary' },
]

export const DESIGNS_BY_BOUNDARY: Record<string, { id: string; label: string }[]> = {
  'boundary-ortho': [
    { id: 'design-a', label: 'Design A — Phase 1' },
    { id: 'design-b', label: 'Design B — Main pad' },
  ],
  'boundary-site': [
    { id: 'design-b', label: 'Design B — Main pad' },
    { id: 'design-c', label: 'Design C — East berm' },
  ],
  'boundary-drawn': [{ id: 'design-a', label: 'Design A — Phase 1' }],
}

/** Full project design catalog (not gated on boundary). */
export const PROJECT_DESIGNS: { id: string; label: string }[] = Array.from(
  new Map(
    Object.values(DESIGNS_BY_BOUNDARY)
      .flat()
      .map((d) => [d.id, d]),
  ).values(),
)

export const DASHBOARD_TEMPLATES = [
  { label: 'Compaction Map', value: 'compaction-map' },
  { label: 'Compaction Test', value: 'compaction-test' },
  { label: 'Area at Target Passed', value: 'area-target' },
]

export function devicesForDesign(designId: string): typeof PROJECT_DEVICES {
  const designLabel =
    designId === 'design-a' ? 'Design A' : designId === 'design-b' ? 'Design B' : 'Design C'
  return PROJECT_DEVICES.filter((d) => d.activeDesign === designLabel)
}

/** Devices for create-activity after design + activity type (and terrain) are chosen. */
export function devicesForCreateActivity(
  designId: string,
  activityType: ActivityType,
  terrainFilter: string,
): typeof PROJECT_DEVICES {
  if (!designId || !terrainFilter) return []
  const onDesign = devicesForDesign(designId)
  if (activityType === 'compaction') {
    return onDesign
  }
  if (activityType === 'earthworks') {
    return onDesign.filter((d) => d.groupId === 'excavators' || d.groupId === 'dozers')
  }
  return onDesign
}

export const INITIAL_ACTIVITIES: ActivityRow[] = [
  { id: 'act-1', name: 'Pad 3 Compaction', type: 'compaction', status: 'Active' },
  { id: 'act-2', name: 'North haul road', type: 'compaction', status: 'Draft' },
]