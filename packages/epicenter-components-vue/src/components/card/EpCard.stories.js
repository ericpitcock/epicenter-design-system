import { EpBadge, EpButton, EpCard } from '@ericpitcock/epicenter-components-vue'
import Layout2Column from '@ericpitcock/epicenter-icons-vue/Layout2Column'
import Play from '@ericpitcock/epicenter-icons-vue/Play'
import Star from '@ericpitcock/epicenter-icons-vue/Star'
import { cssPropArgTypes, withCssProps } from '@sb/helpers/cssProperties.js'
import { paddedSurface } from '@sb/helpers/decorators.js'
import { tintArgs, tintArgTypes, withTint } from '@sb/helpers/tint.js'
import { ref } from 'vue'

const images = [
  '/sea-downtown-landscape.png',
  '/sea-trail-landscape.png',
  '/sea-downtown-portrait.png',
  '/happy-dog.png',
  '/sea-portrait-drawing.png',
  '/color-desktop.png',
]

export default {
  title: 'Components/Card',
  component: EpCard,
  args: { ...tintArgs },
  decorators: [withTint('card'), withCssProps('card'), paddedSurface],
  argTypes: {
    ...tintArgTypes,
    title: {
      name: 'Title',
      control: { type: 'text' },
    },
    meta: {
      name: 'Meta',
      control: { type: 'text' },
    },
    selected: {
      name: 'Selected',
      control: { type: 'boolean' },
    },
    ...cssPropArgTypes('card'),
  },
}

// Click anywhere on the card: the whole surface is its primary action.
export const Card = args => ({
  components: { EpCard },
  setup() {
    const clicks = ref(0)
    return { args, clicks, images }
  },
  template: `
    <div style="width: 28rem;">
      <ep-card v-bind="args" @click="clicks++">
        <template #media>
          <img :src="images[0]" alt="">
        </template>
      </ep-card>
      <p style="margin-top: 1.2rem;">Clicked {{ clicks }} time{{ clicks === 1 ? '' : 's' }}</p>
    </div>
  `,
})

Card.args = {
  title: 'Downtown',
  meta: '214 items',
  selected: false,
}

// Text only, no media.
export const WithoutMedia = () => ({
  components: { EpCard },
  template: `
    <div style="width: 28rem;">
      <ep-card title="Unsorted" meta="12 loose files at the library root" />
    </div>
  `,
})

// A badge over the media and action buttons over its other corner. With a
// mouse the actions appear on hover or keyboard focus; on touch they stay.
// The action buttons sit above the card's stretched primary action, so
// clicking one does not also trigger the card.
export const BadgeAndActions = () => ({
  components: { EpBadge, EpButton, EpCard, Play, Star },
  setup() {
    const log = ref('—')
    const favorite = ref(false)
    return { log, favorite, images }
  },
  template: `
    <div style="width: 28rem;">
      <ep-card title="Trail" meta="98 items" @click="log = 'card'">
        <template #media>
          <img :src="images[1]" alt="">
        </template>
        <template #badge>
          <ep-badge>3 matches</ep-badge>
        </template>
        <template #actions>
          <ep-button size="small" aria-label="Start slideshow" title="Start slideshow" @click="log = 'slideshow'">
            <template #icon-left><play /></template>
          </ep-button>
          <ep-button
            size="small"
            :class="{ 'ep-button--selected': favorite }"
            :aria-label="favorite ? 'Unfavorite' : 'Favorite'"
            :aria-pressed="favorite"
            @click="favorite = !favorite; log = 'favorite'"
          >
            <template #icon-left><star /></template>
          </ep-button>
        </template>
      </ep-card>
      <p style="margin-top: 1.2rem;">Last click: {{ log }}</p>
    </div>
  `,
})

// As a link: pass href (or to, with vue-router) and the primary action
// renders as an anchor. Middle-click and Cmd-click open it in a new tab.
export const AsLink = () => ({
  components: { EpCard },
  setup() {
    return { images }
  },
  template: `
    <div style="width: 28rem;">
      <ep-card title="Downtown, portrait" meta="Opens in a new tab" href="https://example.com" target="_blank" rel="noopener noreferrer">
        <template #media>
          <img :src="images[2]" alt="">
        </template>
      </ep-card>
    </div>
  `,
})

// The slideshow's album index: a responsive grid of album cards, each a link,
// with a favorite marked before its name and hover actions.
export const AlbumGrid = () => ({
  components: { EpButton, EpCard, Layout2Column, Play, Star },
  setup() {
    const albums = ref([
      { id: 1, name: 'Downtown', count: 214, favorite: true, cover: images[0] },
      { id: 2, name: 'Trail', count: 98, favorite: true, cover: images[1] },
      { id: 3, name: 'Portraits', count: 37, favorite: false, cover: images[2] },
      { id: 4, name: 'Dog', count: 512, favorite: false, cover: images[3] },
      { id: 5, name: 'Sketches', count: 6, favorite: false, cover: images[4] },
      { id: 6, name: 'Empty album', count: 0, favorite: false, cover: null },
    ])
    return { albums }
  },
  template: `
    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(20rem, 1fr)); gap: 1.6rem;">
      <ep-card
        v-for="album in albums"
        :key="album.id"
        :meta="album.count + (album.count === 1 ? ' item' : ' items')"
        :href="'#album-' + album.id"
      >
        <template #media>
          <img v-if="album.cover" :src="album.cover" alt="">
        </template>
        <template #title>
          <star v-if="album.favorite" aria-hidden="false" aria-label="Favorite" role="img" style="flex: none;" />
          {{ album.name }}
        </template>
        <template #actions>
          <ep-button size="small" aria-label="Start slideshow" title="Start slideshow">
            <template #icon-left><play /></template>
          </ep-button>
          <ep-button size="small" aria-label="Open in split view" title="Open in split view">
            <template #icon-left><layout2-column /></template>
          </ep-button>
          <ep-button
            size="small"
            :class="{ 'ep-button--selected': album.favorite }"
            :aria-label="album.favorite ? 'Unfavorite' : 'Favorite'"
            :aria-pressed="album.favorite"
            @click="album.favorite = !album.favorite"
          >
            <template #icon-left><star /></template>
          </ep-button>
        </template>
      </ep-card>
    </div>
  `,
})

// The slideshow's cover picker: square, media-only cards that are buttons,
// with the current cover selected. Each needs an aria-label, since there is
// no title to name it.
export const CoverPicker = () => ({
  components: { EpCard },
  setup() {
    const current = ref(images[1])
    return { current, images }
  },
  template: `
    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(10rem, 1fr)); gap: 0.8rem; max-width: 56rem;">
      <ep-card
        v-for="(src, index) in images"
        :key="src"
        :selected="src === current"
        :aria-label="'Use image ' + (index + 1) + ' as cover'"
        style="--ep-card-media-aspect-ratio: 1;"
        @click="current = src"
      >
        <template #media>
          <img :src="src" alt="">
        </template>
      </ep-card>
    </div>
  `,
})
