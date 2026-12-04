import { useMemo } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  ModusWcButton,
  ModusWcCard,
  ModusWcIcon,
  ModusWcTypography,
} from '@trimble-oss/moduswebcomponents-react'
import { useProjectStore } from '../context/ProjectContext'
import { DASHBOARD_TEMPLATES } from '../data/activityMock'

export function TemplatePreviewPage() {
  const { projectId, activityId } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { addActivity, activities } = useProjectStore()
  const templateId = searchParams.get('template') ?? 'compaction-map'
  const templateLabel =
    DASHBOARD_TEMPLATES.find((t) => t.value === templateId)?.label ?? 'Compaction Map'

  const existing = activities.find((a) => a.id === activityId)

  const widgets = useMemo(
    () => [
      { title: 'Area at Target Passed', body: '226,091 of 452,300 m²' },
      { title: 'Pass Count Distribution', body: 'Histogram preview' },
      { title: 'Compaction Map', body: 'Map widget preview' },
      { title: 'Completed Activities', body: '3 on schedule' },
    ],
    [],
  )

  const finishCreate = () => {
    if (!existing) {
      addActivity({
        id: activityId ?? `act-${Date.now()}`,
        name: 'New compaction activity',
        type: 'compaction',
        status: 'Active',
        templateId,
      })
    }
    navigate(`/p/${projectId}/dashboard/analytics`)
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PreviewTitle templateLabel={templateLabel} />
        <PreviewActions onBack={() => navigate(-1)} onCreate={finishCreate} />
      </div>
      <PreviewWidgetGrid widgets={widgets} />
    </div>
  )
}

function PreviewTitle({ templateLabel }: { templateLabel: string }) {
  return (
    <div>
      <ModusWcTypography hierarchy="h1" size="xl" weight="bold" label="Template preview" />
      <ModusWcTypography
        hierarchy="p"
        size="sm"
        customClass="text-[var(--modus-wc-color-base-content-low-contrast)] !m-0"
        label={templateLabel}
      />
    </div>
  )
}

function PreviewActions({ onBack, onCreate }: { onBack: () => void; onCreate: () => void }) {
  return (
    <div className="flex gap-2">
      <ModusWcButton variant="outlined" color="tertiary" size="sm" onButtonClick={onBack}>
        Back
      </ModusWcButton>
      <ModusWcButton variant="filled" color="primary" size="sm" onButtonClick={onCreate}>
        <ModusWcIcon name="add" size="xs" decorative />
        Create analytics
      </ModusWcButton>
    </div>
  )
}

function PreviewWidgetGrid({ widgets }: { widgets: { title: string; body: string }[] }) {
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      {widgets.map((w) => (
        <div key={w.title} className="m-0 min-w-0">
          <ModusWcCard bordered padding="compact">
            <ModusWcTypography slot="title" hierarchy="h4" size="md" weight="semibold" label={w.title} />
            <div
              className="flex h-40 items-center justify-center rounded bg-(--modus-wc-color-base-100)"
              aria-hidden
            >
              <ModusWcTypography hierarchy="p" size="sm" label={w.body} />
            </div>
          </ModusWcCard>
        </div>
      ))}
    </div>
  )
}