import { EpButton } from '@ericpitcock/epicenter-components-vue'
import { useClipboard } from '@vueuse/core'
import { computed, ref } from 'vue'

import GradientBox from './GradientBox.vue'
import {
  blendModes,
  buildCssSnippet,
  buildNoiseSvg,
  downloadBlob,
  renderPng,
  svgToDataUrl,
} from './noise.js'

// Generate argTypes for gradient stops
const generateStopArgTypes = (maxStops) => {
  const argTypes = {}

  for (let i = 0; i < maxStops; i++) {
    const stopNum = i.toString().padStart(2, '0')

    argTypes[`stop${stopNum}Hue`] = {
      name: `Hue`,
      control: {
        type: 'range',
        min: 0,
        max: 360,
        step: 1
      },
      table: {
        category: `Stop ${i + 1}`
      }
    }

    argTypes[`stop${stopNum}Saturation`] = {
      name: `Saturation`,
      control: {
        type: 'range',
        min: 0,
        max: 100,
        step: 1
      },
      table: {
        category: `Stop ${i + 1}`
      }
    }

    argTypes[`stop${stopNum}Lightness`] = {
      name: `Lightness`,
      control: {
        type: 'range',
        min: 0,
        max: 100,
        step: 1
      },
      table: {
        category: `Stop ${i + 1}`
      }
    }

    argTypes[`stop${stopNum}Alpha`] = {
      name: `Alpha`,
      control: {
        type: 'range',
        min: 0,
        max: 100,
        step: 1
      },
      table: {
        category: `Stop ${i + 1}`
      }
    }

    argTypes[`stop${stopNum}Position`] = {
      name: `Position (%)`,
      control: {
        type: 'range',
        min: 0,
        max: 100,
        step: 1
      },
      table: {
        category: `Stop ${i + 1}`
      }
    }
  }

  return argTypes
}

export default {
  title: 'Playground/Gradients',
  component: GradientBox,
  argTypes: {
    gradientType: {
      name: 'Gradient Type',
      options: [
        'linear-gradient',
        'radial-gradient',
        'conic-gradient',
        'repeating-linear-gradient',
        'repeating-radial-gradient',
        'repeating-conic-gradient'
      ],
      control: {
        type: 'select'
      },
      table: {
        category: 'Gradient Settings'
      }
    },
    angle: {
      name: 'Angle (deg) - Linear only',
      control: {
        type: 'range',
        min: 0,
        max: 360,
        step: 1
      },
      table: {
        category: 'Gradient Settings'
      }
    },
    radialShape: {
      name: 'Shape - Radial only',
      options: ['circle', 'ellipse'],
      control: {
        type: 'radio'
      },
      table: {
        category: 'Gradient Settings'
      }
    },
    radialSize: {
      name: 'Size - Radial only',
      options: ['closest-side', 'closest-corner', 'farthest-side', 'farthest-corner'],
      control: {
        type: 'select'
      },
      table: {
        category: 'Gradient Settings'
      }
    },
    numberOfStops: {
      name: 'Number of Stops',
      control: {
        type: 'range',
        min: 2,
        max: 10,
        step: 1
      },
      table: {
        category: 'Gradient Settings'
      }
    },
    noiseEnabled: {
      name: 'Enabled',
      control: { type: 'boolean' },
      table: { category: 'Noise' },
    },
    noiseType: {
      name: 'Type',
      options: ['fractalNoise', 'turbulence'],
      control: { type: 'radio' },
      table: { category: 'Noise' },
    },
    noiseBaseFrequency: {
      name: 'Base Frequency',
      control: { type: 'range', min: 0.01, max: 2, step: 0.01 },
      table: { category: 'Noise' },
    },
    noiseNumOctaves: {
      name: 'Octaves',
      control: { type: 'range', min: 1, max: 8, step: 1 },
      table: { category: 'Noise' },
    },
    noiseSeed: {
      name: 'Seed',
      control: { type: 'range', min: 0, max: 1000, step: 1 },
      table: { category: 'Noise' },
    },
    noiseTileSize: {
      name: 'Tile Size (px)',
      control: { type: 'range', min: 50, max: 500, step: 10 },
      table: { category: 'Noise' },
    },
    noiseGrayscale: {
      name: 'Grayscale',
      control: { type: 'boolean' },
      table: { category: 'Noise' },
    },
    noiseOpacity: {
      name: 'Opacity',
      control: { type: 'range', min: 0, max: 100, step: 1 },
      table: { category: 'Noise' },
    },
    noiseBlendMode: {
      name: 'Blend Mode',
      options: blendModes,
      control: { type: 'select' },
      table: { category: 'Noise' },
    },
    exportWidth: {
      name: 'PNG Width',
      control: { type: 'number', min: 1, max: 8192, step: 1 },
      table: { category: 'Export' },
    },
    exportHeight: {
      name: 'PNG Height',
      control: { type: 'number', min: 1, max: 8192, step: 1 },
      table: { category: 'Export' },
    },
    ...generateStopArgTypes(10)
  }
}

