import { useEffect, useRef, useState } from 'react'
import drawBoundaryIcon from '../../assets/map-tools/draw-boundary.svg'
import pickBoundaryIcon from '../../assets/map-tools/pick-boundary.svg'
import { AssetIcon } from '../../components/AssetIcon'
import {
  ModusWcButton,
  ModusWcDate,
  ModusWcIcon,
  ModusWcNumberInput,
  ModusWcSelect,
  ModusWcTextInput,
  ModusWcTypography,
} from '@trimble-oss/moduswebcomponents-react'
import type { ISelectOption } from '@trimble-oss/moduswebcomponents'
import {
  BOUNDARIES,
  DASHBOARD_TEMPLATES,
  TERRAIN_FILTERS,
} from '../../data/activityMock'
import { readInputString } from '../../utils/modusFormEvents'
import {
  canRunAreaCompute,
  canSubmitCreate,
  defaultSubtypeForType,
  inferEndDateFromDailyRate,
  runCompute,
  suggestDailyProductionRate,
  SUBTYPES_BY_ACTIVITY_TYPE,
  type ActivitySubtype,
  type CreateActivityDraft,
} from './createActivityState'

export const CREATE_ACTIVITY_PANEL_WIDTH_PX = 320

const ACTIVITY_TYPES: ISelectOption[] = [
  { label: 'Compaction', value: 'compaction' },
  { label: 'Earthworks', value: 'earthworks' },
  { label: 'Landfill', value: 'landfill' },
]

const POST_COMPUTE_TAB_LABELS = ['Target', 'Dashboard'] as const

type Props = {
  draft: CreateActivityDraft
  onChange: (next: CreateActivityDraft) => void
  onMapPickBoundary: () => void
  onMapDrawBoundary: () => void
  onPreview?: () => void
  onDashboardPreview?: () => void
  onCreate: () => void
  onClose: () => void
  showPreviewAction?: boolean
  onOpenTerrainSettings?: () => void
  panelMode?: 'create' | 'edit'
}

