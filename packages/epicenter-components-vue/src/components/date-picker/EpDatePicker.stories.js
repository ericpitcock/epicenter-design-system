import { EpDatePicker } from '@ericpitcock/epicenter-components-vue'
import { cssPropArgTypes, withCssProps } from '@sb/helpers/cssProperties.js'
import { paddedSurface } from '@sb/helpers/decorators.js'

export default {
  title: 'Components/Date Picker',
  component: EpDatePicker,
  decorators: [withCssProps('date-picker'), paddedSurface],
  argTypes: {
    enableCloseOnSelect: {
      name: 'Close on Select',
      control: {
        type: 'boolean'
      }
    },
    inputProps: {
      table: { disable: true }
    },
    dateFormat: {
      name: 'Date Format',
      control: {
        type: 'text'
      }
    },
    mode: {
      name: 'Mode',
      options: ['single', 'multiple', 'range'],
      control: {
        type: 'radio',
        labels: {
          single: 'Single',
          multiple: 'Multiple',
          range: 'Range'
        }
      }
    },
    positionX: {
      name: 'Position X',
      options: ['left', 'center', 'right'],
      control: {
        type: 'radio',
        labels: {
          left: 'Left',
          center: 'Center',
          right: 'Right'
        }
      }
    },
    positionY: {
      name: 'Position Y',
      options: ['auto', 'above', 'below'],
      control: {
        type: 'radio',
        labels: {
          auto: 'Auto',
          above: 'Above',
          below: 'Below'
        }
      }
    },
  
    ...cssPropArgTypes('date-picker'),
  }
}

export const DatePicker = args => ({
  components: {
    EpDatePicker
  },
  setup() {
    return { args }
  },
  template: '<ep-date-picker v-bind="args" />'
})

DatePicker.args = {
  enableCloseOnSelect: false,
  inputProps: {
    label: 'Date',
  },
  dateFormat: 'm/d/Y',
  mode: 'single',
  positionX: 'left',
  positionY: 'auto',
}

export const WithError = DatePicker.bind({})

WithError.args = {
  ...DatePicker.args,
  inputProps: {
    ...DatePicker.args.inputProps,
    errorMessage: 'Pick a date',
  },
}
