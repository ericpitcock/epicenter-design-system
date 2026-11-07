<script setup>
  import { EpProgressBar, EpThemeToggle, useTheme } from '@ericpitcock/epicenter-components-vue'
  import { nextTick, onBeforeUnmount } from 'vue'

  import { useMicroScript } from '../useMicroScript.js'

  // useTheme is global and persists the choice. Note what was there before so
  // leaving the story puts both the theme and the stored preference back.
  const STORAGE_KEY = 'theme-preference'
  const { theme } = useTheme()
  const startTheme = theme.value
  const startStored = localStorage.getItem(STORAGE_KEY)

  onBeforeUnmount(() => {
    if (theme.value !== startTheme) theme.value = startTheme
    if (startStored === null) localStorage.removeItem(STORAGE_KEY)
    else localStorage.setItem(STORAGE_KEY, startStored)
  })

  // A View Transition snapshots the page before and after the theme flips,
  // and the new snapshot is revealed as a circle growing out of the button.
  const flip = async el => {
    const rect = el.getBoundingClientRect()
    const x = rect.left + rect.width / 2
    const y = rect.top + rect.height / 2
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))

    if (!document.startViewTransition) {
      el.click()
      return
    }

    const transition = document.startViewTransition(async () => {
      el.click()
      await nextTick()
    })
    await transition.ready
    document.documentElement.animate(
      { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 700, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' }
    )
  }

  useMicroScript(async ({ moveTo, press, query, wait }) => {
    await wait(900)
    for (let i = 0; i < 2; i++) {
      const button = await moveTo('.micro-theme-scene .ep-button')
      await wait(150)
      await press()
      await flip(button ?? query('.micro-theme-scene .ep-button'))
      await wait(1800)
    }
  }, { loopDelay: 0 })
</script>

<template>
  <div class="micro-theme-scene">
    <header class="micro-scene__header">
      <div>
        <h3>Appearance</h3>
        <div class="micro-scene__muted">
          Light and dark from one set of seeds
        </div>
      </div>
      <ep-theme-toggle />
    </header>
    <div class="micro-theme-scene__tiles">
      <div class="micro-theme-scene__tile">
        <div class="micro-scene__muted">
          Active users
        </div>
        <strong>12,480</strong>
      </div>
      <div class="micro-theme-scene__tile">
        <div class="micro-scene__muted">
          Uptime
        </div>
        <strong>99.98%</strong>
      </div>
    </div>
    <ep-progress-bar
      :value="72"
      label="Storage used"
    />
    <div class="micro-scene__muted micro-theme-scene__caption">
      72% of 50 GB used
    </div>
  </div>
</template>

<style lang="scss">
  .micro-theme-scene {
    &__tiles {
      display: grid;
      margin-bottom: 2rem;
      gap: 1.2rem;
      grid-template-columns: 1fr 1fr;
    }

    &__tile {
      padding: 1.4rem;
      border-radius: var(--border-radius--large);
      background: var(--interface-bg);

      strong {
        font-size: 2.4rem;
        font-variation-settings: var(--font-weight--semi-bold);
      }
    }

    &__caption {
      margin-top: 0.8rem;
    }
  }

  // Let the clip-path reveal do the work instead of the default cross-fade
  ::view-transition-old(root),
  ::view-transition-new(root) {
    animation: none;
    mix-blend-mode: normal;
  }
</style>
