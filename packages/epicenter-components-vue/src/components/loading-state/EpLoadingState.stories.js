import { EpButton, EpContainer, EpDropdown, EpHeader, EpLoaderBars, EpLoaderBounce, EpLoaderDots, EpLoaderDualRing, EpLoaderFade, EpLoaderOrbit, EpLoaderPulse, EpLoaderScale, EpLoaderSpin, EpLoaderSquares, EpLoadingState, EpMenu, EpMenuItem, EpTable, EpTableHead, useExclude } from '@ericpitcock/epicenter-components-vue'
import ArrowDown01 from '@ericpitcock/epicenter-icons-vue/ArrowDown01'
import Refresh01 from '@ericpitcock/epicenter-icons-vue/Refresh01'
import { columns, fakeTableData } from '@sb/data/tableData.js'
import { cssPropArgTypes, withCssProps } from '@sb/helpers/cssProperties.js'
import { paddedBg } from '@sb/helpers/decorators.js'
import { useArgs } from 'storybook/preview-api'
import { computed, onBeforeUnmount, ref, watch } from 'vue'

const loaderComponents = {
  Dots: EpLoaderDots,
  Spin: EpLoaderSpin,
  Pulse: EpLoaderPulse,
  Bounce: EpLoaderBounce,
  Bars: EpLoaderBars,
  'Dual Ring': EpLoaderDualRing,
  Fade: EpLoaderFade,
  Scale: EpLoaderScale,
  Orbit: EpLoaderOrbit,
  Squares: EpLoaderSquares,
}

const surfaces = [
  'aurora',
  'sheen',
  'horizon',
  'halo',
  'grain',
  'dither',
  'ripple',
  'scan',
  'moire',
  'mosaic',
]

export default {
  title: 'Components/Loading State',
  component: EpLoadingState,
  decorators: [withCssProps('loading'), paddedBg],
  argTypes: {
    loading: {
      name: 'Loading',
      control: { type: 'boolean' },
    },
    surface: {
      name: 'Surface',
      options: ['none', ...surfaces],
      control: { type: 'select' },
    },
    loader: {
      name: 'Loader',
      options: Object.keys(loaderComponents),
      control: { type: 'radio' },
      if: { arg: 'surface', eq: 'none' },
    },
    loaderColor: {
      name: 'Color',
      options: ['Default', 'Primary'],
      control: { type: 'radio' },
    },
    message: {
      name: 'Message',
      control: { type: 'text' },
    },

    ...cssPropArgTypes('loading'),
  }
}

