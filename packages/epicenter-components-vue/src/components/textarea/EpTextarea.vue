<script setup lang="ts">
  import { autofillAttrs } from '../../utils/autofill'

  interface Props {
    /** Autofill is off unless this is set, e.g. `street-address`. */
    autocomplete?: string
    autofocus?: boolean
    /** Grows with its content. `rows` and `cols` are ignored; bound it with `--ep-textarea-min-height` and `--ep-textarea-max-height`. Falls back to the `rows` height in browsers without `field-sizing`. */
    autosize?: boolean
    cols?: number
    disabled?: boolean
    id?: string
    maxlength?: number
    minlength?: number
    name?: string
    placeholder?: string
    readonly?: boolean
    required?: boolean
    rows?: number
    spellcheck?: boolean
    wrap?: string
  }

  const {
    autocomplete = undefined,
    autofocus = false,
    autosize = false,
    cols = 20,
    disabled = false,
    id = undefined,
    maxlength = undefined,
    minlength = undefined,
    name = undefined,
    placeholder = undefined,
    readonly = false,
    required = false,
    rows = 2,
    spellcheck = false,
    wrap = 'soft',
  } = defineProps<Props>()

  const emit = defineEmits<{
    'update:modelValue': [value: string]
    focus: [event: FocusEvent]
    blur: [event: FocusEvent]
  }>()

  const modelValue = defineModel<string>({ default: '' })

  defineOptions({ name: 'EpTextarea' })

  const onFocus = (event: FocusEvent): void => {
    emit('focus', event)
  }

  const onBlur = (event: FocusEvent): void => {
    emit('blur', event)
  }
</script>

<template>
  <div :class="['ep-textarea', { 'ep-textarea--autosize': autosize }]">
    <textarea
      :id="id"
      v-model="modelValue"
      :name="name"
      :placeholder="placeholder"
      :disabled="disabled"
      :required="required"
      :rows="rows"
      :cols="cols"
      :maxlength="maxlength"
      :minlength="minlength"
      :readonly="readonly"
      :autofocus="autofocus"
      :spellcheck="spellcheck"
      :wrap="wrap"
      v-bind="{ ...autofillAttrs(autocomplete), ...$attrs }"
      @focus="onFocus"
      @blur="onBlur"
    />
  </div>
</template>
