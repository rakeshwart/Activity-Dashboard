import { useMemo, useState } from 'react'
import { MACHINE_FEATURES } from '../data/mapConfig'
import { MapViewport, type OverlayState } from '../map/MapViewport'

const DEFAULT_OVERLAYS: OverlayState = {
  machines: MACHINE_FEATURES.map((machine) => machine.id),
  terrain: true,
  surfaces: true,
  ortho: true,
}

/** Project map workspace — full-bleed MapViewport only (Figma 274:115500). */
export function ProjectMapPage() {
  const [basemap, setBasemap] = useState<'satellite' | 'streets'>('satellite')
  const overlays = useMemo(() => DEFAULT_OVERLAYS, [])

  return (
    <div className="project-map-workspace flex min-h-0 w-full flex-1">
      <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
        <MapViewport
          tool="orbit"
          viewMode="perspective"
          terrainOn
          basemap={basemap}
          overlays={overlays}
          onBasemapChange={setBasemap}
          onMeasure={() => {}}
          measureLabel={null}
        />
      </div>
    </div>
  )
}