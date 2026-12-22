# Migrating to 2.0.0-beta.37

A framed `EpContainer` now scrolls its content with `EpScrollArea` instead of scrolling as a whole. This only affects containers with the `ep-container--framed` class. All others work as before.

This applies to both `@ericpitcock/epicenter-components-vue` and
`@ericpitcock/epicenter-components-react`. Props, slots, and property names are the same.

To find the containers to check:

```bash
grep -rn "ep-container--framed" src/
```

## 1. The header and footer stay in view

Only the content between them scrolls. Before, the header scrolled away unless the
container also had `ep-container--sticky-header`, and the footer came after the content.
A framed container no longer needs the sticky class.

Anchor links and focused elements can't end up behind the header, so any scroll padding or
scroll margin you added for that can go.

## 2. The content element scrolls, not the container

Code that scrolls the container or listens to its scroll through the component's ref needs
to use `.ep-container__content` instead:

```diff
-container.scrollTo({ top: 0 })
+container.querySelector('.ep-container__content').scrollTo({ top: 0 })
```

`--ep-container-overflow` no longer controls scrolling in a framed container. It defaults
to `clip` there.

Pass the class to the component. If a script adds it to the element later, or you write the
markup by hand, the content is clipped and can't scroll.

## 3. There is space after the last item

The end of the content can scroll up to the middle of the scrolling area. To remove the
space:

```css
.my-container .ep-container__content {
  --ep-scroll-area-spacer-height: 0;
}
```

## 4. The content is a tab stop

Keyboard users can now focus the content and scroll it with the arrow keys. This adds one
stop to the tab order, which can affect keyboard tests.

## 5. Framed works without an offset

`--ep-container-framed-offset` defaulted to `0`, which made the height invalid, so a framed
container with no offset grew with its content. The default is now `0rem`, and the
container fills the viewport.

If you set the offset to zero yourself, include a unit: `0rem`, not `0`.
