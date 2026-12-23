// Validation for the Shipping Address story, shared by both Storybooks.

const required = {
  country: 'Select a country',
  firstName: 'Enter a first name',
  lastName: 'Enter a last name',
  address: 'Enter an address',
  city: 'Enter a city',
  region: 'Select a region',
  postalCode: 'Enter a postal code',
  phone: 'Enter a phone number',
}

const fourDigits = { pattern: /^\d{4}$/, message: 'Enter a 4-digit postal code' }

const postalCodes = {
  Australia: fourDigits,
  'New Zealand': fourDigits,
  'United Kingdom': {
    pattern: /^[a-z]{1,2}\d[a-z\d]? ?\d[a-z]{2}$/i,
    message: 'Enter a postal code like SW1A 1AA',
  },
  'United States': {
    pattern: /^\d{5}(-\d{4})?$/,
    message: 'Enter a 5-digit postal code',
  },
}

const isPhone = value =>
  /^\+?[\d\s().-]+$/.test(value)
  && /^\d{7,15}$/.test(value.replace(/\D/g, ''))

/** An error message for each field that has one, keyed by field name. */
export const validateShipping = form => {
  const errors = {}

  Object.entries(required).forEach(([field, message]) => {
    if (!form[field]?.trim()) errors[field] = message
  })

  const postalCode = postalCodes[form.country]
  if (!errors.postalCode && postalCode && !postalCode.pattern.test(form.postalCode.trim())) {
    errors.postalCode = postalCode.message
  }

  if (!errors.phone && !isPhone(form.phone.trim())) {
    errors.phone = 'Enter a valid phone number'
  }

  return errors
}
