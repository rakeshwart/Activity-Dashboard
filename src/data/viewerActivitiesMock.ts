export type ViewerActivityKind = 'compaction' | 'earthworks' | 'landfill'

export type ViewerActivityStatus = 'Yet Start' | 'On track' | 'At risk' | 'Overdue'

export type ViewerActivityItem = {
  id: string
  name: string
  kind: ViewerActivityKind
  status: ViewerActivityStatus
  dateRange: string
  machineCount: number
}

export const VIEWER_ACTIVITIES_PHASE_LABEL = 'Execution Phase'

export const VIEWER_ACTIVITIES: ViewerActivityItem[] = [
  {
    id: 'act-pave-b',
    name: 'Paving Zone B - Subgrade',
    kind: 'compaction',
    status: 'Yet Start',
    dateRange: '21/12/26 - 15/01/27',
    machineCount: 4,
  },
  {
    id: 'act-pave-a',
    name: 'Paving Zone A - Subgrade',
    kind: 'compaction',
    status: 'On track',
    dateRange: '9/11/26 - 21/12/26',
    machineCount: 4,
  },
  {
    id: 'act-grader',
    name: 'Grader Activity',
    kind: 'earthworks',
    status: 'At risk',
    dateRange: '9/11/26 - 21/12/26',
    machineCount: 5,
  },
  {
    id: 'act-landfill',
    name: 'Test Landfill',
    kind: 'landfill',
    status: 'Overdue',
    dateRange: '9/11/26 - 21/12/26',
    machineCount: 2,
  },
  {
    id: 'act-excavation',
    name: 'Excavation Phase',
    kind: 'earthworks',
    status: 'On track',
    dateRange: '15/01/27 - 28/01/27',
    machineCount: 6,
  },
  {
    id: 'act-final-fill',
    name: 'Final Fill Placement',
    kind: 'landfill',
    status: 'At risk',
    dateRange: '15/01/27 - 01/02/27',
    machineCount: 3,
  },
  {
    id: 'act-1',
    name: 'Activity 1',
    kind: 'compaction',
    status: 'Overdue',
    dateRange: '01/10/26 - 15/11/26',
    machineCount: 5,
  },
]

export function viewerActivityKindLabel(kind: ViewerActivityKind): string {
  if (kind === 'compaction') return 'Compaction'
  if (kind === 'earthworks') return 'Earthworks'
  return 'Landfill'
}