import {
  ModusWcButton,
  ModusWcCard,
  ModusWcIcon,
  ModusWcTypography,
} from '@trimble-oss/moduswebcomponents-react'
import type { DashboardTemplateKind } from '../../data/dashboardTemplatesMock'
import { findWidgetDefinition } from '../../data/templateWidgetCatalog'
import {
  resolvePlacementForWidgetId,
  type TemplateWidgetPlacementOverrides,
} from './templateWidgetPlacementSettings'
import {
  QUICK_ADD_ROW_PRESETS,
  type TemplateSectionRow,
} from './templateLayoutPresets'
import { TemplateSectionRowCard } from './TemplateSectionRowCard'
import { TemplateWidgetEditorSample } from './TemplateWidgetEditorSample'

function CanvasQuickAddRowChips({ onAddSectionRow }: { onAddSectionRow: (bars: number[], ratioLabel: string) => void }) {
  return (
    <div
      className="template-editor-canvas-row-chips"
      role="group"
      aria-label="Quick add section rows"
    >
      {QUICK_ADD_ROW_PRESETS.map((preset) => (
        <ModusWcButton
          key={preset.id}
          size="sm"
          variant="filled"
          color="tertiary"
          customClass="template-editor-canvas-row-chip"
          aria-label={preset.addLabel}
          onButtonClick={() => onAddSectionRow(preset.bars, preset.ratioLabel)}
        >
          <span className="template-editor-canvas-row-chip-inner">
            <ModusWcIcon name="add" size="xs" decorative />
            <span className="template-editor-canvas-row-chip-label">{preset.addLabel}</span>
          </span>
        </ModusWcButton>
      ))}
    </div>
  )
}

type Props = {
  kind: DashboardTemplateKind
  placedWidgetIds: string[]
  sectionRows: TemplateSectionRow[]
  selectedWidgetId: string | null
  onSelectWidget: (widgetId: string) => void
  onRemoveWidget: (widgetId: string) => void
  onAddSectionRow: (bars: number[], ratioLabel: string) => void
  onRemoveSectionRow: (rowId: string) => void
  onMoveSectionRow: (rowId: string, direction: 'up' | 'down') => void
  onChangeSectionRowLayout: (rowId: string, bars: number[], ratioLabel: string) => void
  onPlaceWidgetInSectionSlot: (rowId: string, columnIndex: number, widgetId: string) => void
  onClearWidgetFromSectionSlot: (rowId: string, columnIndex: number) => void
  onSwapSectionRowSlots: (rowId: string, fromColumnIndex: number, toColumnIndex: number) => void
  widgetPlacementOverrides: Record<string, TemplateWidgetPlacementOverrides>
}

function EditorWidgetCard({
  kind,
  widgetId,
  displayTitle,
  selected,
  onSelect,
  onRemove,
}: {
  kind: DashboardTemplateKind
  widgetId: string
  displayTitle: string
  selected: boolean
  onSelect: () => void
  onRemove: () => void
}) {
  const def = findWidgetDefinition(kind, widgetId)
  if (!def) return null

  return (
    <ModusWcCard
      bordered
      padding="compact"
      customClass={`template-editor-widget-card h-full min-h-[10rem] w-full cursor-pointer${selected ? ' template-editor-widget-card--selected' : ''}`}
    >
      <div
        className="flex h-full min-h-[9rem] flex-col gap-2"
        role="button"
        tabIndex={0}
        onClick={onSelect}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onSelect()
          }
        }}
        aria-pressed={selected}
      >
        <div className="flex items-start justify-between gap-2">
          <ModusWcTypography hierarchy="p" size="sm" weight="semibold" customClass="!m-0" label={displayTitle} />
          <span
            className="inline-flex"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
          >
            <ModusWcButton
              shape="square"
              size="sm"
              variant="borderless"
              color="tertiary"
              aria-label={`Remove ${def.title}`}
              onButtonClick={onRemove}
            >
            <ModusWcIcon name="close" size="xs" decorative />
            </ModusWcButton>
          </span>
        </div>
        <TemplateWidgetEditorSample kind={kind} category={def.category} widgetId={widgetId} />
      </div>
    </ModusWcCard>
  )
}