export const LoadingState = args => {
  const [, updateArgs] = useArgs()

  return {
    components: {
      ArrowDown01,
      EpButton,
      EpContainer,
      EpDropdown,
      EpHeader,
      EpMenu,
      EpMenuItem,
      EpTable,
      EpTableHead,
      EpLoadingState,
      Refresh01,
    },
    setup() {
      const tableData = ref(fakeTableData(30))
      const columnsRef = ref(columns)

      const {
        includedColumns,
        includedData
      } = useExclude(columnsRef, tableData, ['id'])

      const menuItems = [
        { type: 'item', label: 'Clear & Fetch' },
        { type: 'item', label: 'Destroy & Fetch' }
      ]

      const refreshMessages = {
        refresh: ['Refreshing data…'],
        clearAndFetch: [
          'Clearing local data…',
          'Fetching new data from our servers…',
        ],
        destroyAndFetch: [
          'Destroying everything…',
          'Fetching new data from our servers…',
          'Considering the repercussions of this action…',
        ],
      }

      // The message of a running refresh; the Message control shows otherwise
      const refreshMessage = ref(null)
      const message = computed(() => ({
        message: refreshMessage.value ?? args.message,
      }))
      const loader = computed(() => loaderComponents[args.loader])

      let timer
      const stopTimer = () => {
        clearTimeout(timer)
        timer = undefined
      }

      const showMessages = ([current, ...rest]) => {
        if (!current) {
          // fake refresh data
          tableData.value = fakeTableData(30)
          updateArgs({ loading: false })
          return
        }
        refreshMessage.value = current
        timer = setTimeout(() => showMessages(rest), 2000)
      }

      const refresh = state => {
        stopTimer()
        updateArgs({ loading: true })
        showMessages(refreshMessages[state])
      }

      const onMenuSelect = (item) => {
        if (item.label === 'Clear & Fetch') {
          refresh('clearAndFetch')
        } else if (item.label === 'Destroy & Fetch') {
          refresh('destroyAndFetch')
        }
      }

      // The Loading control cuts a refresh short, and shows the Message control's
      // text when it turns loading back on
      watch(() => args.loading, loading => {
        if (!loading) stopTimer()
        else if (!timer) refreshMessage.value = null
      })

      onBeforeUnmount(stopTimer)

      return {
        args,
        loader,
        message,
        refresh,
        includedColumns,
        includedData,
        menuItems,
        onMenuSelect,
      }
    },
    template: `
      <ep-container
        class="ep-container-default ep-container--sticky-header ep-container--framed"
        style="--ep-container-framed-offset: 60px; --ep-container-content-padding: 0 0 10rem 0;"
      >
        <template #header>
        <ep-header :style="{ '--ep-header-overflow': 'visible' }">
          <template #left>
            <div class="ep-split-button">
              <ep-button
                class="ep-button-var--primary"
                @click="refresh('refresh')"
              >
                <template #icon-left>
                  <Refresh01 />
                </template>
                Refresh
              </ep-button>
              <ep-dropdown>
                <template #trigger="{ attrs, on }">
                  <ep-button
                    v-bind="attrs"
                    v-on="on"
                    class="ep-button-var--primary"
                  >
                    <template #icon-left>
                      <ArrowDown01 />
                    </template>
                  </ep-button>
                </template>

                <template #content="{ close }">
                  <ep-menu>
                    <template v-for="(item, index) in menuItems" :key="index">
                      <ep-menu-item :type="item.type">
                        <ep-button
                          v-if="item.type === 'item'"
                          class="ep-button--menu-item"
                          @click="() => { onMenuSelect(item); close() }"
                        >
                          {{ item.label }}
                        </ep-button>
                        <template v-else>{{ item.label }}</template>
                      </ep-menu-item>
                    </template>
                  </ep-menu>
                </template>
              </ep-dropdown>
            </div>
          </template>
          <template #right>
          </template>
        </ep-header>
        </template>
        <template #default>
          <transition name="fade" mode="out-in">
            <ep-loading-state
              v-if="args.loading"
              :class="{ 'ep-loading--primary': args.loaderColor === 'Primary' }"
              :message="message"
              :surface="args.surface === 'none' ? undefined : args.surface"
            >
              <template
                v-if="args.surface === 'none'"
                #loader
              >
                <component :is="loader" />
              </template>
            </ep-loading-state>
            <ep-table
              v-else
              :columns="includedColumns"
              :data="includedData"
              :style="{
                '--ep-table-container-overflow': 'unset',
                '--ep-table-width': '100%',
                '--ep-table-sticky-top': '0',
              }"
              sticky-header
              bordered
              striped
            >
              <template #thead="{ visibleColumns }">
                <ep-table-head :columns="visibleColumns" />
              </template>
            </ep-table>
          </transition>
        </template>
      </ep-container>
    `
  }
}

LoadingState.args = {
  loading: true,
  surface: 'none',
  loader: 'Dots',
  loaderColor: 'Default',
  message: 'Loading data…',
}

const galleryStyles = {
  display: 'grid',
  width: '100%',
  gap: '2rem',
  gridTemplateColumns: 'repeat(auto-fill, minmax(36rem, 1fr))',
}

export const Surfaces = args => ({
  components: { EpLoadingState },
  setup() {
    return { args, galleryStyles, surfaces }
  },
  template: `
    <div :style="galleryStyles">
      <div
        v-for="surface in surfaces"
        :key="surface"
        style="position: relative; height: 26rem;"
      >
        <ep-loading-state
          :class="{ 'ep-loading--primary': args.loaderColor === 'Primary' }"
          :message="{ message: args.message || surface }"
          :surface="surface"
        />
      </div>
    </div>
  `,
})

Surfaces.args = {
  loaderColor: 'Primary',
  message: '',
}

Surfaces.argTypes = {
  loading: { table: { disable: true } },
  surface: { table: { disable: true } },
  loader: { table: { disable: true } },
}
