<script setup>
  import { EpRadio } from '@ericpitcock/epicenter-components-vue'
  import { computed, ref, watch } from 'vue'

  import { useMicroScript, useTween } from '../useMicroScript.js'

  const plans = [
    { value: 'starter', label: 'Starter', blurb: '1 project · community support', price: 0 },
    { value: 'pro', label: 'Pro', blurb: 'Unlimited projects · themes', price: 24 },
    { value: 'team', label: 'Team', blurb: 'SSO · audit log · 10 seats', price: 79 },
  ]

  const plan = ref('starter')
  const price = useTween(0, 600)

  watch(plan, value => price.to(plans.find(p => p.value === value).price))

  const total = computed(() => `$${Math.round(price.value.value)}`)

  useMicroScript(async ({ click, wait }) => {
    await wait(600)
    for (const value of ['pro', 'team', 'starter']) {
      await click(`label[for="micro-plan-${value}"]`, { offset: { x: 0.08, y: 0.5 } })
      await wait(1300)
    }
  })
</script>

<template>
  <div class="micro-radio-scene">
    <header class="micro-scene__header">
      <h3>Choose a plan</h3>
      <div class="micro-radio-scene__price">
        {{ total }}<span class="micro-scene__muted">/mo</span>
      </div>
    </header>
    <div
      class="micro-radio-scene__list"
      role="radiogroup"
      aria-label="Plan"
    >
      <div
        v-for="option in plans"
        :key="option.value"
        :class="['micro-radio-scene__option', { 'micro-radio-scene__option--active': plan === option.value }]"
      >
        <ep-radio
          :id="`micro-plan-${option.value}`"
          v-model="plan"
          name="micro-plan"
          :value="option.value"
          :label="option.label"
        />
        <div class="micro-scene__muted micro-radio-scene__blurb">
          {{ option.blurb }}
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss">
  .micro-radio-scene {
    &__price {
      font-size: 2.8rem;
      font-variant-numeric: tabular-nums;
      font-variation-settings: var(--font-weight--semi-bold);

      span {
        font-size: 1.4rem;
      }
    }

    &__list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    &__option {
      padding: 1.4rem 1.6rem;
      border: 1px solid var(--border-color);
      border-radius: var(--border-radius--large);
      transition:
        border-color var(--duration--default) ease,
        background-color var(--duration--default) ease,
        box-shadow var(--duration--default) ease;

      &--active {
        border-color: var(--primary-color);
        background: oklch(from var(--primary-color) l c h / 0.08);
        box-shadow: 0 0 0 1px var(--primary-color);
      }
    }

    &__blurb {
      margin: 0.4rem 0 0 2.8rem;
    }
  }
</style>
