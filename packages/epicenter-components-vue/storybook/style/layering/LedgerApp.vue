<script setup lang="ts">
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
    EpTableHead,
    EpTextarea,
    EpToast,
    EpToggle,
    EpTooltip,
  } from '@ericpitcock/epicenter-components-vue'
  import Add01 from '@ericpitcock/epicenter-icons-vue/Add01'
  import FilterHorizontal from '@ericpitcock/epicenter-icons-vue/FilterHorizontal'
  import MoreHorizontal from '@ericpitcock/epicenter-icons-vue/MoreHorizontal'
  import Notification01 from '@ericpitcock/epicenter-icons-vue/Notification01'
  import Search01 from '@ericpitcock/epicenter-icons-vue/Search01'
  import Settings01 from '@ericpitcock/epicenter-icons-vue/Settings01'
  import { markRaw, nextTick, onMounted, ref, useTemplateRef, watch } from 'vue'

  import layersCss from '../../../../../static/layers.css?inline'
  import { setLayeringCss } from '../../../../storybook-shared/layering.js'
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
  } from '../../../../storybook-shared/ledger.js'
  import threeValuesCss from '../../../../storybook-shared/three-values.css?inline'

  const {
    open = 'Filters popover',
    surfaces = 'Three values',
  } = defineProps<{ open?: string, surfaces?: string }>()

  const stylesheets: Record<string, string> = {
    'Three values': threeValuesCss,
    'Automatic layering': layersCss,
  }
  watch(() => surfaces, () => setLayeringCss(stylesheets[surfaces]), { immediate: true })

  const root = useTemplateRef<HTMLDivElement>('root')

  const workspace = ref(1)
  const results = ref<Record<string, unknown>[]>([])
  const notifications = ref(NOTIFICATIONS)
  const showBanner = ref(true)
  const heading = ref('Invoices')
  const overdue = ref(true)
  const sent = ref(false)
  const recurring = ref(false)
  const minimum = ref('')
  const terms = ref('Net 15')
  const note = ref('')
  const customer = ref('')
  const amount = ref('')
  const dialogOpen = ref(false)
  const paletteOpen = ref(false)
  const toastOpen = ref(true)

  const groups = commandGroups({
    add: markRaw(Add01),
    search: markRaw(Search01),
    settings: markRaw(Settings01),
  })

  const save = () => {
    dialogOpen.value = false
    toastOpen.value = true
  }

  const show = async () => {
    dialogOpen.value = open === 'New invoice dialog'
    paletteOpen.value = open === 'Command palette'
    await nextTick()
    const name = { 'Filters popover': 'filters', 'Notifications popover': 'notifications' }[open]
    if (name) root.value?.querySelector<HTMLElement>(`[data-open="${name}"]`)?.click()
  }

  onMounted(show)
  watch(() => open, show)
</script>

