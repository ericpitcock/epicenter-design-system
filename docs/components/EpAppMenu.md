# EpAppMenu



## Props
| Name | Description | Type | Default |
|------|-------------|------|---------|
| `alignRight` | Opens the panel toward the left, for a trigger at the end of a header. | `boolean` | `-` |
| `columns` | How many tiles across the grid is. The panel is that many tiles wide however many apps there are. Ignored by the list layout. | `number` | `-` |
| `current` | The key of the app you're in. Its tile is filled with its accent and marked as the current page. | `string` | `-` |
| `disabledLabel` | Read by screen readers after a disabled app's name. | `string` | `-` |
| `items` | The apps, in order. | `Array` | `-` |
| `label` | Names the trigger and the panel for assistive tech. | `string` | `-` |
| `layout` | A grid of square tiles, or a column of rows. | `union` | `-` |

## Slots
| Name | Description |
|------|-------------|
| `trigger` | Replaces the default trigger. Bind `attrs` and `on` to the element that opens the menu. |
| `icon` | Replaces an app's icon. |


::: info
This component does not use events.
:::

## CSS Custom Properties

Set any of these with a selector that matches `.ep-app-menu` itself. The published
stylesheet is wrapped in a cascade layer, so a plain selector in your own CSS wins —
no `!important`, no `:deep()`, no need to out-specify.

Target the component's own element, not an ancestor: the component declares these
defaults on its root class, and a declaration on the element beats an inherited one.

```css
.my-app .ep-app-menu {
  --ep-app-menu-bg-color: /* … */;
}
```

### Surface

| Property | Default | State |
|---|---|---|
| `--ep-app-menu-bg-color` | `var(--interface-surface)` | — |
| `--ep-app-menu-tile-hover-bg-color` | `var(--interface-foreground)` | hover |
| `--ep-app-menu-tile-selected-bg-color` | `color-mix(in srgb, var(--ep-app-menu-icon-text-color) 8%, transparent)` | selected |

### Border

| Property | Default | State |
|---|---|---|
| `--ep-app-menu-border-color` | `var(--border-color)` | — |
| `--ep-app-menu-border-radius` | `var(--border-radius--large)` | — |
| `--ep-app-menu-tile-border-radius` | `var(--border-radius--default)` | — |
| `--ep-app-menu-tile-hover-border-color` | `var(--border-color)` | hover |
| `--ep-app-menu-tile-selected-border-color` | `var(--border-color)` | selected |

### Spacing

| Property | Default | State |
|---|---|---|
| `--ep-app-menu-gap` | `0.6rem` | — |
| `--ep-app-menu-padding` | `var(--space--4)` | — |
| `--ep-app-menu-tile-gap` | `var(--space--2)` | — |
| `--ep-app-menu-tile-padding-block` | `var(--space--1)` | — |
| `--ep-app-menu-tile-padding-inline` | `var(--space--1)` | — |

### Box

| Property | Default | State |
|---|---|---|
| `--ep-app-menu-icon-size` | `3.2rem` | — |
| `--ep-app-menu-min-width` | `auto` | — |
| `--ep-app-menu-tile-aspect-ratio` | `1` | — |
| `--ep-app-menu-tile-min-height` | `auto` | — |
| `--ep-app-menu-tile-size` | `8.8rem` | — |

### Text

| Property | Default | State |
|---|---|---|
| `--ep-app-menu-icon-text-color` | `var(--primary-color)` | — |
| `--ep-app-menu-label-font-size` | `var(--font-size--small)` | — |
| `--ep-app-menu-label-line-height` | `var(--text-line-height--tight)` | — |
| `--ep-app-menu-label-text-align` | `center` | — |
| `--ep-app-menu-label-white-space` | `normal` | — |
| `--ep-app-menu-tile-disabled-text-color` | `var(--text-color--subtle)` | disabled |
| `--ep-app-menu-tile-selected-font-variation-settings` | `var(--font-weight--semi-bold)` | selected |
| `--ep-app-menu-tile-selected-text-color` | `var(--text-color--loud)` | selected |
| `--ep-app-menu-tile-text-color` | `var(--text-color)` | — |

### Effect

| Property | Default | State |
|---|---|---|
| `--ep-app-menu-shadow` | `var(--shadow--dropdown)` | — |
| `--ep-app-menu-tile-disabled-opacity` | `0.6` | disabled |
| `--ep-app-menu-tile-focus-outline-offset` | `calc(var(--focus-outline-width) * -1)` | focus |

