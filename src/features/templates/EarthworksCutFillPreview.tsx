import { useState } from 'react'
import {
  ModusWcButton,
  ModusWcCard,
  ModusWcIcon,
  ModusWcSelect,
  ModusWcTypography,
} from '@trimble-oss/moduswebcomponents-react'
import type { ISelectOption } from '@trimble-oss/moduswebcomponents'
import cutFillMapImg from '../../assets/wm/dashboard-cutfill-map.png'
import {
  CUT_FILL_CHART_Y_TICKS,
  CUT_FILL_PROGRESS_BARS,
  EARTHWORKS_CUT_FILL_KPIS,
} from '../../data/earthworksCutFillMock'
import { readInputString } from '../../utils/modusFormEvents'
import { TemplateKpiWidget } from './TemplateKpiWidget'

const RANGE_OPTIONS: ISelectOption[] = [
  { label: 'This Week', value: 'this-week' },
  { label: 'Last Week', value: 'last-week' },
]

export function EarthworksCutFillPreview() {
  const [range, setRange] = useState('this-week')

  return (
  <>
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <TemplateKpiWidget title="Completed Percentage" stat={EARTHWORKS_CUT_FILL_KPIS.completed.stat} bordered>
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
      <TemplateKpiWidget
        title="Production Rate"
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
        <ModusWcTypography
          hierarchy="p"
          size="xs"
          weight="semibold"
          customClass="text-[var(--modus-wc-color-base-content-low-contrast)]"
          label={EARTHWORKS_CUT_FILL_KPIS.productionRate.detail}
        />
      </TemplateKpiWidget>
      <TemplateKpiWidget title="Needs Attention" stat={EARTHWORKS_CUT_FILL_KPIS.needsAttention.stat} bordered>
        <p className="dashboard-kpi-inline-meta m-0 flex flex-wrap gap-3 text-xs">
          <span>
            <span className="text-[var(--modus-wc-color-base-content-low-contrast)]">At risk </span>
            <span className="font-semibold text-[var(--modus-wc-color-base-content)]">
              {EARTHWORKS_CUT_FILL_KPIS.needsAttention.atRisk}
            </span>
          </span>
          <span>
            <span className="text-[var(--modus-wc-color-base-content-low-contrast)]">Overdue </span>
            <span className="font-semibold text-[var(--modus-wc-color-base-content)]">
              {EARTHWORKS_CUT_FILL_KPIS.needsAttention.overdue}
            </span>
          </span>
        </p>
        <ModusWcTypography
          hierarchy="p"
          size="xs"
          weight="semibold"
          customClass="text-[var(--modus-wc-color-base-content-low-contrast)]"
          label={EARTHWORKS_CUT_FILL_KPIS.needsAttention.detail}
        />
      </TemplateKpiWidget>
    </div>

    <div className="dashboard-compaction-layout flex w-full min-w-0 flex-col gap-8 xl:flex-row xl:items-start">
      <ModusWcCard bordered={false} padding="compact" customClass="dashboard-chart-widget dashboard-kpi-widget--bordered w-full xl:max-w-[508px] xl:shrink-0">
        <div className="dashboard-kpi-widget-header">
          <ModusWcTypography hierarchy="p" size="md" weight="semibold" label="Cut/Fill Progress" />
          <div className="flex items-center gap-2">
            <ModusWcButton shape="square" size="xs" variant="borderless" color="tertiary" aria-label="Cut/Fill Progress chart type">
              <ModusWcIcon name="bar_chart" size="xs" decorative />
            </ModusWcButton>
            <ModusWcButton shape="square" size="xs" variant="borderless" color="tertiary" aria-label="Cut/Fill Progress options">
              <ModusWcIcon name="more_vertical" size="xs" decorative />
            </ModusWcButton>
          </div>
        </div>
        <ModusWcSelect
          size="sm"
          options={RANGE_OPTIONS}
          value={range}
          customClass="max-w-[140px]"
          onInputChange={(e: CustomEvent) => setRange(readInputString(e))}
        />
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
        <ul className="dashboard-percent-legend m-0 flex flex-wrap justify-center gap-6 p-0 pt-2 list-none text-xs">
          <li className="flex items-center gap-2">
            <span className="dashboard-legend-swatch dashboard-legend-swatch--cut" aria-hidden />
            Cut
          </li>
          <li className="flex items-center gap-2">
            <span className="dashboard-legend-swatch dashboard-legend-swatch--fill" aria-hidden />
            Fill
          </li>
        </ul>
      </ModusWcCard>

      <ModusWcCard bordered={false} padding="compact" customClass="dashboard-chart-widget dashboard-kpi-widget--bordered min-w-0 flex-1">
        <div className="dashboard-kpi-widget-header">
          <ModusWcTypography hierarchy="p" size="md" weight="semibold" label="Compaction Map" />
          <ModusWcButton shape="square" size="xs" variant="borderless" color="tertiary" aria-label="Compaction Map options">
            <ModusWcIcon name="more_vertical" size="xs" decorative />
          </ModusWcButton>
        </div>
        <ModusWcTypography
          hierarchy="p"
          size="xs"
          weight="semibold"
          customClass="dashboard-widget-dates text-[var(--modus-wc-color-base-content-low-contrast)]"
          label="Start Date : 07/03/26    End Date: 14/03/26"
        />
        <div className="dashboard-compaction-map-wrap min-h-0 w-full overflow-hidden">
          <img
            src={cutFillMapImg}
            alt="Cut and fill progress on site map"
            className="dashboard-compaction-map-img"
            width={1200}
            height={650}
            decoding="async"
          />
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
      </ModusWcCard>
    </div>
  </>
  )
}