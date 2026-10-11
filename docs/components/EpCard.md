# EpCard



## Props
| Name | Description | Type | Default |
|------|-------------|------|---------|
| `ariaLabel` | Accessible name for the card's primary action. Needed when there is no title. | `string` | `-` |
| `meta` | Secondary line under the title, e.g. a count or a date. | `string` | `-` |
| `selected` | Marks the card as the current choice, e.g. in a picker. | `boolean` | `-` |
| `title` | The card's name. Also the text of its primary action. | `string` | `-` |

## Slots
| Name | Description |
|------|-------------|
| `media` | Image or video, filling the media box |
| `badge` | Overlaid at the media's top-start corner, e.g. an EpBadge |
| `title` | Title content. Falls back to the title prop |
| `meta` | Secondary line. Falls back to the meta prop |
| `default` | Anything else in the body |
| `actions` | Buttons overlaid at the media's top-end corner. Shown on hover or focus with a fine pointer, always on touch |


::: info
This component does not use events.
:::

## CSS Custom Properties

Set any of these with a selector that matches `.ep-card` itself. The published
stylesheet is wrapped in a cascade layer, so a plain selector in your own CSS wins —
no `!important`, no `:deep()`, no need to out-specify.

Target the component's own element, not an ancestor: the component declares these
defaults on its root class, and a declaration on the element beats an inherited one.

```css
.my-app .ep-card {
  --ep-card-actions-gap: /* … */;
}
```

### Spacing

| Property | Default | State |
|---|---|---|
| `--ep-card-actions-gap` | `var(--space--1)` | — |
| `--ep-card-body-gap` | `var(--space--1)` | — |
| `--ep-card-body-padding` | `var(--space--3)` | — |
| `--ep-card-title-gap` | `var(--space--1)` | — |

### Layout

| Property | Default | State |
|---|---|---|
| `--ep-card-actions-right` | `var(--space--2)` | — |
| `--ep-card-actions-top` | `var(--space--2)` | — |
| `--ep-card-badge-left` | `var(--space--2)` | — |
| `--ep-card-badge-top` | `var(--space--2)` | — |
| `--ep-card-media-object-fit` | `cover` | — |

### Effect

| Property | Default | State |
|---|---|---|
| `--ep-card-actions-transition` | `opacity var(--duration--fast) ease` | — |
| `--ep-card-hover-shadow` | `var(--shadow--overlap)` | hover |
| `--ep-card-selected-shadow` | `0 0 0 var(--border-width--thick) var(--primary-color)` | selected |
| `--ep-card-shadow` | `none` | — |
| `--ep-card-transition` | `border-color var(--duration--fast) ease, box-shadow var(--duration--fast) ease` | — |

### Surface

| Property | Default | State |
|---|---|---|
| `--ep-card-bg-color` | `var(--interface-surface)` | — |
| `--ep-card-media-bg-color` | `var(--interface-foreground)` | — |

### Border

| Property | Default | State |
|---|---|---|
| `--ep-card-border-color` | `var(--border-color)` | — |
| `--ep-card-border-radius` | `var(--border-radius--large)` | — |
| `--ep-card-border-style` | `solid` | — |
| `--ep-card-border-width` | `var(--border-width--hairline)` | — |
| `--ep-card-hover-border-color` | `var(--border-color--lighter)` | hover |
| `--ep-card-selected-border-color` | `var(--primary-color)` | selected |

### Box

| Property | Default | State |
|---|---|---|
| `--ep-card-media-aspect-ratio` | `4 / 3` | — |

### Text

| Property | Default | State |
|---|---|---|
| `--ep-card-meta-font-size` | `var(--font-size--small)` | — |
| `--ep-card-meta-text-color` | `var(--text-color--subtle)` | — |
| `--ep-card-text-color` | `var(--text-color)` | — |
| `--ep-card-title-font-size` | `var(--font-size--default)` | — |
| `--ep-card-title-font-variation-settings` | `var(--font-weight--semi-bold)` | — |
| `--ep-card-title-text-color` | `var(--text-color--loud)` | — |

## Component Code

