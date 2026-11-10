<script setup lang="ts">
  import { useEventListener } from '@vueuse/core'
  import { computed, nextTick, onMounted, useTemplateRef, watch } from 'vue'

  import { matchesShortcut, parseHotkey } from '../../utils/command-core'

  import EpCommand from './EpCommand.vue'

  interface Props {
    /** Close when the backdrop is clicked */
    backdropClose?: boolean
    /** Toggles the dialog from anywhere on the page; false to turn it off */
    hotkey?: string | false
    /** Accessible name for the dialog */
    label?: string
  }

  const {
    backdropClose = true,
    hotkey = 'mod+k',
    label = 'Command palette',
  } = defineProps<Props>()

  const open = defineModel<boolean>('open', { default: false })

  // Everything else (groups, scopes, search, v-model:query, slots, events) is
  // forwarded to the EpCommand inside.
  defineOptions({ name: 'EpCommandDialog', inheritAttrs: false })

  const dialog = useTemplateRef<HTMLDialogElement>('dialog')
  const command = useTemplateRef<InstanceType<typeof EpCommand>>('command')

  const hotkeyKeys = computed(() => hotkey ? parseHotkey(hotkey) : null)

  const sync = (): void => {
    const el = dialog.value
    if (!el) return

    if (open.value && !el.open) {
      el.showModal()
      nextTick(() => command.value?.focus())
    } else if (!open.value && el.open) {
      el.close()
    }
  }

  onMounted(sync)
  watch(open, () => nextTick(sync))

  useEventListener(window, 'keydown', (event: KeyboardEvent) => {
    if (!hotkeyKeys.value || event.defaultPrevented) return
    if (!matchesShortcut(event, hotkeyKeys.value)) return

    event.preventDefault()
    open.value = !open.value
  })

  const onBackdropClick = (): void => {
    if (backdropClose) open.value = false
  }

  // Every close path ends here: EpCommand's Escape ladder, a backdrop click,
  // the hotkey, or the dialog being closed natively.
  const onNativeClose = (): void => {
    open.value = false
  }

  // EpCommand handles Escape itself, one level at a time (view, page, query,
  // scope, close). The browser's own Escape-closes-the-dialog would skip all
  // of that, so it is cancelled.
  const onCancel = (event: Event): void => {
    event.preventDefault()
  }

  defineExpose({
    focus: () => command.value?.focus(),
    clearRecents: () => command.value?.clearRecents(),
  })
</script>

<template>
  <Teleport to="body">
    <dialog
      ref="dialog"
      class="ep-command-dialog"
      :aria-label="label"
      @click.self="onBackdropClick"
      @cancel="onCancel"
      @close="onNativeClose"
    >
      <ep-command
        v-if="open"
        ref="command"
        v-bind="$attrs"
        :label="label"
        closable
        autofocus
        @close="open = false"
      >
        <template
          v-for="(_, name) in $slots"
          #[name]="slotProps"
        >
          <slot
            :name="name"
            v-bind="slotProps ?? {}"
          />
        </template>
      </ep-command>
    </dialog>
  </Teleport>
</template>
