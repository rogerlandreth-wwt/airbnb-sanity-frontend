# API Validation and Error Handling Improvements

## Summary

This update significantly improves input validation and error messages across the API endpoints. The implementation provides:

1. **Comprehensive Input Validation** - Validates all query parameters with clear, actionable error messages
2. **Standardized Error Responses** - Consistent error format across all endpoints
3. **Security Checks** - Prevents potentially dangerous GROQ queries
4. **Better Developer Experience** - Clear documentation and reusable utilities
5. **Production-Ready Error Handling** - Sensitive details hidden in production, visible in development

## What Changed

### New Files Created

#### 1. `lib/validation.js`
Reusable validation functions for API inputs:
- `validateString()` - Validates non-empty strings
- `validateInteger()` - Validates integers with min/max bounds
- `validateEnum()` - Validates enum values
- `validateGroqQuery()` - Validates GROQ queries with security checks
- `validateMethod()` - Validates HTTP methods

#### 2. `lib/errors.js`
Error handling utilities with standardized responses:
- `ApiError` - Base error class
- `ValidationError` - 400 Bad Request
- `NotFoundError` - 404 Not Found
- `UnauthorizedError` - 401 Unauthorized
- `ServerError` - 500 Internal Server Error
- `asyncHandler()` - Wraps handlers with automatic error catching
- `sendSuccessResponse()` - Standardized success responses
- `sendErrorResponse()` - Standardized error responses

#### 3. `pages/api/properties.js`
Improved properties endpoint with:
- Full input validation for `query`, `limit`, and `offset` parameters
- Secure GROQ query handling
- Pagination support
- Detailed error messages for each validation failure
- Proper error handling for Sanity client failures

#### 4. `lib/validation.test.js`
Comprehensive unit tests covering:
- Valid inputs
- Invalid inputs
- Edge cases
- Error message validation

#### 5. `lib/README.md`
Developer documentation for the utilities library

#### 6. `API_DOCUMENTATION.md`
Complete API documentation including:
- Response format specifications
- HTTP status codes
- Endpoint descriptions with examples
- Error handling guide
- Usage examples in JavaScript and cURL
- Best practices

### Updated Files

#### `pages/api/hello.js`
Improved health check endpoint with:
- Proper HTTP method validation
- Standardized response format
- Timestamp in response

## Key Features

### Input Validation

All endpoints now validate:
- **HTTP Method** - Only allowed methods are accepted
- **Query Parameters** - Type checking, range validation, length limits
- **GROQ Queries** - Security checks for dangerous operations, length limits

### Error Messages

Clear, actionable error messages:
```
❌ "limit must be at least 1"
❌ "offset must not exceed 10000"
❌ "Query is too long (max 5000 characters)"
❌ "Query contains potentially dangerous operations"
```

### Security

- Prevents SQL injection-like attacks on GROQ queries
- Validates query length to prevent DoS
- Checks for dangerous operations (delete, drop, update, insert)
- Hides sensitive error details in production

### Response Format

**Success:**
```json
{
  "success": true,
  "data": { /* response data */ }
}
```

**Error:**
```json
{
  "error": {
    "message": "Human-readable error message",
    "statusCode": 400,
    "details": { /* development only */ }
  }
}
```

## Usage Examples

### Fetch Properties with Validation

```javascript
// Valid request
const response = await fetch('/api/properties?limit=20&offset=0')
const { data } = await response.json()

// Invalid request - caught by validation
const response = await fetch('/api/properties?limit=5000')
const { error } = await response.json()
// error.message: "limit must not exceed 1000"
```

### Custom GROQ Query

```javascript
const query = '*[_type == "property" && pricePerNight < 100]'
const response = await fetch(`/api/properties?query=${encodeURIComponent(query)}`)
const { data } = await response.json()
```

### Error Handling

```javascript
try {
  const response = await fetch('/api/properties?limit=abc')
  if (!response.ok) {
    const { error } = await response.json()
    console.error(`Validation Error: ${error.message}`)
  }
} catch (err) {
  console.error('Request failed:', err)
}
```

## Testing

Run validation tests:
```bash
npm test -- lib/validation.test.js
```

Test coverage includes:
- String validation (required, type, empty)
- Integer validation (type, range)
- Enum validation
- GROQ query validation (security, length)
- HTTP method validation

## Migration Guide

### For Existing Code

If you're using the old API endpoints, update your code:

**Before:**
```javascript
const response = await fetch('/api/hello')
const data = await response.json()
console.log(data.name) // "John Doe"
```

**After:**
```javascript
const response = await fetch('/api/hello')
const { data } = await response.json()
console.log(data.message) // "API is healthy"
```

### For New Endpoints

Use the provided utilities when creating new endpoints:

```javascript
import { asyncHandler, sendSuccessResponse, ValidationError } from '../lib/errors'
import { validateString } from '../lib/validation'

const handler = asyncHandler(async (req, res) => {
  const { name } = req.query
  
  const validation = validateString(name, 'name')
  if (!validation.valid) {
    throw new ValidationError(validation.error)
  }
  
  return sendSuccessResponse(res, { greeting: `Hello, ${name}!` })
})

export default handler
```

## Benefits

✅ **Better Error Messages** - Users know exactly what went wrong  
✅ **Security** - Prevents malicious queries and attacks  
✅ **Consistency** - All endpoints follow the same pattern  
✅ **Maintainability** - Reusable utilities reduce code duplication  
✅ **Developer Experience** - Clear documentation and examples  
✅ **Production Ready** - Proper error handling and logging  
✅ **Testability** - Comprehensive test coverage  

## Next Steps

1. Review the API documentation in `API_DOCUMENTATION.md`
2. Check the utilities in `lib/README.md`
3. Run tests to verify everything works
4. Update any client code to handle the new response format
5. Consider adding rate limiting in future versions
