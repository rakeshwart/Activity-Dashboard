import { Outlet } from 'react-router-dom'
import { AccountsSideNav } from './AccountsSideNav'
import { AppHeader } from './AppHeader'

export function AccountsShellLayout() {
  return (
    <div className="wm-shell">
      <AppHeader showProjectPicker headerProjectId="kettlewell" />
      <div className="wm-shell-body">
        <AccountsSideNav />
        <main id="main-content" className="wm-main-column">
          <div className="mx-auto min-h-0 w-full min-w-0 max-w-[1664px] px-4 sm:px-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}