import { EpSelect } from '@ericpitcock/epicenter-components-vue'
import { cssPropArgTypes, withCssProps } from '@sb/helpers/cssProperties.js'
import { paddedSurface } from '@sb/helpers/decorators.js'
import { iconArgs, iconArgTypes, useIconStyles } from '@sb/helpers/iconControls.js'
import { useIcons } from '@sb/helpers/useIcons.js'
import { computed, toRef, watch } from 'vue'

export default {
  title: 'Components/Select',
  component: EpSelect,
  args: iconArgs(['iconLeft']),
  decorators: [withCssProps('select'), paddedSurface],
  argTypes: {
    ...iconArgTypes(['iconLeft']),
    size: {
      name: 'Size',
      options: ['small', 'default', 'large', 'xlarge'],
      control: {
        type: 'radio',
        labels: {
          small: 'Small',
          default: 'Default',
          large: 'Large',
          xlarge: 'X-Large'
        }
      }
    },
    label: {
      name: 'Label',
      control: {
        type: 'text'
      }
    },
    labelPosition: {
      name: 'Label Position',
      options: ['inside', 'outside'],
      control: {
        type: 'radio',
        labels: {
          inside: 'Inside (X-Large only)',
          outside: 'Outside'
        }
      }
    },
    selectId: {
      table: { disable: true }
    },
    options: {
      table: { disable: true }
    },
    modelValue: { table: { disable: true } },
    placeholder: {
      name: 'Placeholder',
      control: {
        type: 'text'
      }
    },
    disabled: {
      name: 'Disabled',
      control: {
        type: 'boolean'
      }
    },
    autofocus: {
      name: 'Autofocus',
      control: {
        type: 'boolean'
      }
    },
    errorEnabled: {
      table: { disable: true }
    },
    error: {
      name: 'Error',
      control: {
        type: 'boolean'
      }
    },
    errorMessage: {
      name: 'Error Message',
      control: {
        type: 'text'
      }
    },
    readonly: { table: { disable: true } },
    required: { table: { disable: true } },
    // events
    blur: { table: { disable: true } },
    focus: { table: { disable: true } },
    // slots
    ['icon-left']: { table: { disable: true } }
    ,
    ...cssPropArgTypes('select'),
  }
}

export const Select = args => ({
  components: { EpSelect },
  setup() {

    const { iconLeftComponent } = useIcons(
      toRef(args, 'iconLeft'),
    )

    const demoWidth = computed(() => {
      const widths = {
        xlarge: '300px',
        large: '250px',
        default: '200px',
        small: '150px'
      }
      return widths[args.size] || '200px'
    })

    watch(() => args.error, (newVal) => {
      if (newVal) {
        args.errorMessage = 'Sorry, bro, there’s been an error'
      } else {
        args.errorMessage = ''
      }
    })

    return { args, iconLeftComponent, iconStyles: useIconStyles(args), demoWidth }
  },
  template: `
    <div :style="{ width: demoWidth }">
      <ep-select v-bind="args">
        <template
          v-if="args.enabledIcons && iconLeftComponent"
          #icon-left
        >
          <component :is="iconLeftComponent" :style="iconStyles('iconLeft')" />
        </template>
      </ep-select>
    </div>
  `
})

Select.args = {
  selectId: 'select',
  label: 'Favorite coffee',
  labelPosition: 'inside',
  enabledIcons: true,
  iconLeft: 'Coffee02',
  size: 'xlarge',
  placeholder: 'Select coffee',
  disabled: false,
  autofocus: false,
  errorEnabled: true,
  error: false,
  errorMessage: '',
  options: [
    {
      label: 'Drip Coffee',
      value: 'drip'
    },
    {
      label: 'Espresso',
      value: 'espresso'
    },
    {
      label: 'Cold Brew',
      value: 'cold-brew'
    },
    {
      label: 'French Press',
      value: 'french-press'
    },
    {
      label: 'Pour Over',
      value: 'pour-over'
    },
    {
      label: 'Chemex',
      value: 'chemex'
    },
    {
      label: 'Aeropress',
      value: 'aeropress'
    }
  ],
}