export const Gradients = (args) => ({
  components: { GradientBox, EpButton },
  setup() {
    const gradient = computed(() => {
      const stops = []

      // Build color stops based on numberOfStops
      for (let i = 0; i < args.numberOfStops; i++) {
        const stopNum = i.toString().padStart(2, '0')
        const hue = args[`stop${stopNum}Hue`]
        const saturation = args[`stop${stopNum}Saturation`]
        const lightness = args[`stop${stopNum}Lightness`]
        const alpha = args[`stop${stopNum}Alpha`] / 100
        const position = args[`stop${stopNum}Position`]

        const color = `hsla(${hue}, ${saturation}%, ${lightness}%, ${alpha})`
        stops.push(`${color} ${position}%`)
      }

      const stopsString = stops.join(', ')

      // Build gradient based on type
      switch (args.gradientType) {
        case 'linear-gradient':
        case 'repeating-linear-gradient':
          return `${args.gradientType}(${args.angle}deg, ${stopsString})`

        case 'radial-gradient':
        case 'repeating-radial-gradient':
          return `${args.gradientType}(${args.radialShape} ${args.radialSize}, ${stopsString})`

        case 'conic-gradient':
        case 'repeating-conic-gradient':
          return `${args.gradientType}(from ${args.angle}deg, ${stopsString})`

        default:
          return `linear-gradient(${args.angle}deg, ${stopsString})`
      }
    })

    const noiseSvg = computed(() => buildNoiseSvg({
      type: args.noiseType,
      baseFrequency: args.noiseBaseFrequency,
      numOctaves: args.noiseNumOctaves,
      seed: args.noiseSeed,
      tileSize: args.noiseTileSize,
      grayscale: args.noiseGrayscale,
    }))

    const noiseUrl = computed(() => (
      args.noiseEnabled ? svgToDataUrl(noiseSvg.value) : ''
    ))

    const noiseOpacity = computed(() => args.noiseOpacity / 100)

    const cssSnippet = computed(() => buildCssSnippet({
      gradient: gradient.value,
      noiseUrl: svgToDataUrl(noiseSvg.value),
      opacity: noiseOpacity.value,
      blendMode: args.noiseBlendMode,
      tileSize: args.noiseTileSize,
    }))

    const { copy, copied } = useClipboard({ legacy: true })
    const copiedLabel = ref('')

    const copyText = (text, label) => {
      copy(text)
      copiedLabel.value = label
    }

    const copyCss = () => copyText(cssSnippet.value, 'css')

    const copyDataUrl = () => copyText(svgToDataUrl(noiseSvg.value), 'url')

    const downloadSvg = () => {
      const blob = new Blob([noiseSvg.value], { type: 'image/svg+xml' })
      downloadBlob(blob, 'gradient-noise.svg')
    }

    const exporting = ref(false)
    const exportError = ref('')

    const downloadPng = async () => {
      exporting.value = true
      exportError.value = ''

      try {
        const blob = await renderPng({
          gradient: gradient.value,
          noiseUrl: noiseUrl.value,
          opacity: noiseOpacity.value,
          blendMode: args.noiseBlendMode,
          tileSize: args.noiseTileSize,
          width: args.exportWidth,
          height: args.exportHeight,
        })
        downloadBlob(blob, `gradient-${args.exportWidth}x${args.exportHeight}.png`)
      } catch (error) {
        exportError.value = error.message
      } finally {
        exporting.value = false
      }
    }

    const showCode = ref(false)

    return {
      args,
      gradient,
      noiseUrl,
      noiseOpacity,
      cssSnippet,
      copied,
      copiedLabel,
      copyCss,
      copyDataUrl,
      downloadSvg,
      downloadPng,
      exporting,
      exportError,
      showCode,
    }
  },
  template: `
    <div style="position: relative; width: 100%; height: 100vh;">
      <GradientBox
        :gradient="gradient"
        :noise="noiseUrl"
        :noise-opacity="noiseOpacity"
        :noise-blend-mode="args.noiseBlendMode"
        :noise-size="args.noiseTileSize"
        style="width: 100%; height: 100%;"
      />
      <div
        class="gradient-export"
        style="position: absolute; right: 16px; bottom: 16px; display: flex; flex-direction: column; gap: 8px; max-width: min(480px, calc(100% - 32px)); padding: 12px; background: var(--interface-surface); color: var(--text-color); border: 1px solid var(--border-color); border-radius: 8px; box-shadow: 0 8px 24px rgb(0 0 0 / 0.2);"
      >
        <div style="display: flex; flex-wrap: wrap; gap: 8px;">
          <ep-button
            class="ep-button-var--primary"
            @click="copyCss"
          >
            {{ copied && copiedLabel === 'css' ? 'Copied' : 'Copy CSS' }}
          </ep-button>
          <ep-button @click="copyDataUrl">
            {{ copied && copiedLabel === 'url' ? 'Copied' : 'Copy SVG data URL' }}
          </ep-button>
          <ep-button @click="downloadSvg">
            Download .svg
          </ep-button>
          <ep-button
            :disabled="exporting"
            @click="downloadPng"
          >
            {{ exporting ? 'Rendering…' : 'Download PNG' }}
          </ep-button>
          <ep-button @click="showCode = !showCode">
            {{ showCode ? 'Hide CSS' : 'Show CSS' }}
          </ep-button>
        </div>
        <div v-if="exportError" style="color: var(--status-danger-color, red); font-size: 12px;">
          {{ exportError }}
        </div>
        <pre
          v-if="showCode"
          style="margin: 0; max-height: 40vh; overflow: auto; padding: 8px; background: rgb(0 0 0 / 0.08); border-radius: 4px; font-size: 11px; white-space: pre-wrap; word-break: break-all;"
        ><code>{{ cssSnippet }}</code></pre>
      </div>
    </div>
  `
})

