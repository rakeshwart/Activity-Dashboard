import { useRef, useState } from 'react'
import { MapViewport, type MapHandle, type OverlayState } from '../map/MapViewport'
import type { MapTool, MapViewMode } from '../map/mapTypes'
import { MACHINE_FEATURES } from '../data/mapConfig'

type MapEmbedProps = {
  className?: string
  mapTool?: MapTool
  onBoundaryPicked?: (id: string) => void
  onDesignPicked?: (id: string) => void
  onBoundaryDrawn?: () => void
  chromeInsetLeft?: number
}

export function MapEmbed({
  className = 'h-full min-h-[280px] w-full',
  mapTool = 'orbit',
  onBoundaryPicked: _onBoundaryPicked,
  onDesignPicked: _onDesignPicked,
  onBoundaryDrawn: _onBoundaryDrawn,
  chromeInsetLeft = 0,
}: MapEmbedProps) {
  const mapRef = useRef<MapHandle>(null)
  const [measureLabel, setMeasureLabel] = useState<string | null>(null)
  const overlays: OverlayState = {
    machines: MACHINE_FEATURES.map((m) => m.id),
    terrain: true,
    surfaces: true,
    ortho: true,
  }

  return (
    <div className={className}>
      <MapViewport
        ref={mapRef}
        tool={mapTool}
        viewMode={'perspective' satisfies MapViewMode}
        terrainOn
        basemap="satellite"
        overlays={overlays}
        chromeInsetLeft={chromeInsetLeft}
        onBasemapChange={() => {}}
        onMeasure={setMeasureLabel}
        measureLabel={measureLabel}
      />
    </div>
  )
}