```vue
<script setup lang="ts">
  import { computed, useAttrs, useSlots } from 'vue'

  interface Props {
    /** Accessible name for the card's primary action. Needed when there is no title. */
    ariaLabel?: string
    /** Secondary line under the title, e.g. a count or a date. */
    meta?: string
    /** Marks the card as the current choice, e.g. in a picker. */
    selected?: boolean
    /** The card's name. Also the text of its primary action. */
    title?: string
  }

  const {
    ariaLabel = undefined,
    meta = undefined,
    selected = false,
    title = undefined,
  } = defineProps<Props>()

  // Attributes are split: class and style style the card; everything else —
  // `to`, `href`, `target`, listeners — belongs to the primary action.
  defineOptions({ name: 'EpCard', inheritAttrs: false })

  const attrs = useAttrs()
  const slots = useSlots()

  const element = computed(() => (attrs.to ? 'router-link' : attrs.href ? 'a' : 'button'))

  const linkAttrs = computed(() => Object.fromEntries(
    Object.entries(attrs).filter(([key]) => key !== 'class' && key !== 'style')
  ))

  const hasBody = computed(() => Boolean(title || meta || slots.title || slots.meta || slots.default))
</script>

<template>
  <div
    :class="['ep-card', { 'ep-card--selected': selected }, $attrs.class]"
    :style="$attrs.style"
  >
    <div
      v-if="$slots.media"
      class="ep-card__media"
    >
      <!-- @slot Image or video, filling the media box -->
      <slot name="media" />
    </div>
    <div
      v-if="$slots.badge"
      class="ep-card__badge"
    >
      <!-- @slot Overlaid at the media's top-start corner, e.g. an EpBadge -->
      <slot name="badge" />
    </div>
    <component
      :is="element"
      v-if="!hasBody"
      v-bind="linkAttrs"
      :type="element === 'button' ? 'button' : undefined"
      class="ep-card__link"
      :aria-label="ariaLabel"
      :aria-current="selected ? 'true' : undefined"
    />
    <div
      v-else
      class="ep-card__body"
    >
      <component
        :is="element"
        v-bind="linkAttrs"
        :type="element === 'button' ? 'button' : undefined"
        class="ep-card__link"
        :aria-label="ariaLabel"
        :aria-current="selected ? 'true' : undefined"
      >
        <span class="ep-card__title">
          <!-- @slot Title content. Falls back to the title prop -->
          <slot name="title">{{ title }}</slot>
        </span>
      </component>
      <div
        v-if="$slots.meta || meta"
        class="ep-card__meta"
      >
        <!-- @slot Secondary line. Falls back to the meta prop -->
        <slot name="meta">
          {{ meta }}
        </slot>
      </div>
      <!-- @slot Anything else in the body -->
      <slot />
    </div>
    <div
      v-if="$slots.actions"
      class="ep-card__actions"
    >
      <!-- @slot Buttons overlaid at the media's top-end corner. Shown on hover or focus with a fine pointer, always on touch -->
      <slot name="actions" />
    </div>
  </div>
</template>

```

## Styles (SCSS)

