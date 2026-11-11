import {
  EpButton,
  EpCommand,
  EpCommandContext,
  EpCommandDialog,
  EpCommandDialogProps,
  EpInput,
} from '@ericpitcock/epicenter-components-react'
import { Add01 } from '@ericpitcock/epicenter-icons-react/Add01.jsx'
import { ChefHat } from '@ericpitcock/epicenter-icons-react/ChefHat.jsx'
import { ComputerSettings } from '@ericpitcock/epicenter-icons-react/ComputerSettings.jsx'
import { Home01 } from '@ericpitcock/epicenter-icons-react/Home01.jsx'
import { LeftToRightListBullet } from '@ericpitcock/epicenter-icons-react/LeftToRightListBullet.jsx'
import { Link01 } from '@ericpitcock/epicenter-icons-react/Link01.jsx'
import { Moon02 } from '@ericpitcock/epicenter-icons-react/Moon02.jsx'
import { PaintBrush01 } from '@ericpitcock/epicenter-icons-react/PaintBrush01.jsx'
import { Search01 } from '@ericpitcock/epicenter-icons-react/Search01.jsx'
import { Settings01 } from '@ericpitcock/epicenter-icons-react/Settings01.jsx'
import { Star } from '@ericpitcock/epicenter-icons-react/Star.jsx'
import { Sun01 } from '@ericpitcock/epicenter-icons-react/Sun01.jsx'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { CSSProperties, ReactNode, useEffect, useRef, useState } from 'react'
import { action } from 'storybook/actions'
import { fn } from 'storybook/test'

import {
  demoGroups,
  dialogTransitionRule,
  dialogTransitions,
  fakeSearch,
  scopes,
  startsWithFilter,
} from '../../../../storybook-shared/command-demo.js'
import { centeredBg } from '../../../storybook/helpers/decorators'

const icons = {
  add: <Add01 />,
  computer: <ComputerSettings />,
  home: <Home01 />,
  link: <Link01 />,
  list: <LeftToRightListBullet />,
  moon: <Moon02 />,
  paint: <PaintBrush01 />,
  search: <Search01 />,
  settings: <Settings01 />,
  star: <Star />,
  sun: <Sun01 />,
}

// Item actions report to the Actions panel.
const groups = demoGroups(icons, action('item action'))

const starStyle = {
  '--ep-icon-width': '1.4rem',
  '--ep-icon-height': '1.4rem',
  fill: 'currentColor',
} as CSSProperties

const behavior = { category: 'Behavior' }
const content = { category: 'Content' }
const events = { category: 'Events' }

// `transition` is story only: it styles the dialog rather than being a prop.
type StoryArgs = EpCommandDialogProps & { transition?: string }

