<script setup lang="ts">
  import Cancel01 from '@ericpitcock/epicenter-icons-vue/Cancel01'
  import { computed } from 'vue'

  import type { Size } from '../../types'

  interface Props {
    clearable?: boolean
    disabled?: boolean
    /** Shows the error border and marks the field invalid. Only needed for an error with no message. */
    error?: boolean
    /** Keeps space below the field for `errorMessage`, so the form doesn’t move when one appears. */
    errorEnabled?: boolean
    /** Shown below the field. Any text here puts the field in its error state, so leave it empty while the field is valid. */
    errorMessage?: string
    hasInput?: boolean
    id?: string
    label?: string
    /** Places the label inside the field instead of above it. The control needs a blank placeholder, or a blank `ep-select__placeholder` option. */
    labelInside?: boolean
    size?: Size
  }

  const {
    clearable = false,
    disabled = false,
    error = false,
    errorEnabled = false,
    errorMessage = '',
    hasInput = false,
    id = '',
    label = '',
    labelInside = false,
    size = 'default',
  } = defineProps<Props>()

  defineEmits<{
    click: []
  }>()

  defineOptions({ name: 'EpInputStyler' })

  const hasError = computed(() => error || !!errorMessage)

  const computedClasses = computed(() => ({
    [`ep-input-styler--${size}`]: size !== 'default',
    'ep-input-styler--disabled': disabled,
    'ep-input-styler--error': hasError.value,
    'ep-input-styler--label-inside': label && labelInside,
  }))
</script>

<template>
  <div class="ep-input-styler__container">
    <label
      v-if="label && !labelInside"
      class="ep-input-styler__label"
      :for="id"
    >
      {{ label }}
    </label>
    <div :class="['ep-input-styler', computedClasses]">
      <label
        v-if="label && labelInside"
        class="ep-input-styler__label"
        :for="id"
      >
        {{ label }}
      </label>
      <div class="ep-input-styler__inner">
        <div
          v-if="$slots['icon-left']"
          :class="[
            'ep-input-styler__icon-left',
            `ep-input-styler__icon-left--${size}`
          ]"
        >
          <slot name="icon-left" />
        </div>
        <div
          v-if="$slots['icon-right'] || clearable"
          :class="[
            'ep-input-styler__icon-right',
            `ep-input-styler__icon-right--${size}`
          ]"
        >
          <slot
            v-if="$slots['icon-right'] && !clearable"
            name="icon-right"
          />
          <!-- A real button, so the clear control is reachable by keyboard and
               announced; a bare icon with a click handler was neither. -->
          <button
            v-if="clearable && hasInput && !disabled"
            type="button"
            class="ep-input-styler__icon-right--clickable"
            aria-label="Clear"
            title="Clear"
            @click="$emit('click')"
          >
            <Cancel01 />
          </button>
        </div>
      </div>
      <slot />
    </div>
    <p
      v-if="errorEnabled || errorMessage"
      :id="id ? `${id}-error` : undefined"
      class="ep-input-styler__error-message"
    >
      {{ errorMessage || '\u00A0' }}
    </p>
  </div>
</template>