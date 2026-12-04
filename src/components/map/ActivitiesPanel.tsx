import { useEffect, useRef, useState } from 'react'
import {
  ModusWcBadge,
  ModusWcButton,
  ModusWcDivider,
  ModusWcMenu,
  ModusWcMenuItem,
  ModusWcTypography,
} from '@trimble-oss/moduswebcomponents-react'
import { AssetIcon } from '../AssetIcon'
import addIcon from '../../assets/wm/add.svg'
import sortIcon from '../../assets/wm/sort.svg'
import searchIcon from '../../assets/wm/search.svg'
import chevronIcon from '../../assets/wm/chevron.svg'
import moreIcon from '../../assets/wm/more.svg'
import { useProjectStore } from '../../context/ProjectContext'
import {
  VIEWER_ACTIVITIES_PHASE_LABEL,
  viewerActivityKindLabel,
  type ViewerActivityItem,
  type ViewerActivityStatus,
} from '../../data/viewerActivitiesMock'

export const ACTIVITIES_PANEL_WIDTH_PX = 384

const STATUS_BADGE_COLOR: Record<
  ViewerActivityStatus,
  'primary' | 'success' | 'warning' | 'danger'
> = {
  'Yet Start': 'primary',
  'On track': 'success',
  'At risk': 'warning',
  Overdue: 'danger',
}

const ACTIVITY_MENU_ACTIONS = [
  { label: 'Edit', value: 'edit' },
  { label: 'Delete', value: 'delete' },
  { label: 'Details', value: 'details' },
] as const

type ActivityMenuAction = (typeof ACTIVITY_MENU_ACTIONS)[number]['value']

function ActivityListKebab({
  item,
  onAction,
}: {
  item: ViewerActivityItem
  onAction: (action: ActivityMenuAction) => void
}) {
  const [open, setOpen] = useState(false)
  const wrapRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!open) return

    const onPointerDown = (event: PointerEvent) => {
      if (wrapRef.current?.contains(event.target as Node)) return
      setOpen(false)
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('pointerdown', onPointerDown, true)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const handleMenuFocusout = (event: CustomEvent<FocusEvent>) => {
    const next = event.detail?.relatedTarget as Node | null
    if (next && wrapRef.current?.contains(next)) return
    setOpen(false)
  }

  return (
    <span ref={wrapRef} className="tree-row-trailing relative">
      <ModusWcButton
        color="tertiary"
        variant="borderless"
        shape="square"
        size="xs"
        type="button"
        customClass="tree-kebab-toggle"
        aria-label={`${item.name} options`}
        aria-expanded={open}
        aria-haspopup="menu"
        onButtonClick={() => setOpen((prev) => !prev)}
      >
        <AssetIcon src={moreIcon} size={16} />
      </ModusWcButton>
      {open ? (
        <div className="tree-item-menu">
          <ModusWcMenu
            size="sm"
            orientation="vertical"
            aria-label={`Actions for ${item.name}`}
            onMenuFocusout={handleMenuFocusout}
          >
            {ACTIVITY_MENU_ACTIONS.map((action) => (
              <ModusWcMenuItem
                key={action.value}
                size="sm"
                label={action.label}
                value={action.value}
                onItemSelect={() => {
                  onAction(action.value)
                  setOpen(false)
                }}
              />
            ))}
          </ModusWcMenu>
        </div>
      ) : null}
    </span>
  )
}

function ActivityListItem({
  item,
  onMenuAction,
}: {
  item: ViewerActivityItem
  onMenuAction: (action: ActivityMenuAction, item: ViewerActivityItem) => void
}) {
  return (
    <div className="activities-list-item-wrap w-full">
      <div className="activities-list-item">
        <div className="activities-list-item-body min-w-0 flex-1">
          <div className="activities-list-item-badges">
            <span className="activities-kind-badge-wrap">
              <ModusWcBadge size="sm" variant="filled" color="default">
                {viewerActivityKindLabel(item.kind)}
              </ModusWcBadge>
            </span>
            <ModusWcBadge size="sm" variant="filled" color={STATUS_BADGE_COLOR[item.status]}>
              {item.status}
            </ModusWcBadge>
          </div>
          <div className="activities-list-item-block">
            <ModusWcTypography
              hierarchy="p"
              size="md"
              weight="semibold"
              customClass="t-content activities-list-item-title !m-0"
              label={item.name}
            />
            <div className="activities-list-item-meta">
              <span>{item.dateRange}</span>
              <span>Machines : {item.machineCount}</span>
            </div>
          </div>
        </div>
        <div className="activities-list-item-end">
          <ActivityListKebab item={item} onAction={(action) => onMenuAction(action, item)} />
        </div>
      </div>
      <ModusWcDivider customClass="activities-list-divider" />
    </div>
  )
}

