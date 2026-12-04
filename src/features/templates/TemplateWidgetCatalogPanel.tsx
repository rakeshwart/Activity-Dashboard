import { useMemo, useState, type DragEvent as ReactDragEvent } from 'react'
import {
  ModusWcButton,
  ModusWcChip,
  ModusWcIcon,
  ModusWcTextInput,
  ModusWcTypography,
} from '@trimble-oss/moduswebcomponents-react'
import type { DashboardTemplateKind } from '../../data/dashboardTemplatesMock'
import {
  type TemplateWidgetDefinition,
  widgetsForTemplateKind,
} from '../../data/templateWidgetCatalog'
import { readInputString } from '../../utils/modusFormEvents'
import { LAYOUT_PRESETS, TEMPLATE_WIDGET_DRAG_MIME } from './templateLayoutPresets'

type CategoryFilter = 'all' | TemplateWidgetDefinition['category']

const CATEGORY_CHIPS: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'kpi', label: 'KPI' },
  { id: 'chart', label: 'Charts' },
  { id: 'map', label: 'Map' },
  { id: 'table', label: 'Table' },
]

/** Category glyphs — Figma 307:23362 (KPI = line graph on first compaction KPI rows). */
function widgetIconName(category: TemplateWidgetDefinition['category']): string {
  switch (category) {
    case 'kpi':
      return 'line_graph'
    case 'chart':
      return 'bar_graph'
    case 'map':
      return 'map'
    case 'table':
      return 'table'
    default:
      return 'widgets'
  }
}

function WidgetUtilityRow({
  widget,
  onCanvas,
  selected,
  canAdd,
  onAdd,
  onSelectOnCanvas,
}: {
  widget: TemplateWidgetDefinition
  onCanvas: boolean
  selected: boolean
  canAdd: boolean
  onAdd: () => void
  onSelectOnCanvas: () => void
}) {
  const startLibraryDrag = (event: ReactDragEvent) => {
    if (!canAdd) return
    event.dataTransfer.setData(TEMPLATE_WIDGET_DRAG_MIME, widget.id)
    event.dataTransfer.setData('text/plain', widget.id)
    event.dataTransfer.effectAllowed = 'copy'
  }

  return (
    <div
      className={`template-utility-widget-row${selected ? ' template-utility-widget-row--selected' : ''}${onCanvas ? ' template-utility-widget-row--on-canvas' : ''}`}
    >
      <div className="template-utility-widget-row-layout">
        <span
          className={`template-utility-widget-category-icon shrink-0${canAdd ? ' template-utility-widget-drag-handle' : ''}`}
          aria-hidden
          draggable={canAdd}
          onDragStart={startLibraryDrag}
        >
          <ModusWcIcon name={widgetIconName(widget.category)} size="sm" decorative />
        </span>
        <div
          className={`template-utility-widget-copy min-w-0 flex-1${onCanvas ? ' template-utility-widget-copy--selectable' : ''}`}
          role={onCanvas ? 'button' : undefined}
          tabIndex={onCanvas ? 0 : undefined}
          aria-pressed={onCanvas ? selected : undefined}
          aria-label={onCanvas ? `Select ${widget.title} on canvas` : undefined}
          draggable={canAdd}
          onDragStart={startLibraryDrag}
          onClick={() => {
            if (onCanvas) onSelectOnCanvas()
          }}
          onKeyDown={(event) => {
            if (!onCanvas) return
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              onSelectOnCanvas()
            }
          }}
        >
          <ModusWcTypography
            hierarchy="p"
            size="md"
            weight="semibold"
            customClass="template-utility-widget-title !m-0"
            label={widget.title}
          />
          <ModusWcTypography
            hierarchy="p"
            size="sm"
            customClass="template-utility-widget-desc !m-0"
            label={widget.description}
          />
        </div>
        {(!onCanvas || canAdd) && (
          <span
            className="template-utility-widget-add-host shrink-0"
            onMouseDown={(event) => event.stopPropagation()}
            onPointerDown={(event) => event.stopPropagation()}
          >
            <ModusWcButton
              shape="square"
              size="md"
              variant="borderless"
              color="tertiary"
              customClass="template-utility-widget-add-btn"
              aria-label={
                onCanvas ? `Add another ${widget.title} to canvas` : `Add ${widget.title}`
              }
              disabled={!canAdd}
              onButtonClick={onAdd}
            >
              <ModusWcIcon name="add" size="sm" decorative />
            </ModusWcButton>
          </span>
        )}
      </div>
    </div>
  )
}

