import { useEffect, useState } from 'react'
import {
  ModusWcButton,
  ModusWcModal,
  ModusWcTextInput,
  ModusWcTypography,
} from '@trimble-oss/moduswebcomponents-react'
import { readInputString } from '../../utils/modusFormEvents'

export const NAME_DRAWN_BOUNDARY_MODAL_ID = 'name-drawn-boundary-modal'

type Props = {
  open: boolean
  defaultName: string
  onSave: (name: string) => void
  onClose: () => void
}

export function NameDrawnBoundaryModal({ open, defaultName, onSave, onClose }: Props) {
  const [name, setName] = useState(defaultName)

  useEffect(() => {
    if (open) setName(defaultName)
  }, [open, defaultName])

  useEffect(() => {
    const dialog = document.getElementById(NAME_DRAWN_BOUNDARY_MODAL_ID) as HTMLDialogElement | null
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    else if (!open && dialog.open) dialog.close()
  }, [open])

  useEffect(() => {
    const dialog = document.getElementById(NAME_DRAWN_BOUNDARY_MODAL_ID) as HTMLDialogElement | null
    if (!dialog) return
    const handleClose = () => onClose()
    dialog.addEventListener('close', handleClose)
    return () => dialog.removeEventListener('close', handleClose)
  }, [onClose])

  const closeDialog = () => {
    const dialog = document.getElementById(NAME_DRAWN_BOUNDARY_MODAL_ID) as HTMLDialogElement | null
    dialog?.close()
  }

  const commit = () => {
    const trimmed = name.trim()
    if (!trimmed) return
    onSave(trimmed)
    closeDialog()
  }

  return (
    <ModusWcModal
      modalId={NAME_DRAWN_BOUNDARY_MODAL_ID}
      position="center"
      showClose
      customClass="name-drawn-boundary-modal"
      aria-label="Name drawn boundary"
    >
      <span slot="header">Name boundary</span>
      <div slot="content" className="flex flex-col gap-3">
        <ModusWcTypography
          hierarchy="p"
          size="sm"
          customClass="!m-0 text-[var(--modus-wc-color-base-content-low-contrast)]"
          label="Enter a name for the boundary you drew on the map."
        />
        <ModusWcTextInput
          inputId="drawn-boundary-name"
          label="Boundary name"
          size="sm"
          value={name}
          onInputChange={(e: CustomEvent) => setName(readInputString(e))}
        />
      </div>
      <div slot="footer" className="flex w-full justify-end gap-2">
        <ModusWcButton
          color="tertiary"
          variant="borderless"
          size="sm"
          type="button"
          onButtonClick={closeDialog}
        >
          Cancel
        </ModusWcButton>
        <ModusWcButton color="primary" variant="filled" size="sm" type="button" onButtonClick={commit}>
          Add boundary
        </ModusWcButton>
      </div>
    </ModusWcModal>
  )
}