const meta: Meta<StoryArgs> = {
  title: 'Components/Command',
  component: EpCommandDialog,
  subcomponents: { EpCommand },
  decorators: [centeredBg],
  parameters: {
    docs: { story: { inline: false, iframeHeight: 600 } },
  },
  argTypes: {
    placeholder: { control: 'text', table: content },
    emptyText: { control: 'text', table: content },
    label: {
      control: 'text',
      description: 'Accessible name for the dialog, input and list',
      table: content,
    },
    scopes: {
      control: 'object',
      description: 'Footer chips (Tab) and prefixes; [] for global search only',
      table: content,
    },
    recents: {
      control: 'object',
      description: 'Remove to turn recents off',
      table: content,
    },
    hotkey: {
      control: 'text',
      description: 'Toggles the dialog from anywhere; empty turns it off',
      table: behavior,
    },
    // Story only: not a prop. Sets the `--ep-command-dialog-*` start values.
    transition: {
      control: 'radio',
      options: Object.keys(dialogTransitions),
      description:
        'How the panel opens. Story only: sets the `--ep-command-dialog-*` start values',
      table: behavior,
    },
    backdropClose: { control: 'boolean', table: behavior },
    minQueryLength: { control: { type: 'number', min: 1 }, table: behavior },
    shouldFilter: { control: 'boolean', table: behavior },
    filter: {
      control: 'select',
      options: ['built-in fuzzy', 'starts with'],
      mapping: { 'built-in fuzzy': undefined, 'starts with': startsWithFilter },
      table: behavior,
    },
    search: {
      control: 'select',
      options: ['fake server', 'none'],
      mapping: { 'fake server': fakeSearch, none: undefined },
      description: 'Try “grace” or “al”: people come from a 400 ms server',
      table: behavior,
    },
    searchDebounce: { control: { type: 'number', min: 0 }, table: behavior },
    navigate: {
      control: 'select',
      options: ['router', 'log'],
      mapping: { router: undefined, log: action('navigate') },
      table: behavior,
    },
    onSelect: { table: events },
    onClose: { table: events },
    onPageChange: { table: events },
    onViewChange: { table: events },
    // Driven by the story itself.
    open: { table: { disable: true } },
    defaultOpen: { table: { disable: true } },
    onOpenChange: { table: { disable: true } },
  },
  // Select controls send their option label; `mapping` turns it into the value.
  args: {
    placeholder: 'Type a command or search…',
    emptyText: 'No results',
    label: 'Command palette',
    scopes,
    recents: { storageKey: 'ep-command-story-recents', limit: 4, label: 'Recent' },
    hotkey: 'mod+k',
    transition: 'Spring',
    backdropClose: true,
    minQueryLength: 1,
    shouldFilter: true,
    filter: 'built-in fuzzy',
    search: 'fake server',
    searchDebounce: 200,
    navigate: 'router',
    onSelect: fn(),
    onClose: fn(),
    onPageChange: fn(),
    onViewChange: fn(),
  } as Record<string, unknown>,
}

export default meta
type Story = StoryObj<StoryArgs>

// A custom view sets its footer action once, when it mounts.
const SaveView = ({ ctx, label, children, value, onReset }: {
  children: ReactNode
  ctx: EpCommandContext
  label: string
  onReset: () => void
  value: string
}) => {
  const valueRef = useRef(value)
  valueRef.current = value

  useEffect(() => {
    ctx.setAction({
      label,
      run: () => {
        action(label)(valueRef.current)
        onReset()
        ctx.close()
      },
    })
  }, [ctx, label, onReset])

  return <>{children}</>
}

export const Command: Story = {
  render: function Render({ transition = '', ...args }) {
    const [open, setOpen] = useState(false)
    const [recipe, setRecipe] = useState('')
    const [url, setUrl] = useState('')
    const resetRecipe = useRef(() => setRecipe('')).current
    const resetUrl = useRef(() => setUrl('')).current

    return (
      <>
        <style>{dialogTransitionRule(transition)}</style>
        <EpButton onClick={() => setOpen(true)}>Open command palette</EpButton>
        <EpCommandDialog
          {...args}
          open={open}
          onOpenChange={setOpen}
          groups={groups}
          inputIcon={<Search01 />}
          brand={<ChefHat />}
          renderItemTrailing={item =>
            (item.data as { favorite?: boolean } | undefined)?.favorite
              ? <Star style={starStyle} />
              : null}
          renderView={(key, ctx) => key === 'add-recipe'
            ? (
              <SaveView
                ctx={ctx}
                label="Format recipe"
                value={recipe}
                onReset={resetRecipe}
              >
                <textarea
                  value={recipe}
                  rows={8}
                  placeholder="Paste a recipe…"
                  style={{
                    width: '100%',
                    font: 'inherit',
                    background: 'transparent',
                    color: 'inherit',
                  }}
                  onChange={event => setRecipe(event.target.value)}
                />
              </SaveView>
            )
            : (
              <SaveView
                ctx={ctx}
                label="Save link"
                value={url}
                onReset={resetUrl}
              >
                <EpInput
                  label="Link"
                  placeholder="https://"
                  value={url}
                  onChange={setUrl}
                />
              </SaveView>
            )}
        />
      </>
    )
  },
}
