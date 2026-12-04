import type { ReactNode } from 'react'
import {
  ModusWcButton,
  ModusWcCard,
  ModusWcIcon,
  ModusWcTypography,
} from '@trimble-oss/moduswebcomponents-react'
import compactionMapImg from '../../assets/wm/dashboard-compaction-map.png'
import { COMPACTION_WIDGET_META, PASS_COUNT_BARS } from '../../data/dashboardAnalyticsMock'

function ChartWidgetChrome({
  title,
  children,
  footer,
}: {
  title: string
  children: ReactNode
  footer?: ReactNode
}) {
  return (
    <ModusWcCard bordered={false} padding="compact" customClass="dashboard-chart-widget w-full">
      <div className="dashboard-kpi-widget-header">
        <ModusWcTypography hierarchy="p" size="md" weight="semibold" label={title} />
        <div className="flex items-center gap-2">
          <ModusWcButton shape="square" size="xs" variant="borderless" color="tertiary" aria-label={`${title} chart type`}>
            <ModusWcIcon name="bar_chart" size="xs" decorative />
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

export function CompactionActivityDashboard({ rightColumnExtra }: { rightColumnExtra?: ReactNode }) {
  return (
    <div className="dashboard-compaction-layout flex w-full min-w-0 flex-col gap-8 xl:flex-row xl:items-start">
      <div className="flex w-full min-w-0 flex-col gap-8 xl:max-w-[508px] xl:shrink-0">
        <ChartWidgetChrome
          title="Pass Count Distribution"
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
        </ChartWidgetChrome>

        <ChartWidgetChrome title="Percentage Completed">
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
        </ChartWidgetChrome>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-8">
        <ChartWidgetChrome title="Compaction Map">
          <div className="dashboard-compaction-map-wrap min-h-0 w-full overflow-hidden">
            <img
              src={compactionMapImg}
              alt="Compaction activity map showing over, target, and under compaction areas"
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
        </ChartWidgetChrome>
        {rightColumnExtra}
      </div>
    </div>
  )
}