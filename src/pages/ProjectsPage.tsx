import { ProjectCard } from '../components/projects/ProjectCard'
import { ProjectsPageToolbar } from '../components/projects/ProjectsPageToolbar'
import { PROJECTS } from '../data/projects'

export function ProjectsPage() {
  return (
    <>
      <div className="wm-projects-header-row">
        <div className="wm-projects-title-search">
          <h1 className="wm-projects-page-title">MY PROJECTS</h1>
        </div>
        <ProjectsPageToolbar />
      </div>
      <div className="wm-project-grid">
        {PROJECTS.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </>
  )
}