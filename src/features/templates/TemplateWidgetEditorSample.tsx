import { ModusWcTypography } from '@trimble-oss/moduswebcomponents-react'
import compactionMapImg from '../../assets/wm/dashboard-compaction-map.png'
import cutFillMapImg from '../../assets/wm/dashboard-cutfill-map.png'
import { ANALYTICS_KPIS_ALL, PASS_COUNT_BARS } from '../../data/dashboardAnalyticsMock'
import type { DashboardTemplateKind } from '../../data/dashboardTemplatesMock'
import type { TemplateWidgetDefinition } from '../../data/templateWidgetCatalog'
import { EARTHWORKS_CUT_FILL_KPIS } from '../../data/earthworksCutFillMock'

const TABLE_SAMPLE_ROWS = [
  { primary: 'SC-09-01', secondary: '6.2 h' },
  { primary: 'SC-09-02', secondary: '5.8 h' },
  { primary: 'CAT 330L', secondary: '4.1 h' },
] as const

const CHART_BAR_SAMPLE = PASS_COUNT_BARS.filter((_, index) => index % 2 === 0).slice(0, 6)

type Props = {
  kind: DashboardTemplateKind
  category: TemplateWidgetDefinition['category']
  widgetId?: string
}

const KPI_SAMPLE_BY_WIDGET: Record<string, { stat: string; meta: string }> = {
  'area-target-passed': {
    stat: ANALYTICS_KPIS_ALL.areaPassed.stat,
    meta: ANALYTICS_KPIS_ALL.areaPassed.detail,
  },
  'under-compacted': {
    stat: ANALYTICS_KPIS_ALL.underCompacted.stat,
    meta: ANALYTICS_KPIS_ALL.underCompacted.detail,
  },
  'needs-attention': {
    stat: ANALYTICS_KPIS_ALL.needsAttention.stat,
    meta: ANALYTICS_KPIS_ALL.needsAttention.detail,
  },
  'completed-percentage': {
    stat: EARTHWORKS_CUT_FILL_KPIS.completed.stat,
    meta: EARTHWORKS_CUT_FILL_KPIS.completed.detail,
  },
  'production-rate': {
    stat: `${EARTHWORKS_CUT_FILL_KPIS.productionRate.value}${EARTHWORKS_CUT_FILL_KPIS.productionRate.unit}`,
    meta: EARTHWORKS_CUT_FILL_KPIS.productionRate.detail,
  },
  'volume-remaining': {
    stat: '12.4k m³',
    meta: 'Cut and fill remaining vs design',
  },
  'fill-rate': { stat: '142 t', meta: 'Tonnage placed today on the pad' },
  'density-monitor': { stat: '98.2%', meta: 'In-place density vs specification' },
}

function KpiSample({ widgetId }: { widgetId?: string }) {
  const sample = (widgetId ? KPI_SAMPLE_BY_WIDGET[widgetId] : undefined) ?? {
    stat: ANALYTICS_KPIS_ALL.areaPassed.stat,
    meta: ANALYTICS_KPIS_ALL.areaPassed.detail,
  }
  return (
    <div className="template-editor-widget-sample template-editor-widget-sample--kpi" aria-hidden>
      <ModusWcTypography
        hierarchy="p"
        size="2xl"
        weight="semibold"
        customClass="template-editor-widget-sample-kpi-stat !m-0"
        label={sample.stat}
      />
      <ModusWcTypography
        hierarchy="p"
        size="xs"
        customClass="template-editor-widget-sample-kpi-meta !m-0"
        label={sample.meta}
      />
    </div>
  )
}

function ChartSample() {
  return (
    <div className="template-editor-widget-sample template-editor-widget-sample--chart" aria-hidden>
      <div className="template-editor-widget-sample-chart-bars">
        {CHART_BAR_SAMPLE.map((bar) => (
          <div key={bar.pass} className="template-editor-widget-sample-chart-col">
            <span
              className={`template-editor-widget-sample-chart-bar template-editor-widget-sample-chart-bar--${bar.tone}`}
              style={{ height: `${Math.max(18, bar.heightPct * 0.55)}%` }}
            />
          </div>
        ))}
      </div>
    </div>
  )
}

function MapSample({ kind }: { kind: DashboardTemplateKind }) {
  const src = kind === 'compaction' ? compactionMapImg : cutFillMapImg
  const alt = kind === 'compaction' ? 'Compaction map preview' : 'Cut/fill map preview'
  return (
    <div className="template-editor-widget-sample template-editor-widget-sample--map" aria-hidden>
      <img className="template-editor-widget-sample-map-img" src={src} alt={alt} />
    </div>
  )
}

function TableSample() {
  return (
    <div className="template-editor-widget-sample template-editor-widget-sample--table" aria-hidden>
      <div className="template-editor-widget-sample-table-head">
        <span>Machine</span>
        <span>Hours</span>
      </div>
      {TABLE_SAMPLE_ROWS.map((row) => (
        <div key={row.primary} className="template-editor-widget-sample-table-row">
          <span>{row.primary}</span>
          <span className="tabular-nums">{row.secondary}</span>
        </div>
      ))}
    </div>
  )
}

function OtherSample() {
  return (
    <div className="template-editor-widget-sample template-editor-widget-sample--other" aria-hidden>
      <span className="template-widget-catalog-thumb-bar template-widget-catalog-thumb-bar--lg w-full" />
      <span className="template-widget-catalog-thumb-bar template-widget-catalog-thumb-bar--sm w-4/5" />
      <span className="template-widget-catalog-thumb-bar template-widget-catalog-thumb-bar--sm w-3/5" />
    </div>
  )
}

export function TemplateWidgetEditorSample({ kind, category, widgetId }: Props) {
  switch (category) {
    case 'kpi':
      return <KpiSample widgetId={widgetId} />
    case 'chart':
      return <ChartSample />
    case 'map':
      return <MapSample kind={kind} />
    case 'table':
      return <TableSample />
    default:
      return <OtherSample />
  }
}