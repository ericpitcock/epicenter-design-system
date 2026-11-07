<script setup>
  import { EpSearchTypeahead } from '@ericpitcock/epicenter-components-vue'
  import { ref } from 'vue'

  import { useMicroScript } from '../useMicroScript.js'

  const catalog = [
    'Badge', 'Banner', 'Breadcrumbs', 'Button', 'Card', 'Carousel', 'Checkbox',
    'Date Picker', 'Dropdown', 'Empty State', 'Inline Edit', 'Menu',
    'Notification', 'Pagination', 'Progress Bar', 'Search', 'Segmented Control',
    'Select', 'Table', 'Tabs', 'Theme Toggle', 'Timeline', 'Toast', 'Toggle',
    'Tooltip',
  ].map(name => ({ name }))

  const results = ref([])
  const picked = ref('')

  const onSearch = query => {
    picked.value = ''
    const q = query.trim().toLowerCase()
    results.value = q ? catalog.filter(item => item.name.toLowerCase().includes(q)) : []
  }

  const onSelection = result => {
    picked.value = result.name
    results.value = []
  }

  useMicroScript(async ({ click, hideCursor, hover, query, setValue, type, wait }) => {
    const input = () => query('.micro-search-scene input')
    setValue(input(), '')
    picked.value = ''
    await wait(500)
    await click('.micro-search-scene input', { offset: { x: 0.3, y: 0.5 } })
    await type('.micro-search-scene input', 'tog', { perChar: 220 })
    // The typeahead debounces search by 200ms
    await wait(700)
    // Results come back as Theme Toggle, Toggle: glance at the first, take
    // the second
    await hover('.ep-search-typeahead-dropdown__item:nth-child(1)', { duration: 550 })
    await wait(500)
    await hover('.ep-search-typeahead-dropdown__item:nth-child(2)', { duration: 300 })
    await wait(400)
    await click('.ep-search-typeahead-dropdown__item:nth-child(2)', { duration: 150 })
    input()?.blur()
    hideCursor()
    await wait(2200)
  }, { loopDelay: 400 })
</script>

<template>
  <div class="micro-search-scene">
    <ep-search-typeahead
      :returned-search-results="results"
      results-key="name"
      :input-props="{ placeholder: 'Search components…', size: 'xlarge' }"
      @search="onSearch"
      @selection="onSelection"
      @clear="results = []"
    />
    <div class="micro-search-scene__result">
      <transition
        name="micro-swap"
        mode="out-in"
      >
        <div
          v-if="picked"
          :key="picked"
          class="micro-search-scene__card"
        >
          <div class="micro-scene__muted">
            Component
          </div>
          <div class="micro-search-scene__name">
            Ep{{ picked.replace(/\s/g, '') }}
          </div>
        </div>
        <div
          v-else
          key="skeleton"
          class="micro-search-scene__skeleton"
        >
          <span />
          <span />
        </div>
      </transition>
    </div>
  </div>
</template>

<style lang="scss">
  .micro-search-scene {
    position: relative;

    .ep-search-typeahead {
      position: relative;
      z-index: 2;
    }

    &__result {
      margin-top: 2rem;
    }

    &__card,
    &__skeleton {
      height: 10rem;
      padding: 2rem;
      border-radius: var(--border-radius--large);
      background: oklch(from var(--primary-color) l c h / 0.1);
    }

    &__name {
      margin-top: 0.4rem;
      color: var(--primary-color);
      font-family: var(--font-family--mono, monospace);
      font-size: 2.4rem;
    }

    &__skeleton {
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 1.2rem;

      span {
        height: 1.4rem;
        border-radius: var(--border-radius--small);
        background: oklch(from var(--primary-color) l c h / 0.22);

        &:first-child { width: 40%; }
        &:last-child { width: 70%; }
      }
    }
  }
</style>
