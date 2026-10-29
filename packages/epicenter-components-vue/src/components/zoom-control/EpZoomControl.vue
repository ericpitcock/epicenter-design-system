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
