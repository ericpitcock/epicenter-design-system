import { type MaybeRefOrGetter, readonly, type Ref, ref, toValue, watch } from 'vue'

import { observeOverflow } from '../utils/overflow'

/**
 * Tracks whether an element's single-line content is cut off.
 *
 * The element needs `overflow: hidden` and `white-space: nowrap`. Updates when
 * the element resizes, its text changes, or fonts finish loading.
 *
 * @param target Template ref, or a getter for the element
 */
export const useOverflow = (
  target: MaybeRefOrGetter<HTMLElement | null | undefined>,
): Readonly<Ref<boolean>> => {
  const overflowing = ref(false)

  // `post`, so the element exists, and the first measurement lands before paint
  watch(() => toValue(target), (el, _previous, onCleanup) => {
    if (!el) {
      overflowing.value = false
      return
    }
    onCleanup(observeOverflow(el, value => {
      overflowing.value = value
    }))
  }, { flush: 'post', immediate: true })

  return readonly(overflowing)
}
