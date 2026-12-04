import type { DashboardTemplateItem } from '../../data/dashboardTemplatesMock'
import { getTemplateEditorSeedLayout } from '../templates/templateEditorSeedLayouts'
import type { TemplateSavedLayout } from '../templates/templateSavedLayout'

/** Layout used to render a template on the project dashboard (saved or built-in seed). */
export function resolveTemplateLayoutForDashboard(
  template: DashboardTemplateItem,
): TemplateSavedLayout | null {
  if (template.savedLayout) return template.savedLayout
  return getTemplateEditorSeedLayout(template)
}