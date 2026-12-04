import {
  ModusWcButton,
  ModusWcIcon,
  ModusWcSelect,
  ModusWcTextInput,
  ModusWcTextarea,
  ModusWcTypography,
} from '@trimble-oss/moduswebcomponents-react'
import type { DashboardTemplateKind } from '../../data/dashboardTemplatesMock'
import { findWidgetDefinition } from '../../data/templateWidgetCatalog'
import { readInputString } from '../../utils/modusFormEvents'
import {
  resolveWidgetPlacementSettings,
  type TemplateWidgetPlacementOverrides,
  WIDGET_COLOR_ACCENT_OPTIONS,
  WIDGET_REFRESH_RATE_OPTIONS,
} from './templateWidgetPlacementSettings'

type Props = {
  kind: DashboardTemplateKind
  selectedWidgetId: string | null
  placementOverrides: Record<string, TemplateWidgetPlacementOverrides>
  onPlacementChange: (widgetId: string, patch: TemplateWidgetPlacementOverrides) => void
  onClose: () => void
}

export function TemplateWidgetInspector({
  kind,
  selectedWidgetId,
  placementOverrides,
  onPlacementChange,
  onClose,
}: Props) {
  const definition = selectedWidgetId ? findWidgetDefinition(kind, selectedWidgetId) : undefined
  const settings =
    definition && selectedWidgetId
      ? resolveWidgetPlacementSettings(definition, placementOverrides[selectedWidgetId])
      : undefined

  const patch = (next: TemplateWidgetPlacementOverrides) => {
    if (!selectedWidgetId) return
    onPlacementChange(selectedWidgetId, next)
  }

  return (
    <aside className="template-widget-inspector" aria-label="Widget properties">
      <div className="template-widget-inspector-header">
        <ModusWcTypography
          hierarchy="h2"
          size="md"
          weight="semibold"
          customClass="template-widget-inspector-title !m-0"
          label="Widget Properties"
        />
        <ModusWcButton
          shape="square"
          size="sm"
          variant="borderless"
          color="tertiary"
          customClass="template-widget-inspector-close shrink-0"
          aria-label="Close widget properties panel"
          onButtonClick={onClose}
        >
          <ModusWcIcon name="close" size="sm" decorative />
        </ModusWcButton>
      </div>
      <div className="template-widget-inspector-body">
        {settings && selectedWidgetId ? (
          <div className="template-widget-inspector-form flex flex-col gap-4">
            <ModusWcTextInput
              inputId="template-widget-prop-title"
              label="Widget name"
              size="sm"
              bordered
              value={settings.displayTitle}
              onInputChange={(e: CustomEvent) => patch({ displayTitle: readInputString(e) })}
            />
            <ModusWcTextarea
              inputId="template-widget-prop-description"
              label="Description"
              size="sm"
              bordered
              value={settings.displayDescription}
              onInputChange={(e: CustomEvent) => patch({ displayDescription: readInputString(e) })}
            />
            <ModusWcSelect
              inputId="template-widget-prop-accent"
              label="Color accent"
              size="sm"
              bordered
              value={settings.colorAccent}
              options={[...WIDGET_COLOR_ACCENT_OPTIONS]}
              onInputChange={(e: CustomEvent) =>
                patch({ colorAccent: readInputString(e) as (typeof settings)['colorAccent'] })
              }
            />
            <ModusWcSelect
              inputId="template-widget-prop-refresh"
              label="Refresh rate"
              size="sm"
              bordered
              value={settings.refreshRate}
              options={[...WIDGET_REFRESH_RATE_OPTIONS]}
              onInputChange={(e: CustomEvent) =>
                patch({ refreshRate: readInputString(e) as (typeof settings)['refreshRate'] })
              }
            />
            <ModusWcTypography
              hierarchy="p"
              size="xs"
              customClass="template-widget-inspector-footnote !m-0"
              label="Changes apply to this template layout and appear on the canvas title and accent."
            />
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <ModusWcTypography hierarchy="p" size="sm" weight="semibold" customClass="!m-0" label="No widget selected" />
            <ModusWcTypography
              hierarchy="p"
              size="sm"
              customClass="text-[var(--modus-wc-color-base-content-low-contrast)] !m-0"
              label="Select a widget on the canvas to edit its name, description, color accent, and refresh rate."
            />
          </div>
        )}
      </div>
    </aside>
  )
}