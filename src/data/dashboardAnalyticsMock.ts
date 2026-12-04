export type AnalyticsActivityRow = {
  id: string
  name: string
  code: string
  material: string
  designLift: string
  machines: string
  targetDates: string
  progressPct: number
  planPct: number
  status: 'Overdue' | 'At risk' | 'On track' | 'Complete'
}

/** Fixed prototype set — five project activities (see dashboard Activities table). */
export const ANALYTICS_ACTIVITY_ROWS: AnalyticsActivityRow[] = [
  {
    id: 'compaction-activity',
    name: 'Compaction activity',
    code: 'COMP-01',
    material: 'Soil',
    designLift: 'Design B — Main pad · Lift 1',
    machines: 'SC-09-01, SC-09-02',
    targetDates: '07/03/26 - 14/03/26',
    progressPct: 75,
    planPct: 100,
    status: 'On track',
  },
  {
    id: 'pave-b-sub',
    name: 'Paving Zone B - Subgrade',
    code: 'PAVE-B-SG',
    material: 'Asphalt',
    designLift: 'Subgrade shell v1',
    machines: 'CAT 330L, SC-09-03',
    targetDates: '19/10/26 - 13/11/26',
    progressPct: 62,
    planPct: 100,
    status: 'At risk',
  },
  {
    id: 'emb-b-l2',
    name: 'Embankment Zone B - Lift 2',
    code: 'EMB-B-L2',
    material: 'Soil',
    designLift: 'Embankment Shell v2 · Lift 2',
    machines: 'SC-09-03, SC-09-04',
    targetDates: '19/10/26 - 13/11/26',
    progressPct: 91,
    planPct: 100,
    status: 'Overdue',
  },
  {
    id: 'cut-n-a',
    name: 'North Cut Layer A',
    code: 'CUT-N-A',
    material: 'Landfill',
    designLift: '2nd Cut Layer (v2)',
    machines: 'SC-09-04',
    targetDates: '26/10/26 - 23/11/26',
    progressPct: 70,
    planPct: 100,
    status: 'Overdue',
  },
  {
    id: 'haul-s-1',
    name: 'South Haul Access',
    code: 'HAUL-S-1',
    material: 'Asphalt',
    designLift: 'Lift 2',
    machines: 'CAT 330L',
    targetDates: '18/10/26 - 08/11/26',
    progressPct: 60,
    planPct: 100,
    status: 'On track',
  },
]

export const ANALYTICS_ACTIVITY_COUNT = ANALYTICS_ACTIVITY_ROWS.length

export const ANALYTICS_MACHINE_FOOTNOTE = `${ANALYTICS_ACTIVITY_COUNT} of ${ANALYTICS_ACTIVITY_COUNT} activities · machine data up to 19/11/26 · select a row to focus the charts`

export const ANALYTICS_KPIS_ALL = {
  areaPassed: { stat: '50%', sub: 'of planned Area', detail: '226,091 of 452,300 m²' },
  underCompacted: { stat: '6.1%', target: '26.5%', detail: 'Last Updated: 11/24/26 07:37 AM' },
  needsAttention: { stat: '3', atRisk: '1', overdue: '2', detail: 'Last Updated: 11/24/26 07:37 AM' },
  completed: { stat: '2', sub: '2 Completed on Time', detail: 'Last Updated: 11/24/26 07:37 AM' },
} as const

export const COMPACTION_WIDGET_META = {
  dateRange: 'Start Date : 07/03/26    End Date: 14/03/26',
} as const

export const PASS_COUNT_BARS = [
  { pass: '0', heightPct: 8, tone: 'muted' },
  { pass: '1', heightPct: 12, tone: 'muted' },
  { pass: '2', heightPct: 10, tone: 'muted' },
  { pass: '3', heightPct: 14, tone: 'muted' },
  { pass: '4', heightPct: 11, tone: 'muted' },
  { pass: '5', heightPct: 32, tone: 'ok-light' },
  { pass: '6', heightPct: 55, tone: 'ok' },
  { pass: '7', heightPct: 45, tone: 'warn-light' },
  { pass: '8', heightPct: 62, tone: 'warn' },
  { pass: '>=9', heightPct: 88, tone: 'bad' },
] as const

export function isCompactionActivity(row: AnalyticsActivityRow | undefined): boolean {
  if (!row) return false
  if (row.id === 'compaction-activity') return true
  return /compaction/i.test(row.name)
}