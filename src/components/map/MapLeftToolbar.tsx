import { ModusWcButton } from '@trimble-oss/moduswebcomponents-react'
import { AssetIcon } from '../AssetIcon'
import layersIcon from '../../assets/map-tools/layers.svg'
import measureListIcon from '../../assets/map-tools/measure-list.svg'
import measureTabletIcon from '../../assets/map-tools/measure-tablet.svg'
import measureXIcon from '../../assets/map-tools/measure-x.svg'
import projectDataIcon from '../../assets/map-tools/project-data.svg'
import todosIcon from '../../assets/map-tools/todos.svg'
import topicsIcon from '../../assets/map-tools/topics.svg'

export type MapLeftNavId =
  | 'models'
  | 'layers'
  | 'todos'
  | 'topics'
  | 'measureDistance'
  | 'measureTablet'
  | 'measureList'

const ITEMS: { id: MapLeftNavId; src: string; label: string }[] = [
  { id: 'models', src: projectDataIcon, label: 'Models' },
  { id: 'layers', src: layersIcon, label: 'Layers' },
  { id: 'todos', src: todosIcon, label: 'Todos' },
  { id: 'topics', src: topicsIcon, label: 'Topics' },
  { id: 'measureDistance', src: measureXIcon, label: 'Distance measurement' },
  { id: 'measureTablet', src: measureTabletIcon, label: 'Measurement device' },
  { id: 'measureList', src: measureListIcon, label: 'Measurement list' },
]

export function isMeasureLeftNav(id: MapLeftNavId): boolean {
  return id === 'measureDistance' || id === 'measureTablet'
}

type MapLeftToolbarProps = {
  activeId: MapLeftNavId
  onSelect: (id: MapLeftNavId) => void
}

export function MapLeftToolbar({ activeId, onSelect }: MapLeftToolbarProps) {
  return (
    <nav
      className="map-left-toolbar flex h-full w-[52px] shrink-0 flex-col items-center justify-center"
      aria-label="Viewer tools"
    >
      <div className="flex w-10 flex-1 flex-col items-center justify-center gap-1">
        {ITEMS.map((item) => {
          const isActive = activeId === item.id
          return (
            <ModusWcButton
              key={item.id}
              color="tertiary"
              variant="borderless"
              shape="square"
              size="sm"
              type="button"
              customClass={`map-left-toolbar-btn w-full${isActive ? ' map-left-toolbar-btn--active' : ''}`}
              aria-label={item.label}
              aria-pressed={isActive}
              onButtonClick={() => onSelect(item.id)}
            >
              <AssetIcon
                src={item.src}
                size={18}
                alt=""
                className={isActive ? 'asset-icon--trimble-blue' : undefined}
              />
            </ModusWcButton>
          )
        })}
      </div>
    </nav>
  )
}