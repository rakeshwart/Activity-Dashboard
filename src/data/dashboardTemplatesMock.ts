export type DashboardTemplateKind = 'compaction' | 'earthworks' | 'landfill'

import type { TemplateSavedLayout } from '../features/templates/templateSavedLayout'

export type DashboardTemplateItem = {
  id: string
  title: string
  kind: DashboardTemplateKind
  widgetCount: number
  updatedLabel: string
  /** Set when the user saves from the template editor; drives preview layout. */
  savedLayout?: TemplateSavedLayout | null
}

const KIND_LABEL: Record<DashboardTemplateKind, string> = {
  compaction: 'Compaction',
  earthworks: 'Earthworks',
  landfill: 'Landfill',
}

export function templateKindLabel(kind: DashboardTemplateKind): string {
  return KIND_LABEL[kind]
}

export function newTemplateUpdatedLabel(author = 'Rakeshwar'): string {
  const d = new Date()
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ]
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()} by ${author}`
}

export function createDashboardTemplateItem(
  name: string,
  kind: DashboardTemplateKind,
): DashboardTemplateItem {
  return {
    id: `tpl-${Date.now().toString(36)}`,
    title: name,
    kind,
    widgetCount: 0,
    updatedLabel: newTemplateUpdatedLabel(),
  }
}

export const DASHBOARD_TEMPLATE_ITEMS: DashboardTemplateItem[] = [
  {
    id: 'tpl-daily-compaction',
    title: 'Compaction - Daily site report',
    kind: 'compaction',
    widgetCount: 8,
    updatedLabel: '18 Nov 2026 by Rakeshwar',
  },
  {
    id: 'tpl-qa-compaction',
    title: 'Compaction - QA pass count & CMV',
    kind: 'compaction',
    widgetCount: 8,
    updatedLabel: '16 Nov 2026 by Guillaume Clin',
  },
  {
    id: 'tpl-cutfill',
    title: 'Cut/Fill - Volume Progress',
    kind: 'earthworks',
    widgetCount: 4,
    updatedLabel: '14 Nov 2026 by Tishyaa Sarkar',
  },
  {
    id: 'tpl-excavation',
    title: 'Excavation - Daily site report',
    kind: 'earthworks',
    widgetCount: 6,
    updatedLabel: '09 Nov 2026 by Jamal Robinson',
  },
  {
    id: 'tpl-landfill',
    title: 'Landfill - Weekly performance review',
    kind: 'landfill',
    widgetCount: 10,
    updatedLabel: '05 Nov 2026 by Elena Torres',
  },
]

export function isCompactionTemplate(template: DashboardTemplateItem | undefined): boolean {
  return template?.kind === 'compaction'
}

export function isCutFillTemplate(template: DashboardTemplateItem | undefined): boolean {
  return template?.id === 'tpl-cutfill'
}