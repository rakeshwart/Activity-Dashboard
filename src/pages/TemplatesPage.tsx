import { useCallback, useMemo, useState } from 'react'
import {
  createDashboardTemplateItem,
  DASHBOARD_TEMPLATE_ITEMS,
  newTemplateUpdatedLabel,
  type DashboardTemplateItem,
} from '../data/dashboardTemplatesMock'
import { CreateTemplateModal } from '../features/templates/CreateTemplateModal'
import { DeleteTemplateModal } from '../features/templates/DeleteTemplateModal'
import { TemplateDashboardPreview } from '../features/templates/TemplateDashboardPreview'
import { TemplateEditorHeader } from '../features/templates/TemplateEditorHeader'
import { TemplateEditorWorkspace } from '../features/templates/TemplateEditorWorkspace'
import {
  createTemplateSectionRow,
  emptyWidgetsForBars,
  findFirstEmptySectionSlot,
  resizeRowWidgets,
  widgetIdsInSectionRows,
} from '../features/templates/templateLayoutPresets'
import type { TemplateWidgetPlacementOverrides } from '../features/templates/templateWidgetPlacementSettings'
import {
  countWidgetsInSavedLayout,
  type TemplateSavedLayout,
} from '../features/templates/templateSavedLayout'
import { findWidgetDefinition } from '../data/templateWidgetCatalog'
import {
  applyTemplateSavedLayout,
  getTemplateEditorSeedLayout,
} from '../features/templates/templateEditorSeedLayouts'
import { TemplateWidgetCatalogPanel } from '../features/templates/TemplateWidgetCatalogPanel'
import { TemplatesListPanel } from '../features/templates/TemplatesListPanel'

