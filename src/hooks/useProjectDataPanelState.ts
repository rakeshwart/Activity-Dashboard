import { useCallback, useMemo, useState } from 'react'
import {
  DEFAULT_EXPANDED,
  DEFAULT_SELECTED,
  DEFAULT_VISIBLE,
  LAST_MONTH_TERRAIN_ID,
  TERRAIN_DEFAULT_ID,
  type ProjectDataNode,
} from '../data/projectData'

/** Viewer project-data panel state (from ProjectQM-main). */
export function useProjectDataPanelState() {
  const [expandedIds, setExpandedIds] = useState<string[]>(DEFAULT_EXPANDED)
  const [selectedId, setSelectedId] = useState(DEFAULT_SELECTED)
  const [visibleIds, setVisibleIds] = useState<string[]>(DEFAULT_VISIBLE)

  const terrainItemIds = useMemo(
    () => new Set<string>([TERRAIN_DEFAULT_ID, LAST_MONTH_TERRAIN_ID]),
    [],
  )

  const handleToggleExpand = useCallback((id: string) => {
    setExpandedIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    )
  }, [])

  const handleToggleVisible = useCallback(
    (id: string) => {
      if (!terrainItemIds.has(id)) {
        setVisibleIds((current) =>
          current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
        )
        return
      }

      setVisibleIds((current) => {
        if (current.includes(id)) return current.filter((item) => item !== id)
        return [...current.filter((item) => !terrainItemIds.has(item)), id]
      })
    },
    [terrainItemIds],
  )

  const handleFilterTerrain = useCallback((_node: ProjectDataNode) => {
    /* Timeline / filter UI not wired in this prototype. */
  }, [])

  return {
    expandedIds,
    selectedId,
    visibleIds,
    hasUnsaved: false,
    onToggleExpand: handleToggleExpand,
    onSelect: setSelectedId,
    onToggleVisible: handleToggleVisible,
    onFilter: handleFilterTerrain,
  }
}

export const PROJECT_DATA_PANEL_WIDTH_PX = 320