import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { MapEditToolbar } from '../components/map/MapEditToolbar'
import { isMeasureLeftNav, MapLeftToolbar, type MapLeftNavId } from '../components/map/MapLeftToolbar'
import { ActivitiesPanel, ACTIVITIES_PANEL_WIDTH_PX } from '../components/map/ActivitiesPanel'
import { ProjectDataPanel } from '../components/map/ProjectDataPanel'
import { SaveTerrainFilterModal } from '../components/map/SaveTerrainFilterModal'
import { TerrainTimeline } from '../components/map/TerrainTimeline'
import { TERRAIN_FILTERS } from '../data/activityMock'
import { PROJECT_DATA_TREE, reservedTerrainNames } from '../data/projectData'
import {
  PROJECT_DATA_PANEL_WIDTH_PX,
  useProjectDataPanelState,
} from '../hooks/useProjectDataPanelState'
import { useTerrainTimelineState } from '../hooks/useTerrainTimelineState'
import { ActivityDetailsPanel } from '../features/create-activity/ActivityDetailsPanel'
import {
  CreateActivityPanel,
  CREATE_ACTIVITY_PANEL_WIDTH_PX,
} from '../features/create-activity/CreateActivityPanel'
import { CreateActivityDashboardPreviewModal } from '../features/create-activity/CreateActivityDashboardPreviewModal'
import { DeleteActivityModal } from '../features/create-activity/DeleteActivityModal'
import {
  draftFromViewerActivity,
  emptyDraft,
  finalizeDraftForCreate,
  formatViewerActivityDateRange,
  nextCustomBoundaryId,
  nextCustomBoundaryLabel,
  suggestNextActivityName,
  type CreateActivityDraft,
} from '../features/create-activity/createActivityState'
import { NameDrawnBoundaryModal } from '../features/create-activity/NameDrawnBoundaryModal'
import { BOUNDARY_POLYGONS } from '../data/boundaryPolygons'
import type { ViewerActivityItem } from '../data/viewerActivitiesMock'
import { useProjectStore } from '../context/ProjectContext'
import { MACHINE_FEATURES } from '../data/mapConfig'
import { MapViewport, type BoundaryMapItem, type MapHandle, type OverlayState } from '../map/MapViewport'
import type { MapTool, MapViewMode } from '../map/mapTypes'

const DEFAULT_OVERLAYS: OverlayState = {
  machines: MACHINE_FEATURES.map((machine) => machine.id),
  terrain: true,
  surfaces: true,
  ortho: true,
}

const LEFT_STRIP_INSET_PX = 52

