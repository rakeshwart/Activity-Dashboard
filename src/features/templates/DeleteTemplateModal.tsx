import { useEffect } from 'react'
import { ModusWcButton, ModusWcModal, ModusWcTypography } from '@trimble-oss/moduswebcomponents-react'

export const DELETE_TEMPLATE_MODAL_ID = 'delete-template-modal'

type Props = {
  open: boolean
  templateName: string
  onConfirm: () => void
  onClose: () => void
}

export function DeleteTemplateModal({ open, templateName, onConfirm, onClose }: Props) {
  useEffect(() => {
    const dialog = document.getElementById(DELETE_TEMPLATE_MODAL_ID) as HTMLDialogElement | null
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  useEffect(() => {
    const dialog = document.getElementById(DELETE_TEMPLATE_MODAL_ID) as HTMLDialogElement | null
    if (!dialog) return
    const handleClose = () => onClose()
    dialog.addEventListener('close', handleClose)
    return () => dialog.removeEventListener('close', handleClose)
  }, [onClose])

  const closeDialog = () => {
    const dialog = document.getElementById(DELETE_TEMPLATE_MODAL_ID) as HTMLDialogElement | null
    dialog?.close()
  }

  return (
    <ModusWcModal
      modalId={DELETE_TEMPLATE_MODAL_ID}
      position="center"
      showClose
      customClass="delete-template-modal"
      aria-label="Delete template"
    >
      <span slot="header">Delete template</span>
      <div slot="content" className="delete-template-modal-body flex flex-col gap-2">
        <ModusWcTypography
          hierarchy="p"
          size="md"
          customClass="!m-0"
          label={`Are you sure you want to delete this template with name “${templateName}”?`}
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
          onButtonClick={() => {
            onConfirm()
            closeDialog()
          }}
        >
          Delete
        </ModusWcButton>
      </div>
    </ModusWcModal>
  )
}