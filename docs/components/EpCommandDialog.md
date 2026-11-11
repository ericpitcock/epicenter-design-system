# EpCommandDialog



## Props
| Name | Description | Type | Default |
|------|-------------|------|---------|
| `backdropClose` | Close when the backdrop is clicked | `boolean` | `-` |
| `hotkey` | Toggles the dialog from anywhere on the page; false to turn it off | `union` | `-` |
| `label` | Accessible name for the dialog | `string` | `-` |

## Slots
| Name | Description |
|------|-------------|
| `name` | No description available. |


::: info
This component does not use events.
:::

## CSS Custom Properties

Set any of these with a selector that matches `.ep-command-dialog` itself. The published
stylesheet is wrapped in a cascade layer, so a plain selector in your own CSS wins —
no `!important`, no `:deep()`, no need to out-specify.

Target the component's own element, not an ancestor: the component declares these
defaults on its root class, and a declaration on the element beats an inherited one.

```css
.my-app .ep-command-dialog {
  --ep-command-dialog-backdrop-bg-color: /* … */;
}
```

### Surface

| Property | Default | State |
|---|---|---|
| `--ep-command-dialog-backdrop-bg-color` | `var(--overlay-color)` | — |

### Effect

| Property | Default | State |
|---|---|---|
| `--ep-command-dialog-duration` | `var(--duration--slow)` | — |
| `--ep-command-dialog-filter` | `none` | — |
| `--ep-command-dialog-scale` | `0.9` | — |
| `--ep-command-dialog-timing-function` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | — |
| `--ep-command-dialog-translate-y` | `0` | — |

### Layout

| Property | Default | State |
|---|---|---|
| `--ep-command-dialog-offset` | `25dvh` | — |

### Spacing

| Property | Default | State |
|---|---|---|
| `--ep-command-dialog-padding` | `var(--space--4)` | — |

## Component Code

```vue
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

```

## Styles (SCSS)

```scss
// EpCommandDialog: a native modal <dialog> holding an EpCommand panel. The
// panel hangs a quarter of the way down the viewport, as Sous Chef's overlay
// does, so it does not jump when the list grows. On phones it fills the
// screen, inset slightly.
.ep-command-dialog {
  --ep-command-dialog-offset: 25dvh;
  --ep-command-dialog-padding: var(--space--4);
  --ep-command-dialog-backdrop-bg-color: var(--overlay-color);
  // A spring: a slow ease that overshoots slightly, then settles.
  --ep-command-dialog-duration: var(--duration--slow);
  --ep-command-dialog-timing-function: cubic-bezier(0.34, 1.56, 0.64, 1);
  // Where the panel starts from on open; it settles at its natural size,
  // position and sharpness.
  --ep-command-dialog-scale: 0.9;
  --ep-command-dialog-translate-y: 0;
  --ep-command-dialog-filter: none;

  position: fixed;
  overflow: visible;
  width: 100%;
  max-width: none;
  height: 100%;
  max-height: none;
  flex-direction: column;
  align-items: center;
  padding: var(--ep-command-dialog-offset) var(--ep-command-dialog-padding) var(--ep-command-dialog-padding);
  border: 0;
  margin: 0;
  background: transparent;
  color: inherit;
  inset: 0;

  &[open] {
    display: flex;
  }

  &::backdrop {
    background: var(--ep-command-dialog-backdrop-bg-color);
  }

  > .ep-command {
    filter: none;
    opacity: 1;
    scale: 1;
    transition:
      opacity var(--ep-command-dialog-duration) var(--ep-command-dialog-timing-function),
      scale var(--ep-command-dialog-duration) var(--ep-command-dialog-timing-function),
      translate var(--ep-command-dialog-duration) var(--ep-command-dialog-timing-function),
      filter var(--ep-command-dialog-duration) var(--ep-command-dialog-timing-function);
    translate: 0;

    @starting-style {
      filter: var(--ep-command-dialog-filter);
      opacity: 0;
      scale: var(--ep-command-dialog-scale);
      translate: 0 var(--ep-command-dialog-translate-y);
    }
  }

  @media (width < 40rem) {
    padding: var(--ep-command-dialog-padding);

    > .ep-command {
      flex: 1 1 auto;
    }
  }
}

```