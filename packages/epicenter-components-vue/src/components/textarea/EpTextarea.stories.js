import { EpTextarea } from '@ericpitcock/epicenter-components-vue'
import { cssPropArgTypes, withCssProps } from '@sb/helpers/cssProperties.js'
import { paddedSurface } from '@sb/helpers/decorators.js'

export default {
  title: 'Components/Textarea',
  component: EpTextarea,
  decorators: [withCssProps('textarea'), paddedSurface],
  argTypes: {
    id: {
      name: 'id',
      control: {
        type: 'text',
      }
    },
    name: {
      name: 'name',
      control: {
        type: 'text',
      }
    },
    value: {
      name: 'value',
      control: {
        type: 'text',
      }
    },
    labelPosition: {
      name: 'labelPosition',
      options: ['inside', 'outside'],
      control: {
        type: 'radio',
        labels: {
          inside: 'Inside',
          outside: 'Outside'
        }
      }
    },
    label: {
      name: 'label',
      control: {
        type: 'text',
      }
    },
    placeholder: {
      name: 'placeholder',
      control: {
        type: 'text',
      }
    },
    disabled: {
      name: 'disabled',
      control: {
        type: 'boolean',
      }
    },
    error: {
      name: 'error',
      control: {
        type: 'boolean',
      }
    },
    errorEnabled: {
      table: { disable: true }
    },
    errorMessage: {
      name: 'errorMessage',
      control: {
        type: 'text',
      }
    },
    required: {
      name: 'required',
      control: {
        type: 'boolean',
      }
    },
    rows: {
      name: 'rows',
      control: {
        type: 'number',
      }
    },
    cols: {
      name: 'cols',
      control: {
        type: 'number',
      }
    },
    maxlength: {
      name: 'maxlength',
      control: {
        type: 'number',
      }
    },
    minlength: {
      name: 'minlength',
      control: {
        type: 'number',
      }
    },
    readonly: {
      name: 'readonly',
      control: {
        type: 'boolean',
      }
    },
    autofocus: {
      name: 'autofocus',
      control: {
        type: 'boolean',
      }
    },
    autosize: {
      name: 'autosize',
      control: {
        type: 'boolean',
      }
    },
    autocomplete: {
      name: 'autocomplete',
      control: {
        type: 'text',
      }
    },
    modelValue: {
      table: {
        disable: true
      }
    },
    spellcheck: {
      name: 'spellcheck',
      control: {
        type: 'boolean',
      }
    },
    wrap: {
      name: 'wrap',
      control: {
        type: 'string',
      }
    },
  
    ...cssPropArgTypes('textarea'),
  }
}

export const Textarea = args => ({
  components: { EpTextarea },
  setup() {
    return { args }
  },
  template: `
    <div style="width: 60rem; height: 30rem;">
      <ep-textarea v-bind="args" v-model="args.modelValue" />
      {{ args.modelValue }}
    </div>
  `
})

Textarea.args = {
  id: 'textarea',
  name: 'textarea',
  // modelValue: '',
  label: 'Notes',
  labelPosition: 'inside',
  placeholder: 'Placeholder',
  disabled: false,
  error: false,
  errorEnabled: true,
  errorMessage: '',
  required: false,
  rows: 20,
  cols: 50,
  readonly: false,
  autofocus: false,
  autosize: false,
  spellcheck: false,
  wrap: 'soft',
  style: {
    '--ep-textarea-bg-color': 'var(--interface-foreground)',
  }
}

export const Autosize = Textarea.bind({})

Autosize.args = {
  ...Textarea.args,
  id: 'textarea-autosize',
  autosize: true,
  label: 'Grows as you type, then scrolls at the max height',
  style: {
    '--ep-textarea-max-height': '10lh',
  }
}

export const WithError = Textarea.bind({})

WithError.args = {
  ...Textarea.args,
  id: 'textarea-error',
  rows: 4,
  errorMessage: 'Enter a note',
}
