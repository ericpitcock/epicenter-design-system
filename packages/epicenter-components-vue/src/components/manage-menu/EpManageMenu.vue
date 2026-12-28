<script setup lang="ts">
  import Add01 from '@ericpitcock/epicenter-icons-vue/Add01'
  import ArrowDown01 from '@ericpitcock/epicenter-icons-vue/ArrowDown01'
  import MoreHorizontal from '@ericpitcock/epicenter-icons-vue/MoreHorizontal'
  import Tick02 from '@ericpitcock/epicenter-icons-vue/Tick02'
  import { computed, nextTick, ref, useTemplateRef } from 'vue'

  import type { ManageMenuAction, ManageMenuOption, Size } from '../../types'
  import EpButton from '../button/EpButton.vue'
  import EpDialog from '../dialog/EpDialog.vue'
  import EpDivider from '../divider/EpDivider.vue'
  import EpDropdown from '../dropdown/EpDropdown.vue'
  import EpInput from '../input/EpInput.vue'
  import EpMenu from '../menu/EpMenu.vue'
  import EpMenuItem from '../menu/EpMenuItem.vue'

  type Entry = ManageMenuAction | 'divider'

  interface Props {
    /** The actions menu every option carries, in order. `'divider'` separates groups. Each choice emits `action`; with none, no actions menu renders. */
    actions?: Entry[]
    /** Offer Select in the picker, which checks several options and runs the `bulk` actions on them at once. */
    bulkSelect?: boolean
    /** Offer New… in the picker, which creates an option. */
    creatable?: boolean
    /** Disables every control. */
    disabled?: boolean
    /** Show the dot before the selected option's name. */
    indicator?: boolean
    /** What one option is, e.g. "Workspace". Names the control for assistive tech and words its buttons and dialogs. */
    label?: string
    /** The options, in order. */
    options: ManageMenuOption[]
    /** The size of every control, as on EpButton. Select and the select-mode controls beside it are always small. */
    size?: Size
    /** The button variant of the bar: the picker and the actions button beside it. */
    variant?: 'primary' | 'secondary'
  }

  const {
    actions = [],
    bulkSelect = false,
    creatable = true,
    disabled = false,
    indicator = false,
    label = 'Workspace',
    options,
    size = 'default',
    variant = 'primary',
  } = defineProps<Props>()

  // The component owns picking and creating; the consumer owns the list and
  // every action on an option. An action is always given a list: one option
  // from a ⋯ menu, or every checked option it applies to from select mode. A
  // consumer handling `create` should also select the new option.
  const emit = defineEmits<{
    action: [key: string, options: ManageMenuOption[]]
    create: [label: string]
  }>()

  const model = defineModel<string | number>({ required: true })

  defineOptions({ name: 'EpManageMenu' })

  const draft = ref('')
  const draftOpen = ref(false)
  const root = useTemplateRef<HTMLElement>('root')
  const panel = useTemplateRef<HTMLElement>('panel')
  const selecting = ref(false)
  const checked = ref<(string | number)[]>([])

  const selected = computed(() => options.find(option => option.value === model.value) ?? options[0])
  const noun = computed(() => label.toLowerCase())
  const draftValid = computed(() => draft.value.trim().length > 0)

  // Dividers only ever sit between actions: leading, trailing and repeated
  // ones are dropped.
  const trimDividers = (source: Entry[]): Entry[] => {
    const list: Entry[] = []
    for (const entry of source) {
      if (entry === 'divider' && (list.length === 0 || list[list.length - 1] === 'divider')) continue
      list.push(entry)
    }
    if (list[list.length - 1] === 'divider') list.pop()
    return list
  }

  const entries = computed(() => trimDividers(actions))
  const bulkEntries = computed(() => trimDividers(actions.filter(entry => entry === 'divider' || entry.bulk)))

  // A row's ⋯ is a size down from the rest, so it sits inside the row.
  const smaller: Record<Size, Size> = { small: 'small', default: 'small', large: 'default', xlarge: 'large' }
  const moreSize = computed(() => smaller[size])

  const isCurrent = (option: ManageMenuOption): boolean => option.value === selected.value?.value

  // The selected option can't be checked, so there must be another to check.
  const checkable = computed(() => options.filter(option => !isCurrent(option)))
  const canSelect = computed(() => bulkSelect && bulkEntries.value.length > 0 && checkable.value.length > 0)
  const checkedOptions = computed(() => checkable.value.filter(option => checked.value.includes(option.value)))
  const allChecked = computed(() => checkedOptions.value.length === checkable.value.length)
  const someChecked = computed(() => checkedOptions.value.length > 0 && !allChecked.value)

  const isChecked = (option: ManageMenuOption): boolean => checked.value.includes(option.value)

  const isDisabled = (action: ManageMenuAction, option: ManageMenuOption | undefined): boolean => {
    if (!option) return true
    return typeof action.disabled === 'function' ? action.disabled(option) : Boolean(action.disabled)
  }

  // A bulk action runs on the checked options it isn't disabled for.
  const applicable = (action: ManageMenuAction): ManageMenuOption[] =>
    checkedOptions.value.filter(option => !isDisabled(action, option))

  // The count goes before a trailing ellipsis: "Delete (2)…".
  const bulkLabel = (action: ManageMenuAction): string => {
    const [, name, ellipsis = ''] = /^(.*?)(…)?$/.exec(action.label) ?? []
    return `${name} (${applicable(action).length})${ellipsis}`
  }

  const releaseFocus = (): void => {
    const focused = document.activeElement
    if (focused instanceof HTMLElement && root.value?.contains(focused)) {
      focused.blur()
    }
  }

  // A dialog the consumer opens for an action (rename, say) hands focus back
  // to the ⋯ that opened it when it closes, and a close from the keyboard
  // leaves a focus ring there. Its `close` event can't be used to catch that:
  // it is queued, and only fires once the page next renders. As with create, let it go. An action that opens
  // no dialog leaves focus on ⋯.
  const releaseFocusAfterDialog = (): void => {
    setTimeout(() => {
      const dialog = document.querySelector('dialog:modal')
      if (!dialog) return

      // Closing removes `open` and restores focus in the same step, so by the
      // time this sees the change, focus is back on ⋯.
      const observer = new MutationObserver(() => {
        if (dialog.hasAttribute('open')) return
        observer.disconnect()
        releaseFocus()
      })
      observer.observe(dialog, { attributes: true, attributeFilter: ['open'] })
    })
  }

  const onCreate = (): void => {
    if (disabled) return

    draft.value = ''
    draftOpen.value = true
  }

  const onSave = (): void => {
    const name = draft.value.trim()
    draftOpen.value = false
    if (!name) return

    emit('create', name)

    // The closing dialog hands focus back to the button that opened it, but
    // the new option is somewhere else entirely, so let it go. The dialog
    // closes in the update this one queues, so this waits for that.
    void nextTick(releaseFocus)
  }

  const onSelect = (option: ManageMenuOption, close: () => void): void => {
    if (selecting.value) {
      onToggle(option)
      return
    }

    model.value = option.value
    close()
  }

  const onToggle = (option: ManageMenuOption): void => {
    if (isCurrent(option)) return

    checked.value = isChecked(option)
      ? checked.value.filter(value => value !== option.value)
      : [...checked.value, option.value]
  }

  const onToggleAll = (): void => {
    checked.value = allChecked.value ? [] : checkable.value.map(option => option.value)
  }

  // The list opens with the selected option in the middle of it, or as near as
  // the list's ends allow. Only the list is scrolled, never the page.
  const scrollToSelected = (): void => {
    const rows = panel.value?.querySelector('.ep-manage-menu__rows')
    const row = rows?.querySelector('[aria-current]')?.closest('.ep-manage-menu__row')
    if (!rows || !row) return

    const list = rows.getBoundingClientRect()
    const target = row.getBoundingClientRect()
    rows.scrollTop += target.top + target.height / 2 - (list.top + list.height / 2)
  }

  const focusIn = (selector: string): void => {
    void nextTick(() => panel.value?.querySelector<HTMLElement>(selector)?.focus())
  }

  // Moving the pointer to another item closes the open ⋯ menu. The menu is
  // inside its own row, so the pointer can cross into it without closing it.
  const onPanelMouseover = (event: MouseEvent): void => {
    const row = panel.value?.querySelector(':popover-open')?.closest('.ep-manage-menu__row')
    const item = (event.target as Element).closest('.ep-manage-menu__row, .ep-manage-menu__new')
    if (!row || !item || item === row) return

    // EpDropdown follows its popover's state. Nested popovers don't restore
    // focus when hidden, so hand it back to ⋯ rather than lose it.
    row.querySelector<HTMLElement>(':popover-open')?.hidePopover()
    row.querySelector<HTMLElement>('.ep-manage-menu__more')?.focus({ preventScroll: true })
  }

  // Entering select mode removes the Select button, so focus moves to the
  // first option that can be checked; leaving it puts focus back on Select.
  const startSelecting = (): void => {
    selecting.value = true
    focusIn('.ep-manage-menu__option:not(.ep-manage-menu__option--disabled) .ep-button')
  }

  const stopSelecting = (): void => {
    selecting.value = false
    checked.value = []
  }

  const onCancel = (): void => {
    stopSelecting()
    focusIn('.ep-manage-menu__select')
  }

  // `close` closes every menu the action was chosen from, before the consumer
  // acts, so a dialog it opens takes focus from a settled page.
  const onAction = (action: ManageMenuAction, option: ManageMenuOption | undefined, close: () => void): void => {
    close()
    if (!option) return

    emit('action', action.key, [option])
    releaseFocusAfterDialog()
  }

  const onBulkAction = (action: ManageMenuAction, close: () => void): void => {
    const list = applicable(action)
    close()
    stopSelecting()
    if (!list.length) return

    emit('action', action.key, list)
    releaseFocusAfterDialog()
  }
