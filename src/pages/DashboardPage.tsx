import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  ModusWcButton,
  ModusWcCard,
  ModusWcIcon,
  ModusWcSelect,
  ModusWcTable,
  ModusWcTypography,
} from '@trimble-oss/moduswebcomponents-react'
import type { ISelectOption, ITableColumn } from '@trimble-oss/moduswebcomponents'
import {
  ANALYTICS_ACTIVITY_ROWS,
  ANALYTICS_KPIS_ALL,
  isCompactionActivity,
  type AnalyticsActivityRow,
} from '../data/dashboardAnalyticsMock'
import {
  CreateDashboardModal,
  type CreateDashboardPayload,
} from '../features/dashboard/CreateDashboardModal'
import { CompactionActivityDashboard } from '../features/dashboard/CompactionActivityDashboard'
import {
  defaultActivityFilterForTab,
  resolveDashboardActivityIds,
} from '../features/dashboard/dashboardTabActivityIds'
import {
  renderActivityNameCell,
  renderProgressCell,
  renderStatusCell,
} from '../features/dashboard/dashboardTableCells'
import { readInputString } from '../utils/modusFormEvents'

type ProjectDashboardTab = {
  id: string
  title: string
  config: CreateDashboardPayload
}

const INITIAL_DASHBOARD_TAB: ProjectDashboardTab = {
  id: 'dashboard-1',
  title: 'Dashboard 1',
  config: { name: 'Dashboard 1', scope: 'all', selectedActivityIds: [] },
}

/** Set to `true` to show Filter + Add Widget on the activity row (dashboard). */
const SHOW_DASHBOARD_ACTIVITY_WIDGET_ACTIONS = false

function KpiWidget({
  title,
  stat,
  children,
}: {
  title: string
  stat: string
  children: ReactNode
}) {
  return (
    <ModusWcCard bordered={false} padding="compact" customClass="dashboard-kpi-widget h-full min-h-0 w-full">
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
      <ModusWcTypography hierarchy="p" size="3xl" weight="semibold" customClass="dashboard-kpi-stat" label={stat} />
      <div className="dashboard-kpi-body">{children}</div>
    </ModusWcCard>
  )
}

