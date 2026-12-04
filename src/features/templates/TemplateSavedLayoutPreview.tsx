import { ModusWcTypography } from '@trimble-oss/moduswebcomponents-react'
import type { DashboardTemplateKind } from '../../data/dashboardTemplatesMock'
import { findWidgetDefinition } from '../../data/templateWidgetCatalog'
import { emptyWidgetsForBars, type TemplateSectionRow } from './templateLayoutPresets'
import type { TemplateSavedLayout } from './templateSavedLayout'
import { CatalogWidgetPreview } from './templateCatalogWidgetPreview'
import {
  resolvePlacementForWidgetId,
  type TemplateWidgetPlacementOverrides,
} from './templateWidgetPlacementSettings'

function SavedLayoutRow({
  kind,
  row,
  placementOverrides,
}: {
  kind: DashboardTemplateKind
  row: TemplateSectionRow
  placementOverrides: Record<string, TemplateWidgetPlacementOverrides>
}) {
  const widgets = row.widgets ?? emptyWidgetsForBars(row.bars)
  if (!widgets.some(Boolean)) return null

  return (
    <div className="template-saved-layout-row flex w-full min-w-0 gap-6">
      {row.bars.map((weight, index) => {
        const widgetId = widgets[index] ?? null
        if (!widgetId || !findWidgetDefinition(kind, widgetId)) return null
        const placement = resolvePlacementForWidgetId(kind, widgetId, placementOverrides)

        return (
          <div
            key={`${row.id}-cell-${index}`}
            className="template-saved-layout-row-cell min-w-0"
            style={{ flex: `${weight} 1 0` }}
          >
            <CatalogWidgetPreview
              kind={kind}
              widgetId={widgetId}
              title={placement?.displayTitle}
            />
          </div>
        )
      })}
    </div>
  )
}

type Props = {
  kind: DashboardTemplateKind
  layout: TemplateSavedLayout
}

export function TemplateSavedLayoutPreview({ kind, layout }: Props) {
  const rows = layout.sectionRows.filter((row) => (row.widgets ?? []).some(Boolean))
  const freeFlow = layout.freeFlowWidgetIds

  if (rows.length === 0 && freeFlow.length === 0) {
    return (
      <ModusWcTypography
        hierarchy="p"
        size="sm"
        customClass="text-[var(--modus-wc-color-base-content-low-contrast)] !m-0"
        label="This template has no widgets yet. Edit the template to add widgets, then save."
      />
    )
  }

  const kpiFreeFlow = freeFlow.filter((id) => findWidgetDefinition(kind, id)?.category === 'kpi')
  const otherFreeFlow = freeFlow.filter((id) => findWidgetDefinition(kind, id)?.category !== 'kpi')

  return (
    <div className="template-saved-layout-preview flex w-full min-w-0 flex-col gap-6">
      {rows.map((row) => (
        <SavedLayoutRow
          key={row.id}
          kind={kind}
          row={row}
          placementOverrides={layout.widgetPlacementOverrides}
        />
      ))}
      {kpiFreeFlow.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {kpiFreeFlow.map((widgetId) => {
            const placement = resolvePlacementForWidgetId(kind, widgetId, layout.widgetPlacementOverrides)
            return (
              <CatalogWidgetPreview
                key={widgetId}
                kind={kind}
                widgetId={widgetId}
                title={placement?.displayTitle}
              />
            )
          })}
        </div>
      ) : null}
      {otherFreeFlow.length > 0 ? (
        <div className="flex w-full min-w-0 flex-col gap-8">
          {otherFreeFlow.map((widgetId) => {
            const placement = resolvePlacementForWidgetId(kind, widgetId, layout.widgetPlacementOverrides)
            return (
              <CatalogWidgetPreview
                key={widgetId}
                kind={kind}
                widgetId={widgetId}
                title={placement?.displayTitle}
              />
            )
          })}
        </div>
      ) : null}
    </div>
  )
}