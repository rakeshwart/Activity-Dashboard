import type { ReactNode } from 'react'
import {
  ModusWcButton,
  ModusWcCard,
  ModusWcIcon,
  ModusWcTypography,
} from '@trimble-oss/moduswebcomponents-react'
import compactionMapImg from '../../assets/wm/dashboard-compaction-map.png'
import cutFillMapImg from '../../assets/wm/dashboard-cutfill-map.png'
import { ANALYTICS_KPIS_ALL, COMPACTION_WIDGET_META, PASS_COUNT_BARS } from '../../data/dashboardAnalyticsMock'
import type { DashboardTemplateKind } from '../../data/dashboardTemplatesMock'
import {
  CUT_FILL_CHART_Y_TICKS,
  CUT_FILL_PROGRESS_BARS,
  EARTHWORKS_CUT_FILL_KPIS,
} from '../../data/earthworksCutFillMock'
import { findWidgetDefinition } from '../../data/templateWidgetCatalog'
import { MachineProductivityWidget } from './MachineProductivityWidget'
import { TemplateKpiWidget } from './TemplateKpiWidget'
import { TemplateWidgetEditorSample } from './TemplateWidgetEditorSample'

function DashboardChartChrome({
  title,
  children,
  footer,
  chartTypeIcon = 'bar_chart',
}: {
  title: string
  children: ReactNode
  footer?: ReactNode
  chartTypeIcon?: string
}) {
  return (
    <ModusWcCard bordered={false} padding="compact" customClass="dashboard-chart-widget dashboard-kpi-widget--bordered h-full w-full min-w-0">
      <div className="dashboard-kpi-widget-header">
        <ModusWcTypography hierarchy="p" size="md" weight="semibold" label={title} />
        <div className="flex items-center gap-2">
          <ModusWcButton shape="square" size="xs" variant="borderless" color="tertiary" aria-label={`${title} chart type`}>
            <ModusWcIcon name={chartTypeIcon} size="xs" decorative />
          </ModusWcButton>
          <ModusWcButton shape="square" size="xs" variant="borderless" color="tertiary" aria-label={`${title} options`}>
            <ModusWcIcon name="more_vertical" size="xs" decorative />
          </ModusWcButton>
        </div>
      </div>
      <ModusWcTypography
        hierarchy="p"
        size="xs"
        weight="semibold"
        customClass="dashboard-widget-dates text-[var(--modus-wc-color-base-content-low-contrast)]"
        label={COMPACTION_WIDGET_META.dateRange}
      />
      {children}
      {footer}
    </ModusWcCard>
  )
}

