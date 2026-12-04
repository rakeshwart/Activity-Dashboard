import type { ActivityType } from '../../data/activityMock'
import type { DashboardTemplateItem, DashboardTemplateKind } from '../../data/dashboardTemplatesMock'
import type { CreateActivityDraft } from '../create-activity/createActivityState'
import { createTemplateSectionRow, emptyWidgetsForBars } from './templateLayoutPresets'
import type { TemplateSavedLayout } from './templateSavedLayout'

function seedRow(bars: number[], ratioLabel: string, widgetIds: string[]) {
  const row = createTemplateSectionRow(bars, ratioLabel)
  const widgets = emptyWidgetsForBars(bars)
  widgetIds.forEach((id, index) => {
    if (index < widgets.length) widgets[index] = id
  })
  return { ...row, widgets }
}

export function compactionDailySeed(): TemplateSavedLayout {
  return {
    sectionRows: [
      seedRow([1, 1, 1], '1 : 1 : 1', [
        'area-target-passed',
        'under-compacted',
        'needs-attention',
      ]),
      seedRow([1, 1], '1 : 1', ['pass-count-distribution', 'percentage-completed']),
      seedRow([1, 1], '1 : 1', ['compaction-map', 'machine-productivity']),
    ],
    freeFlowWidgetIds: [],
    widgetPlacementOverrides: {},
  }
}

export function compactionQaSeed(): TemplateSavedLayout {
  return {
    sectionRows: [
      seedRow([1, 1, 1], '1 : 1 : 1', [
        'area-target-passed',
        'under-compacted',
        'needs-attention',
      ]),
      seedRow([1, 1], '1 : 1', ['pass-count-distribution', 'cmv-distribution']),
      seedRow([1, 1], '1 : 1', ['compaction-map', 'machine-productivity']),
    ],
    freeFlowWidgetIds: [],
    widgetPlacementOverrides: {},
  }
}

function compactionAreaTargetSeed(): TemplateSavedLayout {
  return {
    sectionRows: [
      seedRow([1, 1, 1], '1 : 1 : 1', [
        'area-target-passed',
        'under-compacted',
        'needs-attention',
      ]),
      seedRow([1, 1], '1 : 1', ['percentage-completed', 'pass-count-distribution']),
    ],
    freeFlowWidgetIds: [],
    widgetPlacementOverrides: {},
  }
}

export function earthworksCutFillSeed(): TemplateSavedLayout {
  return {
    sectionRows: [
      seedRow([1, 1, 1], '1 : 1 : 1', [
        'completed-percentage',
        'production-rate',
        'volume-remaining',
      ]),
      seedRow([1, 1], '1 : 1', ['volume-progress', 'cutfill-map']),
    ],
    freeFlowWidgetIds: [],
    widgetPlacementOverrides: {},
  }
}

function earthworksExcavationSeed(): TemplateSavedLayout {
  return {
    sectionRows: [
      seedRow([1, 1, 1], '1 : 1 : 1', [
        'completed-percentage',
        'production-rate',
        'volume-remaining',
      ]),
      seedRow([1, 1, 1], '1 : 1 : 1', ['volume-progress', 'cutfill-map', 'haul-cycle']),
    ],
    freeFlowWidgetIds: [],
    widgetPlacementOverrides: {},
  }
}

export function landfillSeed(): TemplateSavedLayout {
  return {
    sectionRows: [
      seedRow([1, 1], '1 : 1', ['fill-rate', 'density-monitor']),
      seedRow([1, 1], '1 : 1', ['lift-progress', 'paving-progress']),
      seedRow([1, 1], '1 : 1', ['surface-map', 'truck-queue']),
    ],
    freeFlowWidgetIds: [],
    widgetPlacementOverrides: {},
  }
}

const MOCK_TEMPLATE_SEEDS: Record<string, () => TemplateSavedLayout> = {
  'tpl-daily-compaction': compactionDailySeed,
  'tpl-qa-compaction': compactionQaSeed,
  'tpl-cutfill': earthworksCutFillSeed,
  'tpl-excavation': earthworksExcavationSeed,
  'tpl-landfill': landfillSeed,
}

/** Built-in list templates: editor matches dashboard preview widgets until the user saves overrides. */
export function getTemplateEditorSeedLayout(
  template: DashboardTemplateItem,
): TemplateSavedLayout | null {
  if (template.savedLayout) return null
  const factory = MOCK_TEMPLATE_SEEDS[template.id]
  return factory ? factory() : null
}

export function resolveCreateActivityPreviewLayout(
  templateId: string,
  activityType: ActivityType,
): { kind: DashboardTemplateKind; layout: TemplateSavedLayout } {
  if (activityType === 'earthworks') {
    return { kind: 'earthworks', layout: earthworksCutFillSeed() }
  }
  if (activityType === 'landfill') {
    return { kind: 'landfill', layout: landfillSeed() }
  }
  if (templateId === 'compaction-test') {
    return { kind: 'compaction', layout: compactionQaSeed() }
  }
  if (templateId === 'area-target') {
    return { kind: 'compaction', layout: compactionAreaTargetSeed() }
  }
  return { kind: 'compaction', layout: compactionDailySeed() }
}

export function applyDraftToPreviewLayout(
  layout: TemplateSavedLayout,
  draft: CreateActivityDraft,
): TemplateSavedLayout {
  const overrides = { ...layout.widgetPlacementOverrides }
  if (draft.computeDone) {
    const est = draft.estimatedAreaM2.toLocaleString()
    const total = draft.totalM2.toLocaleString()
    overrides['area-target-passed'] = {
      ...overrides['area-target-passed'],
      displayTitle: 'Area at Target Passed',
      displayDescription: `${est} m² of ${total} m² (from activity estimate)`,
    }
    if (draft.type === 'compaction' && draft.passCount > 0) {
      overrides['pass-count-distribution'] = {
        ...overrides['pass-count-distribution'],
        displayTitle: `Pass count (target ${draft.passCount}–${draft.maxPassCount})`,
      }
    }
  }
  return { ...layout, widgetPlacementOverrides: overrides }
}

export function applyTemplateSavedLayout(
  layout: TemplateSavedLayout,
): Pick<TemplateSavedLayout, 'sectionRows' | 'freeFlowWidgetIds' | 'widgetPlacementOverrides'> {
  return {
    sectionRows: layout.sectionRows.map((row) => ({
      ...row,
      widgets: [...(row.widgets ?? emptyWidgetsForBars(row.bars))],
    })),
    freeFlowWidgetIds: [...layout.freeFlowWidgetIds],
    widgetPlacementOverrides: { ...layout.widgetPlacementOverrides },
  }
}