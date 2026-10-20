<script setup lang="ts">
  import Add01 from '@ericpitcock/epicenter-icons-vue/Add01'
  import ArrowDown01 from '@ericpitcock/epicenter-icons-vue/ArrowDown01'
  import MoreHorizontal from '@ericpitcock/epicenter-icons-vue/MoreHorizontal'
  import Tick02 from '@ericpitcock/epicenter-icons-vue/Tick02'
  import { computed, nextTick, ref, useTemplateRef } from 'vue'

  import type { ManageMenuAction, ManageMenuOption, Size } from '../../types'
  import EpButton from '../button/EpButton.vue'
  import EpDivider from '../divider/EpDivider.vue'
  import EpDropdown from '../dropdown/EpDropdown.vue'
  import EpInput from '../input/EpInput.vue'
  import EpMenu from '../menu/EpMenu.vue'
  import EpMenuItem from '../menu/EpMenuItem.vue'
  import EpOverlay from '../overlays/EpOverlay.vue'

  type Entry = ManageMenuAction | 'divider'

  interface Props {
    /** The actions menu every option carries, in order. `'divider'` separates groups. Each choice emits `action`; with none, no actions menu renders. */
    actions?: Entry[]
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
    /** The size of every control, as on EpButton. */
    size?: Size
  }

  const {
    actions = [],
    creatable = true,
    disabled = false,
    indicator = true,
    label = 'Workspace',
    options,
    size = 'default',
  } = defineProps<Props>()

  // The component owns picking and creating; the consumer owns the list and
  // every action on an option. A consumer handling `create` should also select
  // the new option.
  const emit = defineEmits<{
    action: [key: string, option: ManageMenuOption]
    create: [label: string]
  }>()

  const model = defineModel<string | number>({ required: true })

  defineOptions({ name: 'EpManageMenu' })

  const draft = ref('')
  const draftOpen = ref(false)
  const root = useTemplateRef<HTMLElement>('root')

  const selected = computed(() => options.find(option => option.value === model.value) ?? options[0])
  const noun = computed(() => label.toLowerCase())
  const draftValid = computed(() => draft.value.trim().length > 0)

  // Dividers only ever sit between actions: leading, trailing and repeated
  // ones are dropped.
  const entries = computed<Entry[]>(() => {
    const list: Entry[] = []
    for (const entry of actions) {
      if (entry === 'divider' && (list.length === 0 || list[list.length - 1] === 'divider')) continue
      list.push(entry)
    }
    if (list[list.length - 1] === 'divider') list.pop()
    return list
  })

  const isCurrent = (option: ManageMenuOption): boolean => option.value === selected.value?.value

  const isDisabled = (action: ManageMenuAction, option: ManageMenuOption | undefined): boolean => {
    if (!option) return true
    return typeof action.disabled === 'function' ? action.disabled(option) : Boolean(action.disabled)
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
    model.value = option.value
    close()
  }

  // `close` closes every menu the action was chosen from, before the consumer
  // acts, so a dialog it opens takes focus from a settled page.
  const onAction = (action: ManageMenuAction, option: ManageMenuOption | undefined, close: () => void): void => {
    close()
    if (!option) return

    emit('action', action.key, option)
    releaseFocusAfterDialog()
  }
</script>

<template>
  <div
    ref="root"
    :class="['ep-manage-menu', { 'ep-manage-menu--disabled': disabled }]"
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
        >
          <template #trigger="{ attrs, on }">
            <ep-button
              v-bind="attrs"
              class="ep-button-var--primary"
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
            <div class="ep-manage-menu__panel">
              <ul class="ep-manage-menu__rows">
                <li
                  v-for="option in options"
                  :key="option.value"
                  class="ep-manage-menu__row"
                >
                  <!-- The click lives on the wrapper so the check is part of the target;
                       the button's own click, from pointer or keyboard, bubbles here. -->
                  <span
                    class="ep-manage-menu__option"
                    @click="onSelect(option, close)"
                  >
                    <!-- Always rendered, so every name lines up; only the selected option shows it. -->
                    <Tick02
                      :class="['ep-manage-menu__check', { 'ep-manage-menu__check--hidden': !isCurrent(option) }]"
                      aria-hidden="true"
                    />
                    <ep-button
                      class="ep-button-var--ghost"
                      :size="size"
                      :aria-current="isCurrent(option) || undefined"
                    >
                      {{ option.label }}
                    </ep-button>
                  </span>
                  <ep-dropdown v-if="entries.length">
                    <template #trigger="{ attrs: rowAttrs, on: rowOn }">
                      <ep-button
                        v-bind="rowAttrs"
                        class="ep-button-var--ghost"
                        :size="size"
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
              <template v-if="creatable">
                <ep-divider />
                <ep-button
                  class="ep-button-var--ghost"
                  :size="size"
                  @click="() => { close(); onCreate() }"
                >
                  <template #icon-left>
                    <Add01 />
                  </template>
                  New {{ noun }}…
                </ep-button>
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
              class="ep-button-var--primary"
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

    <ep-overlay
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
        autocomplete="off"
        data-1p-ignore
        data-lpignore="true"
        :placeholder="`${label} name`"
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
    </ep-overlay>
  </div>
</template>
