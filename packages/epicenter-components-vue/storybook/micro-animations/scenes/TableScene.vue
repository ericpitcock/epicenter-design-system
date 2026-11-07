<script setup>
  import {
    EpTable,
    EpTableHead,
    EpTableSortableHeader,
    useSorting,
  } from '@ericpitcock/epicenter-components-vue'
  import { nextTick, ref, useTemplateRef } from 'vue'

  import { useMicroScript } from '../useMicroScript.js'

  const columns = ref([
    { key: 'name', label: 'Component', sortable: true },
    { key: 'downloads', label: 'Installs', sortable: true, formatter: value => value.toLocaleString('en-US') },
    { key: 'size', label: 'Size', sortable: true, formatter: value => `${value} kB` },
  ])

  const rows = ref([
    { id: 1, name: 'Button', downloads: 48210, size: 2.1 },
    { id: 2, name: 'Table', downloads: 31876, size: 9.4 },
    { id: 3, name: 'Toast', downloads: 12904, size: 3.2 },
    { id: 4, name: 'Date Picker', downloads: 22417, size: 14.8 },
    { id: 5, name: 'Tooltip', downloads: 39542, size: 1.6 },
  ])

  const { sortedData, sortColumn, sortOrder, onSortChange } = useSorting(columns, rows, 'name')

  const scene = useTemplateRef('scene')

  // EpTable keys rows by id, so a re-sort moves the same <tr>s. FLIP them:
  // measure, sort, measure again, then play each row from where it was.
  const sortWithFlip = async key => {
    const before = new Map()
    scene.value.querySelectorAll('tbody tr').forEach(tr => before.set(tr, tr.getBoundingClientRect().top))

    onSortChange(key)
    await nextTick()

    scene.value.querySelectorAll('tbody tr').forEach(tr => {
      const delta = before.get(tr) - tr.getBoundingClientRect().top
      if (!delta) return
      tr.animate(
        [{ transform: `translateY(${delta}px)` }, { transform: 'translateY(0)' }],
        { duration: 550, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
      )
    })
  }

  useMicroScript(async ({ click, wait }) => {
    await wait(700)
    await click('.micro-table-scene th:nth-child(2)')
    await wait(1500)
    await click('.micro-table-scene th:nth-child(2)', { duration: 300 })
    await wait(1500)
    await click('.micro-table-scene th:nth-child(3)')
    await wait(1500)
    await click('.micro-table-scene th:nth-child(1)')
    await wait(1300)
  })
</script>

<template>
  <div
    ref="scene"
    class="micro-table-scene"
  >
    <ep-table
      :columns="columns"
      :data="sortedData"
    >
      <template #thead="{ visibleColumns }">
        <ep-table-head :columns="visibleColumns">
          <template #header="{ column }">
            <ep-table-sortable-header
              :column="column"
              :sort-column="sortColumn"
              :sort-order="sortOrder"
              @sort="sortWithFlip"
            />
          </template>
        </ep-table-head>
      </template>
    </ep-table>
  </div>
</template>

<style lang="scss">
  .micro-table-scene {
    margin: -1rem;

    .ep-table {
      width: 100%;
    }

    th {
      cursor: pointer;
    }

    td:not(:first-child),
    th:not(:first-child) .ep-table-sortable-header {
      font-variant-numeric: tabular-nums;
    }
  }
</style>
