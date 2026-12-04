import { useEffect, useRef } from 'react'
import { ModusWcRadio, ModusWcTypography } from '@trimble-oss/moduswebcomponents-react'
import type { DashboardActivityScope } from './createDashboardScopedActivities'
import { readInputChecked } from '../../utils/modusFormEvents'
import { scopedActivitiesForScope } from './createDashboardScopedActivities'

type Props = {
  scope: Exclude<DashboardActivityScope, 'all'>
  selectedActivityId: string
  onSelectedActivityIdChange: (activityId: string) => void
}

export function CreateDashboardScopedActivitiesField({
  scope,
  selectedActivityId,
  onSelectedActivityIdChange,
}: Props) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const options = scopedActivitiesForScope(scope)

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
  }, [scope])

  return (
    <div className="create-dashboard-scoped-activities w-full">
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
          className="create-dashboard-scoped-activities-list"
          role="radiogroup"
          aria-label="Activity for this dashboard"
        >
          {options.map((option) => (
            <div key={option.value} className="create-dashboard-scoped-activities-row">
              <ModusWcRadio
                name={`new-dashboard-scoped-activity-${scope}`}
                inputId={`new-dashboard-scoped-activity-${scope}-${option.value}`}
                label={option.label}
                size="sm"
                value={selectedActivityId === option.value}
                onInputChange={(e: CustomEvent) => {
                  if (readInputChecked(e)) onSelectedActivityIdChange(option.value)
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}