function PassCountDistributionPreview({ title }: { title: string }) {
  return (
    <DashboardChartChrome
      title={title}
      footer={
        <p className="dashboard-pass-target m-0 text-center text-xs font-bold text-[var(--modus-wc-color-base-content)]">
          Target: 6-8
        </p>
      }
    >
      <div className="dashboard-pass-chart" role="img" aria-label="Pass count distribution bar chart">
        <div className="dashboard-pass-chart-y-axis" aria-hidden>
          {[70, 60, 50, 40, 30, 20, 10, 0].map((tick) => (
            <span key={tick}>{tick}</span>
          ))}
        </div>
        <div className="dashboard-pass-chart-y-label" aria-hidden>
          % Coverage
        </div>
        <div className="dashboard-pass-chart-plot">
          <div className="dashboard-pass-chart-bars">
            {PASS_COUNT_BARS.map((bar) => (
              <div key={bar.pass} className="dashboard-pass-bar-col">
                <div
                  className={`dashboard-pass-bar dashboard-pass-bar--${bar.tone}`}
                  style={{ height: `${bar.heightPct}%` }}
                />
                <span className="dashboard-pass-bar-label">{bar.pass}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardChartChrome>
  )
}

function PercentageCompletedPreview({ title }: { title: string }) {
  return (
    <DashboardChartChrome title={title}>
      <div className="dashboard-percent-complete flex flex-col items-center gap-4 px-4 py-8">
        <div className="dashboard-percent-complete-track" role="img" aria-label="75 percent completed">
          <span className="dashboard-percent-complete-done" />
        </div>
        <ul className="dashboard-percent-legend m-0 flex flex-wrap justify-center gap-4 p-0 list-none text-xs">
          <li className="flex items-center gap-2">
            <span className="dashboard-legend-swatch dashboard-legend-swatch--done" aria-hidden />
            Completed
          </li>
          <li className="flex items-center gap-2">
            <span className="dashboard-legend-swatch dashboard-legend-swatch--remain" aria-hidden />
            Remaining
          </li>
          <li className="flex items-center gap-2">
            <span className="dashboard-legend-swatch dashboard-legend-swatch--total" aria-hidden />
            Total area
          </li>
        </ul>
      </div>
    </DashboardChartChrome>
  )
}

function CompactionMapPreview({ title }: { title: string }) {
  return (
    <DashboardChartChrome title={title} chartTypeIcon="map">
      <div className="dashboard-compaction-map-wrap min-h-0 w-full overflow-hidden">
        <img
          src={compactionMapImg}
          alt="Compaction activity map"
          className="dashboard-compaction-map-img"
          width={1200}
          height={650}
          decoding="async"
        />
      </div>
      <ul className="dashboard-compaction-legend m-0 flex flex-wrap gap-6 p-2 list-none text-sm">
        <li className="flex items-center gap-2">
          <span className="dashboard-legend-swatch dashboard-legend-swatch--over" aria-hidden />
          Over (60.4%)
        </li>
        <li className="flex items-center gap-2">
          <span className="dashboard-legend-swatch dashboard-legend-swatch--target" aria-hidden />
          Target (18.8%)
        </li>
        <li className="flex items-center gap-2">
          <span className="dashboard-legend-swatch dashboard-legend-swatch--under" aria-hidden />
          Under (20.7%)
        </li>
      </ul>
    </DashboardChartChrome>
  )
}

function CutFillMapPreview({ title }: { title: string }) {
  return (
    <DashboardChartChrome title={title} chartTypeIcon="map">
      <div className="dashboard-compaction-map-wrap min-h-0 w-full overflow-hidden">
        <img src={cutFillMapImg} alt="Cut and fill map" className="dashboard-compaction-map-img" decoding="async" />
      </div>
      <ul className="dashboard-compaction-legend m-0 flex flex-wrap justify-center gap-6 p-2 list-none text-sm">
        <li className="flex items-center gap-2">
          <span className="dashboard-legend-swatch dashboard-legend-swatch--cut" aria-hidden />
          Cut
        </li>
        <li className="flex items-center gap-2">
          <span className="dashboard-legend-swatch dashboard-legend-swatch--fill" aria-hidden />
          Fill
        </li>
      </ul>
    </DashboardChartChrome>
  )
}

function VolumeProgressPreview({ title }: { title: string }) {
  return (
    <DashboardChartChrome title={title}>
      <div className="dashboard-cutfill-chart" role="img" aria-label="Cut and fill volume progress by day">
        <div className="dashboard-cutfill-chart-y" aria-hidden>
          {CUT_FILL_CHART_Y_TICKS.map((tick) => (
            <span key={tick}>{tick}</span>
          ))}
        </div>
        <div className="dashboard-cutfill-chart-y-label" aria-hidden>
          Volume
        </div>
        <div className="dashboard-cutfill-chart-plot">
          <div className="dashboard-cutfill-chart-bars">
            {CUT_FILL_PROGRESS_BARS.map((bar) => (
              <div key={bar.label} className="dashboard-cutfill-bar-col">
                <div className="dashboard-cutfill-bar-stack">
                  <div className="dashboard-cutfill-bar-fill" style={{ flexGrow: bar.fill }} />
                  <div className="dashboard-cutfill-bar-cut" style={{ flexGrow: bar.cut }} />
                </div>
                <span className="dashboard-pass-bar-label">{bar.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardChartChrome>
  )
}

function SampleFallback({
  kind,
  widgetId,
  title,
}: {
  kind: DashboardTemplateKind
  widgetId: string
  title: string
}) {
  const def = findWidgetDefinition(kind, widgetId)
  if (!def) return null
  return (
    <ModusWcCard bordered={false} padding="compact" customClass="dashboard-kpi-widget dashboard-kpi-widget--bordered h-full w-full min-w-0">
      <div className="dashboard-kpi-widget-header">
        <ModusWcTypography hierarchy="p" size="md" weight="semibold" label={title} />
      </div>
      <TemplateWidgetEditorSample kind={kind} category={def.category} />
    </ModusWcCard>
  )
}

type Props = {
  kind: DashboardTemplateKind
  widgetId: string
  title?: string
}

export function CatalogWidgetPreview({ kind, widgetId, title }: Props) {
  const def = findWidgetDefinition(kind, widgetId)
  const displayTitle = title ?? def?.title ?? widgetId

  switch (widgetId) {
    case 'area-target-passed':
      return (
        <TemplateKpiWidget title={displayTitle} stat={ANALYTICS_KPIS_ALL.areaPassed.stat} bordered>
          <ModusWcTypography
            hierarchy="p"
            size="xs"
            customClass="text-[var(--modus-wc-color-base-content-low-contrast)]"
            label={ANALYTICS_KPIS_ALL.areaPassed.sub}
          />
          <ModusWcTypography
            hierarchy="p"
            size="xs"
            weight="semibold"
            customClass="text-[var(--modus-wc-color-base-content-low-contrast)]"
            label={ANALYTICS_KPIS_ALL.areaPassed.detail}
          />
        </TemplateKpiWidget>
      )
    case 'under-compacted':
      return (
        <TemplateKpiWidget title={displayTitle} stat={ANALYTICS_KPIS_ALL.underCompacted.stat} bordered>
          <p className="dashboard-kpi-inline-meta m-0 text-xs">
            <span className="text-[var(--modus-wc-color-base-content-low-contrast)]">Target </span>
            <span className="font-semibold text-[var(--modus-wc-color-base-content)]">
              {ANALYTICS_KPIS_ALL.underCompacted.target}
            </span>
          </p>
          <ModusWcTypography
            hierarchy="p"
            size="xs"
            weight="semibold"
            customClass="text-[var(--modus-wc-color-base-content-low-contrast)]"
            label={ANALYTICS_KPIS_ALL.underCompacted.detail}
          />
        </TemplateKpiWidget>
      )
    case 'needs-attention':
      return (
        <TemplateKpiWidget title={displayTitle} stat={ANALYTICS_KPIS_ALL.needsAttention.stat} bordered>
          <p className="dashboard-kpi-inline-meta m-0 flex flex-wrap gap-3 text-xs">
            <span>
              <span className="text-[var(--modus-wc-color-base-content-low-contrast)]">At risk </span>
              <span className="font-semibold text-[var(--modus-wc-color-base-content)]">
                {ANALYTICS_KPIS_ALL.needsAttention.atRisk}
              </span>
            </span>
            <span>
              <span className="text-[var(--modus-wc-color-base-content-low-contrast)]">Overdue </span>
              <span className="font-semibold text-[var(--modus-wc-color-base-content)]">
                {ANALYTICS_KPIS_ALL.needsAttention.overdue}
              </span>
            </span>
          </p>
          <ModusWcTypography
            hierarchy="p"
            size="xs"
            weight="semibold"
            customClass="text-[var(--modus-wc-color-base-content-low-contrast)]"
            label={ANALYTICS_KPIS_ALL.needsAttention.detail}
          />
        </TemplateKpiWidget>
      )
    case 'pass-count-distribution':
      return <PassCountDistributionPreview title={displayTitle} />
    case 'percentage-completed':
      return <PercentageCompletedPreview title={displayTitle} />
    case 'compaction-map':
      return <CompactionMapPreview title={displayTitle} />
    case 'machine-productivity':
      return <MachineProductivityWidget />
    case 'completed-percentage':
      return (
        <TemplateKpiWidget title={displayTitle} stat={EARTHWORKS_CUT_FILL_KPIS.completed.stat} bordered>
          <ModusWcTypography
            hierarchy="p"
            size="xs"
            customClass="text-[var(--modus-wc-color-base-content-low-contrast)]"
            label={EARTHWORKS_CUT_FILL_KPIS.completed.sub}
          />
          <ModusWcTypography
            hierarchy="p"
            size="xs"
            weight="semibold"
            customClass="text-[var(--modus-wc-color-base-content-low-contrast)]"
            label={EARTHWORKS_CUT_FILL_KPIS.completed.detail}
          />
        </TemplateKpiWidget>
      )
    case 'production-rate':
      return (
        <TemplateKpiWidget
          title={displayTitle}
          bordered
          stat={
            <p className="m-0">
              <span className="text-3xl font-semibold leading-10 text-[var(--modus-wc-color-base-content)]">
                {EARTHWORKS_CUT_FILL_KPIS.productionRate.value}
              </span>
              <span className="text-xl font-semibold text-[var(--modus-wc-color-base-content)]">
                {' '}
                {EARTHWORKS_CUT_FILL_KPIS.productionRate.unit}
              </span>
            </p>
          }
        >
          <ModusWcTypography
            hierarchy="p"
            size="xs"
            weight="semibold"
            customClass="text-[var(--modus-wc-color-base-content-low-contrast)]"
            label={EARTHWORKS_CUT_FILL_KPIS.productionRate.target}
          />
        </TemplateKpiWidget>
      )
    case 'volume-remaining':
      return (
        <TemplateKpiWidget title={displayTitle} stat={EARTHWORKS_CUT_FILL_KPIS.needsAttention.stat} bordered>
          <ModusWcTypography
            hierarchy="p"
            size="xs"
            weight="semibold"
            customClass="text-[var(--modus-wc-color-base-content-low-contrast)]"
            label={EARTHWORKS_CUT_FILL_KPIS.needsAttention.detail}
          />
        </TemplateKpiWidget>
      )
    case 'volume-progress':
      return <VolumeProgressPreview title={displayTitle} />
    case 'cutfill-map':
      return <CutFillMapPreview title={displayTitle} />
    case 'cmv-distribution':
      return <PassCountDistributionPreview title={displayTitle} />
    case 'haul-cycle':
      return <VolumeProgressPreview title={displayTitle} />
    case 'fill-rate':
    case 'density-monitor':
      return (
        <TemplateKpiWidget title={displayTitle} stat={ANALYTICS_KPIS_ALL.areaPassed.stat} bordered>
          <ModusWcTypography
            hierarchy="p"
            size="xs"
            customClass="text-[var(--modus-wc-color-base-content-low-contrast)]"
            label={def?.description ?? ''}
          />
        </TemplateKpiWidget>
      )
    case 'lift-progress':
    case 'paving-progress':
      return <VolumeProgressPreview title={displayTitle} />
    case 'surface-map':
      return kind === 'compaction' ? (
        <CompactionMapPreview title={displayTitle} />
      ) : (
        <CutFillMapPreview title={displayTitle} />
      )
    case 'truck-queue':
      return <MachineProductivityWidget />
    default:
      return <SampleFallback kind={kind} widgetId={widgetId} title={displayTitle} />
  }
}