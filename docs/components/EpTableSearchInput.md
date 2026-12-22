# EpTableSearchInput




::: info
This component does not use props, events, slots.
:::

## Component Code

```vue
<script setup lang="ts">
  import { autofillAttrs } from '../../utils/autofill'

  const modelValue = defineModel<string>({ required: true })

  defineOptions({ name: 'EpTableSearchInput' })
</script>

<template>
  <input
    v-model="modelValue"
    placeholder="Search..."
    v-bind="autofillAttrs()"
  >
</template>

```