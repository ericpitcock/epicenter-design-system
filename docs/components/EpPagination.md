# EpPagination



## Props
| Name | Description | Type | Default |
|------|-------------|------|---------|
| `buttonClass` | Custom CSS class to apply to pagination buttons. | `string` | `-` |
| `currentPage` | The current active page number. | `number` | `-` |
| `resultsPerPage` | Number of results to display per page. When provided, shows a dropdown to change this value. | `union` | `-` |
| `resultsPerPageOptions` | Options for the results per page dropdown. | `Array` | `-` |
| `showPages` | If true, displays individual page number buttons instead of just prev/next. | `boolean` | `-` |
| `totalPages` | Total number of pages available. | `number` | `-` |

## Events
| Name    | Description                 | Payload    |
|---------|-----------------------------|------------|
| `pageChange` | - | - |
| `update:resultsPerPage` | - | - |

## Slots
| Name | Description |
|------|-------------|
| `left` | Content displayed on the left side of the pagination controls |
| `icon-prev` | No description available. |
| `icon-next` | Custom icon for the next page button. Defaults to &lt;ArrowRight01 /&gt; |
| `right` | Content displayed on the right side of the pagination controls |

## CSS Custom Properties

Set any of these with a selector that matches `.ep-pagination` itself. The published
stylesheet is wrapped in a cascade layer, so a plain selector in your own CSS wins —
no `!important`, no `:deep()`, no need to out-specify.

Target the component's own element, not an ancestor: the component declares these
defaults on its root class, and a declaration on the element beats an inherited one.

```css
.my-app .ep-pagination {
  --ep-pagination-info-margin-inline: /* … */;
}
```

### Spacing

| Property | Default | State |
|---|---|---|
| `--ep-pagination-info-margin-inline` | `1rem` | — |

### Text

| Property | Default | State |
|---|---|---|
| `--ep-pagination-info-text-color` | `var(--text-color--subtle)` | — |

### Box

| Property | Default | State |
|---|---|---|
| `--ep-pagination-width` | `100%` | — |

## Component Code