type ActivitiesPanelProps = {
  onAddActivity?: () => void
  onEditActivity?: (item: ViewerActivityItem) => void
  onDeleteActivity?: (item: ViewerActivityItem) => void
  onActivityDetails?: (item: ViewerActivityItem) => void
}

export function ActivitiesPanel({
  onAddActivity,
  onEditActivity,
  onDeleteActivity,
  onActivityDetails,
}: ActivitiesPanelProps) {
  const [phaseExpanded, setPhaseExpanded] = useState(true)
  const { viewerActivities } = useProjectStore()

  const handleMenuAction = (action: ActivityMenuAction, item: ViewerActivityItem) => {
    if (action === 'edit') onEditActivity?.(item)
    else if (action === 'delete') onDeleteActivity?.(item)
    else onActivityDetails?.(item)
  }

  return (
    <aside
      className="activities-panel flex h-full w-96 shrink-0 flex-col"
      style={{
        background: 'var(--modus-wc-color-base-page)',
        borderRight: '1px solid var(--modus-wc-color-base-200)',
        boxShadow:
          '0 10px 15px -3px rgb(0 0 0 / 10%), 0 4px 6px -4px rgb(0 0 0 / 10%)',
      }}
      aria-label="Activities"
    >
      <ActivitiesPanelHeader onAddActivity={onAddActivity} />
      <div className="flex-1 overflow-auto">
        <button
          type="button"
          className="tree-folder-row flex h-9 w-full items-center gap-3 text-left"
          aria-expanded={phaseExpanded}
          onClick={() => setPhaseExpanded((v) => !v)}
        >
          <span className={phaseExpanded ? 'rotate-0' : '-rotate-90'}>
            <AssetIcon src={chevronIcon} size={16} glyphWidth={10} />
          </span>
          <ModusWcTypography
            hierarchy="p"
            size="md"
            weight="normal"
            customClass="t-content min-w-0 flex-1 !m-0"
            label={VIEWER_ACTIVITIES_PHASE_LABEL}
          />
        </button>
        {phaseExpanded
          ? viewerActivities.map((item) => (
              <ActivityListItem key={item.id} item={item} onMenuAction={handleMenuAction} />
            ))
          : null}
      </div>
    </aside>
  )
}

function ActivitiesPanelHeader({ onAddActivity }: { onAddActivity?: () => void }) {
  return (
    <div
      className="flex h-[76px] shrink-0 items-center justify-between py-2 pl-4 pr-2"
      style={{ borderBottom: '1px solid var(--modus-wc-color-base-200)' }}
    >
      <ModusWcTypography
        hierarchy="h4"
        size="lg"
        weight="semibold"
        customClass="t-gray !m-0"
        label="Activities"
      />
      <div className="flex items-center">
        <ModusWcButton
          color="tertiary"
          variant="borderless"
          shape="square"
          size="sm"
          type="button"
          aria-label="Add activity"
          onButtonClick={onAddActivity}
        >
          <AssetIcon src={addIcon} size={18} />
        </ModusWcButton>
        <ModusWcButton color="tertiary" variant="borderless" shape="square" size="sm" type="button" aria-label="Sort activities">
          <AssetIcon src={sortIcon} size={18} />
        </ModusWcButton>
        <ModusWcButton color="tertiary" variant="borderless" shape="square" size="sm" type="button" aria-label="Search activities">
          <AssetIcon src={searchIcon} size={18} />
        </ModusWcButton>
      </div>
    </div>
  )
}