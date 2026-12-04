import type { ActivityType } from '../../data/activityMock'
import type { ViewerActivityItem } from '../../data/viewerActivitiesMock'

export type ActivitySubtype =
  | 'soil'
  | 'asphalt'
  | 'cut-fill'
  | 'cut'
  | 'fill'
  | ''

export const SUBTYPES_BY_ACTIVITY_TYPE: Record<
  ActivityType,
  { label: string; value: ActivitySubtype }[] | null
> = {
  compaction: [
    { label: 'Soil', value: 'soil' },
    { label: 'Asphalt', value: 'asphalt' },
  ],
  earthworks: [
    { label: 'Cut/Fill', value: 'cut-fill' },
    { label: 'Cut', value: 'cut' },
    { label: 'Fill', value: 'fill' },
  ],
  landfill: null,
}

export function defaultSubtypeForType(type: ActivityType): ActivitySubtype {
  const options = SUBTYPES_BY_ACTIVITY_TYPE[type]
  return options?.[0]?.value ?? ''
}

export type CustomBoundary = {
  id: string
  label: string
  ring: [number, number][]
}

export type CreateActivityDraft = {
  name: string
  code: string
  type: ActivityType
  subtype: ActivitySubtype
  material: string
  terrainFilter: string
  boundaryId: string
  customBoundaries: CustomBoundary[]
  designId: string
  deviceIds: Set<string>
  passCount: number
  maxPassCount: number
  computeDone: boolean
  estimatedAreaM2: number
  totalM2: number
  startDate: string
  endDate: string
  endDateAuto: boolean
  dailyProductionRate: string
  templateId: string
  mapPickTarget: 'boundary' | 'design' | null
}

const DEFAULT_ACTIVITY_NAME_PATTERN = /^Activity\s+(\d+)$/i

/** Next default title (`Activity 1`, `Activity 2`, …) from existing activity names. */
export function suggestNextActivityName(existingNames: Iterable<string>): string {
  let max = 0
  for (const raw of existingNames) {
    const match = raw.trim().match(DEFAULT_ACTIVITY_NAME_PATTERN)
    if (match) max = Math.max(max, Number(match[1]))
  }
  return `Activity ${max + 1}`
}