export function ViewerPage() {
  const { projectId } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const {
    addActivity,
    addViewerActivity,
    activities,
    viewerActivities,
    removeActivity,
    removeViewerActivity,
    updateActivity,
    updateViewerActivity,
  } = useProjectStore()
  const showCreate = searchParams.get('create') === '1'

  const mapRef = useRef<MapHandle>(null)
  const terrainTimeline = useTerrainTimelineState(mapRef)
  const [leftNav, setLeftNav] = useState<MapLeftNavId>('models')
  const [tool, setTool] = useState<MapTool>('orbit')
  const [viewMode, setViewMode] = useState<MapViewMode>('perspective')
  const [terrainOn, setTerrainOn] = useState(true)
  const [basemap, setBasemap] = useState<'satellite' | 'streets'>('satellite')
  const [measureLabel, setMeasureLabel] = useState<string | null>(null)

  const [draft, setDraft] = useState<CreateActivityDraft>(emptyDraft)
  const [drawBoundaryMode, setDrawBoundaryMode] = useState(false)
  const [pendingDrawnRing, setPendingDrawnRing] = useState<[number, number][] | null>(null)
  const [nameBoundaryModalOpen, setNameBoundaryModalOpen] = useState(false)
  const [drawnBoundaryDefaultName, setDrawnBoundaryDefaultName] = useState('')
  const [createActivityOpen, setCreateActivityOpen] = useState(false)
  const [editActivityId, setEditActivityId] = useState<string | null>(null)
  const [detailsActivityId, setDetailsActivityId] = useState<string | null>(null)
  const [deleteActivityTarget, setDeleteActivityTarget] = useState<ViewerActivityItem | null>(null)
  const [dashboardPreviewOpen, setDashboardPreviewOpen] = useState(false)

  const overlays = useMemo(() => DEFAULT_OVERLAYS, [])
  const projectData = useProjectDataPanelState()
  const projectDataProps = {
    ...projectData,
    onFilter: terrainTimeline.openForProjectDataNode,
  }
  const showProjectData = !showCreate && (leftNav === 'models' || leftNav === 'layers')
  const showActivitiesPanel = !showCreate && leftNav === 'measureList'
  const leftPanelWidthPx = showProjectData
    ? PROJECT_DATA_PANEL_WIDTH_PX
    : showActivitiesPanel
      ? ACTIVITIES_PANEL_WIDTH_PX
      : 0
  const mapChromeInsetLeft = LEFT_STRIP_INSET_PX + leftPanelWidthPx
  const rightPanelOpen =
    createActivityOpen || showCreate || Boolean(editActivityId) || Boolean(detailsActivityId)
  const timelineInsetLeft =
    showProjectData || showActivitiesPanel ? leftPanelWidthPx : 0
  const timelineInsetRight = rightPanelOpen ? CREATE_ACTIVITY_PANEL_WIDTH_PX : 0

  const openTerrainSettingsFromDraft = () => {
    const match = TERRAIN_FILTERS.find((item) => item.value === draft.terrainFilter)
    terrainTimeline.openForTerrainFilter(
      draft.terrainFilter,
      match?.label ?? 'Default terrain',
      draft.type,
    )
  }

  const terrainTimelineLayer =
    terrainTimeline.open ? (
      <div
        className={`pointer-events-auto absolute z-30 ${
          terrainTimeline.fullscreen ? 'inset-0' : 'bottom-0 right-0 top-[36%]'
        }`}
        style={
          terrainTimeline.fullscreen
            ? undefined
            : { left: timelineInsetLeft, right: timelineInsetRight }
        }
      >
        <TerrainTimeline {...terrainTimeline.timelineProps} />
      </div>
    ) : null

  const createMapTool: MapTool = useMemo(() => {
    if (drawBoundaryMode) return 'drawBoundary'
    if (draft.mapPickTarget === 'boundary') return 'pick'
    return 'orbit'
  }, [draft.mapPickTarget, drawBoundaryMode])

  const createFlowActive = showCreate || createActivityOpen || Boolean(editActivityId)

  const boundaryCatalog = useMemo((): BoundaryMapItem[] => {
    const staticItems = Object.entries(BOUNDARY_POLYGONS).map(([id, ring]) => ({ id, ring }))
    const custom = draft.customBoundaries.map((b) => ({ id: b.id, ring: b.ring }))
    return [...staticItems, ...custom]
  }, [draft.customBoundaries])

  const handleBoundaryRingComplete = useCallback(
    (ring: [number, number][]) => {
      setPendingDrawnRing(ring)
      setDrawnBoundaryDefaultName(nextCustomBoundaryLabel(draft.customBoundaries))
      setNameBoundaryModalOpen(true)
      setMeasureLabel(null)
    },
    [draft.customBoundaries],
  )

  const handleSaveDrawnBoundary = useCallback(
    (label: string) => {
      if (!pendingDrawnRing) return
      const id = nextCustomBoundaryId()
      const entry = { id, label, ring: pendingDrawnRing }
      setDraft((current) => ({
        ...current,
        customBoundaries: [...current.customBoundaries, entry],
        boundaryId: id,
        mapPickTarget: null,
        computeDone: false,
      }))
      setPendingDrawnRing(null)
      setDrawBoundaryMode(false)
      setNameBoundaryModalOpen(false)
    },
    [pendingDrawnRing],
  )

  const handleBoundaryPicked = useCallback((boundaryId: string) => {
    setDraft((current) => ({
      ...current,
      boundaryId,
      computeDone: boundaryId ? false : current.computeDone,
    }))
  }, [])

  const mapStatusLabel = useMemo(() => {
    if (!createFlowActive) return measureLabel
    if (drawBoundaryMode) {
      return (
        measureLabel ??
        'Click to place points. Click the first point again to close the boundary.'
      )
    }
    if (draft.mapPickTarget === 'boundary') {
      return 'Click a boundary to select it. Click outside to clear the selection.'
    }
    return measureLabel
  }, [createFlowActive, drawBoundaryMode, draft.mapPickTarget, measureLabel])

  const activeMapTool = createFlowActive
    ? createMapTool
    : isMeasureLeftNav(leftNav)
      ? 'measure'
      : tool

  const handleLeftNav = (id: MapLeftNavId) => {
    setLeftNav(id)
    if (!showCreate && isMeasureLeftNav(id)) {
      setTool('measure')
      mapRef.current?.setTool('measure')
    }
  }

  const handleTool = (next: MapTool) => {
    setTool(next)
    mapRef.current?.setTool(next)
  }

  const handleViewMode = (mode: MapViewMode) => {
    setViewMode(mode)
    mapRef.current?.setViewMode(mode)
  }

  const handleTerrainToggle = () => {
    const next = !terrainOn
    setTerrainOn(next)
    mapRef.current?.setTerrain(next)
  }

  const handleBasemap = (next: 'satellite' | 'streets') => {
    setBasemap(next)
    mapRef.current?.setBasemap(next)
  }

  const handlePreview = () => {
    const activityId = `act-${Date.now().toString(36)}`
    navigate(`/p/${projectId}/activities/${activityId}/template?template=${draft.templateId}`)
  }

  const collectActivityNames = useCallback(
    () => [...activities.map((row) => row.name), ...viewerActivities.map((row) => row.name)],
    [activities, viewerActivities],
  )

  const newCreateDraft = useCallback(
    () => emptyDraft(suggestNextActivityName(collectActivityNames())),
    [collectActivityNames],
  )

  useEffect(() => {
    if (!showCreate) return
    setDraft((current) =>
      current.name.trim() ? current : newCreateDraft(),
    )
  }, [showCreate, newCreateDraft])

  const closeRightActivityPanels = () => {
    setCreateActivityOpen(false)
    setEditActivityId(null)
    setDetailsActivityId(null)
    setDrawBoundaryMode(false)
    setDraft(emptyDraft())
  }

  const closeCreateActivity = () => {
    closeRightActivityPanels()
  }

  const openCreateActivity = () => {
    setEditActivityId(null)
    setDetailsActivityId(null)
    setDraft(newCreateDraft())
    setDrawBoundaryMode(false)
    setCreateActivityOpen(true)
  }

  const openEditActivity = (item: ViewerActivityItem) => {
    setCreateActivityOpen(false)
    setDetailsActivityId(null)
    setEditActivityId(item.id)
    setDraft(draftFromViewerActivity(item))
    setDrawBoundaryMode(false)
  }

  const openActivityDetails = (item: ViewerActivityItem) => {
    setCreateActivityOpen(false)
    setEditActivityId(null)
    setDetailsActivityId(item.id)
  }

  const requestDeleteActivity = (item: ViewerActivityItem) => {
    setDeleteActivityTarget(item)
  }

  const confirmDeleteActivity = () => {
    if (!deleteActivityTarget) return
    const { id } = deleteActivityTarget
    removeViewerActivity(id)
    removeActivity(id)
    if (editActivityId === id || detailsActivityId === id) {
      closeRightActivityPanels()
    }
    setDeleteActivityTarget(null)
  }

  const handleCreate = () => {
    const finalized = finalizeDraftForCreate(draft)
    setDraft(finalized)
    const activityId = `act-${Date.now().toString(36)}`
    addActivity({
      id: activityId,
      name: finalized.name,
      type: finalized.type,
      status: 'Active',
      areaM2: finalized.estimatedAreaM2,
      templateId: finalized.templateId,
    })
    addViewerActivity({
      id: activityId,
      name: finalized.name,
      kind: finalized.type,
      status: 'Yet Start',
      dateRange: formatViewerActivityDateRange(finalized.startDate, finalized.endDate),
      machineCount: finalized.deviceIds.size,
    })
    if (showCreate) {
      navigate(`/p/${projectId}/dashboard/analytics`)
    } else {
      closeCreateActivity()
    }
  }

  const handleSaveEdit = () => {
    if (!editActivityId) return
    const finalized = finalizeDraftForCreate(draft)
    setDraft(finalized)
    updateViewerActivity(editActivityId, {
      name: finalized.name,
      kind: finalized.type,
      dateRange: formatViewerActivityDateRange(finalized.startDate, finalized.endDate),
    })
    updateActivity(editActivityId, {
      name: finalized.name,
      type: finalized.type,
      areaM2: finalized.estimatedAreaM2,
      templateId: finalized.templateId,
    })
    closeRightActivityPanels()
  }

  const detailsActivity = detailsActivityId
    ? viewerActivities.find((row) => row.id === detailsActivityId) ?? null
    : null

  const activityFormPanel = (mode: 'create' | 'edit') => (
    <CreateActivityPanel
      panelMode={mode}
      draft={draft}
      onChange={setDraft}
      onClose={
        showCreate && mode === 'create'
          ? () => navigate(`/p/${projectId}/map`)
          : closeRightActivityPanels
      }
      onMapPickBoundary={() => {
        setDrawBoundaryMode(false)
        setDraft((d) => ({ ...d, mapPickTarget: 'boundary' }))
      }}
      onMapDrawBoundary={() => {
        setDrawBoundaryMode(true)
        setDraft((d) => ({ ...d, mapPickTarget: null }))
        setMeasureLabel(null)
      }}
      onPreview={showCreate && mode === 'create' ? handlePreview : undefined}
      showPreviewAction={showCreate && mode === 'create'}
      onDashboardPreview={() => setDashboardPreviewOpen(true)}
      onCreate={mode === 'edit' ? handleSaveEdit : handleCreate}
      onOpenTerrainSettings={openTerrainSettingsFromDraft}
    />
  )

  const rightSidePanel = (() => {
    if (editActivityId) return activityFormPanel('edit')
    if (detailsActivity) {
      return (
        <ActivityDetailsPanel
          activity={detailsActivity}
          onClose={() => setDetailsActivityId(null)}
          onEdit={() => openEditActivity(detailsActivity)}
        />
      )
    }
    if (createActivityOpen || showCreate) return activityFormPanel('create')
    return null
  })()

  const mapViewport = (
    <MapViewport
      ref={mapRef}
      tool={activeMapTool}
      viewMode={showCreate ? 'perspective' : viewMode}
      terrainOn={terrainOn}
      basemap={basemap}
      overlays={overlays}
      chromeInsetLeft={mapChromeInsetLeft}
      onBasemapChange={handleBasemap}
      onMeasure={setMeasureLabel}
      measureLabel={mapStatusLabel}
      boundaryCatalog={createFlowActive ? boundaryCatalog : []}
      highlightedBoundaryId={
        createFlowActive && draft.boundaryId ? draft.boundaryId : null
      }
      onBoundaryRingComplete={createFlowActive ? handleBoundaryRingComplete : undefined}
      onBoundaryPicked={createFlowActive ? handleBoundaryPicked : undefined}
    />
  )

  const nameBoundaryModal = (
    <NameDrawnBoundaryModal
      open={nameBoundaryModalOpen}
      defaultName={drawnBoundaryDefaultName}
      onSave={handleSaveDrawnBoundary}
      onClose={() => {
        setNameBoundaryModalOpen(false)
        setPendingDrawnRing(null)
        setDrawBoundaryMode(false)
      }}
    />
  )

  if (!showCreate) {
    return (
      <div className="project-map-workspace flex min-h-0 w-full flex-1">
        <MapLeftToolbar activeId={leftNav} onSelect={handleLeftNav} />
        <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
          {mapViewport}
          {showProjectData ? (
            <div className="pointer-events-auto absolute inset-y-0 left-0 z-20">
              <ProjectDataPanel tree={PROJECT_DATA_TREE} {...projectDataProps} />
            </div>
          ) : null}
          {showActivitiesPanel ? (
            <div className="pointer-events-auto absolute inset-y-0 left-0 z-20">
              <ActivitiesPanel
                onAddActivity={openCreateActivity}
                onEditActivity={openEditActivity}
                onDeleteActivity={requestDeleteActivity}
                onActivityDetails={openActivityDetails}
              />
            </div>
          ) : null}
          {rightSidePanel ? (
            <div
              className="pointer-events-auto absolute inset-y-0 right-0 z-20"
              style={{ width: CREATE_ACTIVITY_PANEL_WIDTH_PX }}
            >
              {rightSidePanel}
            </div>
          ) : null}
          <DeleteActivityModal
            open={Boolean(deleteActivityTarget)}
            activityName={deleteActivityTarget?.name ?? ''}
            onConfirm={confirmDeleteActivity}
            onClose={() => setDeleteActivityTarget(null)}
          />
          <CreateActivityDashboardPreviewModal
            open={dashboardPreviewOpen}
            draft={draft}
            onClose={() => setDashboardPreviewOpen(false)}
          />
          {nameBoundaryModal}
          {terrainTimelineLayer}
          <SaveTerrainFilterModal
            open={terrainTimeline.saveModalOpen}
            existingNames={reservedTerrainNames([])}
            onSave={terrainTimeline.handleCreateFilter}
            onClose={() => terrainTimeline.setSaveModalOpen(false)}
          />
          <div className="pointer-events-auto absolute left-1/2 top-3 z-20 -translate-x-1/2">
            <MapEditToolbar
              tool={tool}
              viewMode={viewMode}
              terrainOn={terrainOn}
              onToolChange={handleTool}
              onViewModeChange={handleViewMode}
              onTerrainToggle={handleTerrainToggle}
            />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="viewer-3d-workspace flex min-h-0 w-full flex-1">
      <MapLeftToolbar activeId={leftNav} onSelect={handleLeftNav} />
      <div className="relative min-h-0 min-w-0 flex-1">
        <div className="absolute inset-0 h-full w-full">{mapViewport}</div>
        {showProjectData ? (
          <div className="pointer-events-auto absolute inset-y-0 left-0 z-20">
            <ProjectDataPanel tree={PROJECT_DATA_TREE} {...projectDataProps} />
          </div>
        ) : null}
        {showActivitiesPanel ? (
          <div className="pointer-events-auto absolute inset-y-0 left-0 z-20">
            <ActivitiesPanel
              onAddActivity={openCreateActivity}
              onEditActivity={openEditActivity}
              onDeleteActivity={requestDeleteActivity}
              onActivityDetails={openActivityDetails}
            />
          </div>
        ) : null}
        {terrainTimelineLayer}
        <SaveTerrainFilterModal
          open={terrainTimeline.saveModalOpen}
          existingNames={reservedTerrainNames([])}
          onSave={terrainTimeline.handleCreateFilter}
          onClose={() => terrainTimeline.setSaveModalOpen(false)}
        />
        <DeleteActivityModal
          open={Boolean(deleteActivityTarget)}
          activityName={deleteActivityTarget?.name ?? ''}
          onConfirm={confirmDeleteActivity}
          onClose={() => setDeleteActivityTarget(null)}
        />
        <CreateActivityDashboardPreviewModal
          open={dashboardPreviewOpen}
          draft={draft}
          onClose={() => setDashboardPreviewOpen(false)}
        />
        {nameBoundaryModal}
      </div>
      {rightSidePanel ? (
        <div
          className="pointer-events-auto absolute inset-y-0 right-0 z-20"
          style={{ width: CREATE_ACTIVITY_PANEL_WIDTH_PX }}
        >
          {rightSidePanel}
        </div>
      ) : null}
    </div>
  )
}