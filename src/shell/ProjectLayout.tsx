import { useCallback, useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { AppHeader } from './AppHeader'
import { ProjectSideNav } from './ProjectSideNav'

const SIDE_NAV_EXPANDED_MQ = '(min-width: 1280px)'

function isViewerPath(pathname: string): boolean {
  return /\/viewer(?:[\/?]|$)/.test(pathname)
}

function readDefaultSideNavExpanded(): boolean {
  if (typeof window === 'undefined') return true
  return window.matchMedia(SIDE_NAV_EXPANDED_MQ).matches
}

export function ProjectLayout() {
  const { pathname } = useLocation()
  const inViewer = isViewerPath(pathname)
  const [sideNavOpen, setSideNavOpen] = useState(!inViewer)
  const [sideNavExpanded, setSideNavExpanded] = useState(readDefaultSideNavExpanded)

  useEffect(() => {
    setSideNavOpen(!inViewer)
  }, [inViewer])

  useEffect(() => {
    const mq = window.matchMedia(SIDE_NAV_EXPANDED_MQ)
    const onChange = () => setSideNavExpanded(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const onMainMenuClick = useCallback(() => {
    if (inViewer) {
      setSideNavOpen((open) => !open)
      return
    }
    setSideNavExpanded((expanded) => !expanded)
  }, [inViewer])

  const showSideNav = !inViewer || sideNavOpen
  const mainMenuExpanded = inViewer ? sideNavOpen : sideNavExpanded

  return (
    <div className="app-viewport">
      <AppHeader
        showProjectPicker
        onMainMenuClick={onMainMenuClick}
        mainMenuExpanded={mainMenuExpanded}
      />
      <div className="app-body-row min-h-0 flex-1">
        {showSideNav ? <ProjectSideNav expanded={sideNavExpanded} /> : null}
        <div className="app-main-column">
          <Outlet />
        </div>
      </div>
    </div>
  )
}