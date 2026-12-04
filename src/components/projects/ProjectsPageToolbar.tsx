import { ModusWcButton, ModusWcIcon } from '@trimble-oss/moduswebcomponents-react'
import createPlusIcon from '../../assets/wm/create-plus-icon.svg'
import mapViewPinIcon from '../../assets/wm/map-view-pin-icon.svg'

export function ProjectsPageToolbar() {
  return (
    <div className="wm-projects-toolbar" role="group" aria-label="Project list actions">
      <ModusWcButton
        variant="borderless"
        color="tertiary"
        shape="square"
        size="sm"
        aria-label="Map view"
        disabled
      >
        <img
          src={mapViewPinIcon}
          alt=""
          width={24}
          height={24}
          className="wm-toolbar-icon"
          aria-hidden
        />
      </ModusWcButton>
      <ModusWcButton
        variant="borderless"
        color="tertiary"
        shape="square"
        size="sm"
        aria-label="List view"
        disabled
      >
        <ModusWcIcon name="list" size="xs" decorative />
      </ModusWcButton>
      <div className="wm-toolbar-icon-selected-wrap">
        <ModusWcButton
          variant="borderless"
          color="tertiary"
          shape="square"
          size="sm"
          aria-label="Grid view"
          aria-pressed="true"
        >
          <ModusWcIcon name="dashboard" size="xs" decorative />
        </ModusWcButton>
      </div>
      <ModusWcButton
        variant="borderless"
        color="tertiary"
        shape="square"
        size="sm"
        aria-label="Filter"
        disabled
      >
        <ModusWcIcon name="filter" size="xs" decorative />
      </ModusWcButton>
      <ModusWcButton
        variant="borderless"
        color="tertiary"
        shape="square"
        size="sm"
        aria-label="Export"
        disabled
      >
        <ModusWcIcon name="export" size="xs" decorative />
      </ModusWcButton>
      <div className="wm-create-button-wrap">
        <ModusWcButton variant="filled" color="primary" size="sm">
          <img
            src={createPlusIcon}
            alt=""
            width={24}
            height={24}
            className="wm-create-button-icon"
            aria-hidden
          />
          Create
        </ModusWcButton>
      </div>
    </div>
  )
}