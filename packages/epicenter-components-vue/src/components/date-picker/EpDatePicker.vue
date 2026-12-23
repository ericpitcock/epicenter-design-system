<script setup lang="ts">
  import Calendar01 from '@ericpitcock/epicenter-icons-vue/Calendar01'
  import type { ComponentPublicInstance } from 'vue'
  import { computed, onBeforeUnmount, onMounted, onUpdated, ref, useTemplateRef } from 'vue'

  import { restoreDayFocus } from '../../utils/calendar-focus'
  import EpInput from '../input/EpInput.vue'

  interface Props {
    dateFormat?: string
    enableCloseOnSelect?: boolean
    inputProps?: Record<string, unknown>
    mode?: 'single' | 'multiple' | 'range'
    positionX?: string
    positionY?: string
  }

  const {
    dateFormat = 'm/d/Y',
    enableCloseOnSelect = true,
    inputProps = {},
    mode = 'single',
    positionX = 'left',
    positionY = 'auto',
  } = defineProps<Props>()

  const emit = defineEmits<{
    input: []
    change: [selectedDates: Date[], dateStr: string]
    focus: []
    blur: []
    keydown: []
  }>()

  defineOptions({ name: 'EpDatePicker' })

  const datePickerInput = useTemplateRef<ComponentPublicInstance>('datePickerInput')
  const value = ref('')
  let flatpickrInstance: {
    clear: () => void
    destroy: () => void
    selectedDates: Date[]
  } | null = null

  const inputDefaults = {
    type: 'text',
    width: '30rem',
    placeholder: 'Select a date',
    placeholderColor: 'var(--text-color)',
    iconLeft: {
      name: 'calendar',
    },
  }

  const computedInputProps = computed(() => ({
    ...inputDefaults,
    ...inputProps,
  }))
  const flatpickrConfigSignature = computed(() => `${mode}::${dateFormat}::${enableCloseOnSelect}::${positionX}::${positionY}`)
  const previousConfigSignature = ref('')
  let unmounted = false

  const initFlatpickr = async (defaultDate?: Date[]): Promise<void> => {
    if (!datePickerInput.value) return

    if (!flatpickrInstance) {
      const { default: Flatpickr } = await import('flatpickr')
      // While flatpickr loaded the picker may have unmounted, or another init
      // may have finished first
      if (unmounted || flatpickrInstance || !datePickerInput.value) return

      // The input itself, not its wrapper: flatpickr opens on the element's focus,
      // which a wrapper never gets, so the keyboard couldn't open the calendar
      const input = (datePickerInput.value.$el as HTMLElement).querySelector('input')
      if (!input) return

      flatpickrInstance = new (Flatpickr as any)(input, {
        closeOnSelect: enableCloseOnSelect,
        dateFormat: dateFormat,
        defaultDate: defaultDate,
        mode: mode,
        position: `${positionY} ${positionX}`,
        onChange: onChange,
        onReady: onReady,
      })
      value.value = input.value
    }
  }

  const resetFlatpickr = async (): Promise<void> => {
    const selectedDates = flatpickrInstance?.selectedDates

    if (flatpickrInstance) {
      flatpickrInstance.destroy()
      flatpickrInstance = null
    }

    await initFlatpickr(selectedDates)
  }

  onMounted(() => {
    previousConfigSignature.value = flatpickrConfigSignature.value
    void initFlatpickr()
  })

  onUpdated(() => {
    if (previousConfigSignature.value === flatpickrConfigSignature.value) return

    previousConfigSignature.value = flatpickrConfigSignature.value
    void resetFlatpickr()
  })

  const onChange = (
    selectedDates: Date[],
    dateStr: string,
    instance: Parameters<typeof restoreDayFocus>[0],
  ): void => {
    value.value = dateStr
    restoreDayFocus(instance)
    emit('change', selectedDates, dateStr)
  }

  // On phones flatpickr swaps in a native date input the label isn't tied to
  const onReady = (
    _dates: Date[],
    _dateStr: string,
    instance: { mobileInput?: HTMLInputElement },
  ): void => {
    const { label, placeholder } = computedInputProps.value as { label?: string, placeholder: string }
    instance.mobileInput?.setAttribute('aria-label', label || placeholder)
  }

  const onClear = (): void => flatpickrInstance?.clear()

  onBeforeUnmount(() => {
    unmounted = true
    if (flatpickrInstance) {
      flatpickrInstance.destroy()
      flatpickrInstance = null
    }
  })
</script>

<template>
  <div class="ep-date-picker">
    <ep-input
      v-bind="computedInputProps"
      ref="datePickerInput"
      v-model="value"
      @clear="onClear"
    >
      <template #icon-left>
        <Calendar01 />
      </template>
    </ep-input>
  </div>
</template>