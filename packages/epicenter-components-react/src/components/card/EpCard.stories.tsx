import { EpBadge, EpButton, EpCard } from '@ericpitcock/epicenter-components-react'
import { Layout2Column } from '@ericpitcock/epicenter-icons-react/Layout2Column.jsx'
import { Play } from '@ericpitcock/epicenter-icons-react/Play.jsx'
import { Star } from '@ericpitcock/epicenter-icons-react/Star.jsx'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { type CSSProperties, useState } from 'react'

import { paddedSurface } from '../../../storybook/helpers/decorators'
import { tintArgs, tintArgTypes, withTint } from '../../../storybook/helpers/tint'

const images = [
  '/sea-downtown-landscape.png',
  '/sea-trail-landscape.png',
  '/sea-downtown-portrait.png',
  '/happy-dog.png',
  '/sea-portrait-drawing.png',
  '/color-desktop.png',
]

const meta: Meta<typeof EpCard> = {
  title: 'Components/Card',
  component: EpCard,
  args: { ...tintArgs },
  decorators: [withTint('card'), paddedSurface],
  argTypes: {
    ...tintArgTypes,
    title: { control: 'text' },
    meta: { control: 'text' },
    selected: { control: 'boolean' },
  },
}

export default meta
type Story = StoryObj<typeof EpCard>

// Click anywhere on the card: the whole surface is its primary action.
export const Card: Story = {
  render: (args) => {
    const [clicks, setClicks] = useState(0)
    return (
      <div style={{ width: '28rem' }}>
        <EpCard {...args} media={<img src={images[0]} alt="" />} onClick={() => setClicks(c => c + 1)} />
        <p style={{ marginTop: '1.2rem' }}>Clicked {clicks} time{clicks === 1 ? '' : 's'}</p>
      </div>
    )
  },
  args: {
    title: 'Downtown',
    meta: '214 items',
    selected: false,
  },
}

// Text only, no media.
export const WithoutMedia: Story = {
  render: () => (
    <div style={{ width: '28rem' }}>
      <EpCard title="Unsorted" meta="12 loose files at the library root" />
    </div>
  ),
}

// A badge over the media and action buttons over its other corner. With a
// mouse the actions appear on hover or keyboard focus; on touch they stay.
// The action buttons sit above the card's stretched primary action, so
// clicking one does not also trigger the card.
export const BadgeAndActions: Story = {
  render: () => {
    const [log, setLog] = useState('—')
    const [favorite, setFavorite] = useState(false)
    return (
      <div style={{ width: '28rem' }}>
        <EpCard
          title="Trail"
          meta="98 items"
          onClick={() => setLog('card')}
          media={<img src={images[1]} alt="" />}
          badge={<EpBadge>3 matches</EpBadge>}
          actions={
            <>
              <EpButton size="small" ariaLabel="Start slideshow" title="Start slideshow" iconLeft={<Play />} onClick={() => setLog('slideshow')} />
              <EpButton
                size="small"
                className={favorite ? 'ep-button--selected' : ''}
                ariaLabel={favorite ? 'Unfavorite' : 'Favorite'}
                aria-pressed={favorite}
                iconLeft={<Star />}
                onClick={() => { setFavorite(f => !f); setLog('favorite') }}
              />
            </>
          }
        />
        <p style={{ marginTop: '1.2rem' }}>Last click: {log}</p>
      </div>
    )
  },
}

// As a link: pass href (or `as` plus `to` for a router Link) and the primary
// action renders as an anchor. Middle-click and Cmd-click open a new tab.
export const AsLink: Story = {
  render: () => (
    <div style={{ width: '28rem' }}>
      <EpCard
        title="Downtown, portrait"
        meta="Opens in a new tab"
        href="https://example.com"
        target="_blank"
        media={<img src={images[2]} alt="" />}
      />
    </div>
  ),
}

// The slideshow's album index: a responsive grid of album cards, each a link,
// with a favorite marked before its name and hover actions.
export const AlbumGrid: Story = {
  render: () => {
    const [albums, setAlbums] = useState([
      { id: 1, name: 'Downtown', count: 214, favorite: true, cover: images[0] },
      { id: 2, name: 'Trail', count: 98, favorite: true, cover: images[1] },
      { id: 3, name: 'Portraits', count: 37, favorite: false, cover: images[2] },
      { id: 4, name: 'Dog', count: 512, favorite: false, cover: images[3] },
      { id: 5, name: 'Sketches', count: 6, favorite: false, cover: images[4] },
      { id: 6, name: 'Empty album', count: 0, favorite: false, cover: null },
    ])
    const toggle = (id: number) =>
      setAlbums(list => list.map(a => (a.id === id ? { ...a, favorite: !a.favorite } : a)))

    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(20rem, 1fr))', gap: '1.6rem' }}>
        {albums.map(album => (
          <EpCard
            key={album.id}
            href={`#album-${album.id}`}
            meta={`${album.count} ${album.count === 1 ? 'item' : 'items'}`}
            media={album.cover ? <img src={album.cover} alt="" /> : <span />}
            title={
              <>
                {album.favorite && <Star aria-hidden="false" aria-label="Favorite" role="img" style={{ flex: 'none' }} />}
                {album.name}
              </>
            }
            actions={
              <>
                <EpButton size="small" ariaLabel="Start slideshow" title="Start slideshow" iconLeft={<Play />} />
                <EpButton size="small" ariaLabel="Open in split view" title="Open in split view" iconLeft={<Layout2Column />} />
                <EpButton
                  size="small"
                  className={album.favorite ? 'ep-button--selected' : ''}
                  ariaLabel={album.favorite ? 'Unfavorite' : 'Favorite'}
                  aria-pressed={album.favorite}
                  iconLeft={<Star />}
                  onClick={() => toggle(album.id)}
                />
              </>
            }
          />
        ))}
      </div>
    )
  },
}

// The slideshow's cover picker: square, media-only cards that are buttons,
// with the current cover selected. Each needs an ariaLabel, since there is
// no title to name it.
export const CoverPicker: Story = {
  render: () => {
    const [current, setCurrent] = useState(images[1])
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(10rem, 1fr))', gap: '0.8rem', maxWidth: '56rem' }}>
        {images.map((src, index) => (
          <EpCard
            key={src}
            selected={src === current}
            ariaLabel={`Use image ${index + 1} as cover`}
            style={{ '--ep-card-media-aspect-ratio': '1' } as CSSProperties}
            media={<img src={src} alt="" />}
            onClick={() => setCurrent(src)}
          />
        ))}
      </div>
    )
  },
}