### Layout

| Property | Default | State |
|---|---|---|
| `--ep-app-menu-tile-flex-direction` | `column` | — |
| `--ep-app-menu-tile-justify-content` | `center` | — |

## Component Code

```vue
<script setup lang="ts">
  import More03 from '@ericpitcock/epicenter-icons-vue/More03'
  import { computed } from 'vue'

  import type { AppMenuItem } from '../../types'
  import EpButton from '../button/EpButton.vue'
  import EpDropdown from '../dropdown/EpDropdown.vue'

  interface Props {
    /** Opens the panel toward the left, for a trigger at the end of a header. */
    alignRight?: boolean
    /** How many tiles across the grid is. The panel is that many tiles wide however many apps there are. Ignored by the list layout. */
    columns?: number
    /** The key of the app you're in. Its tile is filled with its accent and marked as the current page. */
    current?: string
    /** Read by screen readers after a disabled app's name. */
    disabledLabel?: string
    /** The apps, in order. */
    items: AppMenuItem[]
    /** Names the trigger and the panel for assistive tech. */
    label?: string
    /** A grid of square tiles, or a column of rows. */
    layout?: 'grid' | 'list'
  }

  const {
    alignRight = false,
    columns = 2,
    current = undefined,
    disabledLabel = 'Coming soon',
    items,
    label = 'Apps',
    layout = 'grid',
  } = defineProps<Props>()

  defineSlots<{
    /** Replaces the default trigger. Bind `attrs` and `on` to the element that opens the menu. */
    trigger?: (props: { attrs: Record<string, unknown>, on: Record<string, unknown> }) => unknown
    /** Replaces an app's icon. */
    icon?: (props: { item: AppMenuItem }) => unknown
  }>()

  defineOptions({ name: 'EpAppMenu' })

  // Fixed tracks, so the panel's width comes from the column count alone.
  const gridStyle = computed(() =>
    layout === 'grid'
      ? { gridTemplateColumns: `repeat(${columns}, var(--ep-app-menu-tile-size))` }
      : undefined,
  )

  const isCurrent = (item: AppMenuItem): boolean => item.key === current

  // An app that isn't live has nowhere to go — unless you're already in it.
  const isLinked = (item: AppMenuItem): boolean =>
    !item.disabled || isCurrent(item)

  const element = (item: AppMenuItem): string => {
    if (!isLinked(item)) return 'span'
    return item.to ? 'router-link' : 'a'
  }

  // Only the attributes the element takes. An `href: undefined` falls through
  // RouterLink onto its <a> and erases the href it resolved.
  const linkAttrs = (item: AppMenuItem): Record<string, unknown> => {
    if (!isLinked(item)) return { title: disabledLabel }
    return item.to ? { to: item.to } : { href: item.href }
  }
</script>

<template>
  <ep-dropdown
    :align-right="alignRight"
    :auto-focus="false"
  >
    <template #trigger="{ attrs, on }">
      <!-- @slot Replaces the default trigger. Bind `attrs` and `on` to the element that opens the menu. -->
      <slot
        name="trigger"
        :attrs="attrs"
        :on="on"
      >
        <ep-button
          class="ep-button-var--ghost ep-app-menu__trigger"
          :aria-label="label"
          v-bind="attrs"
          v-on="on"
        >
          <template #icon-left>
            <More03 />
          </template>
        </ep-button>
      </slot>
    </template>

    <template #content="{ close }">
      <nav
        :class="['ep-app-menu', { 'ep-app-menu--list': layout === 'list' }]"
        :aria-label="label"
        @keydown.esc="close"
      >
        <ul
          class="ep-app-menu__grid"
          :style="gridStyle"
        >
          <li
            v-for="item in items"
            :key="item.key"
          >
            <component
              :is="element(item)"
              :class="[
                'ep-app-menu__tile',
                {
                  'ep-app-menu__tile--current': isCurrent(item),
                  'ep-app-menu__tile--disabled': !isLinked(item),
                },
              ]"
              v-bind="linkAttrs(item)"
              :aria-current="isCurrent(item) ? 'page' : undefined"
              :style="item.accent ? { '--ep-app-menu-icon-text-color': item.accent } : undefined"
              @click="isLinked(item) && close()"
            >
              <span
                class="ep-app-menu__icon"
                aria-hidden="true"
              >
                <!-- @slot Replaces an app's icon. -->
                <slot
                  name="icon"
                  :item="item"
                >
                  <component
                    :is="item.icon"
                    v-if="item.icon"
                  />
                </slot>
              </span>
              <span class="ep-app-menu__label">{{ item.label }}</span>
              <span
                v-if="!isLinked(item)"
                class="ep-app-menu__disabled-text"
              >, {{ disabledLabel.toLowerCase() }}</span>
            </component>
          </li>
        </ul>
      </nav>
    </template>
  </ep-dropdown>
</template>

```