export function DashboardPage() {
  const [dashboardTabs, setDashboardTabs] = useState<ProjectDashboardTab[]>(() => [INITIAL_DASHBOARD_TAB])
  const [activeDashboardTabId, setActiveDashboardTabId] = useState(INITIAL_DASHBOARD_TAB.id)
  const [activityFilterByTabId, setActivityFilterByTabId] = useState<Record<string, string>>({
    [INITIAL_DASHBOARD_TAB.id]: 'all',
  })
  const [createDashboardOpen, setCreateDashboardOpen] = useState(false)

  const activeDashboardTab = useMemo(
    () => dashboardTabs.find((tab) => tab.id === activeDashboardTabId) ?? dashboardTabs[0],
    [activeDashboardTabId, dashboardTabs],
  )

  const tabActivityIds = useMemo(
    () => resolveDashboardActivityIds(activeDashboardTab.config),
    [activeDashboardTab.config],
  )

  const activityFilter = activityFilterByTabId[activeDashboardTabId] ?? defaultActivityFilterForTab(tabActivityIds)

  const setActivityFilterForActiveTab = useCallback(
    (value: string) => {
      setActivityFilterByTabId((current) => ({ ...current, [activeDashboardTabId]: value }))
    },
    [activeDashboardTabId],
  )

  const activityOptions: ISelectOption[] = useMemo(() => {
    const items: ISelectOption[] = []
    if (tabActivityIds.length > 1) {
      items.push({ label: 'All', value: 'all' })
    }
    for (const row of ANALYTICS_ACTIVITY_ROWS) {
      if (tabActivityIds.includes(row.id)) {
        items.push({ label: row.name, value: row.id })
      }
    }
    return items
  }, [tabActivityIds])

  const tabActivityRows = useMemo(
    () => ANALYTICS_ACTIVITY_ROWS.filter((row) => tabActivityIds.includes(row.id)),
    [tabActivityIds],
  )

  const filteredRows = useMemo(() => {
    if (activityFilter === 'all') return tabActivityRows
    return tabActivityRows.filter((row) => row.id === activityFilter)
  }, [activityFilter, tabActivityRows])

  const tableData = useMemo(
    () =>
      filteredRows.map((row: AnalyticsActivityRow) => ({
        ...row,
        activity: row.name,
        progressPct: row.progressPct,
      })),
    [filteredRows],
  )

  const columns: ITableColumn[] = useMemo(
    () => [
      {
        id: 'activity',
        header: 'Activity',
        accessor: 'activity',
        width: '220px',
        cellRenderer: renderActivityNameCell,
      },
      { id: 'material', header: 'Material', accessor: 'material', width: '100px' },
      { id: 'designLift', header: 'Design - lift', accessor: 'designLift', width: '200px' },
      { id: 'machines', header: 'Machines', accessor: 'machines', width: '160px' },
      { id: 'targetDates', header: 'Target dates', accessor: 'targetDates', width: '150px' },
      {
        id: 'progressPct',
        header: 'Progress',
        accessor: 'progressPct',
        width: '140px',
        cellRenderer: renderProgressCell,
      },
      {
        id: 'status',
        header: 'Status',
        accessor: 'status',
        width: '120px',
        cellRenderer: renderStatusCell,
      },
    ],
    [],
  )

  const footnote =
    activityFilter === 'all'
      ? `${tabActivityRows.length} of ${tabActivityRows.length} activities · machine data up to 19/11/26 · select a row to focus the charts`
      : `1 of ${tabActivityRows.length} activities · machine data up to 19/11/26 · select a row to focus the charts`

  const selectedActivity =
    activityFilter === 'all'
      ? tabActivityRows.length === 1
        ? tabActivityRows[0]
        : undefined
      : tabActivityRows.find((row) => row.id === activityFilter)

  const showCompactionDashboard = isCompactionActivity(selectedActivity)

  const onActivityRowClick = (e: CustomEvent<{ row: Record<string, unknown>; index: number }>) => {
    const id = e.detail.row.id
    if (typeof id === 'string' && tabActivityIds.includes(id)) {
      setActivityFilterForActiveTab(id)
    }
  }

  const handleCreateDashboard = useCallback((payload: CreateDashboardPayload) => {
    const id = `dashboard-${Date.now().toString(36)}`
    const tab: ProjectDashboardTab = { id, title: payload.name, config: payload }
    const activityIds = resolveDashboardActivityIds(payload)
    setDashboardTabs((current) => [...current, tab])
    setActivityFilterByTabId((current) => ({
      ...current,
      [id]: defaultActivityFilterForTab(activityIds),
    }))
    setActiveDashboardTabId(id)
  }, [])

  useEffect(() => {
    const allowed = new Set(tabActivityIds)
    setActivityFilterByTabId((current) => {
      const value = current[activeDashboardTabId]
      if (!value || value === 'all') {
        if (tabActivityIds.length === 1) {
          return { ...current, [activeDashboardTabId]: tabActivityIds[0] }
        }
        return current
      }
      if (allowed.has(value)) return current
      return { ...current, [activeDashboardTabId]: defaultActivityFilterForTab(tabActivityIds) }
    })
  }, [activeDashboardTabId, tabActivityIds])

  return (
    <div className="dashboard-analytics-page flex min-h-0 flex-1 flex-col gap-8 p-6">
      <div className="flex w-full min-w-0 flex-col gap-4">
        <div className="flex h-12 w-full min-w-0 flex-wrap items-center justify-between gap-3">
          <div className="dashboard-analytics-heading" role="tablist" aria-label="Dashboard views">
            {dashboardTabs.map((tab) => {
              const selected = tab.id === activeDashboardTabId
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  tabIndex={selected ? 0 : -1}
                  className={`dashboard-analytics-heading-tab${selected ? ' dashboard-analytics-heading-tab--active' : ''}`}
                  onClick={() => setActiveDashboardTabId(tab.id)}
                >
                  <ModusWcTypography hierarchy="p" size="sm" weight="semibold" label={tab.title} />
                </button>
              )
            })}
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-4">
            <ModusWcButton shape="square" size="md" variant="borderless" color="tertiary" aria-label="Share dashboard">
              <ModusWcIcon name="share" size="sm" decorative />
            </ModusWcButton>
            <ModusWcButton
              shape="square"
              size="md"
              variant="borderless"
              color="tertiary"
              aria-label="Download dashboard"
            >
              <ModusWcIcon name="download" size="sm" decorative />
            </ModusWcButton>
            <ModusWcButton
              shape="square"
              size="md"
              variant="borderless"
              color="tertiary"
              aria-label="More dashboard actions"
            >
              <ModusWcIcon name="more_vertical" size="sm" decorative />
            </ModusWcButton>
            <span className="dashboard-toolbar-divider" aria-hidden />
            <ModusWcButton
              variant="filled"
              color="primary"
              size="md"
              onButtonClick={() => setCreateDashboardOpen(true)}
            >
              <ModusWcIcon name="add" size="sm" decorative />
              Create New
            </ModusWcButton>
          </div>
        </div>

        <div className="flex h-12 w-full min-w-0 flex-wrap items-center justify-between gap-3">
          <ModusWcSelect
            label="Activity"
            size="md"
            options={activityOptions}
            value={activityFilter}
            customClass="dashboard-activity-select min-w-[220px] max-w-xs"
            onInputChange={(e: CustomEvent) => setActivityFilterForActiveTab(readInputString(e))}
          />
          {SHOW_DASHBOARD_ACTIVITY_WIDGET_ACTIONS ? (
            <div className="flex flex-wrap items-center gap-4">
              <ModusWcButton
                shape="square"
                size="md"
                variant="borderless"
                color="tertiary"
                aria-label="Filter activities"
              >
                <ModusWcIcon name="filter_list" size="sm" decorative />
              </ModusWcButton>
              <ModusWcButton variant="outlined" color="tertiary" size="md">
                Add Widget
              </ModusWcButton>
            </div>
          ) : null}
        </div>
      </div>

      {showCompactionDashboard ? (
        <CompactionActivityDashboard />
      ) : (
        <>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
            <KpiWidget title="Area at Target Passed" stat={ANALYTICS_KPIS_ALL.areaPassed.stat}>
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
            </KpiWidget>
            <KpiWidget title="Under Compacted" stat={ANALYTICS_KPIS_ALL.underCompacted.stat}>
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
            </KpiWidget>
            <KpiWidget title="Needs Attention" stat={ANALYTICS_KPIS_ALL.needsAttention.stat}>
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
            </KpiWidget>
            <KpiWidget title="Completed Activities" stat={ANALYTICS_KPIS_ALL.completed.stat}>
              <ModusWcTypography
                hierarchy="p"
                size="xs"
                customClass="text-[var(--modus-wc-color-base-content-low-contrast)]"
                label={ANALYTICS_KPIS_ALL.completed.sub}
              />
              <ModusWcTypography
                hierarchy="p"
                size="xs"
                weight="semibold"
                customClass="text-[var(--modus-wc-color-base-content-low-contrast)]"
                label={ANALYTICS_KPIS_ALL.completed.detail}
              />
            </KpiWidget>
          </div>

          <ModusWcCard bordered padding="compact" customClass="min-h-0 min-w-0 w-full">
            <ModusWcTypography slot="title" hierarchy="h4" size="md" weight="semibold" label="Activities" />
            <ModusWcTypography
              hierarchy="p"
              size="sm"
              customClass="text-[var(--modus-wc-color-base-content-low-contrast)] !m-0 mb-3"
              label={footnote}
            />
            <div className="min-w-0 overflow-x-auto">
              <ModusWcTable
                columns={columns}
                data={tableData}
                zebra
                density="comfortable"
                hover
                customClass="dashboard-activities-table dashboard-activities-table--clickable"
                onRowClick={onActivityRowClick}
              />
            </div>
          </ModusWcCard>
        </>
      )}
      <CreateDashboardModal
        open={createDashboardOpen}
        onClose={() => setCreateDashboardOpen(false)}
        onCreate={handleCreateDashboard}
      />
    </div>
  )
}