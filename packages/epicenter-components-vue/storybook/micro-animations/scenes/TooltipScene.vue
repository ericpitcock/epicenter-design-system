<script setup>
  import { EpButton, EpTooltip } from '@ericpitcock/epicenter-components-vue'
  import Copy01 from '@ericpitcock/epicenter-icons-vue/Copy01'
  import Delete02 from '@ericpitcock/epicenter-icons-vue/Delete02'
  import PencilEdit01 from '@ericpitcock/epicenter-icons-vue/PencilEdit01'
  import Share08 from '@ericpitcock/epicenter-icons-vue/Share08'

  import { useMicroScript } from '../useMicroScript.js'

  const tools = [
    { key: 'edit', label: 'Edit', shortcut: 'E', icon: PencilEdit01 },
    { key: 'copy', label: 'Duplicate', shortcut: '⌘D', icon: Copy01 },
    { key: 'share', label: 'Share', shortcut: '⇧S', icon: Share08 },
    { key: 'delete', label: 'Delete', shortcut: '⌫', icon: Delete02 },
  ]

  useMicroScript(async ({ hideCursor, hover, leave, moveTo, wait }) => {
    await wait(500)
    let previous = null
    for (const tool of tools) {
      const target = `[data-tool="${tool.key}"]`
      if (previous) leave(previous)
      await hover(target, { duration: previous ? 420 : 650 })
      previous = target
      await wait(900)
    }
    leave(previous)
    await moveTo('.micro-tooltip-scene', { offset: { x: 0.5, y: 1.6 }, duration: 600 })
    hideCursor()
    await wait(600)
  })
</script>

<template>
  <div class="micro-tooltip-scene">
    <div class="micro-tooltip-scene__card">
      <div class="micro-tooltip-scene__thumb" />
      <div>
        <div class="micro-scene__strong">
          Q4 brand refresh
        </div>
        <div class="micro-scene__muted">
          Edited 2 minutes ago
        </div>
      </div>
    </div>
    <div class="micro-tooltip-scene__bar">
      <ep-tooltip
        v-for="tool in tools"
        :key="tool.key"
        :data-tool="tool.key"
        position="top center"
      >
        <template #tooltip>
          <span class="micro-tooltip-scene__tip">
            {{ tool.label }} <kbd>{{ tool.shortcut }}</kbd>
          </span>
        </template>
        <ep-button
          class="ep-button-var--ghost"
          size="large"
          :aria-label="tool.label"
        >
          <template #icon-left>
            <component :is="tool.icon" />
          </template>
        </ep-button>
      </ep-tooltip>
    </div>
  </div>
</template>

<style lang="scss">
  .micro-tooltip-scene {
    display: flex;
    flex-direction: column;
    padding-top: 4rem;
    gap: 2rem;

    // The tooltip renders in the top layer, outside the scaled device
    .ep-tooltip {
      scale: var(--micro-scale);
      transform-origin: bottom;
    }

    &__card {
      display: flex;
      align-items: center;
      gap: 1.4rem;
    }

    &__thumb {
      width: 5.6rem;
      height: 5.6rem;
      flex: none;
      border-radius: var(--border-radius--large);
      background: linear-gradient(
        135deg,
        var(--primary-color),
        oklch(from var(--primary-color) calc(l - 0.1) c calc(h + 50))
      );
    }

    &__bar {
      display: flex;
      justify-content: space-between;
      padding: 0.6rem;
      border: 1px solid var(--border-color);
      border-radius: var(--border-radius--large);
    }

    &__tip {
      display: inline-flex;
      align-items: center;
      gap: 0.8rem;
      white-space: nowrap;

      kbd {
        padding: 0.1rem 0.5rem;
        border-radius: var(--border-radius--small);
        background: rgb(127 127 127 / 0.25);
        font-family: inherit;
        font-size: 1.1rem;
      }
    }
  }
</style>
