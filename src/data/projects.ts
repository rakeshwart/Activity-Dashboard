export type Project = {
  id: string
  name: string
  org: string
  thumbnailHue?: number
}

/** Figma My Projects grid — node 274:115334 */
export const PROJECTS: Project[] = [
  { id: 'noral-1', name: 'Noral Project', org: 'TRIMBLE CEC' },
  { id: 'kettlewell', name: 'Kettlewell Drive - Site Cal', org: 'TRIMBLE CEC', thumbnailHue: 145 },
  { id: 'noral-2', name: 'Noral Project', org: 'TRIMBLE CEC' },
  { id: 'noral-3', name: 'Noral Project', org: 'TRIMBLE CEC' },
  { id: 'noral-4', name: 'Noral Project', org: 'TRIMBLE CEC' },
  { id: 'iowas', name: 'lowas Project', org: 'TRIMBLE CEC' },
  { id: 'demo', name: 'Demo Project', org: 'TRIMBLE CEC' },
  { id: 'sample', name: 'Sample Project', org: 'TRIMBLE CEC' },
  { id: 'testing', name: 'Testing Project', org: 'TRIMBLE CEC' },
  { id: 'eastern-moving', name: 'Eastern Moving Project', org: 'TRIMBLE CEC' },
]

export const DEFAULT_HEADER_PROJECT_ID = 'kettlewell'

export function projectById(id: string): Project | undefined {
  return PROJECTS.find((p) => p.id === id)
}