import type { ReactNode } from 'react'
import { ModusWcButton, ModusWcCard, ModusWcIcon, ModusWcTypography } from '@trimble-oss/moduswebcomponents-react'

export function TemplateKpiWidget({
  title,
  stat,
  bordered,
  children,
}: {
  title: string
  stat: ReactNode
  bordered?: boolean
  children: ReactNode
}) {
  return (
    <ModusWcCard
      bordered={false}
      padding="compact"
      customClass={`dashboard-kpi-widget h-full min-h-0 w-full${bordered ? ' dashboard-kpi-widget--bordered' : ''}`}
    >
      <div className="dashboard-kpi-widget-header">
        <ModusWcTypography hierarchy="p" size="md" weight="semibold" label={title} />
        <ModusWcButton
          shape="square"
          size="xs"
          variant="borderless"
          color="tertiary"
          aria-label={`${title} options`}
        >
          <ModusWcIcon name="more_vertical" size="xs" decorative />
        </ModusWcButton>
      </div>
      {typeof stat === 'string' ? (
        <ModusWcTypography hierarchy="p" size="3xl" weight="semibold" customClass="dashboard-kpi-stat" label={stat} />
      ) : (
        <div className="dashboard-kpi-stat dashboard-kpi-stat--custom">{stat}</div>
      )}
      <div className="dashboard-kpi-body">{children}</div>
    </ModusWcCard>
  )
}