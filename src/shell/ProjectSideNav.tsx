import { useEffect, useState } from 'react'
import { NavLink, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ModusWcTypography } from '@trimble-oss/moduswebcomponents-react'
import projectThumb from '../assets/wm/project-card-thumb.png'
import iconDashboard from '../assets/wm/project-nav/icon-dashboard.svg'
import iconDesigns from '../assets/wm/project-nav/icon-designs.svg'
import iconDevices from '../assets/wm/project-nav/icon-devices.svg'
import iconExpandMore from '../assets/wm/project-nav/icon-expand-more.svg'
import iconMap from '../assets/wm/project-nav/icon-map.svg'
import iconMembers from '../assets/wm/project-nav/icon-members.svg'
import iconMyAccounts from '../assets/wm/project-nav/icon-my-accounts.svg'
import iconMyProjects from '../assets/wm/project-nav/icon-my-projects.svg'
import iconSettings from '../assets/wm/project-nav/icon-settings.svg'
import iconViewer from '../assets/wm/project-nav/icon-viewer.svg'
import trimbleLogo from '../assets/wm/project-nav/trimble-logo-white.svg'
import { projectById } from '../data/projects'

type ProjectNavItem = {
  id: string
  label: string
  icon: string
  to?: string
  disabled?: boolean
  endChevron?: boolean
  match?: 'map' | 'viewer'
}

const PRIMARY_ITEMS: ProjectNavItem[] = [
  { id: 'map', label: 'Map', icon: iconMap, match: 'map' },
  { id: 'viewer', label: '3D Viewer', icon: iconViewer, match: 'viewer' },
  { id: 'designs', label: 'Designs', icon: iconDesigns, disabled: true },
  { id: 'members', label: 'Members', icon: iconMembers, disabled: true },
  { id: 'devices', label: 'Devices', icon: iconDevices, disabled: true },
  { id: 'settings', label: 'Settings', icon: iconSettings, disabled: true, endChevron: true },
]

const DASHBOARD_CHILDREN = [
  { id: 'analytics', label: 'Analytics', segment: 'analytics' },
  { id: 'templates', label: 'Templates', segment: 'templates' },
] as const

const SECONDARY_ITEMS: ProjectNavItem[] = [
  { id: 'projects', label: 'My Projects', icon: iconMyProjects, to: '/projects' },
  { id: 'accounts', label: 'My Accounts', icon: iconMyAccounts, disabled: true },
]

function isPrimaryActive(
  match: ProjectNavItem['match'],
  pathname: string,
  base: string,
): boolean {
  if (!match) return false
  if (match === 'map') return pathname.includes(`${base}/map`)
  if (match === 'viewer') return pathname.includes(`${base}/viewer`)
  return false
}

function isDashboardSection(pathname: string, base: string): boolean {
  return pathname.startsWith(`${base}/dashboard`)
}

function ProjectNavRow({
  item,
  base,
  pathname,
  expanded,
}: {
  item: ProjectNavItem
  base: string
  pathname: string
  expanded: boolean
}) {
  const rowContent = (
    <>
      <img src={item.icon} alt="" width={20} height={20} className="wm-project-rail-icon" aria-hidden />
      {expanded ? (
        <ModusWcTypography
          hierarchy="p"
          size="sm"
          customClass="wm-project-rail-label !m-0"
          label={item.label}
        />
      ) : null}
      {expanded && item.endChevron ? (
        <img
          src={iconExpandMore}
          alt=""
          width={20}
          height={20}
          className="wm-project-rail-chevron"
          aria-hidden
        />
      ) : null}
    </>
  )

  const tooltip = expanded ? undefined : item.label

  if (item.disabled) {
    return (
      <button
        type="button"
        className="wm-project-rail-item"
        disabled
        aria-disabled="true"
        title={tooltip}
        aria-label={tooltip ?? item.label}
      >
        {rowContent}
      </button>
    )
  }

  if (item.to) {
    return (
      <NavLink
        to={item.to}
        className={({ isActive }) =>
          `wm-project-rail-item${isActive ? ' wm-project-rail-item--active' : ''}`
        }
        end={item.to === '/projects'}
        title={tooltip}
        aria-label={expanded ? undefined : item.label}
      >
        {rowContent}
      </NavLink>
    )
  }

  const to = `${base}/${item.match}`
  const active = item.match ? isPrimaryActive(item.match, pathname, base) : false

  return (
    <NavLink
      to={to}
      className={`wm-project-rail-item${active ? ' wm-project-rail-item--active' : ''}`}
      aria-current={active ? 'page' : undefined}
      title={tooltip}
      aria-label={expanded ? undefined : item.label}
    >
      {rowContent}
    </NavLink>
  )
}

