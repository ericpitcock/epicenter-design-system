`EpContainer` is a funny little component. Its mystery is only exceeded by its power. And it gives you the tools to be your own boss.

But seriously, I find myself creating the same component layouts often, so I created this component to help me out. It’s a container with header, body, and footer slots. The header and footer can stick while the body scrolls, or you can use it in a more static way. Use `EpHeader` and `EpFooter` components to define the header and footer content for maximum power.

Add the `ep-container--framed` class to fit the container in the viewport. The content scrolls while the header and footer stay in place. The scrolling comes from `EpScrollArea`, so there’s room after the last item, the content is a tab stop, and anchor links are never hidden behind the header. Set `--ep-container-framed-offset` to the space taken up outside the container, or `--ep-container-framed-height` if it shouldn’t be the full viewport.

To change the scrolling, set `--ep-scroll-area-*` properties on `.ep-container__content`. For example, `--ep-scroll-area-spacer-height: 0` removes the space at the end.

For a container that scrolls with the page, use `ep-container--sticky-header` on its own to keep the header in view.

## Usage
```vue
<template>
  <ep-container
    class="ep-container--framed"
  >
    <template #header>
      <ep-header padding="0">
        <template #left>
          Header
        </template>
        <template #center>
          <!-- stuff in the center -->
        </template>
        <template #right>
          <!-- stuff to the right -->
        </template>
      </ep-header>
    </template>
    
    <p>Body</p>
    
    <template #footer>
      <ep-footer padding="0">
        <template #left>
          Footer
        </template>
        <template #center>
          <!-- stuff in the center -->
        </template>
        <template #right>
          <!-- stuff to the right -->
        </template>
      </ep-footer>
    </template>
  </ep-container>
</template>

<script setup>
  import { EpContainer, EpHeader, EpFooter } from '@ericpitcock/epicenter-components-vue'
</script>
```