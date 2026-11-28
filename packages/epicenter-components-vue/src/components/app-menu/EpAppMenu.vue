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
