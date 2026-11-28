import { EpAppMenu, EpButton } from '@ericpitcock/epicenter-components-react'
import type { AppMenuItem, EpAppMenuProps } from '@ericpitcock/epicenter-components-react'
import { Beach } from '@ericpitcock/epicenter-icons-react/Beach.jsx'
import { BitcoinCircle } from '@ericpitcock/epicenter-icons-react/BitcoinCircle.jsx'
import { PiggyBank } from '@ericpitcock/epicenter-icons-react/PiggyBank.jsx'
import { Wallet01 } from '@ericpitcock/epicenter-icons-react/Wallet01.jsx'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { type MouseEvent, useEffect, useState } from 'react'

import { paddedBg } from '../../../storybook/helpers/decorators'

// Each app has its own color. Without one, a tile takes the primary color.
const apps = (): AppMenuItem[] => [
  { key: 'payday', label: 'Payday', href: '#payday', icon: <Wallet01 />, accent: 'var(--primary-color)' },
  { key: 'crypto', label: 'Crypto', href: '#crypto', icon: <BitcoinCircle />, accent: 'hsl(var(--amber-500))' },
  { key: 'net-worth', label: 'Net worth', href: '#net-worth', icon: <PiggyBank />, accent: 'hsl(var(--emerald-500))' },
  { key: 'retirement', label: 'Retirement', href: '#retirement', icon: <Beach />, accent: 'hsl(var(--sky-500))' },
]

const meta: Meta<typeof EpAppMenu> = {
  title: 'Components/App Menu',
  component: EpAppMenu,
  decorators: [paddedBg],
  argTypes: {
    layout: { name: 'Layout', control: 'radio', options: ['grid', 'list'] },
    columns: { name: 'Columns', control: { type: 'number', min: 1, max: 6 }, if: { arg: 'layout', eq: 'grid' } },
    current: { name: 'Current app', control: 'text' },
    label: { name: 'Label', control: 'text' },
    alignRight: { name: 'Align right', control: 'boolean' },
    disabledLabel: { name: 'Disabled label', control: 'text' },
    items: { table: { disable: true } },
    trigger: { table: { disable: true } },
    linkAs: { table: { disable: true } },
  },
  args: {
    layout: 'grid',
    columns: 2,
    current: 'crypto',
    label: 'Apps',
    alignRight: false,
    disabledLabel: 'Coming soon',
    items: apps(),
  },
}

export default meta
type Story = StoryObj<typeof EpAppMenu>

// The stories don't navigate: a click on a tile makes it the current app, as
// arriving there would. Storybook's frame would otherwise follow the link.
function Demo(props: EpAppMenuProps) {
  const [current, setCurrent] = useState(props.current)
  useEffect(() => setCurrent(props.current), [props.current])

  const onClickCapture = (event: MouseEvent) => {
    const link = (event.target as HTMLElement).closest<HTMLAnchorElement>('.ep-app-menu__tile[href]')
    if (!link) return
    event.preventDefault()
    setCurrent(link.hash.slice(1))
  }

  return (
    <div onClickCapture={onClickCapture}>
      <EpAppMenu {...props} current={current} />
    </div>
  )
}

/** Four apps, two across, each in its own color. */
export const AppMenu: Story = {
  render: args => <Demo {...args} />,
}

/** The same apps as rows, [ icon  label ], read top to bottom. */
export const List: Story = {
  args: { layout: 'list' },
  render: args => <Demo {...args} />,
}

/** One color for every app, three across, and one that isn't live yet: dimmed, not linked, and announced as coming soon. */
export const PrimaryOnly: Story = {
  args: {
    columns: 3,
    current: 'schedule',
    items: [
      { key: 'schedule', label: 'Schedule', href: '#schedule', icon: <Wallet01 /> },
      { key: 'bracket', label: 'Bracket', href: '#bracket', icon: <BitcoinCircle /> },
      { key: 'season', label: 'Season', href: '#season', icon: <PiggyBank /> },
      { key: 'rankings', label: 'Rankings', href: '#rankings', icon: <Beach />, disabled: true },
    ],
  },
  render: args => <Demo {...args} />,
}

/** `trigger` replaces the default ⋯ button. Spread its `props` onto the element that opens the menu. */
export const CustomTrigger: Story = {
  render: args => (
    <Demo
      {...args}
      trigger={({ props }) => (
        <EpButton {...props} className="ep-button-var--secondary">
          Switch app
        </EpButton>
      )}
    />
  ),
}
