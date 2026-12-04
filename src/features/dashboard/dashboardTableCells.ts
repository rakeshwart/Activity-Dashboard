import type { AnalyticsActivityRow } from '../../data/dashboardAnalyticsMock'

export function renderActivityNameCell(_value: unknown, row: unknown): HTMLElement {
  const activity = row as AnalyticsActivityRow
  const wrap = document.createElement('div')
  wrap.className = 'dashboard-table-activity-cell'
  const title = document.createElement('span')
  title.className = 'dashboard-table-activity-title'
  title.textContent = activity.name
  const code = document.createElement('span')
  code.className = 'dashboard-table-activity-code'
  code.textContent = activity.code
  wrap.append(title, code)
  return wrap
}

export function renderProgressCell(value: unknown, row: unknown): HTMLElement {
  const activity = row as AnalyticsActivityRow
  const pct = Number(value ?? activity.progressPct)
  const plan = activity.planPct ?? 100
  const wrap = document.createElement('div')
  wrap.className = 'dashboard-table-progress-cell'

  const planRow = document.createElement('div')
  planRow.className = 'dashboard-table-progress-plan'
  planRow.textContent = `Plan ${plan}%`

  const track = document.createElement('div')
  track.className = 'dashboard-table-progress-track'
  track.setAttribute('role', 'presentation')

  const planFill = document.createElement('div')
  planFill.className = 'dashboard-table-progress-plan-fill'
  planFill.style.width = `${Math.min(plan, 100)}%`

  const actualFill = document.createElement('div')
  actualFill.className = 'dashboard-table-progress-actual-fill'
  actualFill.style.width = `${Math.min(pct, 100)}%`

  const pctLabel = document.createElement('span')
  pctLabel.className = 'dashboard-table-progress-pct'
  pctLabel.textContent = `${pct}%`

  track.append(planFill, actualFill)
  wrap.append(planRow, track, pctLabel)
  return wrap
}

const STATUS_COLOR: Record<AnalyticsActivityRow['status'], string> = {
  Overdue: 'danger',
  'At risk': 'warning',
  'On track': 'primary',
  Complete: 'success',
}

export function renderStatusCell(value: unknown): HTMLElement {
  const status = String(value) as AnalyticsActivityRow['status']
  const wrap = document.createElement('div')
  wrap.className = 'dashboard-table-status-cell'
  const badge = document.createElement('modus-wc-badge')
  badge.setAttribute('size', 'sm')
  badge.setAttribute('variant', 'filled')
  badge.setAttribute('color', STATUS_COLOR[status] ?? 'tertiary')
  badge.textContent = status
  wrap.appendChild(badge)
  return wrap
}