<script setup>
  import { EpButton, EpContainer, EpFlex, EpMenu, EpMenuItem, EpTable, EpTableHead, EpTooltip } from '@ericpitcock/epicenter-components-vue'
  import Alert02 from '@ericpitcock/epicenter-icons-vue/Alert02'
  import Tick02 from '@ericpitcock/epicenter-icons-vue/Tick02'
  import { faker } from '@faker-js/faker'
  import { useClipboard } from '@vueuse/core'
  import chroma from 'chroma-js'
  import { computed, ref } from 'vue'

  import chartSeq from '../../../../epicenter-styles/tokens/color/chart-sequence.yaml'
  import colors from '../../../../epicenter-styles/tokens/color/color.yaml'
  import grayscale from '../../../../epicenter-styles/tokens/color/grayscale.yaml'

  const props = defineProps({
    theme: {
      type: String,
      default: 'dark'
    }
  })

  defineOptions({
    name: 'EpColor',
  })

  const tableProps = {
    bordered: true,
    stickyHeader: true,
  }

  const CHART_PALETTE = 'Chart Palette'

  const menuItems = [
    { id: faker.string.uuid(), label: CHART_PALETTE },
    { type: 'divider' },
    { id: faker.string.uuid(), label: 'All' },
    { id: faker.string.uuid(), label: 'Grayscale' },
    { id: faker.string.uuid(), label: 'Red' },
    { id: faker.string.uuid(), label: 'Orange' },
    { id: faker.string.uuid(), label: 'Amber' },
    { id: faker.string.uuid(), label: 'Yellow' },
    { id: faker.string.uuid(), label: 'Lime' },
    { id: faker.string.uuid(), label: 'Green' },
    { id: faker.string.uuid(), label: 'Emerald' },
    { id: faker.string.uuid(), label: 'Teal' },
    { id: faker.string.uuid(), label: 'Cyan' },
    { id: faker.string.uuid(), label: 'Sky' },
    { id: faker.string.uuid(), label: 'Blue' },
    { id: faker.string.uuid(), label: 'Indigo' },
    { id: faker.string.uuid(), label: 'Violet' },
    { id: faker.string.uuid(), label: 'Purple' },
    { id: faker.string.uuid(), label: 'Fuchsia' },
    { id: faker.string.uuid(), label: 'Pink', },
    { id: faker.string.uuid(), label: 'Rose' }
  ]

  const tableColumns = [
    {
      label: 'Sample',
      key: 'sample',
    },
    {
      label: 'Color',
      key: 'color',
    },
    {
      label: 'Text Contrast',
      key: 'contrast',
    },
    {
      label: 'CSS Custom Property',
      key: 'css',
    },
    {
      label: 'Value',
      key: 'value',
    }
  ]

  const THEME_COLORS = {
    dark: '#1f1f1f',
    light: '#ebebeb'
  }

  const backgroundColor = computed(() => {
    return THEME_COLORS[props.theme] || THEME_COLORS.dark
  })

  // Helper to extract color family from name (e.g., "red-500" → "red")
  const getColorFamily = (name) => {
    const match = name.match(/^([a-z]+)-/)
    return match ? match[1] : ''
  }

  const tableData = computed(() => {

    // Grays store bare HSL triplets so they can be composed inside hsl(). The
    // color ramps store whole colors, some with a wide-gamut version beside the
    // one listed here, and chart-sequence stores whole colors too.
    const toColor = value => {
      const color = String(value.srgb ?? value).trim()
      return /^[a-z-]+\(/i.test(color) ? color : `hsl(${color})`
    }

    const createColorEntry = (name, value, source = '') => {
      const colorValue = toColor(value)
      return {
        sample: colorValue,
        color: name.replace(/-/g, ' '),
        contrast: checkContrast(colorValue),
        css: `--${name}`,
        value: colorValue,
        source
      }
    }

    return [
      // Base
      ...Object.entries(colors).map(([name, value]) =>
        createColorEntry(name, value, getColorFamily(name))
      ),

      // Grayscale
      ...Object.entries(grayscale).map(([name, value]) =>
        createColorEntry(name, value, 'grayscale')
      ),

      // Chart palette. No contrast: these fill bars and lines, not text.
      ...Object.entries(chartSeq).map(([name, value]) => {
        const themeBasedValue = value[props.theme] || value.dark
        return {
          ...createColorEntry(name, themeBasedValue, 'chartpalette'),
          color: name.replace('chart-sequence-', 'chart palette '),
          contrast: null,
        }
      })
    ]
  })

  const activeItem = ref('All')
  const filter = ref('')
  const isChartPalette = computed(() => activeItem.value === CHART_PALETTE)

  const filteredData = computed(() => {
    if (!filter.value || filter.value === 'all') {
      return tableData.value
    }
    return tableData.value.filter(item => item.color.includes(filter.value))
  })

  const source = ref('')
  const { copy } = useClipboard({ source })
  const copiedCell = ref(null)

  const copyToClipboard = async (text, cellId) => {
    await copy(text)
    copiedCell.value = cellId
    setTimeout(() => {
      copiedCell.value = null
    }, 2000)
  }

  const epContainerComponent = ref(null)

  const filterColorTable = (item) => {
    activeItem.value = item.label
    let filterValue = item.label.toLowerCase()

    if (item.label === 'Grayscale') {
      filterValue = 'gray'
    }

    filter.value = filterValue

    // Reset scroll to top when filtering
    if (epContainerComponent.value?.epContainer) {
      epContainerComponent.value.epContainer.scrollTo({ top: 0, behavior: 'instant' })
    }
  }

  const checkContrast = (color) => {
    const background = backgroundColor.value
    // chroma can't read oklch(), or hsl() without commas.
    const chromaColor = color.startsWith('oklch(')
      ? chroma.oklch(...color.match(/[\d.]+/g).map(Number))
      : color.replace(/hsl\(([\d.]+)\s+([\d.]+%)\s+([\d.]+%)\)/, 'hsl($1, $2, $3)')
    const contrast = chroma.contrast(chromaColor, background)

    if (contrast < 4.5) {
      return ''
    } else if (contrast >= 4.5 && contrast < 7) {
      return 'AA'
    } else if (contrast >= 7) {
      return 'AAA'
    }
  }
</script>

<template>
  <div class="colors">
    <div class="colors__sidebar">
      <ep-menu
        class="colors__menu"
        menu-type="nav"
      >
        <ep-menu-item
          v-for="item in menuItems"
          :key="item.id"
          :type="item.type || 'item'"
        >
          <ep-button
            v-if="!item.type || item.type === 'item'"
            :class="['ep-button--menu-item', { 'ep-button--menu-item--selected': item.label === activeItem }]"
            @click="filterColorTable(item)"
          >
            {{ item.label }}
          </ep-button>
        </ep-menu-item>
      </ep-menu>
    </div>
    <div class="colors__content">
      <ep-container ref="epContainerComponent">
        <p
          v-if="isChartPalette"
          class="colors__note"
        >
          Charts don’t use these in order. Each one picks the set that’s easiest to
          tell apart for the number of colors it needs. See the sets in
          <a
            href="./?path=/story/style-chart-palette--chart-palette"
            target="_parent"
          >Chart Palette</a>.
        </p>
        <ep-table
          class="colors__table"
          :columns="tableColumns"
          :data="filteredData"
          :hidden-columns="isChartPalette ? ['contrast'] : []"
          v-bind="tableProps"
        >
          <template #thead="{ visibleColumns }">
            <ep-table-head :columns="visibleColumns" />
          </template>
          <template #cell-sample="{ row }">
            <div
              class="color-sample"
              :style="{ backgroundColor: row.sample }"
            />
          </template>
          <template #cell-color="{ row }">
            <span
              class="text--capitalize"
              :style="{ color: row.value }"
            >{{ row.color }}</span>
          </template>
          <template #cell-contrast="{ row }">
            <ep-flex class="align-center justify-center gap-3">
              <Tick02
                v-if="row.contrast === 'AA' || row.contrast === 'AAA'"
                style="stroke: var(--icon-color--success)"
              />
              <Alert02
                v-else-if="row.contrast === ''"
                style="stroke: var(--icon-color--error)"
              />
              <span>{{ row.contrast }}</span>
            </ep-flex>
          </template>
          <template #cell-css="{ row }">
            <ep-tooltip>
              <template #tooltip>
                <span v-if="copiedCell !== `css-${row.css}`">Copy</span>
                <span v-else>Copied!</span>
              </template>
              <span
                class="clickable"
                @click="copyToClipboard(`var(${row.css})`, `css-${row.css}`)"
              >
                {{ `var(${row.css})` }}
              </span>
            </ep-tooltip>
          </template>
          <template #cell-value="{ row }">
            <ep-tooltip>
              <template #tooltip>
                <span v-if="copiedCell !== `value-${row.css}`">Copy</span>
                <span v-else>Copied!</span>
              </template>
              <span
                class="clickable"
                @click="copyToClipboard(row.value, `value-${row.css}`)"
              >{{
                row.value }}</span>
            </ep-tooltip>
          </template>
        </ep-table>
      </ep-container>
    </div>
  </div>
</template>

<style lang="scss" scoped>
  .colors {
    --icon-color--success: var(--emerald-400);
    --icon-color--error: var(--rose-400);
    display: flex;
    justify-content: stretch;
    gap: 3rem;

    &__sidebar {
      flex: 0 0 20rem;
      position: sticky;
      align-self: flex-start;
      top: 3rem;
    }

    &__menu {
      --ep-menu-bg-color: var(--interface-surface);
      --ep-menu-border-radius: var(--border-radius--large);
      height: fit-content;
      overflow: auto;
    }

    &__content {
      flex: 1;

      .ep-container {
        --ep-container-height: calc(100vh - 60px);
        --ep-container-width: fit-content;
        --ep-container-bg-color: var(--interface-surface);
        --ep-container-border-width: 0.1rem;
        --ep-container-overflow: auto;
      }
    }

    &__note {
      max-width: 60ch;
      padding: 3rem 3rem 1.5rem;
      color: var(--text-color--subtle);

      a {
        color: var(--text-color--link);
        text-decoration: underline;
      }
    }

    &__table {
      --ep-table-width: 100%;
      --ep-table-container-padding: 0 3rem 20rem 3rem;
      --ep-table-sticky-top: 0;
      --ep-table-container-overflow: unset;
    }
  }

  .ep-menu__item {
    --ep-menu-item-hover-bg-color: var(--interface-surface--accent);
    --ep-menu-item-hover-text-color: var(--text-color--loud);
    --ep-menu-item-hover-border-color: var(--ep-menu-item-hover-bg-color);
  }

  .color-sample {
    width: 5rem;
    height: 5rem;
    border-radius: var(--border-radius--default);
  }

  .light-theme .colors {
    --icon-color--success: var(--emerald-600);
    --icon-color--error: var(--rose-600);
  }
</style>