function parseViewerDateToken(token: string): string {
  const parts = token.trim().split('/')
  if (parts.length !== 3) return ''
  const [dd, mm, yy] = parts
  const year = Number(yy) < 100 ? 2000 + Number(yy) : Number(yy)
  const month = String(Number(mm)).padStart(2, '0')
  const day = String(Number(dd)).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function parseViewerActivityDateRange(dateRange: string): { startDate: string; endDate: string } {
  const marker = dateRange.indexOf(' - ')
  if (marker === -1) return { startDate: '', endDate: '' }
  const startDate = parseViewerDateToken(dateRange.slice(0, marker))
  const endDate = parseViewerDateToken(dateRange.slice(marker + 3))
  return { startDate, endDate }
}

/** Seed create/edit draft from an activities list row (mock defaults for hidden fields). */
export function draftFromViewerActivity(item: ViewerActivityItem): CreateActivityDraft {
  const { startDate, endDate } = parseViewerActivityDateRange(item.dateRange)
  const base = emptyDraft(item.name)
  const withType: CreateActivityDraft = {
    ...base,
    type: item.kind,
    subtype: defaultSubtypeForType(item.kind),
    computeDone: true,
    totalM2: 226_091,
    estimatedAreaM2: 94_918,
    startDate,
    endDate,
    dailyProductionRate: startDate && endDate ? '12.000 m²/day' : '',
    passCount: item.kind === 'compaction' ? 5 : base.passCount,
    maxPassCount: item.kind === 'compaction' ? 6 : base.maxPassCount,
  }
  if (withType.startDate && withType.endDate) {
    const rate = suggestDailyProductionRate(withType.totalM2, withType.startDate, withType.endDate)
    if (rate) return { ...withType, dailyProductionRate: rate }
  }
  return withType
}

export function nextCustomBoundaryId(): string {
  return `boundary-custom-${Date.now()}`
}

export function nextCustomBoundaryLabel(existing: CustomBoundary[]): string {
  const used = new Set(existing.map((b) => b.label))
  let index = existing.length + 1
  let candidate = `Drawn boundary ${index}`
  while (used.has(candidate)) {
    index += 1
    candidate = `Drawn boundary ${index}`
  }
  return candidate
}

export function emptyDraft(name = ''): CreateActivityDraft {
  return {
    name,
    code: '',
    type: 'compaction',
    subtype: 'soil',
    material: '',
    terrainFilter: 'default-terrain',
    boundaryId: '',
    customBoundaries: [],
    designId: '',
    deviceIds: new Set(),
    passCount: 5,
    maxPassCount: 6,
    computeDone: false,
    estimatedAreaM2: 0,
    totalM2: 0,
    startDate: '',
    endDate: '',
    endDateAuto: true,
    dailyProductionRate: '',
    templateId: '',
    mapPickTarget: null,
  }
}

/** Compute is available until area has been calculated. */
export function canRunAreaCompute(d: CreateActivityDraft): boolean {
  return !d.computeDone
}

/** Start + end, or start + daily (end may be auto-derived). */
export function scheduleComplete(d: CreateActivityDraft): boolean {
  const hasStart = Boolean(d.startDate?.trim())
  const hasEnd = Boolean(d.endDate?.trim())
  const hasDaily = Boolean(d.dailyProductionRate.trim())
  if (!hasStart) return false
  return (hasStart && hasEnd) || (hasStart && hasDaily)
}

export function finalizeDraftForCreate(d: CreateActivityDraft): CreateActivityDraft {
  let next = { ...d }
  if (next.startDate && next.dailyProductionRate.trim() && !next.endDate?.trim()) {
    const endDate = inferEndDateFromDailyRate(
      next.startDate,
      next.dailyProductionRate,
      next.totalM2,
    )
    if (endDate) next = { ...next, endDate, endDateAuto: true }
  }
  if (next.startDate && next.endDate?.trim() && !next.dailyProductionRate.trim()) {
    const dailyProductionRate = suggestDailyProductionRate(
      next.totalM2,
      next.startDate,
      next.endDate,
    )
    if (dailyProductionRate) next = { ...next, dailyProductionRate }
  }
  return next
}

export function canSubmitCreate(d: CreateActivityDraft): boolean {
  return d.computeDone && d.name.trim().length > 0 && scheduleComplete(d)
}

function parseIsoDate(iso: string): Date | null {
  const parsed = new Date(iso)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

export function formatDailyProductionRate(m2PerDay: number): string {
  const formatted = Math.round(m2PerDay).toLocaleString('de-DE', { maximumFractionDigits: 0 })
  return `${formatted} m²/day`
}

export function parseDailyProductionRate(input: string): number {
  const digits = input.replace(/\D/g, '')
  if (!digits) return NaN
  return Number(digits)
}

/** Mock rate from schedule; jittered from total area ÷ calendar days. */
export function suggestDailyProductionRate(
  totalM2: number,
  startDate: string,
  endDate: string,
): string {
  const start = parseIsoDate(startDate)
  const end = parseIsoDate(endDate)
  if (!start || !end || totalM2 <= 0) return ''
  const msPerDay = 86_400_000
  const days = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / msPerDay))
  const ideal = totalM2 / days
  const jitter = 0.75 + Math.random() * 0.5
  return formatDailyProductionRate(ideal * jitter)
}

/** End date from start + daily rate (m²/day) and total work area. */
export function inferEndDateFromDailyRate(
  startDate: string,
  dailyProductionRate: string,
  areaM2: number,
): string {
  const start = parseIsoDate(startDate)
  const rate = parseDailyProductionRate(dailyProductionRate)
  if (!start || !Number.isFinite(rate) || rate <= 0 || areaM2 <= 0) return ''
  const days = Math.max(1, Math.ceil(areaM2 / rate))
  const end = new Date(start)
  end.setDate(end.getDate() + days)
  return end.toISOString().slice(0, 10)
}

export function formatViewerActivityDateRange(startDate: string, endDate: string): string {
  const fmt = (iso: string) => {
    const d = parseIsoDate(iso)
    if (!d) return '—'
    const dd = d.getDate()
    const mm = d.getMonth() + 1
    const yy = String(d.getFullYear()).slice(-2)
    return `${dd}/${mm}/${yy}`
  }
  const start = fmt(startDate)
  const end = fmt(endDate)
  if (start === '—' || end === '—') return '—'
  return `${start} - ${end}`
}

export function runCompute(d: CreateActivityDraft): CreateActivityDraft {
  let base = 226_091
  if (d.boundaryId === 'boundary-ortho') base = 452_300
  else if (d.boundaryId === 'boundary-site') base = 318_000
  else if (d.boundaryId === 'boundary-drawn' || d.boundaryId.startsWith('boundary-custom')) {
    base = 189_400
  }
  else if (d.designId === 'design-a') base = 452_300
  else if (d.designId === 'design-b') base = 226_091
  else if (d.designId === 'design-c') base = 189_400

  return {
    ...d,
    computeDone: true,
    estimatedAreaM2: Math.round(base * 0.42),
    totalM2: base,
  }
}