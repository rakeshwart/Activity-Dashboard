import { useNavigate, useParams } from 'react-router-dom'
import {
  ModusWcAvatar,
  ModusWcButton,
  ModusWcDivider,
  ModusWcDropdownMenu,
  ModusWcIcon,
  ModusWcMenuItem,
  ModusWcSelect,
  ModusWcTypography,
} from '@trimble-oss/moduswebcomponents-react'
import { SESSION_USER } from '../data/sessionUser'
import headerIconAppsGrid from '../assets/wm/header-icon-apps-grid.svg'
import headerIconSearch from '../assets/wm/header-icon-search.svg'
import headerIconHelp from '../assets/wm/header-icon-help.svg'
import headerTrimbleAi from '../assets/wm/header-trimble-ai.png'
import headerUserRt from '../assets/wm/header-user-rt.svg'
import wmLogo from '../assets/wm/wm-logo-full-color.png'
import { DEFAULT_HEADER_PROJECT_ID, PROJECTS, projectById } from '../data/projects'
import { readInputString } from '../utils/modusFormEvents'

type AppHeaderProps = {
  /** Show project dropdown (default true). */
  showProjectPicker?: boolean
  /** When no `:projectId` in the route (e.g. My Projects), use this for the picker. */
  headerProjectId?: string
  /** 3D Viewer: toggles project side rail visibility. */
  onMainMenuClick?: () => void
  mainMenuExpanded?: boolean
}

export function AppHeader({
  showProjectPicker = true,
  headerProjectId,
  onMainMenuClick,
  mainMenuExpanded,
}: AppHeaderProps) {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const resolvedId = projectId ?? headerProjectId ?? DEFAULT_HEADER_PROJECT_ID
  const current = projectById(resolvedId)

  const options = PROJECTS.map((p) => ({ label: p.name, value: p.id }))

  return (
    <header
      className="app-header flex h-[60px] shrink-0 items-center justify-between border-b border-(--modus-wc-color-base-200) bg-(--modus-wc-color-base-page) px-3"
      role="banner"
    >
      <div className="flex min-w-0 items-center gap-3">
        <ModusWcButton
          variant="borderless"
          color="tertiary"
          shape="square"
          size="md"
          aria-label="Main menu"
          aria-expanded={mainMenuExpanded}
          onButtonClick={() => onMainMenuClick?.()}
        >
          <ModusWcIcon name="menu" size="sm" decorative />
        </ModusWcButton>
        <button
          type="button"
          className="app-header-logo-btn shrink-0 border-0 bg-transparent p-0"
          aria-label="Trimble WorksManager"
          onClick={() => navigate('/projects')}
        >
          <img
            src={wmLogo}
            alt=""
            width={149}
            height={32}
            className="app-header-logo"
            decoding="async"
          />
        </button>
        {showProjectPicker && (
          <>
            <div className="h-10 w-px bg-(--modus-wc-color-base-200)" aria-hidden />
            <ModusWcSelect
              customClass="app-header-project-picker min-w-[220px]"
              size="sm"
              value={current?.id ?? DEFAULT_HEADER_PROJECT_ID}
              options={options}
              onInputChange={(e: CustomEvent) => {
                const id = readInputString(e)
                if (!id) return
                navigate(projectId ? `/p/${id}/dashboard/analytics` : `/p/${id}/map`)
              }}
            />
          </>
        )}
      </div>
      <div className="flex items-center gap-1">
        <ModusWcButton variant="borderless" color="tertiary" shape="square" size="md" aria-label="Search">
          <img
            src={headerIconSearch}
            alt=""
            width={24}
            height={24}
            className="app-header-chrome-icon"
            aria-hidden
          />
        </ModusWcButton>
        <ModusWcButton variant="borderless" color="tertiary" shape="square" size="md" aria-label="Notifications">
          <ModusWcIcon name="notifications" size="sm" decorative />
        </ModusWcButton>
        <ModusWcButton variant="borderless" color="tertiary" shape="square" size="md" aria-label="Trimble AI">
          <img
            src={headerTrimbleAi}
            alt=""
            width={24}
            height={24}
            className="app-header-chrome-icon"
            aria-hidden
          />
        </ModusWcButton>
        <ModusWcButton variant="borderless" color="tertiary" shape="square" size="md" aria-label="Help">
          <img
            src={headerIconHelp}
            alt=""
            width={24}
            height={24}
            className="app-header-chrome-icon"
            aria-hidden
          />
        </ModusWcButton>
        <ModusWcButton variant="borderless" color="tertiary" shape="square" size="md" aria-label="Applications">
          <img
            src={headerIconAppsGrid}
            alt=""
            width={24}
            height={24}
            className="app-header-chrome-icon"
            aria-hidden
          />
        </ModusWcButton>
        <ModusWcDropdownMenu
          buttonAriaLabel="User account menu"
          buttonVariant="borderless"
          buttonColor="tertiary"
          buttonSize="md"
          menuPlacement="bottom-end"
          menuSize="sm"
          menuOffset={8}
          customClass="app-header-user-menu"
        >
          <div slot="button" className="app-header-user-menu-trigger">
            <img
              src={headerUserRt}
              alt=""
              width={40}
              height={40}
              className="app-header-user-avatar"
              aria-hidden
            />
          </div>
          <div slot="menu" className="app-header-user-menu-panel">
            <div className="app-header-user-menu-identity">
              <ModusWcAvatar
                size="lg"
                shape="circle"
                imgSrc={headerUserRt}
                initials={SESSION_USER.initials}
                alt=""
              />
              <div className="app-header-user-menu-text">
                <ModusWcTypography
                  hierarchy="p"
                  size="md"
                  weight="semibold"
                  customClass="!m-0 text-[var(--modus-wc-color-base-content)]"
                  label={SESSION_USER.displayName}
                />
                <ModusWcTypography
                  hierarchy="p"
                  size="sm"
                  weight="normal"
                  customClass="app-header-user-menu-email !m-0 text-[var(--modus-wc-color-base-content-low-contrast)]"
                  label={SESSION_USER.email}
                />
              </div>
            </div>
            <ModusWcDivider customClass="!m-0" />
            <div className="app-header-user-menu-actions">
              <ModusWcMenuItem
                label="Log out"
                value="logout"
                size="sm"
                onItemSelect={() => {
                  navigate('/projects')
                }}
              >
                <ModusWcIcon slot="start-icon" name="sign_out" size="sm" decorative />
              </ModusWcMenuItem>
            </div>
          </div>
        </ModusWcDropdownMenu>
      </div>
    </header>
  )
}