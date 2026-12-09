# API Utilities Library

This directory contains reusable utilities for API endpoint development, including validation, error handling, and response formatting.

## Files

### `validation.js`

Input validation utilities for API endpoints.

**Exported Functions:**

- `validateString(value, fieldName)` - Validates non-empty strings
- `validateInteger(value, fieldName, min, max)` - Validates integers within a range
- `validateEnum(value, allowedValues, fieldName)` - Validates enum values
- `validateGroqQuery(value)` - Validates GROQ query strings with security checks
- `validateMethod(method, allowedMethods)` - Validates HTTP methods

**Example Usage:**

```javascript
import { validateInteger, validateString } from '../lib/validation'

const limitValidation = validateInteger(limit, 'limit', 1, 1000)
if (!limitValidation.valid) {
  throw new ValidationError(limitValidation.error)
}

const queryValidation = validateString(query, 'search query')
if (!queryValidation.valid) {
  throw new ValidationError(queryValidation.error)
}
```

### `errors.js`

Error handling and response formatting utilities.

**Exported Classes:**

- `ApiError` - Base error class for API errors
- `ValidationError` - 400 Bad Request errors
- `NotFoundError` - 404 Not Found errors
- `UnauthorizedError` - 401 Unauthorized errors
- `ServerError` - 500 Internal Server Error

**Exported Functions:**

- `sendErrorResponse(res, error)` - Sends standardized error response
- `sendSuccessResponse(res, data, statusCode)` - Sends standardized success response
- `asyncHandler(handler)` - Wraps async handlers with error catching

**Example Usage:**

```javascript
import {
  asyncHandler,
  sendSuccessResponse,
  ValidationError,
} from '../lib/errors'

const handler = asyncHandler(async (req, res) => {
  if (!req.query.id) {
    throw new ValidationError('ID parameter is required')
  }

  const data = await fetchData(req.query.id)
  return sendSuccessResponse(res, data)
})

export default handler
```

## Response Format

### Success Response

```json
{
  "success": true,
  "data": {
    // Response-specific data
  }
}
```

### Error Response

```json
{
  "error": {
    "message": "Human-readable error message",
    "statusCode": 400,
    "details": {
      // Optional: Additional details (development only)
    }
  }
}
```

## Best Practices

1. **Always use `asyncHandler`** to wrap async endpoint handlers for automatic error catching
2. **Validate early** - Validate all inputs at the beginning of your handler
3. **Use specific error types** - Use `ValidationError`, `NotFoundError`, etc. instead of generic errors
4. **Provide context** - Include relevant details in error messages to help debugging
5. **Don't expose sensitive data** - Error details are only shown in development mode

## Creating a New Endpoint

Here's a template for creating a new API endpoint with proper validation and error handling:

```javascript
import { asyncHandler, sendSuccessResponse, ValidationError } from '../lib/errors'
import { validateString, validateInteger } from '../lib/validation'

const handler = asyncHandler(async (req, res) => {
  // 1. Validate HTTP method
  if (req.method !== 'GET') {
    throw new ValidationError('Only GET requests are allowed')
  }

  // 2. Validate query parameters
  const { search, limit } = req.query

  if (!search) {
    throw new ValidationError('search parameter is required')
  }

  const searchValidation = validateString(search, 'search')
  if (!searchValidation.valid) {
    throw new ValidationError(searchValidation.error)
  }

  let limitValue = 10
  if (limit) {
    const limitValidation = validateInteger(limit, 'limit', 1, 100)
    if (!limitValidation.valid) {
      throw new ValidationError(limitValidation.error)
    }
    limitValue = limitValidation.value
  }

  // 3. Fetch data
  const results = await fetchData(search, limitValue)

  // 4. Return success response
  return sendSuccessResponse(res, { results })
})

export default handler
```

## Testing

Run tests with:

```bash
npm test -- lib/validation.test.js
```

Tests cover:
- Valid inputs
- Invalid inputs
- Edge cases
- Error messages
