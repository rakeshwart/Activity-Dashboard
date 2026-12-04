import { useCallback, useEffect, useRef } from 'react'
import { ModusWcCheckbox, ModusWcTypography } from '@trimble-oss/moduswebcomponents-react'
import { ANALYTICS_ACTIVITY_ROWS } from '../../data/dashboardAnalyticsMock'
import { readInputChecked } from '../../utils/modusFormEvents'

/** Labels aligned with Figma New Dashboard modal (318:27633). */
const ACTIVITY_LABEL_BY_ID: Record<string, string> = {
  'compaction-activity': 'Compaction Activity',
  'pave-b-sub': 'Paving Zone B - Subgrade',
  'emb-b-l2': 'Embankment Zone B - Lift 2',
  'cut-n-a': 'Landfill Cell 2',
  'haul-s-1': 'Paving Zone C - Base Layer',
}

type Props = {
  selectedIds: string[]
  onSelectedIdsChange: (ids: string[]) => void
}

export function CreateDashboardActivitiesMultiSelect({ selectedIds, onSelectedIdsChange }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const selectedSet = new Set(selectedIds)
  const selectedCount = selectedIds.length

  useEffect(() => {
    const scrollEl = scrollRef.current
    if (!scrollEl) return

    const onWheel = (event: WheelEvent) => {
      event.stopPropagation()
      const { scrollTop, scrollHeight, clientHeight } = scrollEl
      if (scrollHeight <= clientHeight) {
        event.preventDefault()
        return
      }
      const delta = event.deltaY
      const atTop = scrollTop <= 0
      const atBottom = scrollTop + clientHeight >= scrollHeight - 1
      if ((delta < 0 && atTop) || (delta > 0 && atBottom)) {
        event.preventDefault()
      }
    }

    scrollEl.addEventListener('wheel', onWheel, { passive: false })
    return () => scrollEl.removeEventListener('wheel', onWheel)
  }, [])

  const toggleActivity = useCallback(
    (activityId: string, checked: boolean) => {
      const next = new Set(selectedIds)
      if (checked) next.add(activityId)
      else next.delete(activityId)
      onSelectedIdsChange([...next])
    },
    [onSelectedIdsChange, selectedIds],
  )

  return (
    <div className="create-dashboard-activities-picker w-full">
      <div className="create-template-type-field create-dashboard-activities-picker-box">
        <ModusWcTypography
          hierarchy="p"
          size="xs"
          weight="normal"
          customClass="create-template-type-label !m-0"
          label="Activities"
        />
        <div
          ref={scrollRef}
          className="create-dashboard-activities-picker-list"
          role="group"
          aria-label="Choose activities for this dashboard"
        >
          {ANALYTICS_ACTIVITY_ROWS.map((row) => (
            <div key={row.id} className="create-dashboard-activities-checkbox-row">
              <ModusWcCheckbox
                name="new-dashboard-activities"
                inputId={`new-dashboard-activity-${row.id}`}
                label={ACTIVITY_LABEL_BY_ID[row.id] ?? row.name}
                size="sm"
                customClass="create-dashboard-activities-checkbox"
                value={selectedSet.has(row.id)}
                onInputChange={(e: CustomEvent) => toggleActivity(row.id, readInputChecked(e))}
              />
            </div>
          ))}
        </div>
      </div>
      <ModusWcTypography
        hierarchy="p"
        size="xs"
        weight="normal"
        customClass="create-template-type-hint create-dashboard-activities-count-hint !m-0"
        label={
          selectedCount === 0
            ? `${ANALYTICS_ACTIVITY_ROWS.length} activities available — select at least one`
            : `${selectedCount} of ${ANALYTICS_ACTIVITY_ROWS.length} activities selected`
        }
      />
    </div>
  )
}