function DashboardNavGroup({
  base,
  pathname,
  railExpanded,
}: {
  base: string
  pathname: string
  railExpanded: boolean
}) {
  const navigate = useNavigate()
  const inDashboard = isDashboardSection(pathname, base)
  const [subnavOpen, setSubnavOpen] = useState(inDashboard)

  useEffect(() => {
    if (inDashboard) setSubnavOpen(true)
  }, [inDashboard])

  const onDashboardToggle = () => {
    const next = !subnavOpen
    setSubnavOpen(next)
    if (next && !inDashboard) {
      navigate(`${base}/dashboard/analytics`)
    }
  }

  const parentActive = inDashboard

  if (!railExpanded) {
    return (
      <NavLink
        to={`${base}/dashboard/analytics`}
        className={`wm-project-rail-item${parentActive ? ' wm-project-rail-item--active' : ''}`}
        aria-current={parentActive ? 'page' : undefined}
        title="Dashboard"
        aria-label="Dashboard"
      >
        <img src={iconDashboard} alt="" width={20} height={20} className="wm-project-rail-icon" aria-hidden />
      </NavLink>
    )
  }

  return (
    <div className="wm-project-rail-dashboard-group">
      <button
        type="button"
        className={`wm-project-rail-item w-full${parentActive ? ' wm-project-rail-item--active' : ''}`}
        aria-expanded={subnavOpen}
        aria-controls="wm-project-rail-dashboard-sublist"
        onClick={onDashboardToggle}
      >
        <img src={iconDashboard} alt="" width={20} height={20} className="wm-project-rail-icon" aria-hidden />
        <ModusWcTypography
          hierarchy="p"
          size="sm"
          customClass="wm-project-rail-label !m-0"
          label="Dashboard"
        />
        <img
          src={iconExpandMore}
          alt=""
          width={20}
          height={20}
          className={`wm-project-rail-chevron${subnavOpen ? ' wm-project-rail-chevron--open' : ''}`}
          aria-hidden
        />
      </button>
      {subnavOpen ? (
        <div id="wm-project-rail-dashboard-sublist" className="wm-project-rail-sublist" role="group" aria-label="Dashboard">
          {DASHBOARD_CHILDREN.map((child) => {
            const to = `${base}/dashboard/${child.segment}`
            const active = pathname === to || pathname.startsWith(`${to}/`)
            return (
              <NavLink
                key={child.id}
                to={to}
                className={`wm-project-rail-subitem${active ? ' wm-project-rail-subitem--active' : ''}`}
                aria-current={active ? 'page' : undefined}
              >
                <ModusWcTypography
                  hierarchy="p"
                  size="sm"
                  customClass="wm-project-rail-label !m-0"
                  label={child.label}
                />
              </NavLink>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}

type ProjectSideNavProps = {
  expanded?: boolean
}

export function ProjectSideNav({ expanded = true }: ProjectSideNavProps) {
  const { projectId = 'kettlewell' } = useParams()
  const project = projectById(projectId)
  const location = useLocation()
  const base = `/p/${projectId}`

  return (
    <nav
      className={`wm-project-rail${expanded ? '' : ' wm-project-rail--collapsed'}`}
      aria-label="Project navigation"
      data-expanded={expanded}
    >
      <div className="wm-project-rail-hero">
        <img
          src={projectThumb}
          alt=""
          className="wm-project-rail-hero-img"
          width={256}
          height={93}
          decoding="async"
        />
        {expanded ? (
          <ModusWcTypography
            hierarchy="p"
            size="lg"
            weight="semibold"
            customClass="wm-project-rail-hero-title !m-0"
            label={project?.name ?? 'Project'}
          />
        ) : null}
      </div>

      <div className="wm-project-rail-main">
        <ProjectNavRow
          item={{ id: 'map', label: 'Map', icon: iconMap, match: 'map' }}
          base={base}
          pathname={location.pathname}
          expanded={expanded}
        />
        <DashboardNavGroup base={base} pathname={location.pathname} railExpanded={expanded} />
        {PRIMARY_ITEMS.filter((item) => item.id !== 'map').map((item) => (
          <ProjectNavRow
            key={item.id}
            item={item}
            base={base}
            pathname={location.pathname}
            expanded={expanded}
          />
        ))}
        <div className="wm-project-rail-divider" role="separator" />
        {SECONDARY_ITEMS.map((item) => (
          <ProjectNavRow
            key={item.id}
            item={item}
            base={base}
            pathname={location.pathname}
            expanded={expanded}
          />
        ))}
      </div>

      {expanded ? (
        <footer className="wm-project-rail-footer">
          <img
            src={trimbleLogo}
            alt="Trimble"
            width={116}
            height={26}
            className="wm-project-rail-logo"
          />
          <div className="wm-project-rail-legal">
            <span>Privacy</span>
            <span className="wm-project-rail-legal-divider" aria-hidden />
            <span>Terms of Use</span>
          </div>
          <ModusWcTypography
            hierarchy="p"
            size="xs"
            customClass="wm-project-rail-footer-copy !m-0"
            label="© Copyright 2026, Trimble Inc."
          />
        </footer>
      ) : null}
    </nav>
  )
}