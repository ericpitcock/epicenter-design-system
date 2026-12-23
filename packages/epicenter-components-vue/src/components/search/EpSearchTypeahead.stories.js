import { EpSearchTypeahead } from '@ericpitcock/epicenter-components-vue'
import webColors from '@sb/data/webColors.json'
import { cssPropArgTypes, withCssProps } from '@sb/helpers/cssProperties.js'
import { iconArgs, iconArgTypes, useIconStyles } from '@sb/helpers/iconControls.js'
import { useIcons } from '@sb/helpers/useIcons.js'
import { ref, toRef } from 'vue'

export default {
  title: 'Components/Search/Typeahead',
  component: EpSearchTypeahead,
  args: iconArgs(['iconLeft']),
  decorators: [withCssProps('search-typeahead')],
  argTypes: {
    ...iconArgTypes(['iconLeft']),
    resultsKey: { table: { disable: true } },
    returnedSearchResults: { table: { disable: true } },
    inputProps: { table: { disable: true } },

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
      iconStyles: useIconStyles(args),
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
          v-if="args.enabledIcons && iconLeftComponent"
          #icon-left
        >
          <component :is="iconLeftComponent" :style="iconStyles('iconLeft')" />
        </template>
      </ep-search-typeahead>
    </div>
  `
})

Typeahead.args = {
  enabledIcons: true,
  iconLeft: 'Search01',
}
