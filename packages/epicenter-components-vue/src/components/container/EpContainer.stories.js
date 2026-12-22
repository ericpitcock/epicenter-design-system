import { EpContainer, EpHeader } from '@ericpitcock/epicenter-components-vue'
import { faker } from '@faker-js/faker'
import { cssPropArgTypes, withCssProps } from '@sb/helpers/cssProperties.js'
import { computed } from 'vue'

faker.seed(7)

const sections = Array.from({ length: 6 }, (_, i) => ({
  id: `container-section-${i + 1}`,
  title: `Section ${i + 1}`,
  body: Array.from({ length: 6 }, () => faker.lorem.paragraph()),
}))

const container = () => {
  return {
    template:
      '<div style="height: 100%; padding: 30px;"><story/></div>'
  }
}

export default {
  title: 'Components/Container/Container',
  component: EpContainer,
  decorators: [withCssProps('container'), container],
  argTypes: {
    layout: {
      name: 'Layout',
      control: {
        type: 'radio',
      },
      options: ['Framed', 'Full Page'],
      mapping: {
        Framed: 'framed',
        'Full Page': 'fullPage',
      }
    }
  ,
    ...cssPropArgTypes('container'),
  },
}

export const Container = args => ({
  components: {
    EpContainer,
    EpHeader,
  },
  setup() {
    const isFramed = computed(() => args.layout !== 'fullPage')

    return {
      isFramed,
      sections,
    }
  },
  template: `
    <ep-container
      class="ep-container--sticky-header"
      :class="{ 'ep-container--framed': isFramed }"
      style="--ep-container-framed-offset: 60px;"
    >
      <template #header>
        <ep-header>
          <template #left>
            <a
              v-for="section in sections"
              :key="section.id"
              :href="'#' + section.id"
              target="_self"
            >
              {{ section.title }}
            </a>
          </template>
        </ep-header>
      </template>
      <section v-for="section in sections" :id="section.id" :key="section.id">
        <h3>{{ section.title }}</h3>
        <p v-for="(paragraph, i) in section.body" :key="i">{{ paragraph }}</p>
      </section>
    </ep-container>
  `
})

Container.args = {
  layout: 'Framed',
}
