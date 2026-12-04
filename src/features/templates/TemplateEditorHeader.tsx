import { ModusWcBadge, ModusWcButton, ModusWcIcon, ModusWcTypography } from '@trimble-oss/moduswebcomponents-react'
import {
  type DashboardTemplateItem,
  templateKindLabel,
} from '../../data/dashboardTemplatesMock'

type Props = {
  template: DashboardTemplateItem
  onBack: () => void
  onCancel: () => void
  onSave: () => void
}

export function TemplateEditorHeader({ template, onBack, onCancel, onSave }: Props) {
  return (
    <header className="template-editor-header">
      <div className="template-editor-header-start">
        <ModusWcButton
          shape="square"
          size="md"
          variant="borderless"
          color="tertiary"
          customClass="template-editor-header-back shrink-0"
          aria-label="Back to template preview"
          onButtonClick={onBack}
        >
          <ModusWcIcon name="chevron_left" size="sm" decorative />
        </ModusWcButton>
        <div className="template-editor-header-title-wrap min-w-0">
          <ModusWcTypography
            hierarchy="h2"
            size="2xl"
            weight="semibold"
            customClass="template-editor-title !m-0"
            label={template.title}
          />
        </div>
        <ModusWcBadge size="md" variant="filled" customClass="templates-list-kind-badge template-editor-header-badge shrink-0">
          {templateKindLabel(template.kind)}
        </ModusWcBadge>
      </div>
      <div className="template-editor-header-actions">
        <ModusWcButton variant="outlined" color="tertiary" size="md" onButtonClick={onCancel}>
          Cancel
        </ModusWcButton>
        <ModusWcButton variant="filled" color="primary" size="md" onButtonClick={onSave}>
          Save as Template
        </ModusWcButton>
      </div>
    </header>
  )
}