</script>

<template>
  <div
    ref="root"
    :class="['ep-manage-menu', { [`ep-manage-menu--${size}`]: size !== 'default', 'ep-manage-menu--disabled': disabled }]"
  >
    <!-- A picker whose every option carries its own actions menu, then the
         selected option's actions -->
    <div
      class="ep-manage-menu__bar"
      role="group"
      :aria-label="label"
    >
      <!-- The picker and the selected option's actions join as a split button -->
      <div class="ep-split-button">
        <ep-dropdown
          :disabled="disabled"
          :auto-focus="false"
          @close="stopSelecting"
          @open="scrollToSelected"
        >
          <template #trigger="{ attrs, on }">
            <ep-button
              v-bind="attrs"
              :class="`ep-button-var--${variant}`"
              :size="size"
              :disabled="disabled"
              v-on="on"
            >
              <template
                v-if="indicator"
                #icon-left
              >
                <span
                  class="ep-manage-menu__indicator"
                  aria-hidden="true"
                />
              </template>
              {{ selected?.label }}
              <template #icon-right>
                <ArrowDown01 />
              </template>
            </ep-button>
          </template>
          <template #content="{ close }">
            <div
              ref="panel"
              :class="['ep-manage-menu__panel', { 'ep-manage-menu__panel--selecting': selecting }]"
              @mouseover="onPanelMouseover"
            >
              <!-- Select, or in select mode the select-all checkbox and Cancel. Both groups always render, stacked, so switching modes never
                   changes the panel's width. -->
              <template v-if="canSelect">
                <div class="ep-manage-menu__header">
                  <div :class="['ep-manage-menu__header-group', { 'ep-manage-menu__header-group--hidden': !selecting }]">
                    <!-- Lines up with the rows' checkboxes; named for assistive tech only -->
                    <label class="ep-checkbox ep-manage-menu__select-all">
                      <input
                        type="checkbox"
                        aria-label="Select all"
                        :checked="allChecked"
                        :indeterminate="someChecked"
                        @change="onToggleAll"
                      >
                    </label>
                    <ep-button
                      class="ep-button-var--ghost"
                      size="small"
                      @click="onCancel"
                    >
                      Cancel
                    </ep-button>
                  </div>
                  <div :class="['ep-manage-menu__header-group', { 'ep-manage-menu__header-group--hidden': selecting }]">
                    <ep-button
                      class="ep-button-var--ghost ep-manage-menu__select"
                      size="small"
                      @click="startSelecting"
                    >
                      Select
                    </ep-button>
                  </div>
                </div>
                <ep-divider />
              </template>
              <ul class="ep-manage-menu__rows">
                <li
                  v-for="option in options"
                  :key="option.value"
                  class="ep-manage-menu__row"
                >
                  <!-- The click lives on the wrapper so the check is part of the target;
                       the button's own click, from pointer or keyboard, bubbles here. -->
                  <span
                    :class="['ep-manage-menu__option', { 'ep-manage-menu__option--disabled': selecting && isCurrent(option) }]"
                    @click="onSelect(option, close)"
                  >
                    <!-- In select mode the button is the checkbox; the box only shows its state. -->
                    <span
                      v-if="selecting"
                      class="ep-checkbox ep-manage-menu__checkbox"
                      aria-hidden="true"
                    >
                      <input
                        type="checkbox"
                        tabindex="-1"
                        :checked="isChecked(option)"
                        :disabled="isCurrent(option)"
                      >
                    </span>
                    <!-- Always rendered, so every name lines up; only the selected option shows it. -->
                    <Tick02
                      v-else
                      :class="['ep-manage-menu__check', { 'ep-manage-menu__check--hidden': !isCurrent(option) }]"
                      aria-hidden="true"
                    />
                    <ep-button
                      class="ep-button-var--ghost"
                      :size="size"
                      :aria-current="isCurrent(option) || undefined"
                      :role="selecting ? 'checkbox' : undefined"
                      :aria-checked="selecting ? isChecked(option) : undefined"
                      :disabled="selecting && isCurrent(option)"
                    >
                      {{ option.label }}
                    </ep-button>
                  </span>
                  <!-- Hidden, not removed, in select mode, so the rows keep their width -->
                  <ep-dropdown v-if="entries.length">
                    <template #trigger="{ attrs: rowAttrs, on: rowOn }">
                      <ep-button
                        v-bind="rowAttrs"
                        class="ep-button-var--ghost ep-manage-menu__more"
                        :size="moreSize"
                        :aria-label="`More actions for ${option.label}`"
                        v-on="rowOn"
                      >
                        <template #icon-left>
                          <MoreHorizontal />
                        </template>
                      </ep-button>
                    </template>
                    <template #content="{ close: closeRow }">
                      <ep-menu
                        @escape="closeRow"
                        @tab="closeRow"
                      >
                        <template
                          v-for="(entry, index) in entries"
                          :key="entry === 'divider' ? `divider-${index}` : entry.key"
                        >
                          <ep-menu-item
                            v-if="entry === 'divider'"
                            type="divider"
                          />
                          <ep-menu-item
                            v-else
                            :disabled="isDisabled(entry, option)"
                            @select="onAction(entry, option, () => { closeRow(); close() })"
                          >
                            <ep-button
                              class="ep-button--menu-item"
                              :size="size"
                              :disabled="isDisabled(entry, option)"
                              tabindex="-1"
                            >
                              {{ entry.label }}
                            </ep-button>
                          </ep-menu-item>
                        </template>
                      </ep-menu>
                    </template>
                  </ep-dropdown>
                </li>
              </ul>
              <!-- New…, or in select mode the bulk actions. Both render, stacked, so
                   switching modes never changes the panel's size. -->
              <template v-if="creatable || selecting">
                <ep-divider />
                <div class="ep-manage-menu__footer">
                  <ep-button
                    v-if="creatable"
                    class="ep-button-var--ghost ep-manage-menu__new"
                    :size="size"
                    @click="() => { close(); onCreate() }"
                  >
                    <template #icon-left>
                      <Add01 />
                    </template>
                    New {{ noun }}…
                  </ep-button>
                  <div
                    v-if="canSelect"
                    class="ep-manage-menu__bulk"
                  >
                    <ep-dropdown :disabled="!checkedOptions.length">
                      <template #trigger="{ attrs: bulkAttrs, on: bulkOn }">
                        <ep-button
                          v-bind="bulkAttrs"
                          class="ep-button-var--secondary"
                          :size="size"
                          :disabled="!checkedOptions.length"
                          v-on="bulkOn"
                        >
                          Actions
                          <template #icon-right>
                            <ArrowDown01 />
                          </template>
                        </ep-button>
                      </template>
                      <template #content="{ close: closeBulk }">
                        <ep-menu
                          @escape="closeBulk"
                          @tab="closeBulk"
                        >
                          <template
                            v-for="(entry, index) in bulkEntries"
                            :key="entry === 'divider' ? `divider-${index}` : entry.key"
                          >
                            <ep-menu-item
                              v-if="entry === 'divider'"
                              type="divider"
                            />
                            <ep-menu-item
                              v-else
                              :disabled="!applicable(entry).length"
                              @select="onBulkAction(entry, () => { closeBulk(); close() })"
                            >
                              <ep-button
                                class="ep-button--menu-item"
                                :size="size"
                                :disabled="!applicable(entry).length"
                                tabindex="-1"
                              >
                                {{ bulkLabel(entry) }}
                              </ep-button>
                            </ep-menu-item>
                          </template>
                        </ep-menu>
                      </template>
                    </ep-dropdown>
                  </div>
                </div>
              </template>
            </div>
          </template>
        </ep-dropdown>
        <!-- Quick access to the selected option's actions, the same menu every row has -->
        <ep-dropdown
          v-if="entries.length"
          :disabled="disabled"
        >
          <template #trigger="{ attrs, on }">
            <ep-button
              v-bind="attrs"
              :class="`ep-button-var--${variant}`"
              :size="size"
              :disabled="disabled"
              :aria-label="`Actions for ${selected?.label}`"
              v-on="on"
            >
              <template #icon-left>
                <MoreHorizontal />
              </template>
            </ep-button>
          </template>
          <template #content="{ close }">
            <ep-menu
              @escape="close"
              @tab="close"
            >
              <template
                v-for="(entry, index) in entries"
                :key="entry === 'divider' ? `divider-${index}` : entry.key"
              >
                <ep-menu-item
                  v-if="entry === 'divider'"
                  type="divider"
                />
                <ep-menu-item
                  v-else
                  :disabled="isDisabled(entry, selected)"
                  @select="onAction(entry, selected, close)"
                >
                  <ep-button
                    class="ep-button--menu-item"
                    :size="size"
                    :disabled="isDisabled(entry, selected)"
                    tabindex="-1"
                  >
                    {{ entry.label }}
                  </ep-button>
                </ep-menu-item>
              </template>
            </ep-menu>
          </template>
        </ep-dropdown>
      </div>
    </div>

    <ep-dialog
      v-if="creatable"
      v-model="draftOpen"
    >
      <template #header>
        <h2>New {{ noun }}</h2>
      </template>
      <!-- Enter's default is cancelled: saving closes the dialog and returns
           focus to a button, which the same keypress would then click. -->
      <ep-input
        v-model="draft"
        label="Name"
        @keydown.enter.prevent="draftValid && onSave()"
      />
      <template #footer>
        <ep-button
          class="ep-button-var--secondary"
          @click="draftOpen = false"
        >
          Cancel
        </ep-button>
        <ep-button
          class="ep-button-var--primary"
          :disabled="!draftValid"
          @click="onSave"
        >
          Create
        </ep-button>
      </template>
    </ep-dialog>
  </div>
</template>
