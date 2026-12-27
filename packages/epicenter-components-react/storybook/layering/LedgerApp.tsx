import {
  EpBadge,
  EpBanner,
  EpButton,
  EpCard,
  EpCheckbox,
  EpCommandDialog,
  EpDatePicker,
  EpDialog,
  EpDropdown,
  EpDropdownContent,
  EpDropdownTrigger,
  EpFooter,
  EpHeader,
  EpInlineEdit,
  EpInput,
  EpKeyValueTable,
  EpManageMenu,
  EpMenu,
  EpMenuItem,
  EpNotification,
  EpSearchTypeahead,
  EpSelect,
  EpTable,
  EpTextarea,
  EpToast,
  EpToggle,
  EpTooltip,
} from '@ericpitcock/epicenter-components-react'
import { Add01 } from '@ericpitcock/epicenter-icons-react/Add01.jsx'
import { FilterHorizontal } from '@ericpitcock/epicenter-icons-react/FilterHorizontal.jsx'
import { MoreHorizontal } from '@ericpitcock/epicenter-icons-react/MoreHorizontal.jsx'
import { Notification01 } from '@ericpitcock/epicenter-icons-react/Notification01.jsx'
import { Search01 } from '@ericpitcock/epicenter-icons-react/Search01.jsx'
import { Settings01 } from '@ericpitcock/epicenter-icons-react/Settings01.jsx'
import { type CSSProperties, useEffect, useLayoutEffect, useRef, useState } from 'react'

import layersCss from '../../../epicenter-styles/dist/layers.css?inline'
import { setLayeringCss } from '../../../storybook-shared/layering.js'
import {
  COLUMNS,
  DETAILS,
  INVOICES,
  NAV,
  NOTIFICATIONS,
  ROW_ACTIONS,
  STATS,
  STATUS_CLASS,
  TERMS,
  WORKSPACES,
  WORKSPACE_ACTIONS,
  commandGroups,
  searchCustomers,
} from '../../../storybook-shared/ledger.js'
import threeValuesCss from '../../../storybook-shared/three-values.css?inline'

const groups = commandGroups({
  add: <Add01 />,
  search: <Search01 />,
  settings: <Settings01 />,
})

const promoStyle = {
  '--layer-bg': 'light-dark(oklch(0.9 0.05 270), oklch(0.35 0.07 270))',
} as CSSProperties

const STYLESHEETS: Record<string, string> = {
  'Three values': threeValuesCss,
  'Automatic layering': layersCss,
}

const POPOVERS: Record<string, string> = {
  'Filters popover': 'filters',
  'Notifications popover': 'notifications',
}

const RowActions = ({ number }: { number: string }) => (
  <EpDropdown>
    <EpDropdownTrigger>
      <EpButton
        size="large"
        className="ep-button-var--ghost"
        aria-label={`Actions for invoice ${number}`}
        iconLeft={<MoreHorizontal />}
      />
    </EpDropdownTrigger>
    <EpDropdownContent alignRight>
      {({ close }) => (
        <EpMenu onEscape={close} onTab={close}>
          {ROW_ACTIONS.map(label => (
            <EpMenuItem key={label} onSelect={close}>
              <EpButton className="ep-button--menu-item">{label}</EpButton>
            </EpMenuItem>
          ))}
        </EpMenu>
      )}
    </EpDropdownContent>
  </EpDropdown>
)

