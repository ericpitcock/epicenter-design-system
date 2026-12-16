import { EpCard, EpTable, EpTableHead, EpTruncate } from '@ericpitcock/epicenter-components-vue'
import { cssPropArgTypes, withCssProps } from '@sb/helpers/cssProperties.js'
import { paddedBg } from '@sb/helpers/decorators.js'
import { ref } from 'vue'

const files = [
  'quarterly-business-review-2026-draft.pdf',
  'quarterly-business-review-2026-final.pdf',
  'quarterly-business-review-2026-notes.docx',
  'budget.xlsx',
]

export default {
  title: 'Components/Truncate',
  component: EpTruncate,
  decorators: [withCssProps('truncate'), paddedBg],
  argTypes: {
    text: {
      name: 'Text',
      control: { type: 'text' },
    },
    position: {
      name: 'Position',
      control: { type: 'radio' },
      options: ['end', 'middle'],
    },
    tailLength: {
      name: 'Tail Length',
      control: { type: 'number' },
      if: { arg: 'position', eq: 'middle' },
    },
    fade: {
      name: 'Fade',
      control: { type: 'boolean' },
    },
    focusable: {
      name: 'Focusable',
      control: { type: 'boolean' },
    },
    tooltipDelay: {
      name: 'Tooltip Delay',
      control: { type: 'number' },
    },
    tooltipPosition: {
      name: 'Tooltip Position',
      control: { type: 'select' },
      options: [
        'top left',
        'top center',
        'top right',
        'right top',
        'right center',
        'right bottom',
        'bottom left',
        'bottom center',
        'bottom right',
        'left top',
        'left center',
        'left bottom',
      ],
    },
    ...cssPropArgTypes('truncate'),
  },
}

const boxStyle = `
  overflow: hidden;
  width: 30rem;
  min-width: 6rem;
  max-width: 100%;
  padding: var(--space--3);
  border: var(--border-width--hairline) solid var(--border-color);
  border-radius: var(--border-radius--default);
  resize: horizontal;
`

// Drag the box's corner: the tooltip and the tab stop come and go with the cut.
export const Truncate = args => ({
  components: { EpTruncate },
  setup() {
    const truncated = ref(false)
    return { args, boxStyle, truncated }
  },
  template: `
    <div style="display: grid; gap: var(--space--3); margin-top: 6rem;">
      <div :style="boxStyle">
        <ep-truncate v-bind="args" @overflow-change="truncated = $event" />
      </div>
      <p style="color: var(--text-color--subtle);">
        {{ truncated ? 'Truncated. Hover or focus the text.' : 'The text fits, so there is no tooltip.' }}
      </p>
    </div>
  `,
})

Truncate.args = {
  text: 'The quarterly business review covers revenue, hiring, and the roadmap for next year',
  position: 'end',
  tailLength: 8,
  fade: false,
  focusable: true,
  tooltipDelay: 150,
  tooltipPosition: 'top left',
}

// Names that differ only at the end stay tellable apart.
export const Middle = args => ({
  components: { EpTruncate },
  setup() {
    return { args, boxStyle, files }
  },
  template: `
    <div style="margin-top: 6rem;">
      <div :style="boxStyle + 'width: 24rem;'">
        <ep-truncate v-for="file in files" :key="file" v-bind="args" :text="file" />
      </div>
    </div>
  `,
})

Middle.args = {
  position: 'middle',
  tailLength: 10,
}

// A cell grows to fit its text, so the component needs a width of its own. The
// tab stop is off: one per row would make the table slow to move through.
export const InATable = () => ({
  components: { EpTable, EpTableHead, EpTruncate },
  setup() {
    const columns = [
      { key: 'name', label: 'Name' },
      { key: 'owner', label: 'Owner' },
    ]
    const owners = ['Ana Ruiz', 'Ben Cole', 'Ana Ruiz', 'Dee Park']
    const data = files.map((name, id) => ({ id, name, owner: owners[id] }))
    return { columns, data }
  },
  template: `
    <ep-table :columns="columns" :data="data" bordered>
      <template #thead="{ visibleColumns }">
        <ep-table-head :columns="visibleColumns" />
      </template>
      <template #cell-name="{ row }">
        <ep-truncate
          :text="row.name"
          position="middle"
          :tail-length="10"
          :focusable="false"
          style="width: 24rem;"
        />
      </template>
    </ep-table>
  `,
})

// The title sits inside the card's own button, which is already a tab stop. That
// button also stretches over the whole card, so the text has to be raised above
// it to notice the pointer. Clicking the text still activates the card.
export const InACard = () => ({
  components: { EpCard, EpTruncate },
  template: `
    <div style="width: 24rem; margin-top: 4rem;">
      <ep-card meta="214 items">
        <template #media>
          <img src="/sea-downtown-landscape.png" alt="">
        </template>
        <template #title>
          <ep-truncate
            text="Downtown Seattle from the water at sunset, looking east"
            :focusable="false"
            style="position: relative; z-index: calc(var(--z-index--overlap) + 1);"
          />
        </template>
      </ep-card>
    </div>
  `,
})

export const RightToLeft = args => ({
  components: { EpTruncate },
  setup() {
    return { args, boxStyle }
  },
  template: `
    <div dir="rtl" style="margin-top: 6rem;">
      <div :style="boxStyle">
        <ep-truncate v-bind="args" />
      </div>
    </div>
  `,
})

RightToLeft.args = {
  text: 'تغطي المراجعة الفصلية للأعمال الإيرادات والتوظيف وخارطة الطريق للعام المقبل',
  fade: true,
  tooltipPosition: 'top right',
}
