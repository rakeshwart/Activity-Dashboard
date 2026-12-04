import {
  ModusWcBadge,
  ModusWcButton,
  ModusWcIcon,
  ModusWcTypography,
} from '@trimble-oss/moduswebcomponents-react'
import { templateKindLabel, type DashboardTemplateItem } from '../../data/dashboardTemplatesMock'

type Props = {
  items: DashboardTemplateItem[]
  selectedId: string
  onSelect: (id: string) => void
  onAddTemplate: () => void
}

function TemplateListItem({
  item,
  selected,
  onSelect,
}: {
  item: DashboardTemplateItem
  selected: boolean
  onSelect: () => void
}) {
  return (
    <div className="templates-list-item-wrap w-full">
      <div
        className={`templates-list-item-surface w-full${selected ? ' templates-list-item-surface--selected' : ''}`}
      >
        <div
          className="templates-list-item-layout w-full"
          role="button"
          tabIndex={0}
          onClick={onSelect}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              onSelect()
            }
          }}
          aria-current={selected ? 'true' : undefined}
        >
          <div className="templates-list-item-center min-w-0 flex-1">
            <div className="templates-list-item-badge-row">
              <ModusWcBadge size="sm" variant="filled" customClass="templates-list-kind-badge">
                {templateKindLabel(item.kind)}
              </ModusWcBadge>
            </div>
            <div className="templates-list-item-block">
              <ModusWcTypography
                hierarchy="p"
                size="md"
                weight="semibold"
                customClass="templates-list-item-title"
                label={item.title}
              />
              <p className="templates-list-item-meta">
                <span>{`Widgets : ${item.widgetCount}`}</span>
                <span className="templates-list-item-meta-date">{item.updatedLabel}</span>
              </p>
            </div>
          </div>
          <ModusWcButton
            shape="square"
            size="sm"
            variant="borderless"
            color="tertiary"
            customClass="templates-list-item-menu"
            aria-label={`${item.title} options`}
          >
            <ModusWcIcon name="more_vertical" size="xs" decorative />
          </ModusWcButton>
        </div>
        <div className="templates-list-item-divider" aria-hidden="true" />
      </div>
    </div>
  )
}

export function TemplatesListPanel({ items, selectedId, onSelect, onAddTemplate }: Props) {
  return (
    <aside className="templates-list-panel" aria-label="Dashboard templates">
      <div className="templates-list-panel-header">
        <ModusWcTypography hierarchy="h2" size="lg" weight="semibold" customClass="!m-0" label="Templates" />
        <div className="flex items-center gap-1">
          <ModusWcButton
            shape="square"
            size="sm"
            variant="borderless"
            color="tertiary"
            aria-label="Add template"
            onButtonClick={onAddTemplate}
          >
            <ModusWcIcon name="add" size="sm" decorative />
          </ModusWcButton>
          <ModusWcButton shape="square" size="sm" variant="borderless" color="tertiary" aria-label="Sort templates">
            <ModusWcIcon name="sort" size="sm" decorative />
          </ModusWcButton>
          <ModusWcButton shape="square" size="sm" variant="borderless" color="tertiary" aria-label="Search templates">
            <ModusWcIcon name="search" size="sm" decorative />
          </ModusWcButton>
        </div>
      </div>
      <div className="templates-list-panel-scroll">
        {items.map((item) => (
          <TemplateListItem
            key={item.id}
            item={item}
            selected={item.id === selectedId}
            onSelect={() => onSelect(item.id)}
          />
        ))}
      </div>
    </aside>
  )
}