import { EpInlineEdit } from '@ericpitcock/epicenter-components-vue'
import { cssPropArgTypes, withCssProps } from '@sb/helpers/cssProperties.js'
import { paddedSurface } from '@sb/helpers/decorators.js'
import { iconArgs, iconArgTypes, useIconStyles } from '@sb/helpers/iconControls.js'
import { useIcons } from '@sb/helpers/useIcons.js'
import { ref, toRef } from 'vue'

export default {
  title: 'Components/Inline Edit',
  component: EpInlineEdit,
  args: iconArgs(['iconLeft']),
  decorators: [withCssProps('inline-edit'), paddedSurface],
  argTypes: {
    ...iconArgTypes(['iconLeft']),
    modelValue: {
      table: { disable: true }
    },
    disabled: {
      name: 'Disabled',
      control: {
        type: 'boolean'
      }
    },
  
    ...cssPropArgTypes('inline-edit'),
  }
}

export const InlineEdit = args => ({
  components: { EpInlineEdit },
  setup() {
    const modelValue = ref(args.modelValue)

    const { iconLeftComponent } = useIcons(
      toRef(args, 'iconLeft'),
    )

    const onSave = (value) => {
      console.log('save', value)
    }

    return {
      args,
      modelValue,
      iconLeftComponent,
      iconStyles: useIconStyles(args),
      onSave,
    }
  },
  template: `
    <ep-inline-edit
      v-bind="args"
      v-model="modelValue"
      @save="onSave"
    >
      <template
        v-if="args.enabledIcons && iconLeftComponent"
        #icon-left
      >
        <component :is="iconLeftComponent" :style="iconStyles('iconLeft')" />
      </template>
    </ep-inline-edit>
  `
})

InlineEdit.args = {
  modelValue: 'Click to edit this text',
  disabled: false,
  enabledIcons: false,
  iconLeft: 'None',
}
