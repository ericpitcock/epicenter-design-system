<script setup lang="ts">
  import { computed, useAttrs, useId, useTemplateRef } from 'vue'

  import type { LabelPosition, Size } from '../../types'
  import { autofillAttrs } from '../../utils/autofill'
  import { resolveFieldLabel } from '../../utils/field-label'
  import EpInputStyler from '../input-styler/EpInputStyler.vue'

  interface Props {
    /** Autofill is off unless this is set, e.g. `name` or `street-address`. Email, password, and tel inputs allow it by default; pass `off` to block it there too. */
    autocomplete?: string
    autofocus?: boolean
    clearable?: boolean
    disabled?: boolean
    /** Shows the error border and marks the field invalid. Only needed for an error with no message. */
    error?: boolean
    /** Keeps space below the field for `errorMessage`, so the form doesn’t move when one appears. */
    errorEnabled?: boolean
    /** Shown below the field. Any text here puts the field in its error state, so leave it empty while the field is valid. */
    errorMessage?: string
    inputId?: string
    label?: string
    /** `inside` puts the label in the field, where it stands in for the placeholder until there is a value. `outside` puts it above. Below `xlarge` the label is always above. */
    labelPosition?: LabelPosition
    /** Not shown while the label is inside the field. */
    placeholder?: string
    readonly?: boolean
    required?: boolean
    /** Defaults to `xlarge` when the label is inside the field, otherwise `default`. */
    size?: Size
    type?: string
  }

  const {
    autocomplete = undefined,
    autofocus = false,
    clearable = false,
    disabled = false,
    error = false,
    errorEnabled = false,
    errorMessage = '',
    inputId = '',
    label = '',
    labelPosition = 'inside',
    placeholder = '',
    readonly = false,
    required = false,
    size = undefined,
    type = 'text',
  } = defineProps<Props>()

  const emit = defineEmits<{
    focus: [value: string]
    esc: [value: string]
    blur: [value: string]
    enter: [value: string]
    clear: [value: string]
  }>()

  const modelValue = defineModel<string>({ required: true })

  defineOptions({
    name: 'EpInput',
    inheritAttrs: false,
  })

  const input = useTemplateRef<HTMLInputElement>('input')

  const attrs = useAttrs()
  const generatedId = useId()
  // An id passed as a plain attribute lands on the input, so the label follows it
  const computedId = computed(() => inputId || (attrs.id as string) || generatedId)
  const hasInput = computed(() => !!modelValue.value)

  const field = computed(() => resolveFieldLabel(label, labelPosition, size))

  // The label takes the placeholder's place when it is inside. The placeholder
  // stays, blank, because the styles tell an empty field by it.
  const computedPlaceholder = computed(() => {
    return field.value.labelInside ? ' ' : placeholder || label
  })

  const stylerProps = computed(() => ({
    id: computedId.value,
    hasInput: hasInput.value,
    label: label,
    labelInside: field.value.labelInside,
    clearable: clearable,
    disabled: disabled,
    errorEnabled: errorEnabled,
    error: error,
    errorMessage: errorMessage,
    size: field.value.size,
  }))

  const inputClasses = computed(() => ({
    [`ep-input--${field.value.size}`]: field.value.size !== 'default',
    'ep-input--disabled': disabled
  }))

  const hasError = computed(() => error || !!errorMessage)

  // Points assistive tech at the message
  const errorAttrs = computed(() => ({
    'aria-invalid': hasError.value || undefined,
    'aria-describedby': errorMessage
      ? `${computedId.value}-error`
      : undefined,
  }))

  const onEsc = (): void => {
    input.value?.blur()
    emit('esc', modelValue.value)
  }

  const onFocus = (): void => {
    emit('focus', modelValue.value)
  }

  const onBlur = (): void => {
    emit('blur', modelValue.value)
  }

  const onKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'Enter') {
      emit('enter', modelValue.value)
    }
  }

  const onClear = (): void => {
    modelValue.value = ''
    input.value?.focus()
    emit('clear', '')
  }
</script>

<template>
  <ep-input-styler
    v-bind="stylerProps"
    @click="onClear"
  >
    <template
      v-if="$slots['icon-left']"
      #icon-left
    >
      <!-- @slot Optional icon displayed on the left side of the input -->
      <slot name="icon-left" />
    </template>
    <input
      :id="computedId"
      ref="input"
      v-model="modelValue"
      :class="['ep-input', inputClasses]"
      :type="type"
      :placeholder="computedPlaceholder"
      :disabled="disabled"
      :autofocus="autofocus"
      :readonly="readonly"
      :required="required"
      v-bind="{ ...autofillAttrs(autocomplete, type), ...errorAttrs, ...$attrs }"
      @focus="onFocus"
      @blur="onBlur"
      @keydown="onKeyDown"
      @keydown.esc="onEsc"
    >
    <template
      v-if="$slots['icon-right']"
      #icon-right
    >
      <!-- @slot Optional icon displayed on the right side of the input (overridden by clearable button if active) -->
      <slot name="icon-right" />
    </template>
  </ep-input-styler>
</template>