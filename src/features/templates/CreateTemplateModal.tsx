import { useEffect, useState } from 'react'
import {
  ModusWcButton,
  ModusWcModal,
  ModusWcRadio,
  ModusWcTextInput,
  ModusWcTypography,
} from '@trimble-oss/moduswebcomponents-react'
import type { DashboardTemplateKind } from '../../data/dashboardTemplatesMock'
import { readInputChecked, readInputString } from '../../utils/modusFormEvents'

export const CREATE_TEMPLATE_MODAL_ID = 'create-template-modal'

export type CreateTemplatePayload = {
  name: string
  kind: DashboardTemplateKind
}

const TYPE_OPTIONS: { label: string; value: DashboardTemplateKind }[] = [
  { label: 'Compaction', value: 'compaction' },
  { label: 'Cut / Fill', value: 'earthworks' },
  { label: 'Paving', value: 'landfill' },
]

type CreateTemplateModalProps = {
  open: boolean
  onCreate: (payload: CreateTemplatePayload) => void
  onClose: () => void
}

export function CreateTemplateModal({ open, onCreate, onClose }: CreateTemplateModalProps) {
  const [name, setName] = useState('')
  const [kind, setKind] = useState<DashboardTemplateKind>('compaction')

  useEffect(() => {
    const dialog = document.getElementById(CREATE_TEMPLATE_MODAL_ID) as HTMLDialogElement | null
    if (!dialog) return
    if (open && !dialog.open) {
      setName('')
      setKind('compaction')
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  useEffect(() => {
    const dialog = document.getElementById(CREATE_TEMPLATE_MODAL_ID) as HTMLDialogElement | null
    if (!dialog) return
    const handleClose = () => {
      setName('')
      setKind('compaction')
      onClose()
    }
    dialog.addEventListener('close', handleClose)
    return () => dialog.removeEventListener('close', handleClose)
  }, [onClose])

  const trimmed = name.trim()
  const canCreate = trimmed.length > 0

  const closeDialog = () => {
    const dialog = document.getElementById(CREATE_TEMPLATE_MODAL_ID) as HTMLDialogElement | null
    dialog?.close()
  }

  return (
    <ModusWcModal
      modalId={CREATE_TEMPLATE_MODAL_ID}
      position="center"
      showClose
      customClass="create-template-modal"
      aria-label="New Template"
    >
      <span slot="header">New Template</span>
      <div slot="content" className="create-template-modal-body flex flex-col gap-3">
        <ModusWcTextInput
          inputId="new-template-name"
          label="Template Name"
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
            aria-label="Template type"
          >
            {TYPE_OPTIONS.map((option) => (
              <ModusWcRadio
                key={option.value}
                name="new-template-type"
                inputId={`new-template-type-${option.value}`}
                label={option.label}
                size="sm"
                value={kind === option.value}
                onInputChange={(e: CustomEvent) => {
                  if (readInputChecked(e)) setKind(option.value)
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
      </div>
      <div slot="footer" className="flex w-full justify-end gap-2">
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
            onCreate({ name: trimmed, kind })
            closeDialog()
          }}
        >
          Create
        </ModusWcButton>
      </div>
    </ModusWcModal>
  )
}