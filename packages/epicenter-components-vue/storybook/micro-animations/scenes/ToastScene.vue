<script setup>
  import { EpButton, EpInput, EpToast } from '@ericpitcock/epicenter-components-vue'
  import CheckmarkCircle02 from '@ericpitcock/epicenter-icons-vue/CheckmarkCircle02'
  import { onBeforeUnmount, onMounted, ref } from 'vue'

  import { useMicroScript } from '../useMicroScript.js'

  const name = ref('Ada Lovelace')
  const open = ref(false)
  const scene = ref(null)

  // EpToast teleports to <body> and pins itself to the viewport. To keep it
  // inside the device, the scene measures the device and feeds the offsets to
  // the toast through body-scoped properties (see the style block); the class
  // on <body> keeps that override from reaching other stories.
  const place = () => {
    const device = scene.value?.closest('.micro-stage__device')
    if (!device) return
    const rect = device.getBoundingClientRect()
    // The rect is post-scale; the toast scales about its bottom-right corner,
    // so its width is given unscaled and the inset is scaled to match.
    const scale = Number(getComputedStyle(device).scale) || 1
    // Line the toast up with the panel's padding (4rem)
    const inset = parseFloat(getComputedStyle(device).paddingRight) * scale
    const style = document.body.style
    style.setProperty('--micro-toast-right', `${window.innerWidth - rect.right + inset}px`)
    style.setProperty('--micro-toast-bottom', `${window.innerHeight - rect.bottom + inset}px`)
    style.setProperty('--micro-toast-width', `${(rect.width - inset * 2) / scale}px`)
    style.setProperty('--micro-toast-scale', String(scale))
  }

  onMounted(() => {
    document.body.classList.add('micro-toast-host')
    place()
    window.addEventListener('resize', place)
  })

  onBeforeUnmount(() => {
    document.body.classList.remove('micro-toast-host')
    window.removeEventListener('resize', place)
  })

  useMicroScript(async ({ click, moveTo, type, wait }) => {
    open.value = false
    place()
    await wait(500)
    await click('.micro-toast-scene input', { offset: { x: 0.8, y: 0.5 } })
    await type('.micro-toast-scene input', 'Ada King', { perChar: 120 })
    await wait(300)
    await click('.micro-toast-scene .ep-button-var--primary')
    open.value = true
    place()
    await moveTo('.micro-toast-scene', { offset: { x: 0.5, y: 0.35 }, duration: 600 })
    await wait(1800)
    await click('.ep-toast .ep-button', { duration: 700 })
    await wait(900)
    name.value = 'Ada Lovelace'
  }, { loopDelay: 300 })
</script>

<template>
  <div
    ref="scene"
    class="micro-toast-scene"
  >
    <header class="micro-scene__header">
      <h3>Profile</h3>
    </header>
    <div class="micro-scene__stack">
      <ep-input
        v-model="name"
        label="Display name"
        size="large"
      />
      <div class="micro-toast-scene__actions">
        <ep-button size="large">
          Cancel
        </ep-button>
        <ep-button
          size="large"
          class="ep-button-var--primary"
        >
          Save changes
        </ep-button>
      </div>
    </div>
    <ep-toast
      v-model="open"
      placement="bottom-end"
    >
      <template #header>
        <span class="micro-toast-scene__title">
          <checkmark-circle02 />
          Changes saved
        </span>
      </template>
      Your profile is up to date.
    </ep-toast>
  </div>
</template>

<style lang="scss">
  .micro-toast-scene {
    // Room for the toast, which opens over the bottom of the panel
    padding-bottom: 15rem;

    &__actions {
      display: flex;
      justify-content: flex-end;
      gap: 1rem;
    }

    &__title {
      display: inline-flex;
      align-items: center;
      gap: 0.8rem;

      svg {
        color: hsl(var(--emerald-600));
        font-size: 1.8rem;
      }
    }
  }

  // Unlayered, so it outranks the library's layered .ep-toast declarations
  body.micro-toast-host .ep-toast {
    --ep-toast-right: var(--micro-toast-right);
    --ep-toast-bottom: var(--micro-toast-bottom);
    --ep-toast-width: var(--micro-toast-width);

    scale: var(--micro-toast-scale, 1);
    transform-origin: bottom right;
  }
</style>
