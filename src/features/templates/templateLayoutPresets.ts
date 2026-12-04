export type LayoutPreset = {
  id: string
  bars: number[]
  ratioLabel: string
}

export const LAYOUT_PRESETS: LayoutPreset[] = [
  { id: 'lp-1', bars: [1], ratioLabel: '1' },
  { id: 'lp-2', bars: [1, 1], ratioLabel: '1 : 1' },
  { id: 'lp-3', bars: [1, 2], ratioLabel: '1 : 2' },
  { id: 'lp-4', bars: [2, 1], ratioLabel: '2 : 1' },
  { id: 'lp-5', bars: [1, 1, 1], ratioLabel: '1 : 1 : 1' },
  { id: 'lp-6', bars: [2, 1, 1], ratioLabel: '2 : 1 : 1' },
  { id: 'lp-7', bars: [1, 2, 1], ratioLabel: '1 : 2 : 1' },
  { id: 'lp-8', bars: [1, 1, 2], ratioLabel: '1 : 1 : 2' },
]

export type TemplateSectionRow = {
  id: string
  bars: number[]
  ratioLabel: string
  /** Widget id per column slot; length matches `bars.length`. */
  widgets: (string | null)[]
}

export const TEMPLATE_WIDGET_DRAG_MIME = 'application/x-template-widget-id'

/** Drag payload for reordering widgets between columns in a row (`JSON.stringify` of `SectionSlotDragPayload`). */
export const TEMPLATE_SLOT_DRAG_MIME = 'application/x-template-section-slot'

export type SectionSlotDragPayload = {
  rowId: string
  columnIndex: number
}

export function parseSectionSlotDragPayload(raw: string): SectionSlotDragPayload | null {
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as SectionSlotDragPayload
    if (typeof parsed.rowId === 'string' && typeof parsed.columnIndex === 'number') return parsed
  } catch {
    /* ignore */
  }
  return null
}

export function emptyWidgetsForBars(bars: number[]): (string | null)[] {
  return bars.map(() => null)
}

export function createTemplateSectionRow(bars: number[], ratioLabel: string): TemplateSectionRow {
  return {
    id: `section-row-${globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`}`,
    bars,
    ratioLabel,
    widgets: emptyWidgetsForBars(bars),
  }
}

export function resizeRowWidgets(widgets: (string | null)[], barCount: number): (string | null)[] {
  const next = widgets.slice(0, barCount)
  while (next.length < barCount) next.push(null)
  return next
}

export function widgetIdsInSectionRows(rows: TemplateSectionRow[]): string[] {
  const ids: string[] = []
  for (const row of rows) {
    for (const widgetId of row.widgets ?? []) {
      if (widgetId) ids.push(widgetId)
    }
  }
  return ids
}

export function findFirstEmptySectionSlot(
  rows: TemplateSectionRow[],
): { rowId: string; columnIndex: number } | null {
  for (const row of rows) {
    const widgets = row.widgets ?? emptyWidgetsForBars(row.bars)
    const columnIndex = widgets.findIndex((id) => !id)
    if (columnIndex >= 0) return { rowId: row.id, columnIndex }
  }
  return null
}

export function layoutPresetChipLabel(ratioLabel: string): string {
  return ratioLabel.replace(/ : /g, ':')
}

export const QUICK_ADD_ROW_PRESETS: { id: string; bars: number[]; ratioLabel: string; addLabel: string }[] = [
  { id: 'cr-1', bars: [1], ratioLabel: '1', addLabel: 'Add 1 Row' },
  { id: 'cr-2', bars: [1, 1], ratioLabel: '1 : 1', addLabel: 'Add 1:1 Row' },
  { id: 'cr-3', bars: [1, 2], ratioLabel: '1 : 2', addLabel: 'Add 1:2 Row' },
  { id: 'cr-4', bars: [2, 1], ratioLabel: '2 : 1', addLabel: 'Add 2:1 Row' },
  { id: 'cr-5', bars: [1, 1, 1], ratioLabel: '1 : 1 : 1', addLabel: 'Add 1:1:1 Row' },
]

export function barsEqual(a: number[], b: number[]): boolean {
  return a.length === b.length && a.every((value, index) => value === b[index])
}