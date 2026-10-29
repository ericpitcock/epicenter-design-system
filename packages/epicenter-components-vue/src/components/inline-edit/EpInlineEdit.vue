<script setup lang="ts">
  import ArrowTurnBackward from '@ericpitcock/epicenter-icons-vue/ArrowTurnBackward'
  import { onUpdated, ref, useTemplateRef } from 'vue'

  import EpButton from '../button/EpButton.vue'
  import EpFlex from '../flexbox/EpFlex.vue'

  interface Props {
    /** If true, disables editing. */
    disabled?: boolean
  }

  const { disabled = false } = defineProps<Props>()

  const emit = defineEmits<{
    save: [value: string]
  }>()

  const modelValue = defineModel<string>({ required: true })

  defineOptions({ name: 'EpInlineEdit' })

  const rootRef = useTemplateRef<HTMLDivElement>('rootRef')
  const contentRef = useTemplateRef<HTMLDivElement>('contentRef')
  const isEditing = ref(false)
  const originalValue = ref('')
  const hasChanged = ref(false)
  const previousModelValue = ref(modelValue.value)

  const onFocus = (): void => {
    // Coming back from the Save or Cancel button is the same edit
    if (isEditing.value) return

    isEditing.value = true
    originalValue.value = modelValue.value
    hasChanged.value = false
  }

  const onInput = (): void => {
    const current = contentRef.value?.textContent ?? ''
    hasChanged.value = current !== originalValue.value
  }

  const save = (): void => {
    const newValue = contentRef.value?.textContent ?? ''
    modelValue.value = newValue
    isEditing.value = false
    hasChanged.value = false
    emit('save', newValue)
  }

  const cancel = (): void => {
    if (contentRef.value) {
      contentRef.value.textContent = originalValue.value
    }
    modelValue.value = originalValue.value
    isEditing.value = false
    hasChanged.value = false
  }

  // Leaving the component commits a change. Focus moving between the text and
  // its own buttons is still the same edit, so the buttons can be tabbed to.
  const onFocusOut = (event: FocusEvent): void => {
    if (rootRef.value?.contains(event.relatedTarget as Node | null)) return
    if (!isEditing.value) return

    if (hasChanged.value) {
      save()
    } else {
      isEditing.value = false
    }
  }

  // A mouse click leaves focus in the text (the buttons prevent mousedown), so
  // the edit ends by blurring it. From the keyboard, focus is on the button,
  // which is about to unmount; it goes back to the text instead of the page.
  const finish = (): void => {
    if (document.activeElement === contentRef.value) {
      contentRef.value?.blur()
    } else {
      contentRef.value?.focus()
    }
  }

  const onKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'Enter' && event.target === contentRef.value) {
      event.preventDefault()
      contentRef.value?.blur()
    }
    if (event.key === 'Escape' && isEditing.value) {
      cancel()
      finish()
    }
  }

  const onSaveClick = (): void => {
    save()
    finish()
  }

  const onCancelClick = (): void => {
    cancel()
    finish()
  }

  onUpdated(() => {
    if (previousModelValue.value === modelValue.value) return

    previousModelValue.value = modelValue.value

    if (contentRef.value && contentRef.value.textContent !== modelValue.value) {
      contentRef.value.textContent = modelValue.value
    }
  })
</script>

<template>
  <div
    ref="rootRef"
    :class="[
      'ep-inline-edit',
      {
        'ep-inline-edit--editing': isEditing,
        'ep-inline-edit--disabled': disabled,
      }
    ]"
    @focusout="onFocusOut"
    @keydown="onKeyDown"
  >
    <span
      v-if="$slots['icon-left']"
      class="ep-inline-edit__icon"
    >
      <!-- @slot Optional icon displayed on the left side of the editable text -->
      <slot name="icon-left" />
    </span>
    <div
      ref="contentRef"
      class="ep-inline-edit__content"
      :contenteditable="!disabled"
      spellcheck="false"
      @focus="onFocus"
      @input="onInput"
    >
      {{ modelValue }}
    </div>
    <ep-flex
      v-if="isEditing && hasChanged"
      class="ep-inline-edit__actions gap-10"
    >
      <ep-button
        class="ep-button-var--ghost"
        size="small"
        @mousedown.prevent
        @click="onSaveClick"
      >
        Save
        <template #icon-right>
          <ArrowTurnBackward style="--ep-icon-width: 1.4rem; --ep-icon-height: 1.4rem;" />
        </template>
      </ep-button>
      <ep-button
        class="ep-button-var--ghost"
        size="small"
        @mousedown.prevent
        @click="onCancelClick"
      >
        Cancel
        <template #icon-right>
          <svg
            width="21"
            height="12"
            viewBox="0 0 28 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect
              x="0.5"
              y="0.5"
              width="27"
              height="15"
              rx="2"
              stroke="currentColor"
            />
            <text
              x="14"
              y="11.5"
              text-anchor="middle"
              fill="currentColor"
              font-size="9"
              font-family="sans-serif"
              font-weight="500"
              letter-spacing="1"
            >ESC</text>
          </svg>
        </template>
      </ep-button>
    </ep-flex>
  </div>
</template>
