import {
  EpBadge,
  EpButton,
  EpCheckbox,
  EpDialog,
  EpDropdown,
  EpDropdownContent,
  EpDropdownTrigger,
  EpInput,
  EpMenu,
  EpSelect,
  EpTable,
  EpToggle,
} from '@ericpitcock/epicenter-components-react'
import { type CSSProperties, useEffect, useState } from 'react'

import { labelLayers } from '../../../storybook-shared/layering.js'

const options = ['Daily', 'Weekly', 'Monthly'].map(label => ({ label, value: label }))

const columns = [
  { key: 'name', label: 'Name' },
  { key: 'plan', label: 'Plan' },
]
const data = ['Ada', 'Grace', 'Linus', 'Margaret'].map((name, id) => ({ id, name, plan: 'Free' }))

const layerBg = (color: string) => ({ '--layer-bg': color }) as CSSProperties

const LayeringSample = ({ id, title }: { id: string, title: string }) => {
  const [text, setText] = useState('')
  const [choice, setChoice] = useState<string | number>('')
  const [checked, setChecked] = useState(false)
  const [toggled, setToggled] = useState(false)

  return (
    <div className="layering__sample">
      <h3>{title}</h3>
      <p data-layer-label />
      <div className="layering__fields">
        <EpInput
          inputId={`${id}-input`}
          value={text}
          onChange={setText}
          placeholder="Name"
          aria-label="Name"
        />
        <EpSelect
          selectId={`${id}-select`}
          value={choice}
          onChange={setChoice}
          options={options}
          placeholder="Frequency"
          aria-label="Frequency"
        />
      </div>
      <div className="layering__row">
        <EpCheckbox
          id={`${id}-checkbox`}
          name="notify"
          value="notify"
          label="Notify me"
          checked={checked}
          onChange={event => setChecked(event.target.checked)}
        />
        <EpToggle label="Active" isActive={toggled} onToggle={() => setToggled(!toggled)} />
      </div>
      <div className="layering__row">
        <EpButton>Default</EpButton>
        <EpButton className="ep-button-var--secondary">Secondary</EpButton>
        <EpButton className="ep-button-var--primary">Primary</EpButton>
        <EpBadge label="Draft" />
      </div>
    </div>
  )
}

export const LayeringStory = ({ customColor }: { customColor: string }) => {
  const [dialogOpen, setDialogOpen] = useState(false)

  // Text follows the mode, so the color goes dark with it.
  const custom = `light-dark(${customColor}, oklch(from ${customColor} 0.35 c h))`

  // The dialog renders outside this tree, so labels are looked up from <body>.
  useEffect(() => labelLayers(document.body), [])

  return (
    <div className="layering" data-layer>
      <LayeringSample id="page" title="Page" />

      <div className="layering__columns">
        <div className="ep-layer layering__box" data-layer>
          <LayeringSample id="panel" title="Panel" />
          <EpTable columns={columns} data={data} className="ep-table--striped" />
        </div>
        <div className="ep-menu layering__panel" data-layer>
          <LayeringSample id="floating" title="Floating panel" />
        </div>
      </div>

      <div className="ep-layer layering__box" data-layer>
        <LayeringSample id="nested-1" title="Nested, 1 deep" />
        <div className="ep-layer layering__box" data-layer>
          <LayeringSample id="nested-2" title="Nested, 2 deep" />
          <div className="ep-layer layering__box" data-layer>
            <LayeringSample id="nested-3" title="Nested, 3 deep" />
          </div>
        </div>
      </div>

      <div className="layering__columns">
        <div className="ep-layer layering__box" style={layerBg(custom)} data-layer>
          <LayeringSample id="custom" title="Any color" />
          <div className="ep-layer layering__box" data-layer>
            <LayeringSample id="custom-nested" title="Nested in any color" />
          </div>
        </div>
        <div className="ep-layer layering__box" style={layerBg('light-dark(white, black)')} data-layer>
          <LayeringSample id="white" title="Set to white, or black in dark mode" />
        </div>
      </div>

      <div className="layering__row">
        <EpDropdown autoFocus={false}>
          <EpDropdownTrigger>
            <EpButton>Open dropdown</EpButton>
          </EpDropdownTrigger>
          <EpDropdownContent>
            <EpMenu>
              <div className="layering__panel">
                <LayeringSample id="dropdown" title="Dropdown" />
              </div>
            </EpMenu>
          </EpDropdownContent>
        </EpDropdown>
        <EpButton onClick={() => setDialogOpen(true)}>Open dialog</EpButton>
      </div>

      <EpDialog
        visible={dialogOpen}
        onClose={() => setDialogOpen(false)}
        header={<h2>Dialog</h2>}
        data-layer
      >
        <LayeringSample id="dialog" title="Controls in a dialog" />
      </EpDialog>
    </div>
  )
}
