<script setup lang="ts">
  import { computed, onMounted, onUpdated, ref } from 'vue'

  interface Props {
    code: string
    language: string
    theme?: string
  }

  const {
    code,
    language,
    theme = 'one-dark-pro',
  } = defineProps<Props>()

  defineOptions({ name: 'EpCodeView' })

  const escapeHtml = (text: string): string =>
    text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')

  const highlightedCode = ref('')
  const highlightedSignature = ref('')
  const highlightSignature = computed(() => `${language}::${theme}::${code}`)

  const highlightCode = async (): Promise<void> => {
    const signature = highlightSignature.value
    // Props read after an await are the current ones, not this run's
    const source = code
    const lang = language
    const shikiTheme = theme

    if (highlightedSignature.value === signature) return

    highlightedSignature.value = signature

    try {
      // shiki is an optional peer — importing it lazily keeps it out of every
      // consumer's install and bundle, not just out of the initial chunk.
      const { codeToHtml } = await import('shiki')

      const html = await codeToHtml(source, {
        lang,
        theme: shikiTheme,
        colorReplacements: {
          '#282c34': 'var(--interface-surface)',
        }
      })

      // A slower highlight for older code must not land over a newer one
      if (highlightedSignature.value === signature) highlightedCode.value = html
    } catch (error) {
      console.error('Error highlighting code:', error)
      // Fallback to plain text. It goes through v-html like the highlighted
      // markup, so it has to be escaped or it renders as HTML.
      if (highlightedSignature.value === signature) {
        highlightedCode.value = `<pre><code>${escapeHtml(source)}</code></pre>`
      }
    }
  }

  onMounted(() => {
    void highlightCode()
  })

  onUpdated(() => {
    void highlightCode()
  })
</script>

<!-- eslint-disable vue/no-v-html -->
<template>
  <div
    class="ep-code-view"
    v-html="highlightedCode"
  />
</template>

