<script setup>
  import { EpBadge, EpCheckbox, EpProgressBar } from '@ericpitcock/epicenter-components-vue'
  import { computed, reactive } from 'vue'

  import { useMicroScript } from '../useMicroScript.js'

  const tasks = reactive([
    { id: 'tokens', label: 'Finalize color tokens', done: false },
    { id: 'a11y', label: 'Run accessibility audit', done: false },
    { id: 'docs', label: 'Publish component docs', done: false },
    { id: 'release', label: 'Cut the 2.0 release', done: false },
  ])

  const complete = computed(() => tasks.filter(task => task.done).length)
  const allDone = computed(() => complete.value === tasks.length)

  useMicroScript(async ({ click, hideCursor, wait }) => {
    tasks.forEach(task => (task.done = false))
    await wait(500)
    for (const task of tasks) {
      // Aim at the box, not the middle of the label
      await click(`label[for="micro-${task.id}"]`, { offset: { x: 0.04, y: 0.5 }, duration: 520 })
      await wait(420)
    }
    hideCursor()
    await wait(2200)
  }, { loopDelay: 300 })
</script>

<template>
  <div class="micro-checklist-scene">
    <header class="micro-scene__header">
      <h3>Launch checklist</h3>
      <transition name="micro-swap">
        <ep-badge
          v-if="allDone"
          class="micro-checklist-scene__badge"
        >
          Ready
        </ep-badge>
      </transition>
    </header>
    <ep-progress-bar
      :value="complete"
      :max="tasks.length"
      :status="allDone ? 'success' : 'primary'"
      label="Checklist progress"
    />
    <div class="micro-checklist-scene__list">
      <ep-checkbox
        v-for="task in tasks"
        :id="`micro-${task.id}`"
        :key="task.id"
        v-model="task.done"
        :class="{ 'micro-checklist-scene__item--done': task.done }"
        :label="task.label"
        :name="task.id"
        :value="task.id"
      />
    </div>
  </div>
</template>

<style lang="scss">
  .micro-checklist-scene {
    &__list {
      display: flex;
      flex-direction: column;
      margin-top: 2rem;
      gap: 1.4rem;
    }

    .ep-checkbox {
      transition: color var(--duration--default) ease;
    }

    &__item--done {
      color: var(--text-color--subtle);
    }

    &__badge {
      --ep-badge-bg-color: hsl(var(--emerald-600));
      --ep-badge-text-color: hsl(var(--gray-0));
    }
  }
</style>
