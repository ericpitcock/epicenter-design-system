import { inject, onBeforeUnmount, onMounted, reactive, ref } from 'vue'

export const STAGE_KEY = Symbol('micro-stage')

const CANCELLED = Symbol('cancelled')

/**
 * The stage's shared state: a fake cursor the script drives, plus the pace and
 * play/pause the controls set. MicroStage creates it and provides it; scenes
 * reach it through useMicroScript.
 */
export const createStageContext = () => ({
  root: ref(null),
  playing: ref(true),
  speed: ref(1),
  cursor: reactive({
    x: 0,
    y: 0,
    moveMs: 0,
    pressed: false,
    presses: 0,
    visible: false,
  }),
})

/**
 * Runs `script` in a loop for as long as the scene is mounted.
 *
 * The script is an async function that receives helpers for driving the real
 * component: move the cursor to an element, click it, type into an input, and
 * wait. Every helper honours pause and pace, and unmounting cancels the loop at
 * its next await, so a story switch never leaves a timer running.
 *
 *   useMicroScript(async ({ click, wait }) => {
 *     await click('.ep-toggle')
 *     await wait(800)
 *   })
 */
export const useMicroScript = (script, { loopDelay = 1200 } = {}) => {
  const stage = inject(STAGE_KEY)
  let cancelled = false
  const timers = new Set()

  // Elapsed time only accrues while playing, scaled by pace. Polling rather
  // than one long timeout is what lets pause and pace take effect mid-wait.
  const wait = ms => new Promise((resolve, reject) => {
    let remaining = ms
    let last = performance.now()

    const tick = () => {
      timers.delete(timer)
      if (cancelled) return reject(CANCELLED)

      const now = performance.now()
      if (stage.playing.value) remaining -= (now - last) * stage.speed.value
      last = now

      if (remaining <= 0) return resolve()
      timer = setTimeout(tick, Math.min(remaining / stage.speed.value, 32))
      timers.add(timer)
    }

    let timer = setTimeout(tick, 0)
    timers.add(timer)
  })

  const resolveTarget = target => {
    if (typeof target !== 'string') return target
    // Teleported pieces (a toast) live outside the stage, so fall back to the
    // whole document.
    return stage.root.value?.querySelector(target) ?? document.querySelector(target)
  }

  // Cursor coordinates are relative to the stage, which is the cursor's
  // positioned ancestor. getBoundingClientRect includes transforms, so a
  // scaled device still lines up.
  const pointAt = (el, { x = 0.5, y = 0.5 } = {}) => {
    const stageRect = stage.root.value.getBoundingClientRect()
    const rect = el.getBoundingClientRect()
    return {
      x: rect.left - stageRect.left + rect.width * x,
      y: rect.top - stageRect.top + rect.height * y,
    }
  }

  const moveTo = async (target, { duration = 650, offset } = {}) => {
    const el = resolveTarget(target)
    if (!el) return null

    const { x, y } = pointAt(el, offset)
    stage.cursor.visible = true
    stage.cursor.moveMs = duration / stage.speed.value
    stage.cursor.x = x
    stage.cursor.y = y
    await wait(duration)
    return el
  }

  const press = async () => {
    stage.cursor.pressed = true
    stage.cursor.presses++
    await wait(140)
    stage.cursor.pressed = false
  }

  const click = async (target, options = {}) => {
    const el = await moveTo(target, options)
    if (!el) return
    await wait(120)
    await press()
    el.click()
  }

  const hover = async (target, options = {}) => {
    const el = await moveTo(target, options)
    el?.dispatchEvent(new MouseEvent('mouseenter'))
    el?.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }))
    return el
  }

  const leave = target => {
    const el = resolveTarget(target)
    el?.dispatchEvent(new MouseEvent('mouseleave'))
    el?.dispatchEvent(new MouseEvent('mouseout', { bubbles: true }))
  }

  // Sets the value the way a keystroke would, so v-model and any input
  // listeners see each character.
  const setValue = (el, value) => {
    el.value = value
    el.dispatchEvent(new Event('input', { bubbles: true }))
  }

  const type = async (target, text, { perChar = 110, clear = true } = {}) => {
    const el = resolveTarget(target)
    if (!el) return

    el.focus({ preventScroll: true })
    if (clear) setValue(el, '')

    for (const char of text) {
      setValue(el, el.value + char)
      // A little jitter reads as a person typing rather than a metronome
      await wait(perChar * (0.6 + Math.random() * 0.8))
    }
  }

  const hideCursor = () => {
    stage.cursor.visible = false
  }

  const helpers = {
    click,
    hideCursor,
    hover,
    leave,
    moveTo,
    press,
    query: resolveTarget,
    setValue,
    type,
    wait,
  }

  onMounted(async () => {
    try {
      while (!cancelled) {
        await script(helpers)
        await wait(loopDelay)
      }
    } catch (error) {
      if (error !== CANCELLED) throw error
    }
  })

  onBeforeUnmount(() => {
    cancelled = true
    timers.forEach(clearTimeout)
    timers.clear()
  })

  return helpers
}

/**
 * Eases a number toward a target, for stat readouts that count up rather than
 * jump. Returns the ref that animates.
 */
export const useTween = (initial = 0, duration = 700) => {
  const value = ref(initial)
  let frame = 0

  const to = target => {
    cancelAnimationFrame(frame)
    const from = value.value
    const start = performance.now()

    const step = now => {
      const t = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - t, 4)
      value.value = from + (target - from) * eased
      if (t < 1) frame = requestAnimationFrame(step)
    }

    frame = requestAnimationFrame(step)
  }

  onBeforeUnmount(() => cancelAnimationFrame(frame))

  return { value, to }
}
