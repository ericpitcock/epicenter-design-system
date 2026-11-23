import { EpScrollArea } from '@ericpitcock/epicenter-components-vue'
import { faker } from '@faker-js/faker'
import { cssPropArgTypes, withCssProps } from '@sb/helpers/cssProperties.js'
import { paddedBg } from '@sb/helpers/decorators.js'

faker.seed(7)

const paragraphs = Array.from({ length: 24 }, () => faker.lorem.paragraph())

const sections = Array.from({ length: 6 }, (_, i) => ({
  id: `scroll-area-section-${i + 1}`,
  title: `Section ${i + 1}`,
  body: Array.from({ length: 3 }, () => faker.lorem.paragraph()),
}))

const panel = 'border: var(--border-width--hairline) solid var(--border-color); border-radius: var(--border-radius--large); background: var(--interface-surface);'

export default {
  title: 'Components/ScrollArea',
  component: EpScrollArea,
  decorators: [withCssProps('scroll-area'), paddedBg],
  argTypes: {
    label: { control: 'text' },
    focusable: { control: 'boolean' },
    flush: { control: 'boolean' },
    hideScrollbar: { control: 'boolean' },
    ...cssPropArgTypes('scroll-area'),
  },
  args: {
    label: 'Article',
    focusable: true,
    flush: false,
    hideScrollbar: false,
  },
}

export const ScrollArea = args => ({
  components: { EpScrollArea },
  setup() {
    return { args, paragraphs, panel }
  },
  template: `
    <div :style="panel + ' height: 40rem;'">
      <ep-scroll-area
        v-bind="args"
        style="--ep-scroll-area-content-padding: var(--space--6);"
      >
        <p v-for="(paragraph, i) in paragraphs" :key="i">{{ paragraph }}</p>
        <p><strong>The end.</strong> Scroll on and this line rises to mid-panel.</p>
      </ep-scroll-area>
    </div>
  `,
})

export const StickyHeader = args => ({
  components: { EpScrollArea },
  setup() {
    return { args, sections, panel }
  },
  template: `
    <div :style="panel + ' height: 40rem;'">
      <ep-scroll-area
        v-bind="args"
        style="--ep-scroll-area-scroll-padding-block-start: 5.6rem;"
      >
        <nav
          style="position: sticky; top: 0; display: flex; height: 5.6rem; align-items: center; gap: var(--space--4); padding-inline: var(--space--6); border-bottom: var(--border-width--hairline) solid var(--border-color); background: var(--interface-surface);"
        >
          <a
            v-for="section in sections"
            :key="section.id"
            :href="'#' + section.id"
            target="_self"
          >
            {{ section.title }}
          </a>
        </nav>
        <section
          v-for="section in sections"
          :id="section.id"
          :key="section.id"
          style="padding-inline: var(--space--6);"
        >
          <h3>{{ section.title }}</h3>
          <p v-for="(paragraph, i) in section.body" :key="i">{{ paragraph }}</p>
        </section>
      </ep-scroll-area>
    </div>
  `,
})

StickyHeader.args = {
  label: 'Sections',
}

export const MaxHeightOnly = args => ({
  components: { EpScrollArea },
  setup() {
    return { args, paragraphs, panel }
  },
  template: `
    <div :style="panel">
      <ep-scroll-area
        v-bind="args"
        style="--ep-scroll-area-height: auto; --ep-scroll-area-max-height: 30rem; --ep-scroll-area-content-padding: var(--space--6);"
      >
        <p v-for="(paragraph, i) in paragraphs.slice(0, 8)" :key="i">{{ paragraph }}</p>
      </ep-scroll-area>
    </div>
    <p style="color: var(--text-color--subtle);">
      Only max-height is set, so the scroller has no definite height and the
      spacer collapses to 0 instead of guessing.
    </p>
  `,
})

export const PageHeight = args => ({
  components: { EpScrollArea },
  setup() {
    return { args, paragraphs }
  },
  template: `
    <ep-scroll-area
      v-bind="args"
      style="--ep-scroll-area-height: calc(100vh - var(--space--10)); --ep-scroll-area-spacer-height: 50vh;"
    >
      <p v-for="(paragraph, i) in paragraphs" :key="i">{{ paragraph }}</p>
    </ep-scroll-area>
  `,
})
