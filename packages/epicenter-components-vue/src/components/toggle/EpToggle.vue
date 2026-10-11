<script setup lang="ts">
  import { computed } from 'vue'

  interface Props {
    /** If true, disables the toggle interaction. */
    disabled?: boolean
    /** If true, shows the toggle in the active/on state. */
    isActive?: boolean
    /** Label text displayed next to the toggle. It is also the switch's accessible name. */
    label?: string
    /** The size variant of the toggle. */
    size?: 'small' | 'default' | 'large'
  }

  const {
    disabled = false,
    isActive = false,
    label = '',
    size = 'default',
  } = defineProps<Props>()

  const emit = defineEmits<{
    toggle: []
  }>()

  defineOptions({ name: 'EpToggle' })

  const classes = computed(() => {
    return {
      [`ep-toggle--${size}`]: size !== 'default',
      'ep-toggle--active': isActive,
      'ep-toggle--disabled': disabled,
    }
  })

  // A native <button> brings focus, Enter and Space with it; role="switch"
  // plus aria-checked is what tells assistive tech it is an on/off control
  // rather than a command.
  const onToggle = (): void => {
    if (disabled) return
    emit('toggle')
  }
</script>

<template>
  <button
    type="button"
    role="switch"
    :aria-checked="isActive"
    :disabled="disabled"
    :class="['ep-toggle', classes]"
    @click="onToggle"
  >
    <span class="ep-toggle__track">
      <span class="ep-toggle__thumb" />
    </span>
    <span
      v-if="label"
      class="ep-toggle__label"
    >
      {{ label }}
    </span>
  </button>
</template>
