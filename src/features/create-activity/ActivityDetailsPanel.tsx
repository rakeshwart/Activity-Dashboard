import {
  ModusWcBadge,
  ModusWcButton,
  ModusWcIcon,
  ModusWcTypography,
} from '@trimble-oss/moduswebcomponents-react'
import {
  viewerActivityKindLabel,
  type ViewerActivityItem,
  type ViewerActivityStatus,
} from '../../data/viewerActivitiesMock'

const STATUS_BADGE_COLOR: Record<
  ViewerActivityStatus,
  'primary' | 'success' | 'warning' | 'danger'
> = {
  'Yet Start': 'primary',
  'On track': 'success',
  'At risk': 'warning',
  Overdue: 'danger',
}

type Props = {
  activity: ViewerActivityItem
  onClose: () => void
  onEdit: () => void
}

function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1">
      <ModusWcTypography
        hierarchy="p"
        size="xs"
        weight="semibold"
        customClass="text-[var(--modus-wc-color-base-content-low-contrast)] !m-0"
        label={label}
      />
      <ModusWcTypography hierarchy="p" size="sm" customClass="t-content !m-0" label={value} />
    </div>
  )
}

export function ActivityDetailsPanel({ activity, onClose, onEdit }: Props) {
  return (
    <aside
      className="activity-details-panel flex h-full w-[320px] shrink-0 flex-col border-l border-(--modus-wc-color-base-200) bg-(--modus-wc-color-base-page)"
      aria-label="Activity details"
    >
      <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-(--modus-wc-color-base-200) px-4">
        <ModusWcTypography
          hierarchy="h4"
          size="lg"
          weight="semibold"
          customClass="create-activity-panel-title min-w-0 truncate !m-0"
          label={activity.name}
        />
        <div className="flex shrink-0 items-center gap-1">
          <ModusWcButton
            variant="borderless"
            color="tertiary"
            shape="square"
            size="sm"
            aria-label="Edit activity"
            onButtonClick={onEdit}
          >
            <ModusWcIcon name="pencil" size="sm" decorative />
          </ModusWcButton>
          <ModusWcButton
            variant="borderless"
            color="tertiary"
            shape="square"
            size="sm"
            aria-label="Close activity details"
            onButtonClick={onClose}
          >
            <ModusWcIcon name="close" size="sm" decorative />
          </ModusWcButton>
        </div>
      </header>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
        <div className="flex flex-wrap gap-2">
          <ModusWcBadge size="sm" variant="filled" color="default">
            {viewerActivityKindLabel(activity.kind)}
          </ModusWcBadge>
          <ModusWcBadge size="sm" variant="filled" color={STATUS_BADGE_COLOR[activity.status]}>
            {activity.status}
          </ModusWcBadge>
        </div>
        <DetailField label="Activity name" value={activity.name} />
        <DetailField label="Type" value={viewerActivityKindLabel(activity.kind)} />
        <DetailField label="Status" value={activity.status} />
        <DetailField label="Schedule" value={activity.dateRange} />
        <DetailField
          label="Machines"
          value={activity.machineCount === 1 ? '1 machine' : `${activity.machineCount} machines`}
        />
        <DetailField label="Activity ID" value={activity.id} />
      </div>
    </aside>
  )
}