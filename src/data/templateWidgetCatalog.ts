import type { DashboardTemplateKind } from './dashboardTemplatesMock'

export type TemplateWidgetDefinition = {
  id: string
  title: string
  description: string
  category: 'kpi' | 'chart' | 'map' | 'table' | 'other'
}

const COMPACTION_WIDGETS: TemplateWidgetDefinition[] = [
  {
    id: 'area-target-passed',
    title: 'Area at Target Passed',
    description: 'Percentage completed of planned area',
    category: 'kpi',
  },
  {
    id: 'under-compacted',
    title: 'Under Compacted',
    description: 'Share of area below compaction target.',
    category: 'kpi',
  },
  {
    id: 'needs-attention',
    title: 'Needs Attention',
    description: 'At-risk and overdue activities.',
    category: 'kpi',
  },
  {
    id: 'pass-count-distribution',
    title: 'Pass Count Distribution',
    description: 'Histogram of pass counts across the site.',
    category: 'chart',
  },
  {
    id: 'percentage-completed',
    title: 'Percentage Completed',
    description: 'Radial progress for completed vs remaining area.',
    category: 'chart',
  },
  {
    id: 'compaction-map',
    title: 'Compaction Map',
    description: 'Map layer colored by compaction status.',
    category: 'map',
  },
  {
    id: 'cmv-distribution',
    title: 'CMV Distribution',
    description: 'Compaction meter value distribution.',
    category: 'chart',
  },
  {
    id: 'machine-productivity',
    title: 'Machine Productivity',
    description: 'Productivity trend by machine.',
    category: 'table',
  },
]

const EARTHWORKS_WIDGETS: TemplateWidgetDefinition[] = [
  {
    id: 'completed-percentage',
    title: 'Completed Percentage',
    description: 'Volume completed vs planned.',
    category: 'kpi',
  },
  {
    id: 'production-rate',
    title: 'Production Rate',
    description: 'Daily earthworks production rate.',
    category: 'kpi',
  },
  {
    id: 'volume-remaining',
    title: 'Volume Remaining',
    description: 'Cut and fill volume still to move.',
    category: 'kpi',
  },
  {
    id: 'volume-progress',
    title: 'Volume Progress',
    description: 'Stacked progress by cut and fill.',
    category: 'chart',
  },
  {
    id: 'cutfill-map',
    title: 'Cut/Fill Map',
    description: 'Design surface vs as-built map.',
    category: 'map',
  },
  {
    id: 'haul-cycle',
    title: 'Haul Cycle Time',
    description: 'Average cycle times by route.',
    category: 'chart',
  },
]

const LANDFILL_WIDGETS: TemplateWidgetDefinition[] = [
  {
    id: 'fill-rate',
    title: 'Fill Rate',
    description: 'Tonnage placed per day on the pad.',
    category: 'kpi',
  },
  {
    id: 'density-monitor',
    title: 'Density Monitor',
    description: 'In-place density vs specification.',
    category: 'kpi',
  },
  {
    id: 'lift-progress',
    title: 'Lift Progress',
    description: 'Completed lifts vs plan.',
    category: 'chart',
  },
  {
    id: 'paving-progress',
    title: 'Paving Progress',
    description: 'Linear paving completed vs plan.',
    category: 'chart',
  },
  {
    id: 'surface-map',
    title: 'Surface Map',
    description: 'As-built surface deviation map.',
    category: 'map',
  },
  {
    id: 'truck-queue',
    title: 'Truck Queue',
    description: 'Queue time and throughput.',
    category: 'table',
  },
]

const CATALOG: Record<DashboardTemplateKind, TemplateWidgetDefinition[]> = {
  compaction: COMPACTION_WIDGETS,
  earthworks: EARTHWORKS_WIDGETS,
  landfill: LANDFILL_WIDGETS,
}

export function widgetsForTemplateKind(kind: DashboardTemplateKind): TemplateWidgetDefinition[] {
  return CATALOG[kind]
}

export function findWidgetDefinition(
  kind: DashboardTemplateKind,
  widgetId: string,
): TemplateWidgetDefinition | undefined {
  return CATALOG[kind].find((w) => w.id === widgetId)
}