export function TemplateEditorCanvas({
  kind,
  placedWidgetIds,
  sectionRows,
  selectedWidgetId,
  onSelectWidget,
  onRemoveWidget,
  onAddSectionRow,
  onRemoveSectionRow,
  onMoveSectionRow,
  onChangeSectionRowLayout,
  onPlaceWidgetInSectionSlot,
  onClearWidgetFromSectionSlot,
  onSwapSectionRowSlots,
  widgetPlacementOverrides,
}: Props) {
  const hasLegacyWidgets = placedWidgetIds.length > 0
  const hasSectionRows = sectionRows.length > 0

  if (!hasSectionRows && !hasLegacyWidgets) {
    return (
      <div className="template-editor-canvas-shell">
        <div className="template-editor-canvas-empty">
          <CanvasQuickAddRowChips onAddSectionRow={onAddSectionRow} />
        </div>
      </div>
    )
  }

  const kpis = placedWidgetIds.filter((id) => findWidgetDefinition(kind, id)?.category === 'kpi')
  const charts = placedWidgetIds.filter((id) => {
    const cat = findWidgetDefinition(kind, id)?.category
    return cat === 'chart' || cat === 'map' || cat === 'table' || cat === 'other'
  })

  return (
    <div className="template-editor-canvas-shell">
      <div className="template-editor-canvas template-editor-canvas--sections min-h-0 flex-1 overflow-y-auto p-6">
        <div className="template-editor-canvas-stack mx-auto flex w-full max-w-[57.5rem] flex-col gap-6">
          {sectionRows.map((row, rowIndex) => (
            <TemplateSectionRowCard
              key={row.id}
              kind={kind}
              row={row}
              rowIndex={rowIndex}
              rowCount={sectionRows.length}
              selectedWidgetId={selectedWidgetId}
              onRemove={() => onRemoveSectionRow(row.id)}
              onMoveUp={() => onMoveSectionRow(row.id, 'up')}
              onMoveDown={() => onMoveSectionRow(row.id, 'down')}
              onChangeLayout={(bars, ratioLabel) => onChangeSectionRowLayout(row.id, bars, ratioLabel)}
              onPlaceWidget={(columnIndex, widgetId) =>
                onPlaceWidgetInSectionSlot(row.id, columnIndex, widgetId)
              }
              onClearWidget={(columnIndex) => onClearWidgetFromSectionSlot(row.id, columnIndex)}
              onSwapSlots={(from, to) => onSwapSectionRowSlots(row.id, from, to)}
              onSelectWidget={onSelectWidget}
              widgetPlacementOverrides={widgetPlacementOverrides}
            />
          ))}
          {hasLegacyWidgets ? (
            <div className="flex max-w-6xl flex-col gap-6">
              {kpis.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {kpis.map((id) => (
                    <EditorWidgetCard
                      key={id}
                      kind={kind}
                      widgetId={id}
                      displayTitle={resolvePlacementForWidgetId(kind, id, widgetPlacementOverrides)?.displayTitle ?? findWidgetDefinition(kind, id)?.title ?? id}
                      selected={selectedWidgetId === id}
                      onSelect={() => onSelectWidget(id)}
                      onRemove={() => onRemoveWidget(id)}
                    />
                  ))}
                </div>
              ) : null}
              {charts.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                  {charts.map((id) => (
                    <EditorWidgetCard
                      key={id}
                      kind={kind}
                      widgetId={id}
                      displayTitle={resolvePlacementForWidgetId(kind, id, widgetPlacementOverrides)?.displayTitle ?? findWidgetDefinition(kind, id)?.title ?? id}
                      selected={selectedWidgetId === id}
                      onSelect={() => onSelectWidget(id)}
                      onRemove={() => onRemoveWidget(id)}
                    />
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}
          <div className="template-editor-canvas-row-chips-wrap">
            <CanvasQuickAddRowChips onAddSectionRow={onAddSectionRow} />
          </div>
        </div>
      </div>
    </div>
  )
}