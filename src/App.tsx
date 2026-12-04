import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ProjectProvider } from './context/ProjectContext'
import { DashboardPage } from './pages/DashboardPage'
import { TemplatesPage } from './pages/TemplatesPage'
import { ProjectMapPage } from './pages/ProjectMapPage'
import { ProjectsPage } from './pages/ProjectsPage'
import { TemplatePreviewPage } from './pages/TemplatePreviewPage'
import { ViewerPage } from './pages/ViewerPage'
import { AccountsShellLayout } from './shell/AccountsShellLayout'
import { ProjectLayout } from './shell/ProjectLayout'

export default function App() {
  return (
    <ProjectProvider>
      <BrowserRouter
        basename={
          import.meta.env.BASE_URL === '/'
            ? undefined
            : import.meta.env.BASE_URL.replace(/\/$/, '')
        }
      >
        <Routes>
          <Route path="/" element={<Navigate to="/projects" replace />} />
          <Route element={<AccountsShellLayout />}>
            <Route path="/projects" element={<ProjectsPage />} />
          </Route>
          <Route path="/p/:projectId" element={<ProjectLayout />}>
            <Route index element={<Navigate to="map" replace />} />
            <Route path="map" element={<ProjectMapPage />} />
            <Route path="dashboard" element={<Navigate to="analytics" replace />} />
            <Route path="dashboard/analytics" element={<DashboardPage />} />
            <Route path="dashboard/templates" element={<TemplatesPage />} />
            <Route path="viewer" element={<ViewerPage />} />
            <Route path="activities/:activityId/template" element={<TemplatePreviewPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ProjectProvider>
  )
}