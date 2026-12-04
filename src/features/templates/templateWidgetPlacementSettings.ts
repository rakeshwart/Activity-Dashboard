import type { DashboardTemplateKind } from '../../data/dashboardTemplatesMock'
import { findWidgetDefinition, type TemplateWidgetDefinition } from '../../data/templateWidgetCatalog'

export type WidgetColorAccent = 'neutral' | 'primary' | 'success' | 'warning' | 'danger'

export type WidgetRefreshRate = '30s' | '1m' | '5m' | '15m' | 'manual'

export type TemplateWidgetPlacementSettings = {
  displayTitle: string
  displayDescription: string
  colorAccent: WidgetColorAccent
  refreshRate: WidgetRefreshRate
}

export type TemplateWidgetPlacementOverrides = Partial<TemplateWidgetPlacementSettings>

export const WIDGET_COLOR_ACCENT_OPTIONS = [
  { label: 'Neutral', value: 'neutral' },
  { label: 'Primary', value: 'primary' },
  { label: 'Success', value: 'success' },
  { label: 'Warning', value: 'warning' },
  { label: 'Danger', value: 'danger' },
] as const

export const WIDGET_REFRESH_RATE_OPTIONS = [
  { label: 'Every 30 seconds', value: '30s' },
  { label: 'Every 1 minute', value: '1m' },
  { label: 'Every 5 minutes', value: '5m' },
  { label: 'Every 15 minutes', value: '15m' },
  { label: 'Manual refresh only', value: 'manual' },
] as const

export function defaultPlacementSettings(definition: TemplateWidgetDefinition): TemplateWidgetPlacementSettings {
  return {
    displayTitle: definition.title,
    displayDescription: definition.description,
    colorAccent: 'neutral',
    refreshRate: '5m',
  }
}

export function resolveWidgetPlacementSettings(
  definition: TemplateWidgetDefinition,
  overrides?: TemplateWidgetPlacementOverrides,
): TemplateWidgetPlacementSettings {
  const defaults = defaultPlacementSettings(definition)
  if (!overrides) return defaults
  return {
    displayTitle: overrides.displayTitle?.trim() ? overrides.displayTitle : defaults.displayTitle,
    displayDescription: overrides.displayDescription?.trim()
      ? overrides.displayDescription
      : defaults.displayDescription,
    colorAccent: overrides.colorAccent ?? defaults.colorAccent,
    refreshRate: overrides.refreshRate ?? defaults.refreshRate,
  }
}

export function resolvePlacementForWidgetId(
  kind: DashboardTemplateKind,
  widgetId: string,
  overridesByWidget: Record<string, TemplateWidgetPlacementOverrides>,
): TemplateWidgetPlacementSettings | undefined {
  const definition = findWidgetDefinition(kind, widgetId)
  if (!definition) return undefined
  return resolveWidgetPlacementSettings(definition, overridesByWidget[widgetId])
}