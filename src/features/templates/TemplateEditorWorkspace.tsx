import { useCallback } from 'react'
import type { DashboardTemplateItem } from '../../data/dashboardTemplatesMock'
import { TemplateEditorCanvas } from './TemplateEditorCanvas'
import type { TemplateSectionRow } from './templateLayoutPresets'
import { TemplateWidgetInspector } from './TemplateWidgetInspector'
import type { TemplateWidgetPlacementOverrides } from './templateWidgetPlacementSettings'

type Props = {
  template: DashboardTemplateItem
  placedWidgetIds: string[]
  sectionRows: TemplateSectionRow[]
  selectedWidgetId: string | null
  onSelectedWidgetIdChange: (widgetId: string | null) => void
  propertiesPanelOpen: boolean
  onPropertiesPanelOpenChange: (open: boolean) => void
  onPlacedWidgetIdsChange: (ids: string[]) => void
  onAddSectionRow: (bars: number[], ratioLabel: string) => void
  onRemoveSectionRow: (rowId: string) => void
  onMoveSectionRow: (rowId: string, direction: 'up' | 'down') => void
  onChangeSectionRowLayout: (rowId: string, bars: number[], ratioLabel: string) => void
  onPlaceWidgetInSectionSlot: (rowId: string, columnIndex: number, widgetId: string) => void
  onClearWidgetFromSectionSlot: (rowId: string, columnIndex: number) => void
  onSwapSectionRowSlots: (rowId: string, fromColumnIndex: number, toColumnIndex: number) => void
  widgetPlacementOverrides: Record<string, TemplateWidgetPlacementOverrides>
  onWidgetPlacementChange: (widgetId: string, patch: TemplateWidgetPlacementOverrides) => void
}

export function TemplateEditorWorkspace({
  template,
  placedWidgetIds,
  sectionRows,
  selectedWidgetId,
  onSelectedWidgetIdChange,
  propertiesPanelOpen,
  onPropertiesPanelOpenChange,
  onPlacedWidgetIdsChange,
  onAddSectionRow,
  onRemoveSectionRow,
  onMoveSectionRow,
  onChangeSectionRowLayout,
  onPlaceWidgetInSectionSlot,
  onClearWidgetFromSectionSlot,
  onSwapSectionRowSlots,
  widgetPlacementOverrides,
  onWidgetPlacementChange,
}: Props) {
  const selectWidget = useCallback(
    (widgetId: string) => {
      onSelectedWidgetIdChange(widgetId)
      onPropertiesPanelOpenChange(true)
    },
    [onPropertiesPanelOpenChange, onSelectedWidgetIdChange],
  )

  const closePropertiesPanel = useCallback(() => {
    onSelectedWidgetIdChange(null)
    onPropertiesPanelOpenChange(false)
  }, [onPropertiesPanelOpenChange, onSelectedWidgetIdChange])

  const removeWidget = useCallback(
    (widgetId: string) => {
      onPlacedWidgetIdsChange(placedWidgetIds.filter((id) => id !== widgetId))
      for (const row of sectionRows) {
        const widgets = row.widgets ?? []
        widgets.forEach((id, columnIndex) => {
          if (id === widgetId) onClearWidgetFromSectionSlot(row.id, columnIndex)
        })
      }
      if (selectedWidgetId === widgetId) onSelectedWidgetIdChange(null)
    },
    [
      onPlacedWidgetIdsChange,
      onClearWidgetFromSectionSlot,
      onSelectedWidgetIdChange,
      placedWidgetIds,
      sectionRows,
      selectedWidgetId,
    ],
  )

  const clearSectionSlot = useCallback(
    (rowId: string, columnIndex: number) => {
      const row = sectionRows.find((r) => r.id === rowId)
      const widgetId = row?.widgets?.[columnIndex]
      onClearWidgetFromSectionSlot(rowId, columnIndex)
      if (widgetId && selectedWidgetId === widgetId) onSelectedWidgetIdChange(null)
    },
    [onClearWidgetFromSectionSlot, onSelectedWidgetIdChange, sectionRows, selectedWidgetId],
  )

  return (
    <div className="template-editor-workspace">
      <div className="template-editor-body">
        <TemplateEditorCanvas
          kind={template.kind}
          placedWidgetIds={placedWidgetIds}
          sectionRows={sectionRows}
          selectedWidgetId={selectedWidgetId}
          onSelectWidget={selectWidget}
          onRemoveWidget={removeWidget}
          onAddSectionRow={onAddSectionRow}
          onRemoveSectionRow={onRemoveSectionRow}
          onMoveSectionRow={onMoveSectionRow}
          onChangeSectionRowLayout={onChangeSectionRowLayout}
          onPlaceWidgetInSectionSlot={onPlaceWidgetInSectionSlot}
          onClearWidgetFromSectionSlot={clearSectionSlot}
          onSwapSectionRowSlots={onSwapSectionRowSlots}
          widgetPlacementOverrides={widgetPlacementOverrides}
        />
        {propertiesPanelOpen ? (
          <TemplateWidgetInspector
            kind={template.kind}
            selectedWidgetId={selectedWidgetId}
            placementOverrides={widgetPlacementOverrides}
            onPlacementChange={onWidgetPlacementChange}
            onClose={closePropertiesPanel}
          />
        ) : null}
      </div>
    </div>
  )
}