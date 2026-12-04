import { ModusWcButton, ModusWcTooltip } from '@trimble-oss/moduswebcomponents-react'
import { AssetIcon } from '../AssetIcon'
import type { MapTool, MapViewMode } from '../../map/mapTypes'
import orbitIcon from '../../assets/map-tools/orbit.svg'
import caretIcon from '../../assets/map-tools/caret.svg'
import selectIcon from '../../assets/map-tools/select.svg'
import marqueeIcon from '../../assets/map-tools/marquee.svg'
import viewCubeIcon from '../../assets/map-tools/view-cube.svg'
import orthoIcon from '../../assets/map-tools/ortho.svg'
import eyeIcon from '../../assets/map-tools/eye.svg'
import measureXIcon from '../../assets/map-tools/measure-x.svg'

type MapEditToolbarProps = {
  tool: MapTool
  viewMode: MapViewMode
  terrainOn: boolean
  onToolChange: (tool: MapTool) => void
  onViewModeChange: (mode: MapViewMode) => void
  onTerrainToggle: () => void
}

function Divider() {
  return <div className="mx-1 h-5 w-px bg-(--modus-wc-color-base-200)" />
}

export function MapEditToolbar({
  tool,
  viewMode,
  terrainOn,
  onToolChange,
  onViewModeChange,
  onTerrainToggle,
}: MapEditToolbarProps) {
  return (
    <div className="edit-toolbar flex h-10 items-center rounded-lg bg-(--modus-wc-color-base-100) px-2 shadow-sm">
      <ModusWcButton
        color="tertiary"
        variant={tool === 'orbit' ? 'filled' : 'borderless'}
        shape="square"
        size="sm"
        type="button"
        aria-label="Orbit"
        aria-pressed={tool === 'orbit'}
        onButtonClick={() => onToolChange('orbit')}
      >
        <AssetIcon src={orbitIcon} size={16} />
      </ModusWcButton>
      <AssetIcon src={caretIcon} size={16} />
      <Divider />
      <ModusWcButton
        color="tertiary"
        variant={tool === 'select' ? 'filled' : 'borderless'}
        shape="square"
        size="sm"
        type="button"
        aria-label="Select"
        aria-pressed={tool === 'select'}
        onButtonClick={() => onToolChange('select')}
      >
        <AssetIcon src={selectIcon} size={16} />
      </ModusWcButton>
      <ModusWcButton
        color="tertiary"
        variant={tool === 'marquee' ? 'filled' : 'borderless'}
        shape="square"
        size="sm"
        type="button"
        aria-label="Select area"
        aria-pressed={tool === 'marquee'}
        onButtonClick={() => onToolChange('marquee')}
      >
        <AssetIcon src={marqueeIcon} size={16} />
      </ModusWcButton>
      <Divider />
      <ModusWcButton
        color="tertiary"
        variant={viewMode === 'perspective' ? 'filled' : 'borderless'}
        shape="square"
        size="sm"
        type="button"
        aria-label="Perspective view"
        onButtonClick={() => onViewModeChange('perspective')}
      >
        <AssetIcon src={viewCubeIcon} size={16} />
      </ModusWcButton>
      <AssetIcon src={caretIcon} size={16} />
      <ModusWcButton
        color="tertiary"
        variant={viewMode === 'ortho' ? 'filled' : 'borderless'}
        shape="square"
        size="sm"
        type="button"
        aria-label="Orthographic view"
        onButtonClick={() => onViewModeChange('ortho')}
      >
        <AssetIcon src={orthoIcon} size={16} />
      </ModusWcButton>
      <ModusWcButton
        color="tertiary"
        variant={terrainOn ? 'filled' : 'borderless'}
        shape="square"
        size="sm"
        type="button"
        aria-label="Toggle terrain"
        aria-pressed={terrainOn}
        onButtonClick={onTerrainToggle}
      >
        <AssetIcon src={eyeIcon} size={16} />
      </ModusWcButton>
      <AssetIcon src={caretIcon} size={16} />
      <Divider />
      <ModusWcTooltip content="Measure" position="bottom" tooltipId="measure-tool-tooltip">
        <ModusWcButton
          color="tertiary"
          variant={tool === 'measure' ? 'filled' : 'borderless'}
          shape="square"
          size="sm"
          type="button"
          aria-label="Measure"
          aria-describedby="measure-tool-tooltip"
          aria-pressed={tool === 'measure'}
          onButtonClick={() => onToolChange('measure')}
        >
          <AssetIcon src={measureXIcon} size={16} />
        </ModusWcButton>
      </ModusWcTooltip>
    </div>
  )
}