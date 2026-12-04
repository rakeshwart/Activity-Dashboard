import { useState, type DragEvent } from 'react'
import {
  ModusWcButton,
  ModusWcIcon,
  ModusWcTypography,
} from '@trimble-oss/moduswebcomponents-react'
import type { DashboardTemplateKind } from '../../data/dashboardTemplatesMock'
import { findWidgetDefinition } from '../../data/templateWidgetCatalog'
import {
  parseSectionSlotDragPayload,
  TEMPLATE_SLOT_DRAG_MIME,
  TEMPLATE_WIDGET_DRAG_MIME,
} from './templateLayoutPresets'
import { TemplateWidgetEditorSample } from './TemplateWidgetEditorSample'
import type { WidgetColorAccent } from './templateWidgetPlacementSettings'

type Props = {
  kind: DashboardTemplateKind
  rowId: string
  columnIndex: number
  widgetId: string | null
  displayTitle?: string
  colorAccent?: WidgetColorAccent
  selected: boolean
  onSelect: () => void
  onPlace: (widgetId: string) => void
  onClear: () => void
  onSwapSlots: (fromColumnIndex: number, toColumnIndex: number) => void
}

export function SectionColumnSlot({
  kind,
  rowId,
  columnIndex,
  widgetId,
  displayTitle,
  colorAccent,
  selected,
  onSelect,
  onPlace,
  onClear,
  onSwapSlots,
}: Props) {
  const [dragOver, setDragOver] = useState(false)
  const [dragging, setDragging] = useState(false)
  const definition = widgetId ? findWidgetDefinition(kind, widgetId) : undefined

  const handleDragOver = (event: DragEvent) => {
    const types = event.dataTransfer.types
    const fromSlot = types.includes(TEMPLATE_SLOT_DRAG_MIME)
    const fromLibrary =
      types.includes(TEMPLATE_WIDGET_DRAG_MIME) || types.includes('text/plain')

    if (fromSlot) {
      event.preventDefault()
      event.dataTransfer.dropEffect = 'move'
      setDragOver(true)
      return
    }

    if (fromLibrary && !widgetId) {
      event.preventDefault()
      event.dataTransfer.dropEffect = 'copy'
      setDragOver(true)
    }
  }

  const handleDragLeave = () => setDragOver(false)

  const handleDrop = (event: DragEvent) => {
    setDragOver(false)
    const slotRaw = event.dataTransfer.getData(TEMPLATE_SLOT_DRAG_MIME)
    if (slotRaw) {
      const payload = parseSectionSlotDragPayload(slotRaw)
      if (payload && payload.rowId === rowId && payload.columnIndex !== columnIndex) {
        event.preventDefault()
        onSwapSlots(payload.columnIndex, columnIndex)
      }
      return
    }

    if (widgetId) return
    const draggedId =
      event.dataTransfer.getData(TEMPLATE_WIDGET_DRAG_MIME) ||
      event.dataTransfer.getData('text/plain')
    if (!draggedId || !findWidgetDefinition(kind, draggedId)) return
    event.preventDefault()
    onPlace(draggedId)
  }

  const handleSlotDragStart = (event: DragEvent) => {
    if (!widgetId) return
    if ((event.target as HTMLElement).closest('.template-section-row-slot-remove-wrap')) {
      event.preventDefault()
      return
    }
    event.dataTransfer.setData(
      TEMPLATE_SLOT_DRAG_MIME,
      JSON.stringify({ rowId, columnIndex } satisfies { rowId: string; columnIndex: number }),
    )
    event.dataTransfer.effectAllowed = 'move'
    setDragging(true)
  }

  const handleSlotDragEnd = () => setDragging(false)

  const surfaceClass = [
    'template-section-row-column-surface',
    dragOver ? 'template-section-row-column-surface--drag-over' : '',
    dragging ? 'template-section-row-column-surface--dragging' : '',
    selected ? 'template-section-row-column-surface--selected' : '',
    widgetId ? 'template-section-row-column-surface--filled' : '',
    widgetId ? 'template-section-row-column-surface--draggable' : '',
  ]
    .filter(Boolean)
    .join(' ')

  const surfaceDragHandlers = {
    onDragOver: handleDragOver,
    onDragLeave: handleDragLeave,
    onDrop: handleDrop,
  }

  if (definition) {
    const title = displayTitle ?? definition.title
    const accent = colorAccent ?? 'neutral'
    return (
      <span
        className={surfaceClass}
        role="button"
        tabIndex={0}
        draggable
        data-widget-accent={accent}
        onClick={onSelect}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onSelect()
          }
        }}
        onDragStart={handleSlotDragStart}
        onDragEnd={handleSlotDragEnd}
        aria-label={`${title} in column ${columnIndex + 1}. Drag to another column to rearrange.`}
        {...surfaceDragHandlers}
      >
        <div className="template-section-row-slot-widget">
          <ModusWcTypography
            hierarchy="p"
            size="sm"
            weight="semibold"
            customClass="template-section-row-slot-widget-title !m-0"
            label={title}
          />
          <TemplateWidgetEditorSample kind={kind} category={definition.category} widgetId={widgetId ?? undefined} />
          <span
            className="template-section-row-slot-remove-wrap"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
          >
            <ModusWcButton
              shape="square"
              size="sm"
              variant="borderless"
              color="tertiary"
              customClass="template-section-row-slot-remove"
              aria-label={`Remove ${title} from column ${columnIndex + 1}`}
              onButtonClick={onClear}
            >
              <ModusWcIcon name="close" size="xs" decorative />
            </ModusWcButton>
          </span>
        </div>
      </span>
    )
  }

  return (
    <div className={surfaceClass} {...surfaceDragHandlers}>
      <ModusWcTypography
        hierarchy="p"
        size="sm"
        weight="semibold"
        customClass="template-section-row-drop-title !m-0"
        label="Drop Widget Here"
      />
      <ModusWcTypography
        hierarchy="p"
        size="xs"
        customClass="template-section-row-drop-hint !m-0"
        label="Click + in the widget library or drag a widget into this slot."
      />
    </div>
  )
}