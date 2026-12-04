export const EARTHWORKS_CUT_FILL_KPIS = {
  completed: {
    stat: '17.63%',
    sub: 'of planned Area',
    detail: '877.4 of 4,098.5 m³',
  },
  productionRate: {
    value: '28.30',
    unit: 'm³/Day',
    target: 'Target: 14.40 m³/Day',
    detail: 'Last Updated: 11/24/26 07:37 AM',
  },
  needsAttention: {
    stat: '3',
    atRisk: '1',
    overdue: '2',
    detail: 'Last Updated: 11/24/26 07:37 AM',
  },
} as const

export const CUT_FILL_PROGRESS_BARS = [
  { label: '22/11', cut: 62, fill: 38 },
  { label: '23/11', cut: 55, fill: 42 },
  { label: '24/11', cut: 48, fill: 35 },
  { label: '25/11', cut: 70, fill: 52 },
  { label: '26/11', cut: 58, fill: 44 },
  { label: '27/11', cut: 65, fill: 40 },
  { label: '28/11', cut: 72, fill: 48 },
] as const

export const CUT_FILL_CHART_Y_TICKS = ['1,000,000', '750,000', '500,000', '250,000', '0']