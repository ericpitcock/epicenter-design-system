<script setup>
  import { EpTabContent, EpTabs } from '@ericpitcock/epicenter-components-vue'
  import { ref } from 'vue'

  import { useMicroScript } from '../useMicroScript.js'

  const items = ['Overview', 'Activity', 'Members']
  const active = ref(0)

  const activity = [
    { who: 'Priya', what: 'merged #482' },
    { who: 'Marco', what: 'opened “Tokens v3”' },
    { who: 'Lena', what: 'commented on Toast' },
  ]

  const members = ['PS', 'MR', 'LK', 'JT', 'AO']

  useMicroScript(async ({ click, wait }) => {
    await wait(700)
    for (const index of [1, 2, 0]) {
      await click(`.micro-tabs-scene [role="tab"]:nth-child(${index + 1})`)
      await wait(1500)
    }
  })
</script>

<template>
  <div class="micro-tabs-scene">
    <ep-tabs
      :items="items"
      :active-tab-index="active"
      @tab-click="({ index }) => (active = index)"
    />
    <ep-tab-content
      :items="items"
      :active-tab-index="active"
    >
      <template #tab-0>
        <div class="micro-tabs-scene__stats">
          <div>
            <div class="micro-scene__muted">
              Components
            </div>
            <strong>64</strong>
          </div>
          <div>
            <div class="micro-scene__muted">
              Tokens
            </div>
            <strong>412</strong>
          </div>
          <div>
            <div class="micro-scene__muted">
              Coverage
            </div>
            <strong>98%</strong>
          </div>
        </div>
      </template>
      <template #tab-1>
        <ul class="micro-tabs-scene__feed">
          <li
            v-for="item in activity"
            :key="item.who"
          >
            <span class="micro-tabs-scene__avatar">{{ item.who[0] }}</span>
            <span><strong>{{ item.who }}</strong> {{ item.what }}</span>
          </li>
        </ul>
      </template>
      <template #tab-2>
        <div class="micro-tabs-scene__members">
          <span
            v-for="(initials, i) in members"
            :key="initials"
            class="micro-tabs-scene__avatar micro-tabs-scene__avatar--large"
            :style="{ animationDelay: `${i * 60}ms` }"
          >{{ initials }}</span>
        </div>
      </template>
    </ep-tab-content>
  </div>
</template>

<style lang="scss">
  .micro-tabs-scene {
    .ep-tab-content {
      min-height: 15rem;
      padding-top: 2.4rem;
    }

    // Panels toggle with display, so an entry animation replays on every
    // switch without any extra state.
    .ep-tab-content__tab-item--active > * {
      animation: micro-rise var(--duration--slow) var(--ease--out) both;
    }

    &__stats {
      display: grid;
      gap: 1.6rem;
      grid-template-columns: repeat(3, 1fr);

      strong {
        font-size: 3.2rem;
        font-variation-settings: var(--font-weight--semi-bold);
      }
    }

    &__feed {
      display: flex;
      flex-direction: column;
      padding: 0;
      margin: 0;
      gap: 1.4rem;
      list-style: none;

      li {
        display: flex;
        align-items: center;
        gap: 1.2rem;
      }
    }

    &__avatar {
      display: inline-grid;
      width: 3.2rem;
      height: 3.2rem;
      flex: none;
      border-radius: 50%;
      background: oklch(from var(--primary-color) l c h / 0.2);
      color: var(--primary-color);
      font-size: 1.3rem;
      font-variation-settings: var(--font-weight--semi-bold);
      place-items: center;

      &--large {
        width: 5.6rem;
        height: 5.6rem;
        font-size: 1.6rem;
        animation: micro-pop var(--duration--slow) var(--ease--out) both;
      }
    }

    &__members {
      display: flex;
      flex-wrap: wrap;
      gap: 1.2rem;

      // The wrapper stays put; the avatars pop in on their own stagger
      animation: none !important;
    }
  }
</style>
