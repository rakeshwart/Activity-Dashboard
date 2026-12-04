import {
  ModusWcButton,
  ModusWcCard,
  ModusWcIcon,
  ModusWcTypography,
} from '@trimble-oss/moduswebcomponents-react'

const HOURS = ['9:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00']

export function MachineProductivityWidget() {
  return (
    <ModusWcCard bordered={false} padding="compact" customClass="dashboard-chart-widget w-full">
      <div className="dashboard-kpi-widget-header">
        <ModusWcTypography hierarchy="p" size="md" weight="semibold" label="Machine Productivity" />
        <div className="flex items-center gap-2">
          <ModusWcButton shape="square" size="xs" variant="borderless" color="tertiary" aria-label="Machine productivity chart type">
            <ModusWcIcon name="show_chart" size="xs" decorative />
          </ModusWcButton>
          <ModusWcButton shape="square" size="xs" variant="borderless" color="tertiary" aria-label="Machine productivity options">
            <ModusWcIcon name="more_vertical" size="xs" decorative />
          </ModusWcButton>
        </div>
      </div>
      <div className="dashboard-machine-chart" role="img" aria-label="Machine productivity area chart">
        <div className="dashboard-machine-chart-y" aria-hidden>
          {[12, 10, 8, 6, 4, 2, 0].map((tick) => (
            <span key={tick}>{tick}</span>
          ))}
        </div>
        <div className="dashboard-machine-chart-plot">
          <svg className="dashboard-machine-chart-svg" viewBox="0 0 540 140" preserveAspectRatio="none" aria-hidden>
            <path
              className="dashboard-machine-chart-area dashboard-machine-chart-area--one"
              d="M0 120 L60 100 L120 88 L180 76 L240 70 L300 58 L360 52 L420 40 L480 34 L540 28 L540 140 L0 140 Z"
            />
            <path
              className="dashboard-machine-chart-area dashboard-machine-chart-area--two"
              d="M0 130 L60 118 L120 108 L180 98 L240 92 L300 82 L360 74 L420 66 L480 58 L540 50 L540 140 L0 140 Z"
            />
            <path
              className="dashboard-machine-chart-line"
              d="M0 120 L60 100 L120 88 L180 76 L240 70 L300 58 L360 52 L420 40 L480 34 L540 28"
              fill="none"
            />
          </svg>
        </div>
        <div className="dashboard-machine-chart-y-label" aria-hidden>
          Hours
        </div>
      </div>
      <div className="dashboard-machine-chart-x" aria-hidden>
        {HOURS.map((h) => (
          <span key={h}>{h}</span>
        ))}
      </div>
      <ul className="dashboard-percent-legend m-0 flex flex-wrap justify-center gap-6 p-0 pt-2 list-none text-xs">
        <li className="flex items-center gap-2">
          <span className="dashboard-legend-swatch dashboard-legend-swatch--machine-1" aria-hidden />
          Machine 1
        </li>
        <li className="flex items-center gap-2">
          <span className="dashboard-legend-swatch dashboard-legend-swatch--machine-2" aria-hidden />
          Machine 2
        </li>
      </ul>
    </ModusWcCard>
  )
}