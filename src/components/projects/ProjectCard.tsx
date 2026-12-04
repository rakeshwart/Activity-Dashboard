import { useNavigate } from 'react-router-dom'
import {
  ModusWcButton,
  ModusWcCard,
  ModusWcIcon,
  ModusWcTypography,
} from '@trimble-oss/moduswebcomponents-react'
import projectThumb from '../../assets/wm/project-card-thumb.png'
import type { Project } from '../../data/projects'

type ProjectCardProps = {
  project: Project
}

export function ProjectCard({ project }: ProjectCardProps) {
  const navigate = useNavigate()

  return (
    <div className="wm-project-card-host">
      <ModusWcCard bordered padding="compact" customClass="wm-project-card">
        <button
          type="button"
          className="flex w-full cursor-pointer flex-col border-0 bg-transparent p-0 text-left"
          onClick={() => navigate(`/p/${project.id}/map`)}
        >
          <img
            src={projectThumb}
            alt=""
            className="wm-project-card-thumb"
            width={296}
            height={178}
            decoding="async"
          />
        </button>
        <div className="wm-project-card-footer">
          <button
            type="button"
            className="wm-project-card-text min-w-0 flex-1 cursor-pointer border-0 bg-transparent p-0 text-left"
            onClick={() => navigate(`/p/${project.id}/map`)}
          >
            <ModusWcTypography
              hierarchy="p"
              size="sm"
              weight="semibold"
              customClass="!m-0 truncate text-[var(--wm-project-title)]"
              label={project.name}
            />
            <ModusWcTypography
              hierarchy="p"
              size="sm"
              weight="semibold"
              customClass="!m-0 truncate text-[var(--wm-account-link)]"
              label={project.org}
            />
          </button>
          <ModusWcButton
            variant="borderless"
            color="tertiary"
            shape="square"
            size="sm"
            aria-label={`More options for ${project.name}`}
            disabled
          >
            <ModusWcIcon name="more_vertical" size="xs" decorative />
          </ModusWcButton>
        </div>
      </ModusWcCard>
    </div>
  )
}