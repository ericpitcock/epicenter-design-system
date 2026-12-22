// Mirrored in epicenter-components-react/src/utils — keep the two in step.

// Types whose autofill is worth keeping: blocking a password manager here gets
// in the way of signing in, and nobody would think to opt in.
const AUTOFILL_TYPES = new Set(['email', 'password', 'tel'])

// `autocomplete="off"` only asks the browser. Password managers ignore it, and
// each has its own attribute: 1Password, LastPass, Bitwarden, Dashlane.
const AUTOFILL_OFF = {
  autocomplete: 'off',
  'data-1p-ignore': '',
  'data-lpignore': 'true',
  'data-bwignore': 'true',
  'data-form-type': 'other',
}

/**
 * Attributes that make autofill opt-in for a text field. Any `autocomplete`
 * value other than `off` opts in; without one, only email, password, and tel
 * fields can be filled.
 */
export const autofillAttrs = (autocomplete?: string, type = 'text') => {
  const allowed = autocomplete
    ? autocomplete !== 'off'
    : AUTOFILL_TYPES.has(type)

  return allowed ? { autocomplete: autocomplete || undefined } : AUTOFILL_OFF
}
