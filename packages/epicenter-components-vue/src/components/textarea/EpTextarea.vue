<script setup lang="ts">
  import { computed, useId } from 'vue'

  import type { LabelPosition } from '../../types'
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
    label?: string
    /** `inside` puts the label in the field, where it stands in for the placeholder until there is a value. `outside` puts it above. */
    labelPosition?: LabelPosition
    maxlength?: number
    minlength?: number
    name?: string
    /** Not shown while the label is inside the field. */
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
    label = '',
    labelPosition = 'inside',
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

  const generatedId = useId()
  // Without a label nothing refers to the id, so none is made up
  const computedId = computed(() => id || (label ? generatedId : undefined))

  const labelInside = computed(() => !!label && labelPosition === 'inside')

  const classes = computed(() => ({
    'ep-textarea--autosize': autosize,
    'ep-textarea--label-inside': labelInside.value,
  }))

  const onFocus = (event: FocusEvent): void => {
    emit('focus', event)
  }

  const onBlur = (event: FocusEvent): void => {
    emit('blur', event)
  }
</script>

<template>
  <div :class="['ep-textarea', classes]">
    <label
      v-if="label"
      class="ep-textarea__label"
      :for="computedId"
    >
      {{ label }}
    </label>
    <!-- The blank placeholder is how the styles tell an empty field -->
    <textarea
      :id="computedId"
      v-model="modelValue"
      :name="name"
      :placeholder="labelInside ? ' ' : placeholder"
      :data-focus-ring="labelInside ? 'none' : undefined"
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
