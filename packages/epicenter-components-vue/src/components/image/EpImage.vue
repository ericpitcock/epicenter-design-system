<script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'

  interface Props {
    alt?: string
    className?: string
    height?: string | number
    lazy?: boolean
    placeholder?: string
    placeholderColor?: string
    placeholderOpacity?: number
    src: string
    width?: string | number
  }

  const {
    src,
    alt = '',
    className = '',
    height = '100%',
    lazy = true,
    placeholder = '',
    placeholderColor = 'var(--interface-surface)',
    placeholderOpacity = 1,
    width = '100%',
  } = defineProps<Props>()

  defineOptions({ name: 'EpImage' })

  const isLoaded = ref(false)
  const imageEl = useTemplateRef<HTMLElement>('imageEl')
  let observer: IntersectionObserver | null = null

  const placeholderStyle = computed(() => {
    return {
      width: width,
      height: height,
      backgroundColor: placeholderColor,
      opacity: placeholderOpacity,
      backgroundImage: placeholder ? `url(${placeholder})` : '',
      backgroundSize: 'cover',
    }
  })

  const addLazyLoadListener = (): void => {
    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          loadImage()
          observer?.unobserve(entry.target)
        }
      })
    })

    if (imageEl.value) {
      observer.observe(imageEl.value)
    }
  }

  const loadImage = (): void => {
    const img = new Image()
    img.src = src
    img.onload = () => {
      isLoaded.value = true
    }
  }

  onMounted(() => {
    if (lazy) {
      addLazyLoadListener()
    } else {
      loadImage()
    }
  })

  const stopObserving = (): void => {
    if (observer) {
      observer.disconnect()
      observer = null
    }
  }

  // lazy turning off before the image reached the viewport loads it now;
  // otherwise it waited on an observer that might never fire.
  watch(() => lazy, (isLazy) => {
    if (isLazy || isLoaded.value) return

    stopObserving()
    loadImage()
  })

  onBeforeUnmount(stopObserving)
</script>

<template>
  <div
    ref="imageEl"
    class="ep-image"
  >
    <img
      v-if="isLoaded"
      :src="src"
      :alt="alt"
      :width="width"
      :height="height"
      :class="className"
    >
    <div
      v-else
      class="image__placeholder"
      :style="placeholderStyle"
    />
  </div>
</template>

