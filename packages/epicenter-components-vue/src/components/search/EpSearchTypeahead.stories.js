import { EpSearchTypeahead } from '@ericpitcock/epicenter-components-vue'
import webColors from '@sb/data/webColors.json'
import { cssPropArgTypes, withCssProps } from '@sb/helpers/cssProperties.js'
import { componentNames, useIcons } from '@sb/helpers/useIcons.js'
import { ref, toRef } from 'vue'

export default {
  title: 'Components/Search/Typeahead',
  component: EpSearchTypeahead,
  decorators: [withCssProps('search-typeahead')],
  argTypes: {
    resultsKey: { table: { disable: true } },
    returnedSearchResults: { table: { disable: true } },
    inputProps: { table: { disable: true } },
    iconLeft: {
      name: 'Icon Left',
      options: componentNames,
      control: { type: 'select' },
      table: { category: 'Icons' },
    },

    ...cssPropArgTypes('search-typeahead'),
  },
}

export const Typeahead = args => ({
  components: { EpSearchTypeahead },
  setup() {
    const searchResults = ref([])
    const bg = ref('var(--interface-surface)')

    const { iconLeftComponent } = useIcons(toRef(args, 'iconLeft'))

    const setBackground = color => {
      console.log('setBackground', color)
      bg.value = color.hex
      searchResults.value = []
    }

    const clearResults = () => {
      bg.value = 'var(--interface-surface)'
      searchResults.value = []
    }

    const searchWebColors = query => {
      if (!query) {
        searchResults.value = []
        return
      }
      const results = webColors.filter(color =>
        color.name.toLowerCase().includes(query.toLowerCase())
      )
      searchResults.value = results
    }

    return {
      args,
      bg,
      clearResults,
      iconLeftComponent,
      searchResults,
      searchWebColors,
      setBackground,
    }
  },
  template: `
    <div :style="{
      height: '100%',
      padding: '3rem',
      backgroundColor: bg,
    }">
      <ep-search-typeahead
        :returned-search-results="searchResults"
        results-key="name"
        :input-props="{
          placeholder: 'Search for your favorite color…',
          size: 'xlarge'
        }"
        @search="searchWebColors"
        @selection="setBackground"
        @clear="clearResults"
      >
        <template
          v-if="iconLeftComponent"
          #icon-left
        >
          <component :is="iconLeftComponent" />
        </template>
      </ep-search-typeahead>
    </div>
  `
})

Typeahead.args = {
  iconLeft: 'Search01',
}
