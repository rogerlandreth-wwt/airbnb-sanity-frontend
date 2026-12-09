# API Documentation

## Overview

This document describes the available API endpoints for the Airbnb Sanity Frontend application. All endpoints follow a standardized request/response format with comprehensive error handling and input validation.

## Response Format

### Success Response

All successful responses follow this format:

```json
{
  "success": true,
  "data": {
    // Response-specific data
  }
}
```

### Error Response

All error responses follow this format:

```json
{
  "error": {
    "message": "Human-readable error message",
    "statusCode": 400,
    "details": {
      // Optional: Additional error details (only in development)
    }
  }
}
```

## HTTP Status Codes

- **200 OK**: Request succeeded
- **400 Bad Request**: Invalid input or validation error
- **401 Unauthorized**: Authentication required or failed
- **404 Not Found**: Resource not found
- **500 Internal Server Error**: Server error
- **503 Service Unavailable**: External service (Sanity) unavailable

## Endpoints

### GET /api/hello

Health check endpoint to verify the API is running.

**Request:**
```
GET /api/hello
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "message": "API is healthy",
    "timestamp": "2024-01-15T10:30:00.000Z"
  }
}
```

**Error Examples:**

Invalid method:
```json
{
  "error": {
    "message": "Method POST not allowed. Allowed methods: GET",
    "statusCode": 400
  }
}
```

---

### GET /api/properties

Fetch properties from the content management system.

**Request:**
```
GET /api/properties
GET /api/properties?limit=50&offset=0
GET /api/properties?query=*[_type == "property" && pricePerNight < 100]
```

**Query Parameters:**

| Parameter | Type | Required | Default | Constraints | Description |
|-----------|------|----------|---------|-------------|-------------|
| `query` | string | No | - | Max 5000 chars | Custom GROQ query string |
| `limit` | integer | No | 100 | 1-1000 | Maximum number of results |
| `offset` | integer | No | 0 | 0-10000 | Number of results to skip |

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "properties": [
      {
        "_id": "abc123",
        "_createdAt": "2024-01-10T08:00:00Z",
        "slug": { "current": "cozy-apartment" },
        "title": "Cozy Apartment in Downtown",
        "mainImage": { "asset": { "_ref": "image-xyz" } },
        "pricePerNight": 120,
        "reviews": [
          {
            "_key": "review1",
            "rating": 5,
            "comment": "Great place!",
            "traveller": {
              "_id": "traveller1",
              "name": "John Doe",
              "image": { "asset": { "_ref": "image-abc" } }
            }
          }
        ]
      }
    ],
    "count": 1,
    "limit": 100,
    "offset": 0
  }
}
```

**Error Examples:**

Invalid limit parameter:
```json
{
  "error": {
    "message": "limit must be at least 1",
    "statusCode": 400
  }
}
```

Invalid offset parameter:
```json
{
  "error": {
    "message": "offset must not exceed 10000",
    "statusCode": 400
  }
}
```

Invalid GROQ query:
```json
{
  "error": {
    "message": "Query contains potentially dangerous operations",
    "statusCode": 400
  }
}
```

Query too long:
```json
{
  "error": {
    "message": "Query is too long (max 5000 characters)",
    "statusCode": 400
  }
}
```

Sanity service unavailable:
```json
{
  "error": {
    "message": "Failed to fetch data from content management system",
    "statusCode": 503
  }
}
```

---

## Error Handling

### Validation Errors

All input validation errors return a **400 Bad Request** status with a clear message indicating what went wrong:

- Missing required parameters
- Invalid parameter types
- Out-of-range values
- Malformed queries

### Server Errors

Server errors return a **500 Internal Server Error** status. In development mode, additional error details are included for debugging.

### External Service Errors

If the Sanity CMS is unavailable, a **503 Service Unavailable** status is returned with a user-friendly message.

## Usage Examples

### JavaScript/Fetch

```javascript
// Fetch all properties
const response = await fetch('/api/properties')
const { data } = await response.json()
console.log(data.properties)

// Fetch with pagination
const response = await fetch('/api/properties?limit=20&offset=0')
const { data } = await response.json()

// Fetch with custom query
const query = '*[_type == "property" && pricePerNight < 100]'
const response = await fetch(`/api/properties?query=${encodeURIComponent(query)}`)
const { data } = await response.json()

// Error handling
try {
  const response = await fetch('/api/properties?limit=5000')
  if (!response.ok) {
    const { error } = await response.json()
    console.error(`Error: ${error.message}`)
  }
} catch (err) {
  console.error('Request failed:', err)
}
```

### cURL

```bash
# Health check
curl http://localhost:3000/api/hello

# Fetch all properties
curl http://localhost:3000/api/properties

# Fetch with pagination
curl "http://localhost:3000/api/properties?limit=20&offset=0"

# Fetch with custom query
curl "http://localhost:3000/api/properties?query=*[_type%20==%20%22property%22]"
```

## Best Practices

1. **Always validate responses**: Check the `success` field and handle errors appropriately
2. **Use pagination**: For large datasets, use `limit` and `offset` to paginate results
3. **Handle errors gracefully**: Display user-friendly error messages based on the error response
4. **Cache when possible**: Cache API responses to reduce server load
5. **Use custom queries sparingly**: Only use custom GROQ queries when the default endpoint doesn't meet your needs

## Rate Limiting

Currently, there is no rate limiting implemented. This may be added in future versions.

## Authentication

Currently, all endpoints are public. Authentication may be added in future versions for protected endpoints.