<template>
  <div
    ref="root"
    class="ledger"
  >
    <aside class="ledger__sidebar ep-layer">
      <ep-manage-menu
        size="large"
        v-model="workspace"
        label="Workspace"
        :options="WORKSPACES"
        :actions="WORKSPACE_ACTIONS"
      />
      <nav
        class="ledger__nav"
        aria-label="Main"
      >
        <a
          v-for="item in NAV"
          :key="item"
          href="#"
          :aria-current="item === 'Invoices' ? 'page' : undefined"
          @click.prevent
        >{{ item }}</a>
      </nav>
      <div
        class="ledger__promo ep-layer"
        style="--layer-bg: light-dark(oklch(0.9 0.05 270), oklch(0.35 0.07 270))"
      >
        <h3>Get paid faster</h3>
        <p>Turn on reminders for late invoices.</p>
        <ep-toggle
          label="Reminders"
          :is-active="recurring"
          @toggle="recurring = !recurring"
        />
        <ep-button size="large">Learn more</ep-button>
      </div>
    </aside>

    <ep-header class="ledger__bar">
      <template #left>
        <ep-search-typeahead
          results-key="customer"
          :returned-search-results="results"
          :input-props="{ size: 'large', placeholder: 'Search customers', 'aria-label': 'Search customers' }"
          @search="results = searchCustomers($event)"
          @clear="results = []"
        />
      </template>
      <template #right>
        <div class="ledger__row">
          <ep-tooltip position="bottom center">
            <template #tooltip>
              Find anything
            </template>
            <ep-button
              size="large"
              aria-label="Command palette"
              @click="paletteOpen = true"
            >
              <template #icon-left>
                <search01 />
              </template>
            </ep-button>
          </ep-tooltip>
          <ep-dropdown
            align-right
            :auto-focus="false"
          >
            <template #trigger="{ attrs, on }">
              <ep-button
                size="large"
                v-bind="attrs"
                aria-label="Notifications"
                data-open="notifications"
                v-on="on"
              >
                <template #icon-left>
                  <notification01 />
                </template>
              </ep-button>
            </template>
            <template #content>
              <ep-menu>
                <div class="ledger__popover ledger__form">
                  <h3>Notifications</h3>
                  <ep-notification
                    v-for="item in notifications"
                    :key="item.id"
                    v-bind="item"
                    @dismiss="notifications = notifications.filter(({ id }) => id !== item.id)"
                  />
                  <p v-if="!notifications.length">
                    You’re all caught up.
                  </p>
                </div>
              </ep-menu>
            </template>
          </ep-dropdown>
        </div>
      </template>
    </ep-header>

    <main class="ledger__main">
      <ep-banner
        v-if="showBanner"
        @dismissed="showBanner = false"
      >
        <template #message>
          Two invoices are overdue
        </template>
        <template #subtext>
          Send a reminder from the table below.
        </template>
        <template #dismiss="{ dismissBanner }">
          <ep-button
            size="large"
            @click="dismissBanner"
          >
            Dismiss
          </ep-button>
        </template>
      </ep-banner>

      <div class="ledger__row ledger__row--spread">
        <h1>
          <ep-inline-edit v-model="heading" />
        </h1>
        <div class="ledger__row">
          <ep-dropdown
            align-right
            :auto-focus="false"
          >
            <template #trigger="{ attrs, on }">
              <ep-button
                size="large"
                v-bind="attrs"
                data-open="filters"
                v-on="on"
              >
                <template #icon-left>
                  <filter-horizontal />
                </template>
                Filters
              </ep-button>
            </template>
            <template #content="{ close }">
              <ep-menu>
                <div class="ledger__popover ledger__form">
                  <h3>Filters</h3>
                  <ep-input
                    size="large"
                    v-model="minimum"
                    input-id="ledger-minimum"
                    label="Minimum amount"
                    placeholder="$0"
                  />
                  <ep-select
                    size="large"
                    v-model="terms"
                    select-id="ledger-filter-terms"
                    label="Terms"
                    :options="TERMS"
                  />
                  <div class="ledger__box ep-layer">
                    <ep-checkbox
                      id="ledger-overdue"
                      v-model="overdue"
                      name="status"
                      value="overdue"
                      label="Overdue"
                    />
                    <ep-checkbox
                      id="ledger-sent"
                      v-model="sent"
                      name="status"
                      value="sent"
                      label="Sent"
                    />
                  </div>
                  <div class="ledger__row">
                    <ep-button
                      size="large"
                      class="ep-button-var--primary"
                      @click="close"
                    >
                      Apply
                    </ep-button>
                    <ep-button
                      size="large"
                      @click="close"
                    >
                      Reset
                    </ep-button>
                  </div>
                </div>
              </ep-menu>
            </template>
          </ep-dropdown>
          <ep-button
            size="large"
            class="ep-button-var--primary"
            @click="dialogOpen = true"
          >
            <template #icon-left>
              <add01 />
            </template>
            New invoice
          </ep-button>
        </div>
      </div>

      <div class="ledger__stats">
        <ep-card
          v-for="stat in STATS"
          :key="stat.meta"
          :meta="stat.meta"
        >
          <template #title>
            <span class="ledger__stat-title">
              {{ stat.title }}
              <ep-badge :label="stat.badge" />
            </span>
          </template>
        </ep-card>
      </div>

      <div class="ledger__columns">
        <section class="ledger__panel ep-layer">
          <h2>All invoices</h2>
          <ep-table
            :columns="COLUMNS"
            :data="INVOICES"
            bordered
            selectable
            striped
            show-actions-menu
          >
            <template #thead="{ visibleColumns, showActionsMenu }">
              <ep-table-head
                :columns="visibleColumns"
                :show-actions-menu="showActionsMenu"
              />
            </template>
            <template #cell-status="{ row }">
              <ep-badge
                :label="String(row.status)"
                :class="STATUS_CLASS[String(row.status)]"
              />
            </template>
            <template #actions-menu="{ row }">
              <ep-dropdown align-right>
                <template #trigger="{ attrs, on }">
                  <ep-button
                    size="large"
                    v-bind="attrs"
                    class="ep-button-var--ghost"
                    :aria-label="`Actions for invoice ${row.number}`"
                    v-on="on"
                  >
                    <template #icon-left>
                      <more-horizontal />
                    </template>
                  </ep-button>
                </template>
                <template #content="{ close }">
                  <ep-menu
                    @escape="close"
                    @tab="close"
                  >
                    <ep-menu-item
                      v-for="label in ROW_ACTIONS"
                      :key="label"
                      @select="close"
                    >
                      <ep-button class="ep-button--menu-item">
                        {{ label }}
                      </ep-button>
                    </ep-menu-item>
                  </ep-menu>
                </template>
              </ep-dropdown>
            </template>
          </ep-table>
        </section>

        <section class="ledger__panel ledger__panel--side ep-layer">
          <h2>Invoice 1042</h2>
          <ep-key-value-table
            :data="DETAILS"
            common-key-width
          />
          <div class="ledger__box ep-layer">
            <h3>Edit</h3>
            <ep-date-picker :input-props="{ size: 'large', label: 'Due date', placeholder: 'Pick a date' }" />
            <ep-textarea
              id="ledger-note"
              v-model="note"
              label="Note"
              label-position="outside"
              placeholder="Thanks for your business"
            />
            <div class="ledger__row">
              <ep-button
                size="large"
                class="ep-button-var--primary"
                @click="toastOpen = true"
              >
                Save
              </ep-button>
              <ep-button
                size="large"
                class="ep-button-var--secondary"
              >
                Preview
              </ep-button>
            </div>
          </div>
        </section>
      </div>
    </main>

    <ep-footer class="ledger__footer">
      <template #left>
        <p>Ledger</p>
      </template>
      <template #right>
        <ep-button size="large">
          Give feedback
        </ep-button>
      </template>
    </ep-footer>

    <ep-toast
      v-model="toastOpen"
      :duration="0"
    >
      <template #header>
        Invoice saved
      </template>
      Atlas Coffee hasn’t been emailed yet.
      <template #actions>
        <ep-button
          size="large"
          @click="toastOpen = false"
        >
          Send now
        </ep-button>
      </template>
    </ep-toast>

    <ep-dialog v-model="dialogOpen">
      <template #header>
        <h2>New invoice</h2>
      </template>
      <div class="ledger__form">
        <ep-input
          size="large"
          v-model="customer"
          input-id="ledger-customer"
          label="Customer"
          placeholder="Atlas Coffee"
        />
        <ep-select
          size="large"
          v-model="terms"
          select-id="ledger-terms"
          label="Terms"
          :options="TERMS"
        />
        <div class="ledger__box ep-layer">
          <h3>First item</h3>
          <ep-input
            size="large"
            v-model="amount"
            input-id="ledger-amount"
            label="Amount"
            placeholder="$0"
          />
          <ep-toggle
            label="Repeat every month"
            :is-active="recurring"
            @toggle="recurring = !recurring"
          />
        </div>
      </div>
      <template #footer>
        <ep-button
          size="large"
          @click="dialogOpen = false"
        >
          Cancel
        </ep-button>
        <ep-button
          size="large"
          class="ep-button-var--primary"
          @click="save"
        >
          Create
        </ep-button>
      </template>
    </ep-dialog>

    <ep-command-dialog
      v-model:open="paletteOpen"
      :groups="groups"
      :hotkey="false"
    />
  </div>
</template>
