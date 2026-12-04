import type { TemplateSectionRow } from './templateLayoutPresets'
import type { TemplateWidgetPlacementOverrides } from './templateWidgetPlacementSettings'

export type TemplateSavedLayout = {
  sectionRows: TemplateSectionRow[]
  freeFlowWidgetIds: string[]
  widgetPlacementOverrides: Record<string, TemplateWidgetPlacementOverrides>
}

export function countWidgetsInSavedLayout(layout: TemplateSavedLayout): number {
  let count = layout.freeFlowWidgetIds.length
  for (const row of layout.sectionRows) {
    for (const id of row.widgets ?? []) {
      if (id) count += 1
    }
  }
  return count
}