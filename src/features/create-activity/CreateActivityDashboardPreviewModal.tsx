import { useEffect, useMemo } from 'react'
import {
  ModusWcButton,
  ModusWcModal,
  ModusWcTypography,
} from '@trimble-oss/moduswebcomponents-react'
import { DASHBOARD_TEMPLATES } from '../../data/activityMock'
import { TemplateSavedLayoutPreview } from '../templates/TemplateSavedLayoutPreview'
import {
  applyDraftToPreviewLayout,
  resolveCreateActivityPreviewLayout,
} from '../templates/templateEditorSeedLayouts'
import {
  formatViewerActivityDateRange,
  type CreateActivityDraft,
} from './createActivityState'

export const CREATE_ACTIVITY_DASHBOARD_PREVIEW_MODAL_ID =
  'create-activity-dashboard-preview-modal'

type Props = {
  open: boolean
  draft: CreateActivityDraft
  onClose: () => void
}

function PreviewSummaryField({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <ModusWcTypography
        hierarchy="p"
        size="xs"
        weight="semibold"
        customClass="text-[var(--modus-wc-color-base-content-low-contrast)] !m-0"
        label={label}
      />
      <ModusWcTypography hierarchy="p" size="sm" customClass="t-content break-words !m-0" label={value} />
    </div>
  )
}

export function CreateActivityDashboardPreviewModal({ open, draft, onClose }: Props) {
  const templateLabel =
    DASHBOARD_TEMPLATES.find((item) => item.value === draft.templateId)?.label ?? 'Dashboard template'

  const { kind, layout } = useMemo(() => {
    const resolved = resolveCreateActivityPreviewLayout(draft.templateId, draft.type)
    return {
      kind: resolved.kind,
      layout: applyDraftToPreviewLayout(resolved.layout, draft),
    }
  }, [draft])

  useEffect(() => {
    const dialog = document.getElementById(
      CREATE_ACTIVITY_DASHBOARD_PREVIEW_MODAL_ID,
    ) as HTMLDialogElement | null
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  useEffect(() => {
    const dialog = document.getElementById(
      CREATE_ACTIVITY_DASHBOARD_PREVIEW_MODAL_ID,
    ) as HTMLDialogElement | null
    if (!dialog) return
    const handleClose = () => onClose()
    dialog.addEventListener('close', handleClose)
    return () => dialog.removeEventListener('close', handleClose)
  }, [onClose])

  const closeDialog = () => {
    const dialog = document.getElementById(
      CREATE_ACTIVITY_DASHBOARD_PREVIEW_MODAL_ID,
    ) as HTMLDialogElement | null
    dialog?.close()
  }

  const schedule =
    draft.startDate && draft.endDate
      ? formatViewerActivityDateRange(draft.startDate, draft.endDate)
      : '—'
  const areaTotal = draft.computeDone ? `${draft.totalM2.toLocaleString()} m²` : '—'
  const areaTarget = draft.computeDone ? `${draft.estimatedAreaM2.toLocaleString()} m²` : '—'

  return (
    <ModusWcModal
      modalId={CREATE_ACTIVITY_DASHBOARD_PREVIEW_MODAL_ID}
      fullscreen
      showClose
      customClass="create-activity-dashboard-preview-modal"
      aria-label="Dashboard template preview"
    >
      <span slot="header">{`${draft.name.trim() || 'Activity'} · ${templateLabel}`}</span>
      <div slot="content" className="create-activity-dashboard-preview-modal-body flex min-h-0 flex-col gap-6">
        <div className="create-activity-dashboard-preview-summary grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <PreviewSummaryField label="Activity" value={draft.name.trim() || '—'} />
          <PreviewSummaryField label="Schedule" value={schedule} />
          <PreviewSummaryField label="Total area" value={areaTotal} />
          <PreviewSummaryField label="Estimated at target" value={areaTarget} />
        </div>
        {draft.dailyProductionRate.trim() ? (
          <PreviewSummaryField label="Daily production rate" value={draft.dailyProductionRate} />
        ) : null}
        {draft.type === 'compaction' && draft.passCount > 0 ? (
          <PreviewSummaryField
            label="Pass target"
            value={`${draft.passCount} – ${draft.maxPassCount}`}
          />
        ) : null}
        <TemplateSavedLayoutPreview kind={kind} layout={layout} />
      </div>
      <div slot="footer" className="flex w-full justify-end">
        <ModusWcButton color="tertiary" variant="outlined" size="sm" type="button" onButtonClick={closeDialog}>
          Close
        </ModusWcButton>
      </div>
    </ModusWcModal>
  )
}