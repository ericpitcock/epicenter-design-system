# EpZoomControl



## Props
| Name | Description | Type | Default |
|------|-------------|------|---------|
| `canZoomIn` | False at the consumer's maximum zoom; disables every zoom-in control. | `boolean` | `-` |
| `canZoomOut` | False at the consumer's minimum zoom; disables every zoom-out control. | `boolean` | `-` |
| `shortcuts` | Shortcut hints shown in the menu; the consumer binds the keys themselves. | `Partial` | `-` |
| `zoom` | The current zoom, where 1 is 100%. | `number` | `-` |

## Events
| Name    | Description                 | Payload    |
|---------|-----------------------------|------------|
| `zoom-in` | - | - |
| `zoom-out` | - | - |
| `zoom-to-actual` | - | - |
| `zoom-to-fit` | - | - |


::: info
This component does not use slots.
:::

## CSS Custom Properties

Set any of these with a selector that matches `.ep-zoom-control` itself. The published
stylesheet is wrapped in a cascade layer, so a plain selector in your own CSS wins —
no `!important`, no `:deep()`, no need to out-specify.

Target the component's own element, not an ancestor: the component declares these
defaults on its root class, and a declaration on the element beats an inherited one.

```css
.my-app .ep-zoom-control {
  --ep-zoom-control-bg-color: /* … */;
}
```

### Surface

| Property | Default | State |
|---|---|---|
| `--ep-zoom-control-bg-color` | `var(--interface-surface)` | — |

### Border

| Property | Default | State |
|---|---|---|
| `--ep-zoom-control-border-color` | `var(--border-color)` | — |
| `--ep-zoom-control-border-radius` | `var(--border-radius--large)` | — |

### Box

| Property | Default | State |
|---|---|---|
| `--ep-zoom-control-level-min-width` | `6rem` | — |

### Spacing

| Property | Default | State |
|---|---|---|
| `--ep-zoom-control-padding` | `var(--space--1)` | — |
| `--ep-zoom-control-shortcut-gap` | `var(--space--6)` | — |

### Text

| Property | Default | State |
|---|---|---|
| `--ep-zoom-control-shortcut-text-color` | `var(--text-color--subtle)` | — |

## Component Code

```vue
<script setup lang="ts">
  import MinusSign from '@ericpitcock/epicenter-icons-vue/MinusSign'
  import PlusSign from '@ericpitcock/epicenter-icons-vue/PlusSign'
  import { computed } from 'vue'

  import EpButton from '../button/EpButton.vue'
  import EpDropdown from '../dropdown/EpDropdown.vue'
  import EpMenu from '../menu/EpMenu.vue'
  import EpMenuItem from '../menu/EpMenuItem.vue'

  type ZoomAction = 'in' | 'out' | 'actual' | 'fit'

  // The control only shows the level and reports what was asked for: the
  // consumer does the zooming, sets the limits and binds the keys.
  interface Props {
    /** False at the consumer's maximum zoom; disables every zoom-in control. */
    canZoomIn?: boolean
    /** False at the consumer's minimum zoom; disables every zoom-out control. */
    canZoomOut?: boolean
    /** Shortcut hints shown in the menu; the consumer binds the keys themselves. */
    shortcuts?: Partial<Record<ZoomAction, string>>
    /** The current zoom, where 1 is 100%. */
    zoom: number
  }

  const {
    canZoomIn = true,
    canZoomOut = true,
    shortcuts = {},
    zoom,
  } = defineProps<Props>()

  const emit = defineEmits<{
    'zoom-in': []
    'zoom-out': []
    'zoom-to-actual': []
    'zoom-to-fit': []
  }>()

  defineOptions({
    name: 'EpZoomControl',
  })

  const DEFAULT_SHORTCUTS: Record<ZoomAction, string> = {
    in: '⌘ +',
    out: '⌘ −',
    actual: '⌘ 0',
    fit: '⇧ 1',
  }

  const zoomLabel = computed(() => `${Math.round(zoom * 100)}%`)

  // Stepping in or out keeps the menu open so it can be clicked again.
  const items = computed(() => {
    const keys = { ...DEFAULT_SHORTCUTS, ...shortcuts }
    return [
      {
        label: 'Zoom In',
        shortcut: keys.in,
        keepOpen: true,
        disabled: !canZoomIn,
        run: () => emit('zoom-in'),
      },
      {
        label: 'Zoom Out',
        shortcut: keys.out,
        keepOpen: true,
        disabled: !canZoomOut,
        run: () => emit('zoom-out'),
      },
      null,
      {
        label: 'Zoom to 100%',
        shortcut: keys.actual,
        keepOpen: false,
        disabled: false,
        run: () => emit('zoom-to-actual'),
      },
      {
        label: 'Zoom to Fit',
        shortcut: keys.fit,
        keepOpen: false,
        disabled: false,
        run: () => emit('zoom-to-fit'),
      },
    ]
  })
</script>

<template>
  <!-- wheel.prevent: a pinch over the controls would zoom the page. -->
  <div
    class="ep-zoom-control"
    role="group"
    aria-label="Zoom"
    @wheel.prevent
  >
    <EpButton
      class="ep-button-var--ghost"
      size="small"
      aria-label="Zoom out"
      :disabled="!canZoomOut"
      @click="emit('zoom-out')"
    >
      <template #icon-left>
        <MinusSign />
      </template>
    </EpButton>
    <EpDropdown :auto-focus="false">
      <template #trigger="{ attrs, on }">
        <EpButton
          v-bind="attrs"
          class="ep-button-var--ghost ep-zoom-control__level"
          size="small"
          title="Zoom options"
          v-on="on"
        >
          {{ zoomLabel }}
        </EpButton>
      </template>

      <template #content="{ close }">
        <EpMenu
          class="ep-zoom-control__menu"
          @escape="close"
          @tab="close"
        >
          <template
            v-for="(item, index) in items"
            :key="index"
          >
            <EpMenuItem
              v-if="item"
              :disabled="item.disabled"
              @select="item.run(); if (!item.keepOpen) close()"
            >
              <EpButton
                class="ep-button--menu-item"
                :disabled="item.disabled"
                tabindex="-1"
              >
                {{ item.label }}
                <template #icon-right>
                  <kbd class="ep-zoom-control__shortcut">{{ item.shortcut }}</kbd>
                </template>
              </EpButton>
            </EpMenuItem>
            <EpMenuItem
              v-else
              type="divider"
            />
          </template>
        </EpMenu>
      </template>
    </EpDropdown>
    <EpButton
      class="ep-button-var--ghost"
      size="small"
      aria-label="Zoom in"
      :disabled="!canZoomIn"
      @click="emit('zoom-in')"
    >
      <template #icon-left>
        <PlusSign />
      </template>
    </EpButton>
  </div>
</template>

```

