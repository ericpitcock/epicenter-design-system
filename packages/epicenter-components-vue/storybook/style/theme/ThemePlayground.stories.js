import ThemePlayground from './ThemePlayground.vue'

export default {
  title: 'Style/Theme Playground',
  component: ThemePlayground,
  parameters: {
    controls: { hideNoControlsWarning: true },
    docs: {
      description: {
        component:
          'Dial in the theme seeds and watch every component re-derive from them. ' +
          'The swatches are read back from the stylesheet with getComputedStyle, so ' +
          'this is a test of the CSS. The theme.css block at the bottom is what a ' +
          'consumer would ship — only the seeds, nothing else.',
      },
    },
  },
}

export const Playground = () => ({
  components: { ThemePlayground },
  template: '<theme-playground />',
})
// The same name as the title, so Storybook shows it without a folder of its own.
Playground.storyName = 'Theme Playground'
