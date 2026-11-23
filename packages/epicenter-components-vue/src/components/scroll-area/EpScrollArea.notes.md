`EpScrollArea` is a scrolling region with the details already handled, so you don’t have to remember them each time.

- **Room after the last item.** A spacer lets the end of the content scroll up to the middle of the area instead of staying pinned to the bottom edge. It’s half the scroll area’s own height, not half the viewport, so it fits a small panel and a full page alike. Set `--ep-scroll-area-spacer-height` to change it (`50vh` for a page-height scroller), or use `flush` to remove it.
- **Sticky headers don’t cover things.** Set `--ep-scroll-area-scroll-padding-block-start` to your sticky header’s height and anchor links, `scrollIntoView()`, and keyboard focus land below it.
- **Keyboard access.** The area is a tab stop so it can be scrolled with the arrow keys. Turn `focusable` off when the content has its own focusable items. Pass `label` to name it as a region.
- **No scroll chaining.** Reaching the end doesn’t start scrolling the page behind it.
- **No layout shift.** The scrollbar gutter is reserved, so content doesn’t move when the scrollbar appears.

The area needs a height to scroll. It fills its parent by default (`height: 100%`), and it can shrink as a flex child. If you set only `--ep-scroll-area-max-height`, the area has no fixed height, so the spacer collapses to 0.

## Usage
```vue
<template>
  <div style="height: 40rem;">
    <ep-scroll-area label="Activity">
      <p v-for="item in items" :key="item.id">{{ item.text }}</p>
    </ep-scroll-area>
  </div>
</template>
```