export function TemplatesPage() {
  const [items, setItems] = useState<DashboardTemplateItem[]>(() => [...DASHBOARD_TEMPLATE_ITEMS])
  const [selectedId, setSelectedId] = useState(DASHBOARD_TEMPLATE_ITEMS[0]?.id ?? '')
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [deleteTemplateId, setDeleteTemplateId] = useState<string | null>(null)
  const [editingTemplateId, setEditingTemplateId] = useState<string | null>(null)
  const [editorSelectedWidgetId, setEditorSelectedWidgetId] = useState<string | null>(null)
  const [propertiesPanelOpen, setPropertiesPanelOpen] = useState(true)
  const [widgetPlacementsByTemplateId, setWidgetPlacementsByTemplateId] = useState<Record<string, string[]>>(
    {},
  )
  const [sectionRowsByTemplateId, setSectionRowsByTemplateId] = useState<
    Record<string, ReturnType<typeof createTemplateSectionRow>[]>
  >({})
  const [widgetPlacementOverridesByTemplateId, setWidgetPlacementOverridesByTemplateId] = useState<
    Record<string, Record<string, TemplateWidgetPlacementOverrides>>
  >({})

  const selectedTemplate = useMemo(
    () => items.find((t) => t.id === selectedId) ?? items[0],
    [items, selectedId],
  )

  const placedWidgetIds = selectedTemplate
    ? (widgetPlacementsByTemplateId[selectedTemplate.id] ?? [])
    : []

  const sectionRows = selectedTemplate ? (sectionRowsByTemplateId[selectedTemplate.id] ?? []) : []

  const placedWidgetIdsInSlots = useMemo(() => widgetIdsInSectionRows(sectionRows), [sectionRows])
  const allPlacedWidgetIds = useMemo(
    () => [...new Set([...placedWidgetIdsInSlots, ...placedWidgetIds])],
    [placedWidgetIdsInSlots, placedWidgetIds],
  )

  const isWidgetPlaced = useCallback(
    (widgetId: string) => allPlacedWidgetIds.includes(widgetId),
    [allPlacedWidgetIds],
  )

  const addSectionRow = useCallback(
    (bars: number[], ratioLabel: string) => {
      if (!selectedTemplate) return
      setSectionRowsByTemplateId((current) => ({
        ...current,
        [selectedTemplate.id]: [...(current[selectedTemplate.id] ?? []), createTemplateSectionRow(bars, ratioLabel)],
      }))
    },
    [selectedTemplate],
  )

  const removeSectionRow = useCallback(
    (rowId: string) => {
      if (!selectedTemplate) return
      setSectionRowsByTemplateId((current) => ({
        ...current,
        [selectedTemplate.id]: (current[selectedTemplate.id] ?? []).filter((row) => row.id !== rowId),
      }))
    },
    [selectedTemplate],
  )

  const moveSectionRow = useCallback(
    (rowId: string, direction: 'up' | 'down') => {
      if (!selectedTemplate) return
      setSectionRowsByTemplateId((current) => {
        const rows = [...(current[selectedTemplate.id] ?? [])]
        const index = rows.findIndex((row) => row.id === rowId)
        if (index < 0) return current
        const targetIndex = direction === 'up' ? index - 1 : index + 1
        if (targetIndex < 0 || targetIndex >= rows.length) return current
        const next = [...rows]
        ;[next[index], next[targetIndex]] = [next[targetIndex], next[index]]
        return {
          ...current,
          [selectedTemplate.id]: next,
        }
      })
    },
    [selectedTemplate],
  )

  const changeSectionRowLayout = useCallback(
    (rowId: string, bars: number[], ratioLabel: string) => {
      if (!selectedTemplate) return
      setSectionRowsByTemplateId((current) => ({
        ...current,
        [selectedTemplate.id]: (current[selectedTemplate.id] ?? []).map((row) =>
          row.id === rowId
            ? {
                ...row,
                bars,
                ratioLabel,
                widgets: resizeRowWidgets(row.widgets ?? emptyWidgetsForBars(row.bars), bars.length),
              }
            : row,
        ),
      }))
    },
    [selectedTemplate],
  )

  const placeWidgetInSectionSlot = useCallback(
    (rowId: string, columnIndex: number, widgetId: string) => {
      if (!selectedTemplate) return
      setSectionRowsByTemplateId((current) => ({
        ...current,
        [selectedTemplate.id]: (current[selectedTemplate.id] ?? []).map((row) => {
          if (row.id !== rowId) return row
          const widgets = [...(row.widgets ?? emptyWidgetsForBars(row.bars))]
          if (columnIndex < 0 || columnIndex >= widgets.length) return row
          if (widgets[columnIndex]) return row
          widgets[columnIndex] = widgetId
          return { ...row, widgets }
        }),
      }))
    },
    [selectedTemplate],
  )

  const canAddWidgetFromLibrary = useCallback(
    (widgetId: string, mode: 'column-grid' | 'free-flowing') => {
      if (!findWidgetDefinition(selectedTemplate?.kind ?? 'compaction', widgetId)) return false
      if (mode === 'free-flowing') return !isWidgetPlaced(widgetId)
      return true
    },
    [isWidgetPlaced, selectedTemplate],
  )

  const addWidgetFromLibrary = useCallback(
    (widgetId: string, mode: 'column-grid' | 'free-flowing') => {
      if (!selectedTemplate) return
      if (!findWidgetDefinition(selectedTemplate.kind, widgetId)) return
      if (mode === 'free-flowing' && isWidgetPlaced(widgetId)) return

      if (mode === 'free-flowing') {
        setWidgetPlacementsByTemplateId((current) => {
          const ids = current[selectedTemplate.id] ?? []
          if (ids.includes(widgetId)) return current
          return {
            ...current,
            [selectedTemplate.id]: [...ids, widgetId],
          }
        })
        return
      }

      setSectionRowsByTemplateId((current) => {
        const templateId = selectedTemplate.id
        let rows = [...(current[templateId] ?? [])]

        let target = findFirstEmptySectionSlot(rows)

        if (!target) {
          const newRow = createTemplateSectionRow([1, 1], '1 : 1')
          rows = [...rows, newRow]
          target = { rowId: newRow.id, columnIndex: 0 }
        }

        const placedRows = rows.map((row) => {
          if (row.id !== target!.rowId) return row
          const widgets = [...(row.widgets ?? emptyWidgetsForBars(row.bars))]
          if (widgets[target!.columnIndex]) return row
          widgets[target!.columnIndex] = widgetId
          return { ...row, widgets }
        })

        return {
          ...current,
          [templateId]: placedRows,
        }
      })
    },
    [isWidgetPlaced, selectedTemplate],
  )

  const updateWidgetPlacementSettings = useCallback(
    (widgetId: string, patch: TemplateWidgetPlacementOverrides) => {
      if (!selectedTemplate) return
      setWidgetPlacementOverridesByTemplateId((current) => ({
        ...current,
        [selectedTemplate.id]: {
          ...(current[selectedTemplate.id] ?? {}),
          [widgetId]: {
            ...(current[selectedTemplate.id]?.[widgetId] ?? {}),
            ...patch,
          },
        },
      }))
    },
    [selectedTemplate],
  )

  const swapSectionRowSlots = useCallback(
    (rowId: string, fromColumnIndex: number, toColumnIndex: number) => {
      if (!selectedTemplate || fromColumnIndex === toColumnIndex) return
      setSectionRowsByTemplateId((current) => ({
        ...current,
        [selectedTemplate.id]: (current[selectedTemplate.id] ?? []).map((row) => {
          if (row.id !== rowId) return row
          const widgets = [...(row.widgets ?? emptyWidgetsForBars(row.bars))]
          if (
            fromColumnIndex < 0 ||
            toColumnIndex < 0 ||
            fromColumnIndex >= widgets.length ||
            toColumnIndex >= widgets.length
          ) {
            return row
          }
          const tmp = widgets[fromColumnIndex]
          widgets[fromColumnIndex] = widgets[toColumnIndex]
          widgets[toColumnIndex] = tmp
          return { ...row, widgets }
        }),
      }))
    },
    [selectedTemplate],
  )

  const clearWidgetFromSectionSlot = useCallback(
    (rowId: string, columnIndex: number) => {
      if (!selectedTemplate) return
      setSectionRowsByTemplateId((current) => ({
        ...current,
        [selectedTemplate.id]: (current[selectedTemplate.id] ?? []).map((row) => {
          if (row.id !== rowId) return row
          const widgets = [...(row.widgets ?? emptyWidgetsForBars(row.bars))]
          if (columnIndex < 0 || columnIndex >= widgets.length) return row
          widgets[columnIndex] = null
          return { ...row, widgets }
        }),
      }))
    },
    [selectedTemplate],
  )

  const isEditing =
    selectedTemplate != null && editingTemplateId != null && editingTemplateId === selectedTemplate.id

  const handleSelectTemplate = useCallback((id: string) => {
    setSelectedId(id)
    setEditingTemplateId((current) => (current === id ? current : null))
  }, [])

  const deleteTemplateName = useMemo(() => {
    if (!deleteTemplateId) return ''
    return items.find((t) => t.id === deleteTemplateId)?.title ?? ''
  }, [deleteTemplateId, items])

  const openDeleteTemplateModal = useCallback((templateId: string) => {
    setDeleteTemplateId(templateId)
    setDeleteModalOpen(true)
  }, [])

  const confirmDeleteTemplate = useCallback(() => {
    const id = deleteTemplateId
    if (!id) return
    setItems((current) => {
      const next = current.filter((t) => t.id !== id)
      const deletedIndex = current.findIndex((t) => t.id === id)
      setSelectedId((sel) => {
        if (sel !== id) return sel
        if (next.length === 0) return ''
        const nextIndex = Math.min(deletedIndex, next.length - 1)
        return next[nextIndex]?.id ?? next[0].id
      })
      return next
    })
    setWidgetPlacementsByTemplateId((current) => {
      const { [id]: _removed, ...rest } = current
      return rest
    })
    setSectionRowsByTemplateId((current) => {
      const { [id]: _removed, ...rest } = current
      return rest
    })
    setWidgetPlacementOverridesByTemplateId((current) => {
      const { [id]: _removed, ...rest } = current
      return rest
    })
    setEditingTemplateId((current) => (current === id ? null : current))
    setDeleteTemplateId(null)
    setDeleteModalOpen(false)
  }, [deleteTemplateId])

  const handleCreate = useCallback(({ name, kind }: { name: string; kind: DashboardTemplateItem['kind'] }) => {
    const created = createDashboardTemplateItem(name, kind)
    setItems((current) => [created, ...current])
    setSelectedId(created.id)
    setWidgetPlacementsByTemplateId((current) => ({ ...current, [created.id]: [] }))
    setSectionRowsByTemplateId((current) => ({ ...current, [created.id]: [] }))
    setWidgetPlacementOverridesByTemplateId((current) => ({ ...current, [created.id]: {} }))
    setEditingTemplateId(created.id)
  }, [])

  const hydrateEditorFromTemplate = useCallback((template: DashboardTemplateItem) => {
    const layout = template.savedLayout ?? getTemplateEditorSeedLayout(template)
    if (layout) {
      const applied = applyTemplateSavedLayout(layout)
      setSectionRowsByTemplateId((current) => ({
        ...current,
        [template.id]: applied.sectionRows,
      }))
      setWidgetPlacementsByTemplateId((current) => ({
        ...current,
        [template.id]: applied.freeFlowWidgetIds,
      }))
      setWidgetPlacementOverridesByTemplateId((current) => ({
        ...current,
        [template.id]: applied.widgetPlacementOverrides,
      }))
      return
    }
    setSectionRowsByTemplateId((current) => ({
      ...current,
      [template.id]: [],
    }))
    setWidgetPlacementsByTemplateId((current) => ({
      ...current,
      [template.id]: [],
    }))
    setWidgetPlacementOverridesByTemplateId((current) => ({
      ...current,
      [template.id]: {},
    }))
  }, [])

  const openTemplateEditor = useCallback(
    (template: DashboardTemplateItem) => {
      hydrateEditorFromTemplate(template)
      setEditorSelectedWidgetId(null)
      setPropertiesPanelOpen(true)
      setEditingTemplateId(template.id)
    },
    [hydrateEditorFromTemplate],
  )

  const handleSaveEditor = useCallback(() => {
    if (!selectedTemplate) return
    const rows = sectionRowsByTemplateId[selectedTemplate.id] ?? []
    const freeFlow = widgetPlacementsByTemplateId[selectedTemplate.id] ?? []
    const overrides = widgetPlacementOverridesByTemplateId[selectedTemplate.id] ?? {}

    const savedLayout: TemplateSavedLayout = {
      sectionRows: rows.map((row) => ({
        ...row,
        widgets: [...(row.widgets ?? emptyWidgetsForBars(row.bars))],
      })),
      freeFlowWidgetIds: [...freeFlow],
      widgetPlacementOverrides: { ...overrides },
    }

    setItems((current) =>
      current.map((item) =>
        item.id === selectedTemplate.id
          ? {
              ...item,
              widgetCount: countWidgetsInSavedLayout(savedLayout),
              updatedLabel: newTemplateUpdatedLabel(),
              savedLayout,
            }
          : item,
      ),
    )
    setEditingTemplateId(null)
  }, [
    selectedTemplate,
    sectionRowsByTemplateId,
    widgetPlacementsByTemplateId,
    widgetPlacementOverridesByTemplateId,
  ])

  if (!selectedTemplate) return null

  return (
    <div className="templates-workspace flex min-h-0 flex-1 overflow-hidden">
      {isEditing ? (
        <div className="template-editor-shell">
          <TemplateEditorHeader
            template={selectedTemplate}
            onBack={() => setEditingTemplateId(null)}
            onCancel={() => setEditingTemplateId(null)}
            onSave={handleSaveEditor}
          />
          <div className="template-editor-split">
            <TemplateWidgetCatalogPanel
              kind={selectedTemplate.kind}
              placedIds={allPlacedWidgetIds}
              selectedWidgetId={editorSelectedWidgetId}
              canAddWidget={canAddWidgetFromLibrary}
              onAddWidget={addWidgetFromLibrary}
              onSelectPlacedWidget={(widgetId) => {
                setEditorSelectedWidgetId(widgetId)
                setPropertiesPanelOpen(true)
              }}
              onAddSectionRow={addSectionRow}
            />
            <TemplateEditorWorkspace
              key={`template-editor-${selectedTemplate.id}`}
              template={selectedTemplate}
              placedWidgetIds={placedWidgetIds}
              sectionRows={sectionRows}
              selectedWidgetId={editorSelectedWidgetId}
              onSelectedWidgetIdChange={setEditorSelectedWidgetId}
              propertiesPanelOpen={propertiesPanelOpen}
              onPropertiesPanelOpenChange={setPropertiesPanelOpen}
              widgetPlacementOverrides={
                widgetPlacementOverridesByTemplateId[selectedTemplate.id] ?? {}
              }
              onWidgetPlacementChange={updateWidgetPlacementSettings}
              onPlacedWidgetIdsChange={(ids) =>
                setWidgetPlacementsByTemplateId((current) => ({
                  ...current,
                  [selectedTemplate.id]: ids,
                }))
              }
              onPlaceWidgetInSectionSlot={placeWidgetInSectionSlot}
              onSwapSectionRowSlots={swapSectionRowSlots}
              onClearWidgetFromSectionSlot={clearWidgetFromSectionSlot}
              onAddSectionRow={addSectionRow}
              onRemoveSectionRow={removeSectionRow}
              onMoveSectionRow={moveSectionRow}
              onChangeSectionRowLayout={changeSectionRowLayout}
            />
          </div>
        </div>
      ) : (
        <>
          <TemplatesListPanel
            items={items}
            selectedId={selectedTemplate.id}
            onSelect={handleSelectTemplate}
            onAddTemplate={() => setCreateModalOpen(true)}
          />
          <div className="templates-preview-column min-h-0 min-w-0 flex-1 overflow-y-auto p-6">
            <TemplateDashboardPreview
              template={selectedTemplate}
              onEditTemplate={() => openTemplateEditor(selectedTemplate)}
              onDeleteTemplate={() => openDeleteTemplateModal(selectedTemplate.id)}
            />
          </div>
        </>
      )}
      <CreateTemplateModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onCreate={handleCreate}
      />
      <DeleteTemplateModal
        open={deleteModalOpen}
        templateName={deleteTemplateName}
        onClose={() => {
          setDeleteModalOpen(false)
          setDeleteTemplateId(null)
        }}
        onConfirm={confirmDeleteTemplate}
      />
    </div>
  )
}