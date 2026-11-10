import {
  EpButton,
  EpCommand,
  EpCommandContext,
  EpCommandDialog,
  EpCommandHandle,
  EpInput,
  EpKbd,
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
import { CSSProperties, ReactNode, useEffect, useMemo, useRef, useState } from 'react'

import {
  basicGroups,
  fakeSearch,
  largeGroups,
  nestedGroups,
  recipeItems,
  scopes,
  sousChefGroups,
} from '../../../../storybook-shared/command-demo.js'
import { paddedBg } from '../../../storybook/helpers/decorators'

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

const subtle = { color: 'var(--text-color--subtle)' }

// Every story shows what the last selection did, under the palette.
const useLog = () => {
  const [last, setLast] = useState('Nothing yet')
  return { last, log: setLast }
}

const Log = ({ last }: { last: string }) => (
  <p style={{ ...subtle, marginTop: 'var(--space--5)' }}>Last action: {last}</p>
)

const Note = ({ children }: { children: ReactNode }) => (
  <p style={{ ...subtle, marginBottom: 'var(--space--4)' }}>{children}</p>
)

const meta: Meta<typeof EpCommand> = {
  title: 'Components/Command',
  component: EpCommand,
  decorators: [paddedBg],
  argTypes: {
    placeholder: { control: 'text' },
    emptyText: { control: 'text' },
    minQueryLength: { control: { type: 'number', min: 1 } },
    shouldFilter: { control: 'boolean' },
  },
  args: {
    placeholder: 'Type a command or search…',
    emptyText: 'No results',
    minQueryLength: 1,
    shouldFilter: true,
  },
}

export default meta
type Story = StoryObj<typeof EpCommand>

export const Inline: Story = {
  render: function Render(args) {
    const { last, log } = useLog()
    const groups = useMemo(() => basicGroups(icons, log), [log])
    return (
      <>
        <EpCommand
          {...args}
          groups={groups}
          onSelect={item => log(`Selected “${item.label}”`)}
        />
        <Log last={last} />
      </>
    )
  },
}

export const Dialog: Story = {
  render: function Render(args) {
    const { last, log } = useLog()
    const [open, setOpen] = useState(false)
    const groups = useMemo(
      () => [...basicGroups(icons, log), ...nestedGroups(icons, log)],
      [log],
    )
    return (
      <>
        <EpButton onClick={() => setOpen(true)}>Open command palette</EpButton>
        <p style={{ ...subtle, marginTop: 'var(--space--3)' }}>
          Or press <EpKbd keys={['mod', 'k']} /> anywhere.
        </p>
        <EpCommandDialog
          {...args}
          open={open}
          onOpenChange={setOpen}
          groups={groups}
          inputIcon={<Search01 />}
        />
        <Log last={last} />
      </>
    )
  },
}

export const Scopes: Story = {
  render: function Render(args) {
    const { last, log } = useLog()
    const groups = useMemo(() => sousChefGroups(icons, log), [log])
    const [query, setQuery] = useState('')
    const [scope, setScope] = useState<string | null>(null)
    return (
      <>
        <Note>
          Type to search everything, then press Tab to cycle the chips. Or
          start with <code>#</code> for recipes, <code>@</code> for links,
          {' '}<code>&gt;</code> for commands. Backspace on an empty query leaves
          the scope.
        </Note>
        <EpCommand
          {...args}
          groups={groups}
          scopes={scopes}
          query={query}
          onQueryChange={setQuery}
          scope={scope}
          onScopeChange={setScope}
        />
        <p style={{ ...subtle, marginTop: 'var(--space--5)' }}>
          query: “{query}” · scope: {scope ?? 'none'}
        </p>
        <Log last={last} />
      </>
    )
  },
}

export const NestedPages: Story = {
  render: function Render(args) {
    const { last, log } = useLog()
    const groups = useMemo(() => nestedGroups(icons, log), [log])
    return (
      <>
        <EpCommand {...args} groups={groups} />
        <Log last={last} />
      </>
    )
  },
}

export const AsyncSearch: Story = {
  render: function Render(args) {
    const { last, log } = useLog()
    const groups = useMemo(() => basicGroups(icons, log), [log])
    return (
      <>
        <Note>
          Local commands filter instantly; people come from a fake 400 ms
          server. Try “grace” or “al”. Type fast: only the latest response
          lands.
        </Note>
        <EpCommand
          {...args}
          groups={groups}
          search={fakeSearch}
          onSelect={item => log(`Selected “${item.label}”`)}
        />
        <Log last={last} />
      </>
    )
  },
}

export const SearchOnlyGroup: Story = {
  args: { placeholder: 'Search 5,000 recipes…' },
  render: function Render(args) {
    const { last, log } = useLog()
    const groups = useMemo(() => largeGroups(), [])
    return (
      <>
        <EpCommand
          {...args}
          groups={groups}
          onSelect={item => log(`Selected “${item.label}”`)}
        />
        <Log last={last} />
      </>
    )
  },
}

// A custom view sets its footer action once, when it mounts.
const SaveForm = ({
  ctx,
  label,
  onSave,
}: {
  ctx: EpCommandContext
  label: string
  onSave: (value: string) => void
}) => {
  const [value, setValue] = useState('')
  const valueRef = useRef(value)
  valueRef.current = value

  useEffect(() => {
    ctx.setAction({
      label: 'Save',
      run: () => {
        onSave(valueRef.current)
        ctx.close()
      },
    })
  }, [ctx, onSave])

  return (
    <div style={{ display: 'grid', gap: 'var(--space--3)' }}>
      <EpInput label={label} value={value} onChange={setValue} />
      <p style={subtle}>⌘↵ or the footer button saves. Esc goes back.</p>
    </div>
  )
}

export const CustomView: Story = {
  render: function Render(args) {
    const { last, log } = useLog()
    const groups = useMemo(() => [
      {
        id: 'actions',
        items: [
          {
            id: 'add-link',
            label: 'Add link',
            icon: icons.link,
            view: 'add-link',
            viewCompact: true,
          },
          {
            id: 'rename',
            label: 'Rename project',
            icon: icons.settings,
            view: 'rename',
            viewTitle: 'Rename “Epicenter”',
            viewCompact: true,
          },
        ],
      },
    ], [])
    return (
      <>
        <EpCommand
          {...args}
          groups={groups}
          renderView={(key, ctx) => key === 'add-link'
            ? <SaveForm ctx={ctx} label="URL" onSave={v => log(`Added link: ${v || '(empty)'}`)} />
            : <SaveForm ctx={ctx} label="Name" onSave={v => log(`Renamed: ${v || '(empty)'}`)} />}
        />
        <Log last={last} />
      </>
    )
  },
}

export const Recents: Story = {
  render: function Render(args) {
    const { last, log } = useLog()
    const command = useRef<EpCommandHandle>(null)
    const groups = useMemo(() => [
      {
        id: 'recipes',
        label: 'Recipes',
        items: recipeItems().map(item => ({
          ...item,
          to: undefined,
          onSelect: () => log(`Opened ${item.label}`),
          closeOnSelect: false,
        })),
      },
    ], [log])
    return (
      <>
        <Note>Choose a few recipes; they appear under Recent, and survive a reload.</Note>
        <EpCommand
          {...args}
          ref={command}
          groups={groups}
          recents={{ storageKey: 'ep-command-story-recents', limit: 4 }}
        />
        <div style={{ marginTop: 'var(--space--4)' }}>
          <EpButton onClick={() => command.current?.clearRecents()}>Clear recents</EpButton>
        </div>
        <Log last={last} />
      </>
    )
  },
}

const ModeForm = ({ ctx, actionLabel, children }: {
  ctx: EpCommandContext
  actionLabel: string
  children: ReactNode
}) => {
  useEffect(() => {
    ctx.setAction({ label: actionLabel, run: () => ctx.close() })
  }, [ctx, actionLabel])
  return <>{children}</>
}

export const SousChef: Story = {
  args: { placeholder: 'Search…', minQueryLength: 2 },
  render: function Render(args) {
    const { last, log } = useLog()
    const groups = useMemo(() => sousChefGroups(icons, log), [log])
    const [pasted, setPasted] = useState('')
    const [url, setUrl] = useState('')
    return (
      <>
        <EpCommand
          {...args}
          groups={groups}
          scopes={scopes}
          brand={<ChefHat />}
          onSelect={item => log(item.label)}
          renderItemTrailing={item => (item.data as { favorite?: boolean } | undefined)?.favorite
            ? <Star style={{ '--ep-icon-size': '1.4rem', fill: 'currentColor' } as CSSProperties} />
            : null}
          renderView={(key, ctx) => key === 'add-recipe'
            ? (
              <ModeForm ctx={ctx} actionLabel="Format recipe">
                <textarea
                  value={pasted}
                  rows={8}
                  placeholder="Paste a recipe…"
                  style={{ width: '100%', font: 'inherit', background: 'transparent', color: 'inherit' }}
                  onChange={event => setPasted(event.target.value)}
                />
              </ModeForm>
            )
            : (
              <ModeForm ctx={ctx} actionLabel="Save link">
                <EpInput label="Link" placeholder="https://" value={url} onChange={setUrl} />
              </ModeForm>
            )}
        />
        <Log last={last} />
      </>
    )
  },
}
