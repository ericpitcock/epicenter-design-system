import { EpButton, EpInput, EpSelect, EpTextarea } from '@ericpitcock/epicenter-components-vue'
import { cssPropArgTypes, withCssProps } from '@sb/helpers/cssProperties.js'
import { paddedSurface } from '@sb/helpers/decorators.js'
import { iconArgs, iconArgTypes, useIconStyles } from '@sb/helpers/iconControls.js'
import { useIcons } from '@sb/helpers/useIcons.js'
import { computed, nextTick, reactive, ref, toRef, useTemplateRef, watch } from 'vue'

import { validateShipping } from '../../../../storybook-shared/shipping-form.js'

export default {
  title: 'Components/Input',
  component: EpInput,
  args: iconArgs(['iconLeft', 'iconRight']),
  decorators: [withCssProps('input', { except: ['--ep-input-border-color', '--ep-input-border-radius', '--ep-input-caret-color', '--ep-input-disabled-text-color', '--ep-input-font-size', '--ep-input-text-color'] }), paddedSurface],
  argTypes: {
    ...iconArgTypes(['iconLeft', 'iconRight']),
    inputId: {
      table: { disable: true }
    },
    required: {
      table: { disable: true }
    },
    readonly: {
      table: { disable: true }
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
    type: {
      name: 'Type',
      options: ['text', 'password', 'email', 'number', 'tel', 'url'],
      control: {
        type: 'select',
        labels: {
          text: 'Text',
          password: 'Password',
          email: 'Email',
          number: 'Number',
          tel: 'Telephone',
          url: 'URL'
        }
      }
    },
    autocomplete: {
      name: 'Autocomplete',
      control: {
        type: 'text'
      }
    },
    placeholder: {
      name: 'Placeholder',
      control: {
        type: 'text'
      }
    },
    modelValue: {
      table: {
        disable: true
      }
    },
    clearable: {
      name: 'Clearable',
      control: {
        type: 'boolean'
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
    size: {
      name: 'Size',
      options: ['default', 'large', 'xlarge'],
      control: {
        type: 'radio',
        labels: {
          default: 'Default',
          large: 'Large',
          xlarge: 'X-Large'
        }
      }
    },
    textColor: {
      name: '--ep-input-text-color',
      control: {
        type: 'color'
      }
    },
    caretColor: {
      name: '--ep-input-caret-color',
      control: {
        type: 'color'
      }
    },
    borderColor: {
      name: '--ep-input-border-color',
      control: {
        type: 'color'
      }
    },
    placeholderColor: {
      name: '--ep-input-placeholder-text-color',
      control: {
        type: 'color'
      }
    },
    disabledTextColor: {
      name: '--ep-input-disabled-text-color',
      control: {
        type: 'color'
      }
    },
    fontSize: {
      name: '--ep-input-font-size (rem)',
      control: {
        type: 'text'
      }
    },
    borderRadius: {
      name: '--ep-input-border-radius',
      control: {
        type: 'number'
      }
    },
    backgroundColor: {
      name: '--ep-input-bg-color',
      control: {
        type: 'color'
      }
    },
  
    ...cssPropArgTypes('input', { except: ['--ep-input-border-color', '--ep-input-border-radius', '--ep-input-caret-color', '--ep-input-disabled-text-color', '--ep-input-font-size', '--ep-input-text-color'] }),
  }
}

export const Input = args => ({
  components: { EpInput },
  setup() {
    const modelValue = ref(args.modelValue)

    const clear = () => {
      modelValue.value = ''
    }

    const styles = computed(() => {
      return {
        '--ep-input-font-size': args.fontSize + 'rem',
        '--ep-input-text-color': args.textColor,
        '--ep-input-caret-color': args.caretColor,
        '--ep-input-border-color': args.borderColor,
        '--ep-input-bg-color': args.backgroundColor,
        '--ep-input-border-radius': args.borderRadius + 'rem',
        '--ep-input-placeholder-text-color': args.placeholderColor,
        '--ep-input-disabled-text-color': args.disabledTextColor,
      }
    })

    const { iconLeftComponent, iconRightComponent } = useIcons(
      toRef(args, 'iconLeft'),
      toRef(args, 'iconRight'),
    )

    watch(() => args.error, (newVal) => {
      if (newVal) {
        args.errorMessage = 'Sorry, bro, there’s been an error'
      } else {
        args.errorMessage = ''
      }
    })

    return {
      args,
      modelValue,
      clear,
      styles,
      iconLeftComponent,
      iconStyles: useIconStyles(args),
      iconRightComponent,
    }
  },
  template: `
    <div style="width: 400px;">
      <ep-input
        v-bind="args"
        :style="styles"
        v-model="modelValue"
        @clear="clear"
      >
        <template
          v-if="args.enabledIcons && iconLeftComponent"
          #icon-left
        >
          <component :is="iconLeftComponent" :style="iconStyles('iconLeft')" />
        </template>
        <template
          v-if="args.enabledIcons && iconRightComponent && !args.clearable"
          #icon-right
        >
          <component :is="iconRightComponent" :style="iconStyles('iconRight')" @click="clear" />
        </template>
      </ep-input>
    </div>
  `
})

Input.args = {
  inputId: '',
  label: 'What is your favorite word?',
  labelPosition: 'inside',
  type: 'text',
  placeholder: 'e.g., Serendipity',
  placeholderColor: '',
  modelValue: '',
  enabledIcons: false,
  fontSize: '1.3',
  iconLeft: 'None',
  iconRight: 'None',
  clearable: true,
  disabled: false,
  autofocus: false,
  errorEnabled: true,
  error: false,
  errorMessage: '',
  size: 'xlarge',
  borderColor: 'var(--border-color)',
  borderRadius: '0.3',
  backgroundColor: 'var(--interface-foreground)',
}

const countries = ['Australia', 'New Zealand', 'United Kingdom', 'United States']
  .map(name => ({ label: name, value: name }))

const regions = ['Auckland', 'Canterbury', 'Otago', 'Wellington']
  .map(name => ({ label: name, value: name }))

export const ShippingAddress = args => ({
  components: { EpButton, EpInput, EpSelect, EpTextarea },
  setup() {
    const form = reactive({
      country: 'New Zealand',
      firstName: '',
      lastName: '',
      company: '',
      address: '',
      city: '',
      region: '',
      postalCode: '',
      phone: '',
      notes: '',
    })

    // Nothing is flagged until the first Continue. After that, each message goes
    // away as soon as its field is fixed.
    const formElement = useTemplateRef('formElement')
    const submitted = ref(false)
    const errors = computed(() => {
      // An empty form fails every required field, whatever has been filled in
      if (args.showErrors) return validateShipping({})
      return submitted.value ? validateShipping(form) : {}
    })
    const complete = computed(() => submitted.value && !Object.keys(errors.value).length)

    const onSubmit = async () => {
      submitted.value = true
      await nextTick()
      formElement.value.querySelector('[aria-invalid="true"]')?.focus()
    }

    return { complete, countries, errors, form, onSubmit, regions }
  },
  template: `
    <form
      ref="formElement"
      novalidate
      style="display: grid; width: 57rem; max-width: 100%; gap: 1.4rem; grid-template-columns: repeat(6, 1fr);"
      @submit.prevent="onSubmit"
    >
      <div style="grid-column: 1 / -1"><ep-select v-model="form.country" :error-message="errors.country" required select-id="country" label="Country/Region" :options="countries" autocomplete="country-name" /></div>
      <div style="grid-column: span 3"><ep-input v-model="form.firstName" :error-message="errors.firstName" required label="First name" autocomplete="given-name" /></div>
      <div style="grid-column: span 3"><ep-input v-model="form.lastName" :error-message="errors.lastName" required label="Last name" autocomplete="family-name" /></div>
      <div style="grid-column: 1 / -1"><ep-input v-model="form.company" label="Company (optional)" autocomplete="organization" clearable /></div>
      <div style="grid-column: 1 / -1"><ep-input v-model="form.address" :error-message="errors.address" required label="Address" autocomplete="street-address" /></div>
      <div style="grid-column: span 2"><ep-input v-model="form.city" :error-message="errors.city" required label="City" autocomplete="address-level2" /></div>
      <div style="grid-column: span 2"><ep-select v-model="form.region" :error-message="errors.region" required select-id="region" label="Region" :options="regions" autocomplete="address-level1" /></div>
      <div style="grid-column: span 2"><ep-input v-model="form.postalCode" :error-message="errors.postalCode" required label="Postal code" autocomplete="postal-code" /></div>
      <div style="grid-column: 1 / -1"><ep-input v-model="form.phone" :error-message="errors.phone" required label="Phone" type="tel" autocomplete="tel" /></div>
      <div style="grid-column: 1 / -1"><ep-textarea v-model="form.notes" label="Delivery notes (optional)" :rows="3" /></div>
      <div style="grid-column: 1 / -1"><ep-button class="ep-button-var--primary" size="xlarge" type="submit">Continue to shipping</ep-button></div>
      <p role="status" style="grid-column: 1 / -1;">{{ complete ? 'Address complete' : '' }}</p>
    </form>
  `
})

ShippingAddress.args = { showErrors: false }

ShippingAddress.argTypes = {
  showErrors: {
    name: 'showErrors',
    description: 'Shows the error on every required field, filled in or not',
    control: { type: 'boolean' },
  },
}

ShippingAddress.parameters = { controls: { include: ['showErrors'] } }
