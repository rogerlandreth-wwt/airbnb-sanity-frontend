/**
 * Tests for validation and error handling utilities
 * Run with: npm test -- lib/validation.test.js
 */

import {
  validateString,
  validateInteger,
  validateEnum,
  validateGroqQuery,
  validateMethod,
} from '../lib/validation'

describe('Validation Utilities', () => {
  describe('validateString', () => {
    it('should accept valid strings', () => {
      const result = validateString('hello', 'name')
      expect(result.valid).toBe(true)
    })

    it('should reject undefined values', () => {
      const result = validateString(undefined, 'name')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('required')
    })

    it('should reject null values', () => {
      const result = validateString(null, 'name')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('required')
    })

    it('should reject non-string values', () => {
      const result = validateString(123, 'name')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('must be a string')
    })

    it('should reject empty strings', () => {
      const result = validateString('   ', 'name')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('cannot be empty')
    })
  })

  describe('validateInteger', () => {
    it('should accept valid integers', () => {
      const result = validateInteger('50', 'limit', 1, 100)
      expect(result.valid).toBe(true)
      expect(result.value).toBe(50)
    })

    it('should reject non-numeric values', () => {
      const result = validateInteger('abc', 'limit')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('must be a valid integer')
    })

    it('should reject values below minimum', () => {
      const result = validateInteger('0', 'limit', 1, 100)
      expect(result.valid).toBe(false)
      expect(result.error).toContain('at least 1')
    })

    it('should reject values above maximum', () => {
      const result = validateInteger('101', 'limit', 1, 100)
      expect(result.valid).toBe(false)
      expect(result.error).toContain('must not exceed 100')
    })

    it('should reject undefined values', () => {
      const result = validateInteger(undefined, 'limit')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('required')
    })
  })

  describe('validateEnum', () => {
    it('should accept valid enum values', () => {
      const result = validateEnum('GET', ['GET', 'POST', 'PUT'], 'method')
      expect(result.valid).toBe(true)
    })

    it('should reject invalid enum values', () => {
      const result = validateEnum('DELETE', ['GET', 'POST'], 'method')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('must be one of')
    })

    it('should reject undefined values', () => {
      const result = validateEnum(undefined, ['GET', 'POST'], 'method')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('required')
    })
  })

  describe('validateGroqQuery', () => {
    it('should accept valid GROQ queries', () => {
      const result = validateGroqQuery('*[_type == "property"]')
      expect(result.valid).toBe(true)
    })

    it('should reject queries with delete operations', () => {
      const result = validateGroqQuery('*[_type == "property"]; delete')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('dangerous')
    })

    it('should reject queries with drop operations', () => {
      const result = validateGroqQuery('*[_type == "property"]; drop')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('dangerous')
    })

    it('should reject queries with update operations', () => {
      const result = validateGroqQuery('*[_type == "property"]; update')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('dangerous')
    })

    it('should reject queries with insert operations', () => {
      const result = validateGroqQuery('*[_type == "property"]; insert')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('dangerous')
    })

    it('should reject queries that are too long', () => {
      const longQuery = '*[_type == "property"]' + 'x'.repeat(5000)
      const result = validateGroqQuery(longQuery)
      expect(result.valid).toBe(false)
      expect(result.error).toContain('too long')
    })

    it('should reject empty queries', () => {
      const result = validateGroqQuery('')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('cannot be empty')
    })
  })

  describe('validateMethod', () => {
    it('should accept allowed methods', () => {
      const result = validateMethod('GET', ['GET', 'POST'])
      expect(result.valid).toBe(true)
    })

    it('should reject disallowed methods', () => {
      const result = validateMethod('DELETE', ['GET', 'POST'])
      expect(result.valid).toBe(false)
      expect(result.error).toContain('not allowed')
    })

    it('should reject undefined methods', () => {
      const result = validateMethod(undefined, ['GET', 'POST'])
      expect(result.valid).toBe(false)
      expect(result.error).toContain('required')
    })
  })
})
