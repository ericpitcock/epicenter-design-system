// https://storybook.js.org/docs/configure/features-and-behavior
import { addons } from 'storybook/manager-api'
import EpTheme from './EpTheme'

addons.setConfig({
  layout: {
    initialActive: 'sidebar',
    showNav: true,
    showPanel: true,
    panelPosition: 'right',
  },
  ui: {
    enableShortcuts: true,
  },
  isFullscreen: false,
  isToolshown: true,
  theme: EpTheme,
  selectedPanel: undefined,
  sidebar: {
    showRoots: false,
    // collapsedRoots: ['other'],
  },
  toolbar: {
    title: { hidden: false, },
    remount: { hidden: true, },
    zoom: { hidden: true, },
    eject: { hidden: true, },
    copy: { hidden: true, },
    fullscreen: { hidden: true, },
  }
})