```vue
<script setup lang="ts">
  import ArrowLeft01 from '@ericpitcock/epicenter-icons-vue/ArrowLeft01'
  import ArrowRight01 from '@ericpitcock/epicenter-icons-vue/ArrowRight01'
  import { computed, ref, useId } from 'vue'

  import type { SelectOption } from '../../types'
  import EpButton from '../button/EpButton.vue'
  import EpFlex from '../flexbox/EpFlex.vue'
  import EpSelect from '../select/EpSelect.vue'

  interface Props {
    /** Custom CSS class to apply to pagination buttons. */
    buttonClass?: string
    /** The current active page number. */
    currentPage: number
    /** Number of results to display per page. When provided, shows a dropdown to change this value. */
    resultsPerPage?: number | null
    /** Options for the results per page dropdown. */
    resultsPerPageOptions?: SelectOption[]
    /** If true, displays individual page number buttons instead of just prev/next. */
    showPages?: boolean
    /** Total number of pages available. */
    totalPages: number
  }

  const {
    currentPage,
    totalPages,
    buttonClass = '',
    resultsPerPage = null,
    resultsPerPageOptions = [
      { label: '10 / page', value: 10 },
      { label: '20 / page', value: 20 },
      { label: '50 / page', value: 50 },
      { label: '100 / page', value: 100 },
    ],
    showPages = false,
  } = defineProps<Props>()

  const emit = defineEmits<{
    pageChange: [page: number]
    'update:resultsPerPage': [value: number]
  }>()

  defineOptions({ name: 'EpPagination' })

  // Unique per instance: a fixed id collided when a page had two paginations
  const resultsPerPageId = `${useId()}-results-per-page`

  const localResultsPerPage = ref<string | number>(resultsPerPage ?? 10)

  const onResultsPerPageChange = (value: unknown): void => {
    emit('update:resultsPerPage', Number(value))
  }

  const prevPage = (): void => {
    if (currentPage > 1) {
      emit('pageChange', currentPage - 1)
    }
  }

  const nextPage = (): void => {
    if (currentPage < totalPages) {
      emit('pageChange', currentPage + 1)
    }
  }

  const truncationThreshold = 9

  const shouldShowStartEllipsis = computed(() => {
    return totalPages > truncationThreshold && currentPage > 3
  })

  const shouldShowEndEllipsis = computed(() => {
    return totalPages > truncationThreshold && currentPage < totalPages - 2
  })

  const pageRange = computed<number[]>(() => {
    const range: number[] = []

    // Show all pages if under threshold
    if (totalPages <= truncationThreshold) {
      for (let i = 2; i < totalPages; i++) {
        range.push(i)
      }
      return range
    }

    // Show first few pages when near start
    if (currentPage <= 3) {
      return [2, 3, 4]
    }

    // Show last few pages when near end
    if (currentPage >= totalPages - 2) {
      return [totalPages - 3, totalPages - 2, totalPages - 1]
    }

    // Show pages around current page when in middle
    return [currentPage - 1, currentPage, currentPage + 1]
  })
</script>

<template>
  <div class="ep-pagination">
    <ep-flex class="justify-between gap-30">
      <!-- @slot Content displayed on the left side of the pagination controls -->
      <slot name="left">
        <ep-flex
          v-if="resultsPerPage !== null"
          class="justify-end align-center gap-10"
        >
          <div style="--ep-input-styler-width: fit-content;">
            <ep-select
              v-model="localResultsPerPage"
              :select-id="resultsPerPageId"
              :options="resultsPerPageOptions"
              placeholder=""
              @update:model-value="onResultsPerPageChange"
            />
          </div>
        </ep-flex>
      </slot>
      <ep-flex class="align-center gap-10">
        <ep-button
          :disabled="currentPage === 1"
          aria-label="Previous page"
          :class="buttonClass"
          @click="prevPage"
        >
          <!-- @slot Custom icon for the previous page button. Defaults to <ArrowLeft01 /> -->
          <template #icon-left>
            <slot name="icon-prev">
              <ArrowLeft01 />
            </slot>
          </template>
        </ep-button>
        <template v-if="showPages">
          <ep-button
            aria-label="First page"
            :class="[buttonClass, { 'ep-button--selected': currentPage === 1 }]"
            @click="emit('pageChange', 1)"
          >
            1
          </ep-button>
          <span v-if="shouldShowStartEllipsis">...</span>
          <ep-button
            v-for="page in pageRange"
            :key="page"
            :aria-label="`Page ${page}`"
            :class="[buttonClass, { 'ep-button--selected': currentPage === page }]"
            @click="emit('pageChange', page)"
          >
            {{ page.toString() }}
          </ep-button>
          <span v-if="shouldShowEndEllipsis">...</span>
          <ep-button
            v-if="totalPages > 1"
            aria-label="Last page"
            :class="[buttonClass, { 'ep-button--selected': currentPage === totalPages }]"
            @click="emit('pageChange', totalPages)"
          >
            {{ totalPages.toString() }}
          </ep-button>
        </template>
        <template v-else>
          <span class="ep-pagination-info">
            Page {{ currentPage }} of {{ totalPages }}
          </span>
        </template>
        <ep-button
          aria-label="Next page"
          :disabled="currentPage === totalPages"
          :class="buttonClass"
          @click="nextPage"
        >
          <template #icon-right>
            <!-- @slot Custom icon for the next page button. Defaults to <ArrowRight01 /> -->
            <slot name="icon-next">
              <ArrowRight01 />
            </slot>
          </template>
        </ep-button>
      </ep-flex>
      <!-- @slot Content displayed on the right side of the pagination controls -->
      <slot name="right" />
    </ep-flex>
  </div>
</template>
```

## Styles (SCSS)

```scss
.ep-pagination {
  --ep-pagination-width: 100%;
  --ep-pagination-info-margin-inline: 1rem;
  --ep-pagination-info-text-color: var(--text-color--subtle);

  width: var(--ep-pagination-width);
  user-select: none;

  .ep-button--selected {
    pointer-events: none;
  }
}

// Carries its own block-level class but renders inside .ep-pagination, so it
// inherits the properties declared above.
.ep-pagination-info {
  color: var(--ep-pagination-info-text-color);
  margin-inline: var(--ep-pagination-info-margin-inline);
}

```