```scss
@use '../mixins/mixins' as *;

.ep-card {
  // Surface
  --ep-card-bg-color: var(--interface-surface);
  --ep-card-text-color: var(--text-color);
  --ep-card-shadow: none;
  --ep-card-hover-shadow: var(--shadow--overlap);
  --ep-card-selected-shadow: 0 0 0 var(--border-width--thick) var(--primary-color);

  // Border
  --ep-card-border-width: var(--border-width--hairline);
  --ep-card-border-style: solid;
  --ep-card-border-color: var(--border-color);
  --ep-card-hover-border-color: var(--border-color--lighter);
  --ep-card-selected-border-color: var(--primary-color);
  --ep-card-border-radius: var(--border-radius--large);

  // Media
  --ep-card-media-aspect-ratio: 4 / 3;
  --ep-card-media-bg-color: var(--interface-foreground);
  --ep-card-media-object-fit: cover;

  // Body
  --ep-card-body-padding: var(--space--3);
  --ep-card-body-gap: var(--space--1);
  --ep-card-title-font-size: var(--font-size--default);
  --ep-card-title-font-variation-settings: var(--font-weight--semi-bold);
  --ep-card-title-text-color: var(--text-color--loud);
  --ep-card-title-gap: var(--space--1);
  --ep-card-meta-font-size: var(--font-size--small);
  --ep-card-meta-text-color: var(--text-color--subtle);

  // Overlaid parts: the badge pins to the media's top-start corner, the
  // actions to its top-end corner.
  --ep-card-badge-top: var(--space--2);
  --ep-card-badge-left: var(--space--2);
  --ep-card-actions-top: var(--space--2);
  --ep-card-actions-right: var(--space--2);
  --ep-card-actions-gap: var(--space--1);

  // Motion
  --ep-card-transition:
    border-color var(--duration--fast) ease,
    box-shadow var(--duration--fast) ease;
  --ep-card-actions-transition: opacity var(--duration--fast) ease;

  position: relative;
  display: flex;
  overflow: hidden;
  flex-direction: column;
  border-width: var(--ep-card-border-width);
  border-style: var(--ep-card-border-style);
  border-color: var(--ep-card-border-color);
  border-radius: var(--ep-card-border-radius);
  background: var(--ep-card-bg-color);
  box-shadow: var(--ep-card-shadow);
  color: var(--ep-card-text-color);
  // A stacking context of its own, so the z-index on the link and the
  // overlaid parts below orders them within the card and never against the
  // page: a sticky header still covers a scrolled card's buttons.
  isolation: isolate;
  transition: var(--ep-card-transition);

  @include hover {
    border-color: var(--ep-card-hover-border-color);
    box-shadow: var(--ep-card-hover-shadow);
  }

  // The focus ring belongs to the whole card, not to the stretched link
  // inside it, whose own box is only the title.
  &:has(.ep-card__link:focus-visible) {
    outline: var(--focus-outline);
    outline-offset: var(--focus-outline-offset);
  }

  &--selected {
    border-color: var(--ep-card-selected-border-color);
    box-shadow: var(--ep-card-selected-shadow);
  }

  &__media {
    overflow: hidden;
    aspect-ratio: var(--ep-card-media-aspect-ratio);
    background: var(--ep-card-media-bg-color);

    > img,
    > video,
    > picture > img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: var(--ep-card-media-object-fit);
    }
  }

  &__body {
    display: flex;
    min-width: 0;
    flex-direction: column;
    padding: var(--ep-card-body-padding);
    gap: var(--ep-card-body-gap);
  }

  // The primary action. Its ::after covers the whole card, so a click anywhere
  // that is not an action button lands here — without nesting the action
  // buttons inside a link or button, which is invalid and breaks both.
  &__link {
    display: flex;
    min-width: 0;
    align-items: center;
    color: inherit;
    cursor: pointer;
    gap: var(--ep-card-title-gap);
    text-align: left;
    text-decoration: none;

    &::after {
      position: absolute;
      z-index: var(--z-index--overlap);
      content: '';
      inset: 0;
    }

    &:focus-visible {
      outline: none;
    }
  }

  &__title {
    overflow: hidden;
    min-width: 0;
    color: var(--ep-card-title-text-color);
    font-size: var(--ep-card-title-font-size);
    font-variation-settings: var(--ep-card-title-font-variation-settings);
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__meta {
    color: var(--ep-card-meta-text-color);
    font-size: var(--ep-card-meta-font-size);
  }

  &__badge,
  &__actions {
    position: absolute;
    // Above the stretched link, so these stay clickable and hoverable.
    z-index: calc(var(--z-index--overlap) + 1);
  }

  &__badge {
    top: var(--ep-card-badge-top);
    left: var(--ep-card-badge-left);
    pointer-events: none;
  }

  &__actions {
    top: var(--ep-card-actions-top);
    right: var(--ep-card-actions-right);
    display: flex;
    gap: var(--ep-card-actions-gap);
    transition: var(--ep-card-actions-transition);
  }

  // With a pointer that hovers, actions appear on hover or when focus is
  // inside the card. On touch they stay visible, since there is no hover to
  // reveal them; a consumer can hide them there with its own rule.
  @media (hover: hover) and (pointer: fine) {
    &__actions {
      opacity: 0;
    }

    &:hover &__actions,
    &:focus-within &__actions {
      opacity: 1;
    }
  }
}

```