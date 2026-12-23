<script setup lang="ts">
  import ArrowDown01 from '@ericpitcock/epicenter-icons-vue/ArrowDown01'
  import { computed, useAttrs, useId } from 'vue'

  import type { LabelPosition, SelectOption, Size } from '../../types'
  import { resolveFieldLabel } from '../../utils/field-label'
  import EpInputStyler from '../input-styler/EpInputStyler.vue'

  interface Props {
    autofocus?: boolean
    disabled?: boolean
    /** Shows the error border and marks the field invalid. Only needed for an error with no message. */
    error?: boolean
    /** Keeps space below the field for `errorMessage`, so the form doesn’t move when one appears. */
    errorEnabled?: boolean
    /** Shown below the field. Any text here puts the field in its error state, so leave it empty while the field is valid. */
    errorMessage?: string
    label?: string
    /** `inside` puts the label in the field, where it stands in for the placeholder until there is a value. `outside` puts it above. Below `xlarge` the label is always above. */
    labelPosition?: LabelPosition
    options: SelectOption[]
    /** Not shown while the label is inside the field. */
    placeholder?: string
    readonly?: boolean
    required?: boolean
    selectId: string
    /** Defaults to `xlarge` when the label is inside the field, otherwise `default`. */
    size?: Size
  }

  const {
    selectId,
    autofocus = false,
    disabled = false,
    error = false,
    errorEnabled = false,
    errorMessage = '',
    label = '',
    labelPosition = 'inside',
    options,
    placeholder = 'Select an option',
    required = false,
    size = undefined,
  } = defineProps<Props>()

  const emit = defineEmits<{
    'update:modelValue': [value: string | number]
    blur: []
    focus: []
  }>()

  const modelValue = defineModel<string | number>({ default: '' })

  defineOptions({
    name: 'EpSelect',
    inheritAttrs: false,
  })

  const field = computed(() => resolveFieldLabel(label, labelPosition, size))

  // With the label inside, an empty select shows a blank option for the label to
  // sit over, unless the options bring their own for the empty value.
  const hasBlankOption = computed(() => {
    return field.value.labelInside && !options.some(option => option.value === '')
  })

  const hasError = computed(() => error || !!errorMessage)

  const selectClasses = computed(() => ({
    [`ep-select--${field.value.size}`]: field.value.size !== 'default',
    'ep-select--disabled': disabled,
    'ep-select--error': hasError.value,
  }))

  const attrs = useAttrs()
  const generatedId = useId()
  const computedId = computed(() => selectId || (attrs.id as string) || generatedId)

  const stylerProps = computed(() => ({
    id: computedId.value,
    label: label,
    labelInside: field.value.labelInside,
    disabled: disabled,
    size: field.value.size,
    errorEnabled: errorEnabled,
    error: error,
    errorMessage: errorMessage,
    iconRightClickable: false,
    iconRightVisible: true
  }))

  // Points assistive tech at the message
  const errorAttrs = computed(() => ({
    'aria-invalid': hasError.value || undefined,
    'aria-describedby': errorMessage
      ? `${computedId.value}-error`
      : undefined,
  }))

  const onBlur = (): void => emit('blur')
  const onChange = (event: Event): void => {
    const target = event.target as HTMLSelectElement
    modelValue.value = target.value
  }
  const onFocus = (): void => emit('focus')
</script>

<template>
  <ep-input-styler v-bind="stylerProps">
    <template #icon-left>
      <!-- @slot Optional icon displayed on the left side of the select -->
      <slot name="icon-left" />
    </template>
    <select
      :id="computedId"
      v-model="modelValue"
      :class="['ep-select', selectClasses]"
      :disabled="disabled"
      :autofocus="autofocus"
      :required="required"
      v-bind="{ ...errorAttrs, ...$attrs }"
      @blur="onBlur"
      @focus="onFocus"
      @change="onChange"
    >
      <option
        v-if="hasBlankOption"
        class="ep-select__placeholder"
        disabled
        hidden
        value=""
      />
      <option
        v-else-if="placeholder && !field.labelInside"
        disabled
        value=""
      >
        {{ placeholder }}
      </option>
      <option
        v-for="option in options"
        :key="option.value"
        :value="option.value"
        :disabled="option.disabled"
      >
        {{ option.label }}
      </option>
    </select>
    <template #icon-right>
      <ArrowDown01 />
    </template>
  </ep-input-styler>
</template>
