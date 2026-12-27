<script setup lang="ts">
  import {
    EpButton,
    EpDialog,
    EpDropdown,
    EpMenu,
    EpTable,
    EpTableHead,
  } from '@ericpitcock/epicenter-components-vue'
  import { computed, onMounted, onUnmounted, ref, useTemplateRef } from 'vue'

  import { labelLayers } from '../../../../storybook-shared/layering.js'
  import LayeringSample from './LayeringSample.vue'

  const { customColor = '#c7d2fe' } = defineProps<{ customColor?: string }>()

  // Text follows the mode, so the color goes dark with it.
  const custom = computed(() => `light-dark(${customColor}, oklch(from ${customColor} 0.35 c h))`)

  const root = useTemplateRef<HTMLDivElement>('root')
  const dialogOpen = ref(false)

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'plan', label: 'Plan' },
  ]
  const data = ['Ada', 'Grace', 'Linus', 'Margaret'].map((name, id) => ({ id, name, plan: 'Free' }))

  // The dialog teleports to <body>, so labels are looked up from there.
  let stop = () => {}
  onMounted(() => {
    if (root.value) stop = labelLayers(document.body)
  })
  onUnmounted(() => stop())
</script>

<template>
  <div
    ref="root"
    class="layering"
    data-layer
  >
    <div class="layering__sample">
      <layering-sample
        id="page"
        title="Page"
      />
    </div>

    <div class="layering__columns">
      <div
        class="ep-layer layering__box"
        data-layer
      >
        <layering-sample
          id="panel"
          title="Panel"
        />
        <ep-table
          :columns="columns"
          :data="data"
          class="ep-table--striped"
        >
          <template #thead="{ visibleColumns }">
            <ep-table-head :columns="visibleColumns" />
          </template>
        </ep-table>
      </div>

      <div
        class="ep-menu layering__panel"
        data-layer
      >
        <layering-sample
          id="floating"
          title="Floating panel"
        />
      </div>
    </div>

    <div
      class="ep-layer layering__box"
      data-layer
    >
      <layering-sample
        id="nested-1"
        title="Nested, 1 deep"
      />
      <div
        class="ep-layer layering__box"
        data-layer
      >
        <layering-sample
          id="nested-2"
          title="Nested, 2 deep"
        />
        <div
          class="ep-layer layering__box"
          data-layer
        >
          <layering-sample
            id="nested-3"
            title="Nested, 3 deep"
          />
        </div>
      </div>
    </div>

    <div class="layering__columns">
      <div
        class="ep-layer layering__box"
        :style="{ '--layer-bg': custom }"
        data-layer
      >
        <layering-sample
          id="custom"
          title="Any color"
        />
        <div
          class="ep-layer layering__box"
          data-layer
        >
          <layering-sample
            id="custom-nested"
            title="Nested in any color"
          />
        </div>
      </div>
      <div
        class="ep-layer layering__box"
        :style="{ '--layer-bg': 'light-dark(white, black)' }"
        data-layer
      >
        <layering-sample
          id="white"
          title="Set to white, or black in dark mode"
        />
      </div>
    </div>

    <div class="layering__row">
      <ep-dropdown :auto-focus="false">
        <template #trigger="{ attrs, on }">
          <ep-button
            v-bind="attrs"
            v-on="on"
          >
            Open dropdown
          </ep-button>
        </template>
        <template #content>
          <ep-menu data-layer>
            <div class="layering__panel">
              <layering-sample
                id="dropdown"
                title="Dropdown"
              />
            </div>
          </ep-menu>
        </template>
      </ep-dropdown>
      <ep-button @click="dialogOpen = true">
        Open dialog
      </ep-button>
    </div>

    <ep-dialog
      v-model="dialogOpen"
      data-layer
    >
      <template #header>
        <h2>Dialog</h2>
      </template>
      <layering-sample
        id="dialog"
        title="Controls in a dialog"
      />
    </ep-dialog>
  </div>
</template>
