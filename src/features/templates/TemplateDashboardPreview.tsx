import type { ReactNode } from 'react'
import { ModusWcCard, ModusWcTypography } from '@trimble-oss/moduswebcomponents-react'
import { ANALYTICS_KPIS_ALL } from '../../data/dashboardAnalyticsMock'
import {
  type DashboardTemplateItem,
  isCompactionTemplate,
  isCutFillTemplate,
} from '../../data/dashboardTemplatesMock'
import { CompactionActivityDashboard } from '../dashboard/CompactionActivityDashboard'
import { EarthworksCutFillPreview } from './EarthworksCutFillPreview'
import { MachineProductivityWidget } from './MachineProductivityWidget'
import { TemplateKpiWidget } from './TemplateKpiWidget'
import { TemplatePreviewHeader } from './TemplatePreviewHeader'
import { TemplateSavedLayoutPreview } from './TemplateSavedLayoutPreview'

function CompactionTemplatePreview() {
  return (
    <>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <TemplateKpiWidget title="Area at Target Passed" stat={ANALYTICS_KPIS_ALL.areaPassed.stat}>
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
        <TemplateKpiWidget title="Under Compacted" stat={ANALYTICS_KPIS_ALL.underCompacted.stat}>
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
        <TemplateKpiWidget title="Needs Attention" stat={ANALYTICS_KPIS_ALL.needsAttention.stat}>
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
      </div>
      <CompactionActivityDashboard rightColumnExtra={<MachineProductivityWidget />} />
    </>
  )
}

type PreviewProps = {
  template: DashboardTemplateItem
  onEditTemplate?: () => void
  onDeleteTemplate?: () => void
}

export function TemplateDashboardPreview({ template, onEditTemplate, onDeleteTemplate }: PreviewProps) {
  let body: ReactNode

  if (template.savedLayout != null) {
    body = <TemplateSavedLayoutPreview kind={template.kind} layout={template.savedLayout} />
  } else if (isCutFillTemplate(template)) {
    body = <EarthworksCutFillPreview />
  } else if (isCompactionTemplate(template)) {
    body = <CompactionTemplatePreview />
  } else {
    body = (
      <ModusWcCard bordered padding="comfortable" customClass="w-full">
        <ModusWcTypography
          hierarchy="p"
          size="sm"
          customClass="text-[var(--modus-wc-color-base-content-low-contrast)] !m-0"
          label={`Preview for ${template.widgetCount} widgets will be available in a later phase.`}
        />
      </ModusWcCard>
    )
  }

  return (
    <div className="flex min-h-0 w-full min-w-0 flex-1 flex-col gap-6">
      <TemplatePreviewHeader
        template={template}
        onEditTemplate={onEditTemplate}
        onDeleteTemplate={onDeleteTemplate}
      />
      {body}
    </div>
  )
}