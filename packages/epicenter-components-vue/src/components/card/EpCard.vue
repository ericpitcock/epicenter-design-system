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
