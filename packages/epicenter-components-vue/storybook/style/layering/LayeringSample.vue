<script setup lang="ts">
  import {
    EpBadge,
    EpButton,
    EpCheckbox,
    EpInput,
    EpSelect,
    EpToggle,
  } from '@ericpitcock/epicenter-components-vue'
  import { ref } from 'vue'

  const { id, title } = defineProps<{ id: string, title: string }>()

  const text = ref('')
  const choice = ref('')
  const checked = ref(false)
  const toggled = ref(false)
  const options = ['Daily', 'Weekly', 'Monthly'].map(label => ({ label, value: label }))
</script>

<template>
  <div class="layering__sample">
    <h3>{{ title }}</h3>
    <p data-layer-label />
    <div class="layering__fields">
      <ep-input
        v-model="text"
        :input-id="`${id}-input`"
        placeholder="Name"
        aria-label="Name"
      />
      <ep-select
        v-model="choice"
        :select-id="`${id}-select`"
        :options="options"
        placeholder="Frequency"
        aria-label="Frequency"
      />
    </div>
    <div class="layering__row">
      <ep-checkbox
        :id="`${id}-checkbox`"
        v-model="checked"
        name="notify"
        value="notify"
        label="Notify me"
      />
      <ep-toggle
        label="Active"
        :is-active="toggled"
        @toggle="toggled = !toggled"
      />
    </div>
    <div class="layering__row">
      <ep-button>Default</ep-button>
      <ep-button class="ep-button-var--secondary">Secondary</ep-button>
      <ep-button class="ep-button-var--primary">Primary</ep-button>
      <ep-badge label="Draft" />
    </div>
  </div>
</template>
