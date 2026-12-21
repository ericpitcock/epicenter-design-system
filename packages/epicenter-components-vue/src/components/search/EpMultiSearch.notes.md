## Usage

Each term becomes a pill when Enter is pressed. An operator sits between every two
terms; it starts as `OR`, and clicking it switches it. Typing `AND` or `OR` before a
term sets the operator directly. Clicking a term removes it, and so does Backspace in
an empty input.

`search` fires whenever the terms or an operator change. It carries groups of terms: an
item matches when every term in at least one group matches, so `a AND b OR c` is
`[['a', 'b'], ['c']]`. `useSearch` takes that value as is, and `matchesSearchTerms`
applies it to a string.

```vue
<script setup>
  import { EpMultiSearch, useSearch } from '@ericpitcock/epicenter-components-vue'

  const { onSearchUpdate, searchedData } = useSearch(data)
</script>

<template>
  <ep-multi-search
    placeholder="Search alerts…"
    @search="onSearchUpdate"
  />
</template>
```

Bind `v-model:queries` to set or read the terms from outside. Each one is
`{ text, operator }`, where `operator` joins it to the term before.
