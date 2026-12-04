import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import {
  INITIAL_ACTIVITIES,
  type ActivityRow,
} from '../data/activityMock'
import {
  VIEWER_ACTIVITIES,
  type ViewerActivityItem,
} from '../data/viewerActivitiesMock'

type ProjectContextValue = {
  activities: ActivityRow[]
  addActivity: (row: ActivityRow) => void
  removeActivity: (id: string) => void
  updateActivity: (id: string, patch: Partial<ActivityRow>) => void
  viewerActivities: ViewerActivityItem[]
  addViewerActivity: (item: ViewerActivityItem) => void
  removeViewerActivity: (id: string) => void
  updateViewerActivity: (id: string, patch: Partial<ViewerActivityItem>) => void
}

const ProjectContext = createContext<ProjectContextValue | null>(null)

export function ProjectProvider({ children }: { children: ReactNode }) {
  const [activities, setActivities] = useState<ActivityRow[]>(INITIAL_ACTIVITIES)
  const [viewerActivities, setViewerActivities] =
    useState<ViewerActivityItem[]>(VIEWER_ACTIVITIES)

  const addActivity = useCallback((row: ActivityRow) => {
    setActivities((prev) => [row, ...prev])
  }, [])

  const removeActivity = useCallback((id: string) => {
    setActivities((prev) => prev.filter((row) => row.id !== id))
  }, [])

  const updateActivity = useCallback((id: string, patch: Partial<ActivityRow>) => {
    setActivities((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)))
  }, [])

  const addViewerActivity = useCallback((item: ViewerActivityItem) => {
    setViewerActivities((prev) => [item, ...prev])
  }, [])

  const removeViewerActivity = useCallback((id: string) => {
    setViewerActivities((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const updateViewerActivity = useCallback((id: string, patch: Partial<ViewerActivityItem>) => {
    setViewerActivities((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    )
  }, [])

  const value = useMemo(
    () => ({
      activities,
      addActivity,
      removeActivity,
      updateActivity,
      viewerActivities,
      addViewerActivity,
      removeViewerActivity,
      updateViewerActivity,
    }),
    [
      activities,
      addActivity,
      removeActivity,
      updateActivity,
      viewerActivities,
      addViewerActivity,
      removeViewerActivity,
      updateViewerActivity,
    ],
  )

  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>
}

export function useProjectStore(): ProjectContextValue {
  const ctx = useContext(ProjectContext)
  if (!ctx) throw new Error('useProjectStore outside ProjectProvider')
  return ctx
}