type UtilityPanelTab = 'column-grid' | 'free-flowing'

type Props = {
  kind: DashboardTemplateKind
  placedIds: string[]
  selectedWidgetId: string | null
  canAddWidget: (widgetId: string, mode: UtilityPanelTab) => boolean
  onAddWidget: (widgetId: string, mode: UtilityPanelTab) => void
  onSelectPlacedWidget: (widgetId: string) => void
  onAddSectionRow: (bars: number[], ratioLabel: string) => void
}

export function TemplateWidgetCatalogPanel({
  kind,
  placedIds,
  selectedWidgetId,
  canAddWidget,
  onAddWidget,
  onSelectPlacedWidget,
  onAddSectionRow,
}: Props) {
  const [panelTab, setPanelTab] = useState<UtilityPanelTab>('column-grid')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<CategoryFilter>('all')
  const [layoutOpen, setLayoutOpen] = useState(true)
  const [selectedLayoutId, setSelectedLayoutId] = useState(LAYOUT_PRESETS[2]?.id ?? LAYOUT_PRESETS[0].id)

  const all = useMemo(() => widgetsForTemplateKind(kind), [kind])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return all.filter((w) => {
      if (category !== 'all' && w.category !== category) return false
      if (!q) return true
      return w.title.toLowerCase().includes(q) || w.description.toLowerCase().includes(q)
    })
  }, [all, category, query])

  const selectedLayoutPreset = useMemo(
    () => LAYOUT_PRESETS.find((preset) => preset.id === selectedLayoutId),
    [selectedLayoutId],
  )

  const layoutSectionCtaLabel = selectedLayoutPreset
    ? `Add ${selectedLayoutPreset.ratioLabel} Section Row`
    : 'Create custom layout'

  const widgetsLibrarySection = (
    <section
      id="template-utility-widgets-library"
      className="template-utility-section template-utility-section--widgets"
      {...(panelTab === 'free-flowing'
        ? {
            role: 'tabpanel' as const,
            'aria-labelledby': 'template-utility-tab-free-flowing',
          }
        : { 'aria-label': 'Widgets library' })}
    >
      <div className="template-utility-tree-item template-utility-tree-item--static" role="heading" aria-level={3}>
        <ModusWcTypography
          hierarchy="p"
          size="sm"
          weight="normal"
          customClass="template-utility-tree-item-label !m-0"
          label="Widgets Library"
        />
      </div>
      <div className="template-utility-widgets-tools">
        <ModusWcTextInput
          inputId="template-widget-search"
          placeholder="Search widgets"
          size="sm"
          bordered
          value={query}
          onInputChange={(e: CustomEvent) => setQuery(readInputString(e))}
        />
        <div className="template-utility-chip-row">
          {CATEGORY_CHIPS.map((chip) => (
            <ModusWcChip
              key={chip.id}
              size="sm"
              label={chip.label}
              active={category === chip.id}
              onChipClick={() => setCategory(chip.id)}
            />
          ))}
        </div>
      </div>
      <div className="template-utility-widget-list">
        {filtered.map((widget) => {
          const onCanvas = placedIds.includes(widget.id)
          return (
            <WidgetUtilityRow
              key={widget.id}
              widget={widget}
              onCanvas={onCanvas}
              selected={selectedWidgetId === widget.id}
              canAdd={canAddWidget(widget.id, panelTab)}
              onAdd={() => onAddWidget(widget.id, panelTab)}
              onSelectOnCanvas={() => onSelectPlacedWidget(widget.id)}
            />
          )
        })}
        {filtered.length === 0 ? (
          <ModusWcTypography
            hierarchy="p"
            size="sm"
            customClass="px-3 py-2 text-[var(--modus-wc-color-base-content-low-contrast)]"
            label="No widgets match your search."
          />
        ) : null}
      </div>
    </section>
  )

  return (
    <aside className="templates-list-panel template-editor-utility-panel" aria-label="Widget library">
      <div className="template-utility-tabbar" role="tablist" aria-label="Widget library mode">
        <button
          type="button"
          role="tab"
          id="template-utility-tab-column-grid"
          className={`template-utility-tab-segment${
            panelTab === 'column-grid'
              ? ' template-utility-tab-segment--active'
              : ' template-utility-tab-segment--inactive'
          }`}
          aria-selected={panelTab === 'column-grid'}
          aria-controls="template-utility-panel-column-grid"
          onClick={() => setPanelTab('column-grid')}
        >
          <span className="template-utility-tab-segment-label">Column Grid</span>
        </button>
        <button
          type="button"
          role="tab"
          id="template-utility-tab-free-flowing"
          className={`template-utility-tab-segment${
            panelTab === 'free-flowing'
              ? ' template-utility-tab-segment--active'
              : ' template-utility-tab-segment--inactive'
          }`}
          aria-selected={panelTab === 'free-flowing'}
          aria-controls="template-utility-widgets-library"
          onClick={() => setPanelTab('free-flowing')}
        >
          <span className="template-utility-tab-segment-label">Free-Flowing Canvas</span>
        </button>
      </div>

      <div className="template-utility-scroll templates-list-panel-scroll">
        <div
          id="template-utility-panel-column-grid"
          role="tabpanel"
          aria-labelledby="template-utility-tab-column-grid"
          hidden={panelTab !== 'column-grid'}
          className="template-utility-tabpanel"
        >
          <section className="template-utility-section template-utility-section--column-grid">
            <button
              type="button"
              className="template-utility-tree-item"
              aria-expanded={layoutOpen}
              onClick={() => setLayoutOpen((open) => !open)}
            >
              <ModusWcTypography
                hierarchy="p"
                size="sm"
                weight="normal"
                customClass="template-utility-tree-item-label !m-0"
                label="Column Ratio Builder"
              />
              <ModusWcIcon
                name={layoutOpen ? 'expand_less' : 'expand_more'}
                size="xs"
                decorative
                customClass="template-utility-tree-item-caret shrink-0"
              />
            </button>
            {layoutOpen ? (
              <div className="template-utility-layout-body">
                <ModusWcTypography
                  hierarchy="p"
                  size="xs"
                  customClass="template-utility-layout-hint !m-0"
                  label="Pick a column ratio preset or create a custom grid for the template canvas."
                />
                <div className="template-layout-preset-grid" role="list" aria-label="Column layout presets">
                  {LAYOUT_PRESETS.map((preset) => {
                    const selected = preset.id === selectedLayoutId
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        className={`template-layout-preset${selected ? ' template-layout-preset--selected' : ''}`}
                        role="listitem"
                        aria-label={`Column layout ${preset.ratioLabel}`}
                        aria-pressed={selected}
                        onClick={() => setSelectedLayoutId(preset.id)}
                      >
                        <ModusWcTypography
                          hierarchy="p"
                          size="md"
                          weight="semibold"
                          customClass="template-layout-preset-ratio !m-0"
                          label={preset.ratioLabel}
                        />
                        <div className="template-layout-preset-bars">
                          {preset.bars.map((weight, index) => (
                            <span
                              key={`${preset.id}-${index}`}
                              className="template-layout-preset-bar"
                              style={{ flex: `${weight} 1 0` }}
                            />
                          ))}
                        </div>
                      </button>
                    )
                  })}
                </div>
                <div className="template-utility-layout-cta-wrap">
                  <ModusWcButton
                    variant={selectedLayoutPreset ? 'filled' : 'outlined'}
                    color={selectedLayoutPreset ? 'primary' : 'tertiary'}
                    size="sm"
                    customClass="template-utility-layout-cta"
                    aria-label={layoutSectionCtaLabel}
                    onButtonClick={() => {
                      if (!selectedLayoutPreset) return
                      onAddSectionRow(selectedLayoutPreset.bars, selectedLayoutPreset.ratioLabel)
                    }}
                  >
                    <span className="template-utility-layout-cta-inner">
                      {selectedLayoutPreset ? (
                        <ModusWcIcon name="add" size="xs" decorative />
                      ) : null}
                      <span className="template-utility-layout-cta-text">{layoutSectionCtaLabel}</span>
                    </span>
                  </ModusWcButton>
                </div>
              </div>
            ) : null}
          </section>
        </div>

        {widgetsLibrarySection}
      </div>
    </aside>
  )
}