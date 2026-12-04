import { useEffect, useMemo, useState } from 'react'
import {
  ModusWcButton,
  ModusWcModal,
  ModusWcRadio,
  ModusWcSelect,
  ModusWcTextInput,
  ModusWcTypography,
} from '@trimble-oss/moduswebcomponents-react'
import type { ISelectOption } from '@trimble-oss/moduswebcomponents'
import { DASHBOARD_TEMPLATE_ITEMS } from '../../data/dashboardTemplatesMock'
import { CreateDashboardActivitiesMultiSelect } from './CreateDashboardActivitiesMultiSelect'
import { CreateDashboardScopedActivitiesField } from './CreateDashboardScopedActivitiesField'
import {
  scopedActivitiesForScope,
  type DashboardActivityScope,
} from './createDashboardScopedActivities'
import { readInputChecked, readInputString } from '../../utils/modusFormEvents'

import { CREATE_DASHBOARD_MODAL_ID } from './createDashboardModalConstants'

export { CREATE_DASHBOARD_MODAL_ID } from './createDashboardModalConstants'

export type { DashboardActivityScope } from './createDashboardScopedActivities'

export type CreateDashboardPayload = {
  name: string
  scope: DashboardActivityScope
  templateId?: string
  activitiesValue?: string
  selectedActivityIds?: string[]
}

const SCOPE_OPTIONS: { label: string; value: DashboardActivityScope }[] = [
  { label: 'All Activities', value: 'all' },
  { label: 'Compaction', value: 'compaction' },
  { label: 'Cut / Fill', value: 'earthworks' },
  { label: 'Paving', value: 'landfill' },
]

type Props = {
  open: boolean
  onCreate: (payload: CreateDashboardPayload) => void
  onClose: () => void
}

export function CreateDashboardModal({ open, onCreate, onClose }: Props) {
  const [name, setName] = useState('')
  const [scope, setScope] = useState<DashboardActivityScope>('all')
  const [templateId, setTemplateId] = useState('tpl-daily-compaction')
  const [activitiesValue, setActivitiesValue] = useState('compaction-activity')
  const [selectedActivityIds, setSelectedActivityIds] = useState<string[]>([])

  const templateOptions: ISelectOption[] = useMemo(
    () =>
      DASHBOARD_TEMPLATE_ITEMS.filter(
        (item) => scope === 'all' || item.kind === scope,
      ).map((item) => ({
        label: item.title,
        value: item.id,
      })),
    [scope],
  )

  useEffect(() => {
    const dialog = document.getElementById(CREATE_DASHBOARD_MODAL_ID) as HTMLDialogElement | null
    if (!dialog) return
    if (open && !dialog.open) {
      setName('')
      setScope('all')
      setTemplateId('tpl-daily-compaction')
      setActivitiesValue('compaction-activity')
      setSelectedActivityIds([])
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  useEffect(() => {
    const dialog = document.getElementById(CREATE_DASHBOARD_MODAL_ID) as HTMLDialogElement | null
    if (!dialog) return
    const handleClose = () => {
      setName('')
      setScope('all')
      setTemplateId('tpl-daily-compaction')
      setActivitiesValue('compaction-activity')
      setSelectedActivityIds([])
      onClose()
    }
    dialog.addEventListener('close', handleClose)
    return () => dialog.removeEventListener('close', handleClose)
  }, [onClose])

  useEffect(() => {
    if (templateOptions.length === 0) return
    setTemplateId((current) =>
      templateOptions.some((o) => o.value === current) ? current : String(templateOptions[0].value),
    )
  }, [templateOptions])

  useEffect(() => {
    if (scope === 'all') return
    const options = scopedActivitiesForScope(scope)
    setActivitiesValue((current) =>
      options.some((o) => o.value === current) ? current : (options[0]?.value ?? ''),
    )
  }, [scope])

  const trimmed = name.trim()
  const canCreate =
    trimmed.length > 0 &&
    (scope === 'all'
      ? selectedActivityIds.length > 0
      : templateOptions.length > 0 && activitiesValue.length > 0)

  const closeDialog = () => {
    const dialog = document.getElementById(CREATE_DASHBOARD_MODAL_ID) as HTMLDialogElement | null
    dialog?.close()
  }

  return (
    <ModusWcModal
      modalId={CREATE_DASHBOARD_MODAL_ID}
      position="center"
      showClose
      customClass="create-template-modal create-dashboard-modal"
      aria-label="New Dashboard"
    >
      <span slot="header">New Dashboard</span>
      <div slot="content" className="create-template-modal-body create-dashboard-modal-body flex flex-col">
        <ModusWcTextInput
          inputId="new-dashboard-name"
          label="Dashboard Name"
          placeholder="Placeholder"
          size="sm"
          bordered
          required
          value={name}
          onInputChange={(e: CustomEvent) => setName(readInputString(e))}
        />
        <div className="create-template-type-field">
          <ModusWcTypography
            hierarchy="p"
            size="xs"
            weight="normal"
            customClass="create-template-type-label !m-0"
            label="Type"
          />
          <div
            className="create-template-type-options flex flex-col gap-1 py-2"
            role="radiogroup"
            aria-label="Dashboard type"
          >
            {SCOPE_OPTIONS.map((option) => (
              <ModusWcRadio
                key={option.value}
                name="new-dashboard-type"
                inputId={`new-dashboard-type-${option.value}`}
                label={option.label}
                size="sm"
                value={scope === option.value}
                onInputChange={(e: CustomEvent) => {
                  if (readInputChecked(e)) setScope(option.value)
                }}
              />
            ))}
          </div>
        </div>
        <ModusWcTypography
          hierarchy="p"
          size="xs"
          weight="normal"
          customClass="create-template-type-hint !m-0"
          label="The type controls which widgets are available and which tracking activities can use the template"
        />
        {scope === 'all' ? (
          <CreateDashboardActivitiesMultiSelect
            selectedIds={selectedActivityIds}
            onSelectedIdsChange={setSelectedActivityIds}
          />
        ) : (
          <>
            <ModusWcSelect
              label="Template"
              size="md"
              bordered
              options={templateOptions}
              value={templateId}
              customClass="w-full create-dashboard-template-select"
              onInputChange={(e: CustomEvent) => setTemplateId(readInputString(e))}
            />
            <CreateDashboardScopedActivitiesField
              scope={scope}
              selectedActivityId={activitiesValue}
              onSelectedActivityIdChange={setActivitiesValue}
            />
          </>
        )}
      </div>
      <div slot="footer" className="create-dashboard-modal-footer flex w-full justify-end gap-4">
        <ModusWcButton
          color="tertiary"
          variant="outlined"
          size="sm"
          type="button"
          onButtonClick={closeDialog}
        >
          Cancel
        </ModusWcButton>
        <ModusWcButton
          color="primary"
          variant="filled"
          size="sm"
          type="button"
          disabled={!canCreate}
          onButtonClick={() => {
            if (!canCreate) return
            onCreate(
              scope === 'all'
                ? {
                    name: trimmed,
                    scope,
                    selectedActivityIds,
                  }
                : {
                    name: trimmed,
                    scope,
                    templateId,
                    activitiesValue,
                  },
            )
            closeDialog()
          }}
        >
          Create
        </ModusWcButton>
      </div>
    </ModusWcModal>
  )
}