## Styles (SCSS)

```scss
@use '../mixins/mixins' as *;

// The panel of a dropdown that switches between a family of apps. A grid of
// square tiles by default, laid out to be recognised by position; or, with
// .ep-app-menu--list, a column of rows. Either way it is a <nav> of links,
// not an EpMenu: these are places to go, not commands.

// The app you are in is the tile filled with a tint of its accent. The
// accent is set per tile, inline, as --ep-app-menu-icon-text-color.
.ep-app-menu {
  // Panel
  --ep-app-menu-min-width: auto;
  --ep-app-menu-padding: var(--space--4);
  --ep-app-menu-gap: 0.6rem;
  --ep-app-menu-bg-color: var(--interface-surface);
  --ep-app-menu-border-color: var(--border-color);
  --ep-app-menu-border-radius: var(--border-radius--large);
  --ep-app-menu-shadow: var(--shadow--dropdown);

  // Tile. The grid track sets the width and the height follows it, so the
  // icon and label are centred in it as a pair.
  --ep-app-menu-tile-size: 8.8rem;
  --ep-app-menu-tile-aspect-ratio: 1;
  --ep-app-menu-tile-min-height: auto;
  --ep-app-menu-tile-flex-direction: column;
  --ep-app-menu-tile-justify-content: center;
  --ep-app-menu-tile-padding-inline: var(--space--1);
  --ep-app-menu-tile-padding-block: var(--space--1);
  --ep-app-menu-tile-gap: var(--space--2);
  --ep-app-menu-tile-border-radius: var(--border-radius--default);
  --ep-app-menu-tile-text-color: var(--text-color);
  --ep-app-menu-tile-hover-bg-color: var(--interface-foreground);
  --ep-app-menu-tile-hover-border-color: var(--border-color);
  --ep-app-menu-tile-selected-bg-color: color-mix(in srgb, var(--ep-app-menu-icon-text-color) 8%, transparent);
  --ep-app-menu-tile-selected-border-color: var(--border-color);
  --ep-app-menu-tile-selected-text-color: var(--text-color--loud);
  --ep-app-menu-tile-selected-font-variation-settings: var(--font-weight--semi-bold);
  --ep-app-menu-tile-disabled-text-color: var(--text-color--subtle);
  --ep-app-menu-tile-disabled-opacity: 0.6;
  // Inside the tile, so a ring never runs into its neighbour.
  --ep-app-menu-tile-focus-outline-offset: calc(var(--focus-outline-width) * -1);

  // Icon: just the glyph, in the app's color. The tile is the box.
  --ep-app-menu-icon-size: 3.2rem;
  --ep-app-menu-icon-text-color: var(--primary-color);

  // Label. A two-word name wraps in a tile, so it stays centred and tight.
  --ep-app-menu-label-font-size: var(--font-size--small);
  --ep-app-menu-label-line-height: var(--text-line-height--tight);
  --ep-app-menu-label-text-align: center;
  --ep-app-menu-label-white-space: normal;

  min-width: var(--ep-app-menu-min-width);
  box-sizing: border-box;
  padding: var(--ep-app-menu-padding);
  border: var(--border-width--hairline) solid var(--ep-app-menu-border-color);
  border-radius: var(--ep-app-menu-border-radius);
  background: var(--ep-app-menu-bg-color);
  box-shadow: var(--ep-app-menu-shadow);
}

// A column of rows, [ icon  label ], read top to bottom like a menu.
.ep-app-menu--list {
  --ep-app-menu-min-width: 20rem;
  --ep-app-menu-padding: 0.6rem;
  --ep-app-menu-gap: 0.2rem;
  --ep-app-menu-tile-aspect-ratio: auto;
  --ep-app-menu-tile-min-height: var(--control-height--large);
  --ep-app-menu-tile-flex-direction: row;
  --ep-app-menu-tile-justify-content: flex-start;
  --ep-app-menu-tile-padding-inline: var(--space--3);
  --ep-app-menu-tile-gap: var(--space--3);
  --ep-app-menu-icon-size: 2rem;
  --ep-app-menu-label-font-size: var(--font-size--default);
  --ep-app-menu-label-text-align: start;
  --ep-app-menu-label-white-space: nowrap;
}

// Fixed tracks: the panel is as wide as its columns however many apps there
// are. The component sets the column count inline; two make four apps a
// square.
.ep-app-menu__grid {
  display: grid;
  padding: 0;
  margin: 0;
  gap: var(--ep-app-menu-gap);
  grid-template-columns: repeat(2, var(--ep-app-menu-tile-size));
  list-style: none;

  .ep-app-menu--list & {
    grid-template-columns: 1fr;
  }
}

.ep-app-menu__tile {
  // Resolved here rather than inherited from the root, so it tints with this
  // tile's own accent.
  --ep-app-menu-tile-selected-bg-color: color-mix(in srgb, var(--ep-app-menu-icon-text-color) 8%, transparent);

  // Holds the visually hidden disabled text.
  position: relative;
  display: flex;
  min-height: var(--ep-app-menu-tile-min-height);
  box-sizing: border-box;
  flex-direction: var(--ep-app-menu-tile-flex-direction);
  align-items: center;
  justify-content: var(--ep-app-menu-tile-justify-content);
  padding: var(--ep-app-menu-tile-padding-block) var(--ep-app-menu-tile-padding-inline);
  border: var(--border-width--hairline) solid transparent;
  border-radius: var(--ep-app-menu-tile-border-radius);
  aspect-ratio: var(--ep-app-menu-tile-aspect-ratio);
  background: transparent;
  color: var(--ep-app-menu-tile-text-color);
  gap: var(--ep-app-menu-tile-gap);
  text-decoration: none;

  &:focus-visible {
    outline-offset: var(--ep-app-menu-tile-focus-outline-offset);
  }

  // Only a link hovers: the current tile is already filled, and a disabled
  // one goes nowhere.
  &:is(a):not(.ep-app-menu__tile--current) {
    @include hover {
      border-color: var(--ep-app-menu-tile-hover-border-color);
      background: var(--ep-app-menu-tile-hover-bg-color);
      cursor: pointer;
    }
  }
}

.ep-app-menu__tile--current {
  border-color: var(--ep-app-menu-tile-selected-border-color);
  background: var(--ep-app-menu-tile-selected-bg-color);

  .ep-app-menu__label {
    color: var(--ep-app-menu-tile-selected-text-color);
    font-variation-settings: var(--ep-app-menu-tile-selected-font-variation-settings);
  }
}

.ep-app-menu__tile--disabled {
  --ep-app-menu-icon-text-color: var(--ep-app-menu-tile-disabled-text-color);

  color: var(--ep-app-menu-tile-disabled-text-color);
  cursor: default;
  opacity: var(--ep-app-menu-tile-disabled-opacity);
}

.ep-app-menu__icon {
  display: grid;
  flex: none;
  color: var(--ep-app-menu-icon-text-color);
  place-items: center;

  .ep-icon {
    --ep-icon-width: var(--ep-app-menu-icon-size);
    --ep-icon-height: var(--ep-app-menu-icon-size);
  }

  // A custom icon that isn't an EpIcon still gets the size.
  > :not(.ep-icon) {
    width: var(--ep-app-menu-icon-size);
    height: var(--ep-app-menu-icon-size);
  }
}

.ep-app-menu__label {
  font-size: var(--ep-app-menu-label-font-size);
  line-height: var(--ep-app-menu-label-line-height);
  text-align: var(--ep-app-menu-label-text-align);
  white-space: var(--ep-app-menu-label-white-space);
}

// Dimmed is enough to see; this is for screen readers.
.ep-app-menu__disabled-text {
  position: absolute;
  overflow: hidden;
  width: var(--border-width--hairline);
  height: var(--border-width--hairline);
  clip-path: inset(50%);
  white-space: nowrap;
}

```