export function CreateActivityPanel({
  draft,
  onChange,
  onMapPickBoundary,
  onMapDrawBoundary,
  onPreview,
  onDashboardPreview,
  onCreate,
  onClose,
  showPreviewAction = false,
  onOpenTerrainSettings,
  panelMode = 'create',
}: Props) {
  const isEdit = panelMode === 'edit'
  const boundaryOptions: ISelectOption[] = [
    { label: 'None', value: '' },
    ...BOUNDARIES.map((b) => ({ label: b.label, value: b.id })),
    ...draft.customBoundaries.map((b) => ({ label: b.label, value: b.id })),
  ]
  const [editingTitle, setEditingTitle] = useState(false)
  const [postComputeTab, setPostComputeTab] = useState(0)
  const headerTitleHostRef = useRef<HTMLDivElement | null>(null)
  const draftRef = useRef(draft)
  draftRef.current = draft

  const readHeaderTitleInputValue = (): string => {
    const input = headerTitleHostRef.current
      ?.querySelector('modus-wc-text-input')
      ?.shadowRoot?.querySelector('input')
    return input instanceof HTMLInputElement ? input.value : draftRef.current.name
  }

  const commitTitleEdit = (raw: string) => {
    const next = raw.trim() || draftRef.current.name.trim()
    onChange({ ...draftRef.current, name: next, computeDone: false })
    setEditingTitle(false)
  }

  useEffect(() => {
    if (!editingTitle) return

    let input: HTMLInputElement | null = null
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Enter') {
        ev.preventDefault()
        commitTitleEdit(input?.value ?? readHeaderTitleInputValue())
      }
      if (ev.key === 'Escape') {
        ev.preventDefault()
        setEditingTitle(false)
      }
    }

    const attach = () => {
      const host = headerTitleHostRef.current?.querySelector('modus-wc-text-input')
      input = host?.shadowRoot?.querySelector('input') ?? null
      if (!input) return
      input.focus()
      input.select()
      input.addEventListener('keydown', onKeyDown)
    }

    const raf = requestAnimationFrame(() => requestAnimationFrame(attach))

    const onPointerDown = (ev: PointerEvent) => {
      const root = headerTitleHostRef.current
      if (!root || root.contains(ev.target as Node)) return
      commitTitleEdit(readHeaderTitleInputValue())
    }

    document.addEventListener('pointerdown', onPointerDown, true)

    return () => {
      cancelAnimationFrame(raf)
      input?.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown, true)
    }
  }, [editingTitle, onChange])

  const createEnabled = canSubmitCreate(draft)

  const syncEndFromDailyRate = (
    base: CreateActivityDraft,
    dailyProductionRate: string,
  ): CreateActivityDraft => {
    if (
      base.startDate &&
      dailyProductionRate.trim() &&
      (!base.endDate || base.endDateAuto)
    ) {
      const endDate = inferEndDateFromDailyRate(
        base.startDate,
        dailyProductionRate,
        base.totalM2,
      )
      if (endDate) return { ...base, dailyProductionRate, endDate, endDateAuto: true }
    }
    return { ...base, dailyProductionRate }
  }
  const subtypeOptions = SUBTYPES_BY_ACTIVITY_TYPE[draft.type]
  const showSubtype = subtypeOptions !== null
  const maxPassBelowMin =
    draft.passCount > 0 && draft.maxPassCount > 0 && draft.maxPassCount < draft.passCount

  return (
    <aside
      className="create-activity-panel flex h-full w-[320px] shrink-0 flex-col border-l border-(--modus-wc-color-base-200) bg-(--modus-wc-color-base-page)"
      aria-label={isEdit ? 'Edit activity' : 'Create activity'}
    >
      <header className="create-activity-panel-header flex h-14 shrink-0 items-center justify-between gap-2 border-b border-(--modus-wc-color-base-200) px-4">
        <div className="min-w-0 flex-1 py-1">
          {editingTitle ? (
            <div ref={headerTitleHostRef} className="min-w-0 w-full">
              <ModusWcTextInput
                size="sm"
                bordered
                required
                placeholder="Activity name"
                customClass="create-activity-panel-header-input w-full"
                value={draft.name}
                onInputChange={(e: CustomEvent) =>
                  onChange({ ...draft, name: readInputString(e), computeDone: false })
                }
                onInputBlur={(e: CustomEvent) => commitTitleEdit(readInputString(e))}
              />
            </div>
          ) : (
            <ModusWcTypography
              hierarchy="h4"
              size="lg"
              weight="semibold"
              customClass="create-activity-panel-title truncate !m-0 leading-8"
              label={draft.name.trim() || 'Activity'}
            />
          )}
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          {!editingTitle ? (
            <ModusWcButton
              variant="borderless"
              color="tertiary"
              shape="square"
              size="sm"
              aria-label="Edit activity name"
              onButtonClick={() => setEditingTitle(true)}
            >
              <ModusWcIcon name="pencil" size="sm" decorative />
            </ModusWcButton>
          ) : null}
          <ModusWcButton
            variant="borderless"
            color="tertiary"
            shape="square"
            size="sm"
            aria-label="Close create activity panel"
            onButtonClick={onClose}
          >
            <ModusWcIcon name="close" size="sm" decorative />
          </ModusWcButton>
        </div>
      </header>
      <div className="create-activity-panel-body flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
        <ModusWcTextInput
          label="Code"
          size="sm"
          bordered
          placeholder="Activity Code"
          customClass="create-activity-field"
          value={draft.code}
          onInputChange={(e: CustomEvent) =>
            onChange({ ...draft, code: readInputString(e) })
          }
        />
        <ModusWcSelect
          label="Type"
          size="sm"
          customClass="create-activity-field"
          value={draft.type}
          options={ACTIVITY_TYPES}
          onInputChange={(e: CustomEvent) => {
            const type = readInputString(e) as CreateActivityDraft['type']
            onChange({
              ...draft,
              type,
              subtype: defaultSubtypeForType(type),
              computeDone: false,
            })
          }}
        />
        {showSubtype && subtypeOptions ? (
          <ModusWcSelect
            label="Subtype"
            size="sm"
            customClass="create-activity-field"
            value={draft.subtype}
            options={subtypeOptions}
            onInputChange={(e: CustomEvent) =>
              onChange({
                ...draft,
                subtype: readInputString(e) as ActivitySubtype,
                computeDone: false,
              })
            }
          />
        ) : null}

        <div className="create-activity-terrain-filter">
          <div className="flex items-end gap-2">
            <ModusWcSelect
              customClass="min-w-0 flex-1 create-activity-field"
              size="sm"
              label="Terrain filter"
              value={draft.terrainFilter}
              options={TERRAIN_FILTERS}
              onInputChange={(e: CustomEvent) =>
                onChange({ ...draft, terrainFilter: readInputString(e) })
              }
            />
            <ModusWcButton
              variant="outlined"
              color="tertiary"
              shape="square"
              size="sm"
              customClass="shrink-0"
              aria-label="Terrain filter settings"
              onButtonClick={() => onOpenTerrainSettings?.()}
            >
              <ModusWcIcon name="settings" size="xs" decorative />
            </ModusWcButton>
          </div>
          <div className="mt-2 flex gap-2">
            <ModusWcIcon name="info" size="xs" decorative customClass="mt-0.5 shrink-0" />
            <ModusWcTypography
              hierarchy="p"
              size="xs"
              customClass="text-[var(--modus-wc-color-base-content-low-contrast)] !m-0"
              label="Date ranges from Jan 10, 2026 12:00am to Jan 29, 2026 12:00am"
            />
          </div>
        </div>

        <div className="create-activity-boundary">
          <div className="create-activity-compact-field-row flex items-end gap-2">
            <ModusWcSelect
              customClass="create-activity-field create-activity-field-in-row"
              size="sm"
              label="Boundary"
              value={draft.boundaryId}
              options={boundaryOptions}
              onInputChange={(e: CustomEvent) => {
                const boundaryId = readInputString(e)
                onChange({
                  ...draft,
                  boundaryId,
                  computeDone: false,
                })
              }}
            />
            <ModusWcButton
              variant="borderless"
              color="tertiary"
              shape="square"
              size="sm"
              customClass="create-activity-map-action-btn shrink-0"
              aria-label="Draw boundary on map"
              onButtonClick={onMapDrawBoundary}
            >
              <AssetIcon src={drawBoundaryIcon} size={32} alt="" />
            </ModusWcButton>
            <ModusWcButton
              variant="borderless"
              color="tertiary"
              shape="square"
              size="sm"
              customClass="create-activity-map-action-btn shrink-0"
              aria-label="Select boundary from map"
              onButtonClick={onMapPickBoundary}
            >
              <AssetIcon src={pickBoundaryIcon} size={32} alt="" />
            </ModusWcButton>
          </div>
        </div>

        {draft.type === 'compaction' ? (
          <div className="create-activity-pass-count flex flex-col gap-1">
            <ModusWcTypography
              hierarchy="p"
              size="xs"
              weight="semibold"
              customClass="text-[var(--modus-wc-color-base-content-low-contrast)] !m-0"
              label="Pass count *"
            />
            <div className="grid grid-cols-2 gap-2">
              <ModusWcNumberInput
                label="Min Target"
                required
                size="sm"
                bordered
                customClass="create-activity-field"
                value={String(draft.passCount)}
                onInputChange={(e: CustomEvent) =>
                  onChange({
                    ...draft,
                    passCount: Number(readInputString(e)) || 0,
                    computeDone: false,
                  })
                }
              />
              <ModusWcNumberInput
                label="Max Target"
                required
                size="sm"
                bordered
                customClass="create-activity-field"
                value={String(draft.maxPassCount)}
                feedback={
                  maxPassBelowMin
                    ? {
                        level: 'error',
                        message: 'Max Target cannot be less than Min Target.',
                      }
                    : undefined
                }
                onInputChange={(e: CustomEvent) =>
                  onChange({
                    ...draft,
                    maxPassCount: Number(readInputString(e)) || 0,
                    computeDone: false,
                  })
                }
              />
            </div>
          </div>
        ) : null}

        <div className="flex flex-col gap-2 border-t border-(--modus-wc-color-base-200) pt-3">
          <ModusWcTypography
            hierarchy="p"
            size="md"
            customClass="t-content !m-0"
            label="Estimated Area"
          />
          <div className="create-activity-total-row flex min-h-10 items-center gap-2">
            <ModusWcTypography hierarchy="p" size="sm" weight="semibold" label="Total" />
            <ModusWcTypography
              hierarchy="p"
              size="sm"
              weight="semibold"
              customClass="min-w-0 flex-1 whitespace-pre-wrap"
              label={
                draft.computeDone
                  ? `${draft.totalM2.toLocaleString()} m²`
                  : '-  m²'
              }
            />
            <ModusWcButton
              variant="filled"
              color="primary"
              size="sm"
              disabled={!canRunAreaCompute(draft)}
              onButtonClick={() => onChange(runCompute(draft))}
            >
              Compute
            </ModusWcButton>
          </div>
          <div
            className="create-activity-post-compute-tabs-bleed pt-2"
            role="tablist"
            aria-label="Target and dashboard"
          >
            {POST_COMPUTE_TAB_LABELS.map((label, index) => (
              <button
                key={label}
                type="button"
                role="tab"
                aria-selected={postComputeTab === index}
                className="create-activity-post-compute-tab"
                onClick={() => setPostComputeTab(index)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {!draft.computeDone ? (
          <ModusWcTypography
            hierarchy="p"
            size="xs"
            customClass="text-center text-[var(--modus-wc-color-base-content-low-contrast)] !m-0 py-2"
            label="Compute to fetch results"
          />
        ) : postComputeTab === 0 ? (
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-2">
              <ModusWcDate
                label="Start date"
                size="sm"
                customClass="create-activity-field"
                value={draft.startDate}
                onInputChange={(e: CustomEvent) => {
                  const startDate = readInputString(e)
                  let next: CreateActivityDraft = { ...draft, startDate }
                  if (startDate && next.endDate) {
                    const dailyProductionRate = suggestDailyProductionRate(
                      next.totalM2,
                      startDate,
                      next.endDate,
                    )
                    if (dailyProductionRate) next = { ...next, dailyProductionRate }
                  } else if (startDate && next.dailyProductionRate.trim()) {
                    next = syncEndFromDailyRate(next, next.dailyProductionRate)
                  }
                  onChange(next)
                }}
              />
              <ModusWcDate
                label="End date"
                size="sm"
                customClass="create-activity-field"
                value={draft.endDate}
                onInputChange={(e: CustomEvent) => {
                  const endDate = readInputString(e)
                  let next: CreateActivityDraft = {
                    ...draft,
                    endDate,
                    endDateAuto: false,
                  }
                  if (next.startDate && endDate) {
                    const dailyProductionRate = suggestDailyProductionRate(
                      next.totalM2,
                      next.startDate,
                      endDate,
                    )
                    if (dailyProductionRate) next = { ...next, dailyProductionRate }
                  }
                  onChange(next)
                }}
              />
            </div>
            <ModusWcTextInput
              label="Daily production rate"
              size="sm"
              bordered
              customClass="create-activity-field"
              value={draft.dailyProductionRate}
              onInputChange={(e: CustomEvent) =>
                onChange(syncEndFromDailyRate(draft, readInputString(e)))
              }
            />
          </div>
        ) : (
          <div className="create-activity-compact-field-row flex items-end gap-2">
            <ModusWcSelect
              label="Template"
              size="sm"
              customClass="create-activity-field create-activity-field-in-row"
              value={draft.templateId}
              options={[{ label: 'Select template', value: '' }, ...DASHBOARD_TEMPLATES]}
              onInputChange={(e: CustomEvent) =>
                onChange({ ...draft, templateId: readInputString(e) })
              }
            />
            <ModusWcButton
              variant="outlined"
              color="tertiary"
              size="sm"
              customClass="shrink-0"
              disabled={!draft.templateId}
              onButtonClick={() => onDashboardPreview?.()}
            >
              Preview
            </ModusWcButton>
          </div>
        )}
      </div>
      <footer className="flex shrink-0 justify-between gap-2 border-t border-(--modus-wc-color-base-200) p-4">
        <ModusWcButton variant="outlined" color="tertiary" size="sm" onButtonClick={onClose}>
          Cancel
        </ModusWcButton>
        <div className="flex gap-2">
          {showPreviewAction && onPreview ? (
            <ModusWcButton
              variant="outlined"
              color="tertiary"
              size="sm"
              disabled={!createEnabled}
              onButtonClick={onPreview}
            >
              Preview
            </ModusWcButton>
          ) : null}
          <ModusWcButton
            variant="filled"
            color="primary"
            size="sm"
            disabled={!createEnabled}
            onButtonClick={onCreate}
          >
            {isEdit ? 'Save' : 'Create'}
          </ModusWcButton>
        </div>
      </footer>
    </aside>
  )
}