## Styles (SCSS)

```scss
.ep-zoom-control {
  --ep-zoom-control-bg-color: var(--interface-surface);
  --ep-zoom-control-border-color: var(--border-color);
  --ep-zoom-control-border-radius: var(--border-radius--large);
  --ep-zoom-control-padding: var(--space--1);
  --ep-zoom-control-level-min-width: 6rem;
  --ep-zoom-control-shortcut-text-color: var(--text-color--subtle);
  --ep-zoom-control-shortcut-gap: var(--space--6);

  display: flex;
  align-items: center;
  padding: var(--ep-zoom-control-padding);
  border: var(--border-width--hairline) solid
    var(--ep-zoom-control-border-color);
  border-radius: var(--ep-zoom-control-border-radius);
  background: var(--ep-zoom-control-bg-color);
  box-shadow: var(--shadow--dropdown);
}

// − and + sit on the pill's own surface: disabled at a zoom limit, they dim
// their icon without drawing a box of their own.
.ep-zoom-control > .ep-button {
  --ep-button-disabled-bg-color: transparent;
  --ep-button-disabled-border-color: transparent;
}

.ep-zoom-control__level {
  min-width: var(--ep-zoom-control-level-min-width);
  font-variant-numeric: tabular-nums;

  // EpButton's label grows to fill the button and is left-aligned.
  .ep-button__label {
    text-align: center;
  }
}

// Centred on the level; near the bottom of the window it flips above.
.ep-zoom-control .ep-dropdown {
  // span-all, not center: a center cell is only as wide as the level, so
  // the wider panel overflows every fallback and never flips.
  --ep-dropdown-position-area: block-end span-all;
}

.ep-zoom-control__menu {
  --ep-menu-padding: 1rem 0;

  box-shadow: var(--shadow--dropdown);
}

.ep-zoom-control__shortcut {
  color: var(--ep-zoom-control-shortcut-text-color);
  font-family: inherit;
  font-size: inherit;
  margin-inline-start: var(--ep-zoom-control-shortcut-gap);
  white-space: nowrap;
}

// The hint follows its item's colour when hovered (the menu's contrast
// colour) and when disabled (dimmed).
.ep-menu__item:hover .ep-zoom-control__shortcut,
.ep-menu__item:focus-visible .ep-zoom-control__shortcut,
.ep-menu__item[aria-disabled='true'] .ep-zoom-control__shortcut {
  color: inherit;
}

```