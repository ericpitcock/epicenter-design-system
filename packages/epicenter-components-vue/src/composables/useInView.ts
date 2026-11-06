import { onBeforeUnmount, onMounted, type Ref, shallowRef } from 'vue'

interface InViewOptions {
  rootMargin?: string
  threshold?: number
  enabled?: boolean
}

/**
 * Flips to true the first time `target` comes within `rootMargin` of the
 * viewport, then stops watching. Unlike native `loading="lazy"`, whose
 * distance is fixed by the browser (1250px+), the margin is the caller's.
 *
 * Starts true when disabled, and when IntersectionObserver isn't available, so
 * content is never held back for good.
 */
export const useInView = (
  target: Readonly<Ref<Element | null>>,
  { rootMargin = '0px', threshold = 0, enabled = true }: InViewOptions = {},
) => {
  const inView = shallowRef(!enabled || typeof IntersectionObserver === 'undefined')
  let observer: IntersectionObserver | undefined

  onMounted(() => {
    if (inView.value || !target.value) return
    observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        inView.value = true
        observer?.disconnect()
      },
      { rootMargin, threshold },
    )
    observer.observe(target.value)
  })

  onBeforeUnmount(() => observer?.disconnect())

  return inView
}
