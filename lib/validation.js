/**
 * Validation utilities for API endpoints
 */

/**
 * Validates that a value is a non-empty string
 * @param {*} value - The value to validate
 * @param {string} fieldName - The name of the field for error messages
 * @returns {object} { valid: boolean, error?: string }
 */
export const validateString = (value, fieldName = 'value') => {
  if (value === undefined || value === null) {
    return {
      valid: false,
      error: `${fieldName} is required`,
    }
  }

  if (typeof value !== 'string') {
    return {
      valid: false,
      error: `${fieldName} must be a string`,
    }
  }

  if (value.trim().length === 0) {
    return {
      valid: false,
      error: `${fieldName} cannot be empty`,
    }
  }

  return { valid: true }
}

/**
 * Validates that a value is a positive integer
 * @param {*} value - The value to validate
 * @param {string} fieldName - The name of the field for error messages
 * @param {number} min - Minimum allowed value (default: 1)
 * @param {number} max - Maximum allowed value (default: 1000)
 * @returns {object} { valid: boolean, error?: string }
 */
export const validateInteger = (
  value,
  fieldName = 'value',
  min = 1,
  max = 1000
) => {
  if (value === undefined || value === null) {
    return {
      valid: false,
      error: `${fieldName} is required`,
    }
  }

  const num = parseInt(value, 10)

  if (isNaN(num)) {
    return {
      valid: false,
      error: `${fieldName} must be a valid integer`,
    }
  }

  if (num < min) {
    return {
      valid: false,
      error: `${fieldName} must be at least ${min}`,
    }
  }

  if (num > max) {
    return {
      valid: false,
      error: `${fieldName} must not exceed ${max}`,
    }
  }

  return { valid: true, value: num }
}

/**
 * Validates that a value is one of the allowed options
 * @param {*} value - The value to validate
 * @param {array} allowedValues - Array of allowed values
 * @param {string} fieldName - The name of the field for error messages
 * @returns {object} { valid: boolean, error?: string }
 */
export const validateEnum = (value, allowedValues, fieldName = 'value') => {
  if (value === undefined || value === null) {
    return {
      valid: false,
      error: `${fieldName} is required`,
    }
  }

  if (!allowedValues.includes(value)) {
    return {
      valid: false,
      error: `${fieldName} must be one of: ${allowedValues.join(', ')}`,
    }
  }

  return { valid: true }
}

/**
 * Validates that a value is a valid GROQ query string
 * @param {*} value - The value to validate
 * @returns {object} { valid: boolean, error?: string }
 */
export const validateGroqQuery = (value) => {
  const stringValidation = validateString(value, 'query')
  if (!stringValidation.valid) {
    return stringValidation
  }

  // Check for potentially dangerous patterns
  const dangerousPatterns = [
    /;\s*delete/i,
    /;\s*drop/i,
    /;\s*update/i,
    /;\s*insert/i,
  ]

  for (const pattern of dangerousPatterns) {
    if (pattern.test(value)) {
      return {
        valid: false,
        error: 'Query contains potentially dangerous operations',
      }
    }
  }

  // Check query length
  if (value.length > 5000) {
    return {
      valid: false,
      error: 'Query is too long (max 5000 characters)',
    }
  }

  return { valid: true }
}

/**
 * Validates HTTP method
 * @param {string} method - The HTTP method to validate
 * @param {array} allowedMethods - Array of allowed methods
 * @returns {object} { valid: boolean, error?: string }
 */
export const validateMethod = (method, allowedMethods = ['GET', 'POST']) => {
  if (!method) {
    return {
      valid: false,
      error: 'HTTP method is required',
    }
  }

  if (!allowedMethods.includes(method)) {
    return {
      valid: false,
      error: `Method ${method} not allowed. Allowed methods: ${allowedMethods.join(', ')}`,
    }
  }

  return { valid: true }
}