// Default gradient: Purple to pink
Gradients.args = {
  gradientType: 'linear-gradient',
  angle: 90,
  radialShape: 'circle',
  radialSize: 'farthest-corner',
  numberOfStops: 3,

  // Noise overlay
  noiseEnabled: true,
  noiseType: 'fractalNoise',
  noiseBaseFrequency: 0.8,
  noiseNumOctaves: 4,
  noiseSeed: 0,
  noiseTileSize: 200,
  noiseGrayscale: true,
  noiseOpacity: 20,
  noiseBlendMode: 'overlay',

  // Export
  exportWidth: 1920,
  exportHeight: 1080,

  // Stop 1 - Purple
  stop00Hue: 270,
  stop00Saturation: 70,
  stop00Lightness: 50,
  stop00Alpha: 100,
  stop00Position: 0,

  // Stop 2 - Pink
  stop01Hue: 320,
  stop01Saturation: 80,
  stop01Lightness: 60,
  stop01Alpha: 100,
  stop01Position: 50,

  // Stop 3 - Orange
  stop02Hue: 20,
  stop02Saturation: 90,
  stop02Lightness: 60,
  stop02Alpha: 100,
  stop02Position: 100,

  // Remaining stops (defaults for when numberOfStops increases)
  stop03Hue: 180,
  stop03Saturation: 70,
  stop03Lightness: 55,
  stop03Alpha: 100,
  stop03Position: 75,

  stop04Hue: 240,
  stop04Saturation: 65,
  stop04Lightness: 60,
  stop04Alpha: 100,
  stop04Position: 80,

  stop05Hue: 120,
  stop05Saturation: 60,
  stop05Lightness: 50,
  stop05Alpha: 100,
  stop05Position: 83,

  stop06Hue: 60,
  stop06Saturation: 70,
  stop06Lightness: 55,
  stop06Alpha: 100,
  stop06Position: 86,

  stop07Hue: 30,
  stop07Saturation: 75,
  stop07Lightness: 60,
  stop07Alpha: 100,
  stop07Position: 89,

  stop08Hue: 340,
  stop08Saturation: 80,
  stop08Lightness: 65,
  stop08Alpha: 100,
  stop08Position: 92,

  stop09Hue: 280,
  stop09Saturation: 70,
  stop09Lightness: 60,
  stop09Alpha: 100,
  stop09Position: 95,
}