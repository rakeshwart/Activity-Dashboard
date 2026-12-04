import {
  ModusWcButton,
  ModusWcChip,
  ModusWcIcon,
  ModusWcTypography,
} from '@trimble-oss/moduswebcomponents-react'
import type { DashboardTemplateKind } from '../../data/dashboardTemplatesMock'
import {
  barsEqual,
  emptyWidgetsForBars,
  LAYOUT_PRESETS,
  layoutPresetChipLabel,
  type TemplateSectionRow,
} from './templateLayoutPresets'
import { SectionColumnSlot } from './SectionColumnSlot'
import {
  resolvePlacementForWidgetId,
  type TemplateWidgetPlacementOverrides,
} from './templateWidgetPlacementSettings'

type Props = {
  kind: DashboardTemplateKind
  row: TemplateSectionRow
  rowIndex: number
  rowCount: number
  selectedWidgetId: string | null
  onRemove: () => void
  onMoveUp: () => void
  onMoveDown: () => void
  onChangeLayout: (bars: number[], ratioLabel: string) => void
  onPlaceWidget: (columnIndex: number, widgetId: string) => void
  onClearWidget: (columnIndex: number) => void
  onSwapSlots: (fromColumnIndex: number, toColumnIndex: number) => void
  onSelectWidget: (widgetId: string) => void
  widgetPlacementOverrides: Record<string, TemplateWidgetPlacementOverrides>
}

export function TemplateSectionRowCard({
  kind,
  row,
  rowIndex,
  rowCount,
  selectedWidgetId,
  onRemove,
  onMoveUp,
  onMoveDown,
  onChangeLayout,
  onPlaceWidget,
  onClearWidget,
  onSwapSlots,
  onSelectWidget,
  widgetPlacementOverrides,
}: Props) {
  const widgets = row.widgets ?? emptyWidgetsForBars(row.bars)
  const canMoveUp = rowIndex > 0
  const canMoveDown = rowIndex < rowCount - 1

  return (
    <article className="template-section-row" aria-label={`Row layout ${row.ratioLabel}`}>
      <div className="template-section-row-header">
        <div className="template-section-row-header-start">
          <ModusWcTypography
            hierarchy="p"
            size="sm"
            weight="semibold"
            customClass="template-section-row-title !m-0"
            label="Row"
          />
          <div className="template-section-row-ratio-chips" role="group" aria-label="Column ratio">
            {LAYOUT_PRESETS.map((preset) => {
              const active = barsEqual(preset.bars, row.bars)
              return (
                <ModusWcChip
                  key={preset.id}
                  size="sm"
                  label={layoutPresetChipLabel(preset.ratioLabel)}
                  active={active}
                  onChipClick={() => {
                    if (!active) onChangeLayout(preset.bars, preset.ratioLabel)
                  }}
                />
              )
            })}
          </div>
        </div>
        <div className="template-section-row-header-actions">
          <ModusWcButton
            shape="square"
            size="sm"
            variant="borderless"
            color="tertiary"
            customClass={`template-section-row-action${canMoveUp ? '' : ' template-section-row-action--muted'}`}
            aria-label="Move row up"
            disabled={!canMoveUp}
            onButtonClick={onMoveUp}
          >
            <ModusWcIcon name="expand_less" size="xs" decorative />
          </ModusWcButton>
          <ModusWcButton
            shape="square"
            size="sm"
            variant="borderless"
            color="tertiary"
            customClass={`template-section-row-action${canMoveDown ? '' : ' template-section-row-action--muted'}`}
            aria-label="Move row down"
            disabled={!canMoveDown}
            onButtonClick={onMoveDown}
          >
            <ModusWcIcon name="expand_more" size="xs" decorative />
          </ModusWcButton>
          <ModusWcButton
            shape="square"
            size="sm"
            variant="borderless"
            color="tertiary"
            customClass="template-section-row-action"
            aria-label="Delete row"
            onButtonClick={onRemove}
          >
            <ModusWcIcon name="delete" size="xs" decorative />
          </ModusWcButton>
        </div>
      </div>
      <div className="template-section-row-dropzone">
        <div className="template-section-row-columns">
          {row.bars.map((weight, index) => {
            const slotWidgetId = widgets[index] ?? null
            const placement =
              slotWidgetId != null
                ? resolvePlacementForWidgetId(kind, slotWidgetId, widgetPlacementOverrides)
                : undefined
            return (
              <div
                key={`${row.id}-col-${index}`}
                className="template-section-row-column"
                style={{ flex: `${weight} 1 0` }}
              >
                <SectionColumnSlot
                  kind={kind}
                  rowId={row.id}
                  columnIndex={index}
                  widgetId={slotWidgetId}
                  displayTitle={placement?.displayTitle}
                  colorAccent={placement?.colorAccent}
                  selected={Boolean(slotWidgetId && slotWidgetId === selectedWidgetId)}
                  onSelect={() => {
                    if (slotWidgetId) onSelectWidget(slotWidgetId)
                  }}
                  onPlace={(widgetId) => onPlaceWidget(index, widgetId)}
                  onClear={() => onClearWidget(index)}
                  onSwapSlots={onSwapSlots}
                />
              </div>
            )
          })}
        </div>
      </div>
    </article>
  )
}