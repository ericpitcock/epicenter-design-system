# EpScrollArea



`EpScrollArea` is a scrolling region with the details already handled, so you don’t have to remember them each time.

- **Room after the last item.** A spacer lets the end of the content scroll up to the middle of the area instead of staying pinned to the bottom edge. It’s half the scroll area’s own height, not half the viewport, so it fits a small panel and a full page alike. Set `--ep-scroll-area-spacer-height` to change it (`50vh` for a page-height scroller), or use `flush` to remove it.
- **Sticky headers don’t cover things.** Set `--ep-scroll-area-scroll-padding-block-start` to your sticky header’s height and anchor links, `scrollIntoView()`, and keyboard focus land below it.
- **Keyboard access.** The area is a tab stop so it can be scrolled with the arrow keys. Turn `focusable` off when the content has its own focusable items. Pass `label` to name it as a region.
- **No scroll chaining.** Reaching the end doesn’t start scrolling the page behind it.
- **No layout shift.** The scrollbar gutter is reserved, so content doesn’t move when the scrollbar appears.

The area needs a height to scroll. It fills its parent by default (`height: 100%`), and it can shrink as a flex child. If you set only `--ep-scroll-area-max-height`, the area has no fixed height, so the spacer collapses to 0.

## Usage
```vue
<template>
  <div style="height: 40rem;">
    <ep-scroll-area label="Activity">
      <p v-for="item in items" :key="item.id">{{ item.text }}</p>
    </ep-scroll-area>
  </div>
</template>
```

    

## Props
| Name | Description | Type | Default |
|------|-------------|------|---------|
| `flush` | Removes the scroll space after the last item. | `boolean` | `-` |
| `focusable` | Makes the area a tab stop so keyboard users can scroll it. Turn off
when the content has its own focusable items, such as a menu. | `boolean` | `-` |
| `hideScrollbar` | Hides the scrollbar while keeping the area scrollable. | `boolean` | `-` |
| `label` | Names the region for assistive tech. Adds role="region" when set. | `string` | `-` |

## Slots
| Name | Description |
|------|-------------|
| `default` | Scrollable content |


::: info
This component does not use events.
:::

## CSS Custom Properties

Set any of these with a selector that matches `.ep-scroll-area` itself. The published
stylesheet is wrapped in a cascade layer, so a plain selector in your own CSS wins —
no `!important`, no `:deep()`, no need to out-specify.

Target the component's own element, not an ancestor: the component declares these
defaults on its root class, and a declaration on the element beats an inherited one.

```css
.my-app .ep-scroll-area {
  --ep-scroll-area-content-padding: /* … */;
}
```

### Spacing

| Property | Default | State |
|---|---|---|
| `--ep-scroll-area-content-padding` | `0` | — |
| `--ep-scroll-area-scroll-padding-block-end` | `0` | — |
| `--ep-scroll-area-scroll-padding-block-start` | `0` | — |

### Box

| Property | Default | State |
|---|---|---|
| `--ep-scroll-area-height` | `100%` | — |
| `--ep-scroll-area-max-height` | `none` | — |
| `--ep-scroll-area-spacer-height` | `50%` | — |

## Component Code

```vue
<script setup lang="ts">
  import { computed, useTemplateRef } from 'vue'

  const {
    label,
    focusable = true,
    flush = false,
    hideScrollbar = false,
  } = defineProps<Props>()

  defineOptions({ name: 'EpScrollArea' })

  interface Props {
    /** Removes the scroll space after the last item. */
    flush?: boolean
    /**
     * Makes the area a tab stop so keyboard users can scroll it. Turn off
     * when the content has its own focusable items, such as a menu.
     */
    focusable?: boolean
    /** Hides the scrollbar while keeping the area scrollable. */
    hideScrollbar?: boolean
    /** Names the region for assistive tech. Adds role="region" when set. */
    label?: string
  }

  const scrollArea = useTemplateRef<HTMLDivElement>('scrollArea')

  const classes = computed(() => [
    'ep-scroll-area',
    flush && 'ep-scroll-area--flush',
    hideScrollbar && 'ep-scroll-area--no-scrollbar',
  ])

  defineExpose({
    scrollArea,
  })
</script>

<template>
  <div
    ref="scrollArea"
    :class="classes"
    :role="label ? 'region' : undefined"
    :aria-label="label"
    :tabindex="focusable ? 0 : undefined"
  >
    <div class="ep-scroll-area__content">
      <!-- @slot Scrollable content -->
      <slot />
    </div>
  </div>
</template>

```

## Styles (SCSS)

```scss
@use '../mixins/mixins' as *;

// A nested scroll region. The ::after spacer adds room past the last item so
// it can scroll up off the bottom edge. Its percentage height resolves against
// the scroller's own height, so the default is "half of this scroller" rather
// than half the viewport. A scroller sized only by max-height has no definite
// height, so the percentage falls back to auto and the spacer collapses to 0.
// Set --ep-scroll-area-spacer-height to 50vh for a page-height scroller.
.ep-scroll-area {
  --ep-scroll-area-height: 100%;
  --ep-scroll-area-max-height: none;
  --ep-scroll-area-content-padding: 0;
  --ep-scroll-area-spacer-height: 50%;
  --ep-scroll-area-scroll-padding-block-start: 0;
  --ep-scroll-area-scroll-padding-block-end: 0;

  display: block;
  overflow: auto;
  height: var(--ep-scroll-area-height);
  min-height: 0;
  max-height: var(--ep-scroll-area-max-height);
  overscroll-behavior: contain;
  scroll-padding-block-end: var(--ep-scroll-area-scroll-padding-block-end);
  scroll-padding-block-start: var(--ep-scroll-area-scroll-padding-block-start);
  scrollbar-gutter: stable;

  &::after {
    display: block;
    height: var(--ep-scroll-area-spacer-height);
    content: '';
  }

  &__content {
    padding: var(--ep-scroll-area-content-padding);
  }

  &--flush {
    --ep-scroll-area-spacer-height: 0;
  }

  &--no-scrollbar {
    scrollbar-gutter: auto;
    @include no-scrollbar;
  }
}

```