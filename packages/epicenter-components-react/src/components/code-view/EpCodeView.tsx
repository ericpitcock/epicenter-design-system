import React, { useEffect, useState } from 'react'

export interface EpCodeViewProps {
  /** Additional CSS classes */
  className?: string
  /** The code to display */
  code: string
  /** The language of the code */
  language: string
  /** The theme to use for highlighting */
  theme?: string
}

const escapeHtml = (text: string) =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

/**
 * EpCodeView - Syntax-highlighted code viewer
 * 
 * Uses Shiki for syntax highlighting with customizable themes.
 */
export const EpCodeView: React.FC<EpCodeViewProps> = ({
  code,
  language,
  theme = 'one-dark-pro',
  className = ''
}) => {
  const [highlightedCode, setHighlightedCode] = useState('')

  useEffect(() => {
    // A slower highlight for older code must not land over a newer one
    let stale = false

    const highlightCode = async () => {
      try {
        const { codeToHtml } = await import('shiki')
        const html = await codeToHtml(code, {
          lang: language,
          theme: theme,
          colorReplacements: {
            '#282c34': 'var(--interface-surface)'
          }
        })
        if (!stale) setHighlightedCode(html)
      } catch (error) {
        console.error('Error highlighting code:', error)
        // Fallback to plain text. It goes through innerHTML like the
        // highlighted markup, so it has to be escaped or it renders as HTML.
        if (!stale) setHighlightedCode(`<pre><code>${escapeHtml(code)}</code></pre>`)
      }
    }

    highlightCode()

    return () => {
      stale = true
    }
  }, [code, language, theme])

  return (
    <div
      className={`ep-code-view${className ? ` ${className}` : ''}`}
      dangerouslySetInnerHTML={{ __html: highlightedCode }}
    />
  )
}