export const LedgerApp = ({ open, surfaces }: { open: string, surfaces: string }) => {
  useLayoutEffect(() => setLayeringCss(STYLESHEETS[surfaces]), [surfaces])

  const root = useRef<HTMLDivElement>(null)

  const [workspace, setWorkspace] = useState<string | number>(1)
  const [results, setResults] = useState<{ customer: string, id: string }[]>([])
  const [notifications, setNotifications] = useState(NOTIFICATIONS)
  const [showBanner, setShowBanner] = useState(true)
  const [heading, setHeading] = useState('Invoices')
  const [overdue, setOverdue] = useState(true)
  const [sent, setSent] = useState(false)
  const [recurring, setRecurring] = useState(false)
  const [minimum, setMinimum] = useState('')
  const [terms, setTerms] = useState<string | number>('Net 15')
  const [note, setNote] = useState('')
  const [customer, setCustomer] = useState('')
  const [amount, setAmount] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [toastOpen, setToastOpen] = useState(true)

  useEffect(() => {
    setDialogOpen(open === 'New invoice dialog')
    setPaletteOpen(open === 'Command palette')
    const name = POPOVERS[open]
    if (!name) return
    // Outside the effect, so the click isn't handled while React is rendering.
    const timer = setTimeout(() => {
      root.current?.querySelector<HTMLElement>(`[data-open="${name}"]`)?.click()
    })
    return () => clearTimeout(timer)
  }, [open])

  const toggleRecurring = () => setRecurring(!recurring)

  return (
    <div ref={root} className="ledger">
      <aside className="ledger__sidebar ep-layer">
        <EpManageMenu
          size="large"
          value={workspace}
          onChange={setWorkspace}
          label="Workspace"
          options={WORKSPACES}
          actions={WORKSPACE_ACTIONS}
        />
        <nav className="ledger__nav" aria-label="Main">
          {NAV.map(item => (
            <a
              key={item}
              href="#"
              aria-current={item === 'Invoices' ? 'page' : undefined}
              onClick={event => event.preventDefault()}
            >
              {item}
            </a>
          ))}
        </nav>
        <div className="ledger__promo ep-layer" style={promoStyle}>
          <h3>Get paid faster</h3>
          <p>Turn on reminders for late invoices.</p>
          <EpToggle label="Reminders" isActive={recurring} onToggle={toggleRecurring} />
          <EpButton size="large">Learn more</EpButton>
        </div>
      </aside>

      <EpHeader
        className="ledger__bar"
        left={(
          <EpSearchTypeahead
            resultsKey="customer"
            returnedSearchResults={results}
            inputProps={{ size: 'large', placeholder: 'Search customers', 'aria-label': 'Search customers' }}
            onSearch={query => setResults(searchCustomers(query))}
            onClear={() => setResults([])}
          />
        )}
        right={(
          <div className="ledger__row">
            <EpTooltip position="bottom center" tooltip="Find anything">
              <EpButton
                size="large"
                aria-label="Command palette"
                iconLeft={<Search01 />}
                onClick={() => setPaletteOpen(true)}
              />
            </EpTooltip>
            <EpDropdown autoFocus={false}>
              <EpDropdownTrigger>
                <EpButton
                  size="large"
                  aria-label="Notifications"
                  data-open="notifications"
                  iconLeft={<Notification01 />}
                />
              </EpDropdownTrigger>
              <EpDropdownContent alignRight>
                <EpMenu>
                  <div className="ledger__popover ledger__form">
                    <h3>Notifications</h3>
                    {notifications.map(item => (
                      <EpNotification
                        key={item.id}
                        {...item}
                        onDismiss={() => setNotifications(notifications.filter(({ id }) => id !== item.id))}
                      />
                    ))}
                    {!notifications.length && <p>You’re all caught up.</p>}
                  </div>
                </EpMenu>
              </EpDropdownContent>
            </EpDropdown>
          </div>
        )}
      />

      <main className="ledger__main">
        {showBanner && (
          <EpBanner
            message="Two invoices are overdue"
            subtext="Send a reminder from the table below."
            dismiss={<EpButton size="large" onClick={() => setShowBanner(false)}>Dismiss</EpButton>}
          />
        )}

        <div className="ledger__row ledger__row--spread">
          <h1>
            <EpInlineEdit value={heading} onChange={setHeading} />
          </h1>
          <div className="ledger__row">
            <EpDropdown autoFocus={false}>
              <EpDropdownTrigger>
                <EpButton size="large" data-open="filters" iconLeft={<FilterHorizontal />}>Filters</EpButton>
              </EpDropdownTrigger>
              <EpDropdownContent alignRight>
                {({ close }) => (
                  <EpMenu>
                    <div className="ledger__popover ledger__form">
                      <h3>Filters</h3>
                      <EpInput
                        size="large"
                        inputId="ledger-minimum"
                        label="Minimum amount"
                        placeholder="$0"
                        value={minimum}
                        onChange={setMinimum}
                      />
                      <EpSelect
                        size="large"
                        selectId="ledger-filter-terms"
                        label="Terms"
                        options={TERMS}
                        value={terms}
                        onChange={setTerms}
                      />
                      <div className="ledger__box ep-layer">
                        <EpCheckbox
                          id="ledger-overdue"
                          name="status"
                          value="overdue"
                          label="Overdue"
                          checked={overdue}
                          onChange={event => setOverdue(event.target.checked)}
                        />
                        <EpCheckbox
                          id="ledger-sent"
                          name="status"
                          value="sent"
                          label="Sent"
                          checked={sent}
                          onChange={event => setSent(event.target.checked)}
                        />
                      </div>
                      <div className="ledger__row">
                        <EpButton size="large" className="ep-button-var--primary" onClick={close}>Apply</EpButton>
                        <EpButton size="large" onClick={close}>Reset</EpButton>
                      </div>
                    </div>
                  </EpMenu>
                )}
              </EpDropdownContent>
            </EpDropdown>
            <EpButton
              size="large"
              className="ep-button-var--primary"
              iconLeft={<Add01 />}
              onClick={() => setDialogOpen(true)}
            >
              New invoice
            </EpButton>
          </div>
        </div>

        <div className="ledger__stats">
          {STATS.map(stat => (
            <EpCard
              key={stat.meta}
              meta={stat.meta}
              title={(
                <span className="ledger__stat-title">
                  {stat.title}
                  <EpBadge label={stat.badge} />
                </span>
              )}
            />
          ))}
        </div>

        <div className="ledger__columns">
          <section className="ledger__panel ep-layer">
            <h2>All invoices</h2>
            <EpTable
              columns={COLUMNS}
              data={INVOICES}
              bordered
              selectable
              striped
              showActionsMenu
              renderCell={(column, row) => column.key === 'status'
                ? <EpBadge label={row.status} className={STATUS_CLASS[row.status]} />
                : row[column.key]}
              renderActionsMenu={row => <RowActions number={row.number} />}
            />
          </section>

          <section className="ledger__panel ledger__panel--side ep-layer">
            <h2>Invoice 1042</h2>
            <EpKeyValueTable data={DETAILS} commonKeyWidth />
            <div className="ledger__box ep-layer">
              <h3>Edit</h3>
              <EpDatePicker inputProps={{ size: 'large', label: 'Due date', placeholder: 'Pick a date' }} />
              <EpTextarea
                id="ledger-note"
                label="Note"
                labelPosition="outside"
                placeholder="Thanks for your business"
                value={note}
                onChange={setNote}
              />
              <div className="ledger__row">
                <EpButton size="large" className="ep-button-var--primary" onClick={() => setToastOpen(true)}>Save</EpButton>
                <EpButton size="large" className="ep-button-var--secondary">Preview</EpButton>
              </div>
            </div>
          </section>
        </div>
      </main>

      <EpFooter
        className="ledger__footer"
        left={<p>Ledger</p>}
        right={<EpButton size="large">Give feedback</EpButton>}
      />

      <EpToast
        visible={toastOpen}
        onClose={() => setToastOpen(false)}
        duration={0}
        header="Invoice saved"
        actions={<EpButton size="large" onClick={() => setToastOpen(false)}>Send now</EpButton>}
      >
        Atlas Coffee hasn’t been emailed yet.
      </EpToast>

      <EpDialog
        visible={dialogOpen}
        onClose={() => setDialogOpen(false)}
        header={<h2>New invoice</h2>}
        footer={(
          <>
            <EpButton size="large" onClick={() => setDialogOpen(false)}>Cancel</EpButton>
            <EpButton
              size="large"
              className="ep-button-var--primary"
              onClick={() => {
                setDialogOpen(false)
                setToastOpen(true)
              }}
            >
              Create
            </EpButton>
          </>
        )}
      >
        <div className="ledger__form">
          <EpInput
            size="large"
            inputId="ledger-customer"
            label="Customer"
            placeholder="Atlas Coffee"
            value={customer}
            onChange={setCustomer}
          />
          <EpSelect
            size="large"
            selectId="ledger-terms"
            label="Terms"
            options={TERMS}
            value={terms}
            onChange={setTerms}
          />
          <div className="ledger__box ep-layer">
            <h3>First item</h3>
            <EpInput
              size="large"
              inputId="ledger-amount"
              label="Amount"
              placeholder="$0"
              value={amount}
              onChange={setAmount}
            />
            <EpToggle label="Repeat every month" isActive={recurring} onToggle={toggleRecurring} />
          </div>
        </div>
      </EpDialog>

      <EpCommandDialog
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        groups={groups}
        hotkey={false}
      />
    </div>
  )
}
