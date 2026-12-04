import { useCallback, useState, type RefObject } from 'react'
import type { TerrainKind } from '../components/map/TerrainTimeline'
import {
  LAST_MONTH_TERRAIN_ID,
  TERRAIN_DEFAULT_ID,
  type ProjectDataNode,
} from '../data/projectData'
import type { ActivityType } from '../data/activityMock'
import {
  TIMELINE_ROWS,
  applyActivityMachineFilterToChecked,
  checkedMapForTerrain,
  checkedMapsEqual,
  defaultCheckedMap,
  groupCheckState,
  isMachineRowEnabledForActivity,
  selectedDesignKey,
  setSingleDesign,
} from '../data/timelineData'
import type { MapHandle } from '../map/MapViewport'

function machineIdsFromChecked(checkedMap: Record<string, boolean>): string[] {
  return TIMELINE_ROWS.filter(
    (row) =>
      row.kind === 'device' && checkedMap[row.id] && (!row.parentId || checkedMap[row.parentId]),
  ).map((row) => row.id)
}

type OpenTimelineOptions = {
  title: string
  terrainId?: string
  kind?: TerrainKind
}

export function useTerrainTimelineState(mapRef: RefObject<MapHandle | null>) {
  const [open, setOpen] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const [title, setTitle] = useState('Default terrain')
  const [kind, setKind] = useState<TerrainKind>('system')
  const [checked, setChecked] = useState<Record<string, boolean>>(defaultCheckedMap)
  const [applied, setApplied] = useState<Record<string, boolean>>(defaultCheckedMap)
  const [saveMessage, setSaveMessage] = useState<string | null>(null)
  const [saveModalOpen, setSaveModalOpen] = useState(false)
  const [activityType, setActivityType] = useState<ActivityType | null>(null)

  const canApply = !checkedMapsEqual(checked, applied)
  const hasUnsaved = false

  const flashSaved = useCallback(() => {
    setSaveMessage('Saved')
    window.setTimeout(() => setSaveMessage(null), 2000)
  }, [])

  const openTimeline = useCallback(
    ({ title: nextTitle, terrainId = TERRAIN_DEFAULT_ID, kind: nextKind }: OpenTimelineOptions) => {
      setActivityType(null)
      const snapshot = checkedMapForTerrain(terrainId)
      setTitle(nextTitle)
      setKind(nextKind ?? (terrainId === TERRAIN_DEFAULT_ID ? 'system' : 'saved'))
      setChecked(snapshot)
      setOpen(true)
      setFullscreen(false)
    },
    [],
  )

  const openForProjectDataNode = useCallback(
    (node: ProjectDataNode) => {
      openTimeline({
        title: node.label,
        terrainId: node.id,
        kind: node.id === TERRAIN_DEFAULT_ID ? 'system' : 'saved',
      })
    },
    [openTimeline],
  )

  const openForTerrainFilter = useCallback(
    (filterValue: string, label: string, nextActivityType?: ActivityType) => {
      const terrainId =
        filterValue === 'default-terrain'
          ? TERRAIN_DEFAULT_ID
          : filterValue === 'last-month'
            ? LAST_MONTH_TERRAIN_ID
            : TERRAIN_DEFAULT_ID
      setActivityType(nextActivityType ?? null)
      let snapshot = applyActivityMachineFilterToChecked(
        checkedMapForTerrain(terrainId),
        nextActivityType,
      )
      snapshot = setSingleDesign(snapshot, selectedDesignKey(snapshot))
      setTitle(label)
      setKind(filterValue === 'default-terrain' ? 'system' : 'saved')
      setChecked(snapshot)
      setOpen(true)
      setFullscreen(false)
    },
    [],
  )

  const closeTimeline = useCallback(() => {
    setOpen(false)
    setFullscreen(false)
  }, [])

  const handleToggleDevice = useCallback((id: string) => {
    setChecked((current) => {
      const row = TIMELINE_ROWS.find((item) => item.id === id)
      if (row && !isMachineRowEnabledForActivity(row, activityType)) {
        return current
      }
      const next = { ...current }

      if (row?.kind === 'group') {
        const selectAll = groupCheckState(id, current) !== 'all'
        next[id] = selectAll
        TIMELINE_ROWS.filter((item) => item.parentId === id).forEach((child) => {
          next[child.id] = selectAll
        })
        return next
      }

      next[id] = !current[id]
      if (row?.kind === 'device' && row.parentId) {
        const siblings = TIMELINE_ROWS.filter((item) => item.parentId === row.parentId)
        next[row.parentId] = siblings.some((child) => next[child.id])
      }
      return next
    })
  }, [activityType])

  const handleSelectDesign = useCallback((designKeyId: string) => {
    setChecked((current) => setSingleDesign(current, designKeyId))
  }, [])

  const handleApply = useCallback(() => {
    if (checkedMapsEqual(checked, applied)) return
    setApplied(checked)
    mapRef.current?.setOverlays({
      machines: machineIdsFromChecked(checked),
      terrain: true,
      surfaces: Boolean(checked['surveyed-surfaces']),
      ortho: Boolean(checked['ortho-images']),
    })
  }, [applied, checked, mapRef])

  const handleSaveAs = useCallback(() => {
    setSaveModalOpen(true)
  }, [])

  const handleSaveCurrent = useCallback(() => {
    flashSaved()
  }, [flashSaved])

  const handleCreateFilter = useCallback(
    (_name: string) => {
      setSaveModalOpen(false)
      flashSaved()
    },
    [flashSaved],
  )

  return {
    open,
    fullscreen,
    saveModalOpen,
    timelineProps: {
      title,
      kind,
      activityType,
      checked,
      canApply,
      hasUnsaved,
      fullscreen,
      saveMessage,
      onToggle: handleToggleDevice,
      onSelectDesign: handleSelectDesign,
      onApply: handleApply,
      onSaveAs: handleSaveAs,
      onSaveCurrent: handleSaveCurrent,
      onClose: closeTimeline,
      onToggleFullscreen: () => setFullscreen((value) => !value),
    },
    openForProjectDataNode,
    openForTerrainFilter,
    closeTimeline,
    handleCreateFilter,
    setSaveModalOpen,
  }
}