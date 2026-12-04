import { ModusWcButton, ModusWcTypography } from '@trimble-oss/moduswebcomponents-react'
import iconPencil from '../../assets/wm/icon-pencil.svg'
import iconTrash from '../../assets/wm/icon-trash.svg'
import { AssetIcon } from '../../components/AssetIcon'
import type { DashboardTemplateItem } from '../../data/dashboardTemplatesMock'

type Props = {
  template: DashboardTemplateItem
  onUseTemplate?: () => void
  onEditTemplate?: () => void
  onDeleteTemplate?: () => void
}

export function TemplatePreviewHeader({
  template,
  onUseTemplate,
  onEditTemplate,
  onDeleteTemplate,
}: Props) {
  return (
    <div className="template-preview-header flex min-h-12 w-full min-w-0 flex-wrap items-center justify-between gap-4">
      <div className="template-preview-header-text min-w-0 flex-1 px-2">
        <ModusWcTypography
          hierarchy="h3"
          size="xl"
          weight="semibold"
          customClass="template-preview-title !m-0"
          label={template.title}
        />
        <ModusWcTypography
          hierarchy="p"
          size="md"
          customClass="text-[var(--modus-wc-color-base-content)] !m-0"
          label={template.updatedLabel}
        />
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-4">
        <ModusWcButton
          shape="square"
          size="md"
          variant="borderless"
          color="tertiary"
          aria-label="Edit template"
          disabled={!onEditTemplate}
          onButtonClick={() => onEditTemplate?.()}
        >
          <AssetIcon src={iconPencil} size={20} alt="" />
        </ModusWcButton>
        <ModusWcButton
          shape="square"
          size="md"
          variant="borderless"
          color="tertiary"
          aria-label="Delete template"
          disabled={!onDeleteTemplate}
          onButtonClick={() => onDeleteTemplate?.()}
        >
          <AssetIcon src={iconTrash} size={20} alt="" />
        </ModusWcButton>
        <span className="dashboard-toolbar-divider" aria-hidden />
        <ModusWcButton variant="filled" color="primary" size="md" onButtonClick={onUseTemplate}>
          Use this Template
        </ModusWcButton>
      </div>
    </div>
  )
}