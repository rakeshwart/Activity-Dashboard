import { NavLink } from 'react-router-dom'
import {
  ModusWcIcon,
  ModusWcTypography,
} from '@trimble-oss/moduswebcomponents-react'

export function AccountsSideNav() {
  return (
    <aside className="wm-account-rail" aria-label="Account navigation">
      <nav className="wm-account-rail-main" aria-label="Primary">
        <NavLink
          to="/projects"
          end
          className={({ isActive }) =>
            `wm-account-rail-item${isActive ? ' wm-account-rail-item--active' : ''}`
          }
        >
          <ModusWcIcon name="folder_project" size="sm" decorative />
          <ModusWcTypography
            hierarchy="p"
            size="md"
            customClass="!m-0 text-(--modus-wc-color-white)"
            label="My Projects"
          />
        </NavLink>
        <button type="button" className="wm-account-rail-item" disabled aria-disabled="true">
          <ModusWcIcon name="user_profile" size="sm" decorative />
          <ModusWcTypography
            hierarchy="p"
            size="md"
            customClass="!m-0 text-(--modus-wc-color-white)"
            label="My Accounts"
          />
        </button>
      </nav>
      <footer className="wm-account-rail-footer">
        <ModusWcTypography
          hierarchy="p"
          size="xs"
          weight="semibold"
          customClass="!m-0 text-(--modus-wc-color-white)"
          label="TRIMBLE"
        />
        <div className="wm-account-rail-legal text-(--modus-wc-color-white)">
          <span>Privacy</span>
          <span className="wm-account-rail-legal-divider" aria-hidden />
          <span>Terms of Use</span>
        </div>
        <ModusWcTypography
          hierarchy="p"
          size="xs"
          customClass="!m-0 text-(--modus-wc-color-white)"
          label="© Copyright 2026, Trimble Inc."
        />
      </footer>
    </aside>
  )
}