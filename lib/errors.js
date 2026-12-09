/**
 * Error handling utilities for API endpoints
 */

/**
 * Standard API error response format
 */
export class ApiError extends Error {
  constructor(message, statusCode = 500, details = null) {
    super(message)
    this.statusCode = statusCode
    this.details = details
    this.name = 'ApiError'
  }

  toJSON() {
    return {
      error: {
        message: this.message,
        statusCode: this.statusCode,
        ...(this.details && { details: this.details }),
      },
    }
  }
}

/**
 * Validation error (400 Bad Request)
 */
export class ValidationError extends ApiError {
  constructor(message, details = null) {
    super(message, 400, details)
    this.name = 'ValidationError'
  }
}

/**
 * Not found error (404)
 */
export class NotFoundError extends ApiError {
  constructor(message = 'Resource not found', details = null) {
    super(message, 404, details)
    this.name = 'NotFoundError'
  }
}

/**
 * Unauthorized error (401)
 */
export class UnauthorizedError extends ApiError {
  constructor(message = 'Unauthorized', details = null) {
    super(message, 401, details)
    this.name = 'UnauthorizedError'
  }
}

/**
 * Server error (500)
 */
export class ServerError extends ApiError {
  constructor(message = 'Internal server error', details = null) {
    super(message, 500, details)
    this.name = 'ServerError'
  }
}

/**
 * Sends a standardized error response
 * @param {object} res - Next.js response object
 * @param {Error|ApiError} error - The error to send
 */
export const sendErrorResponse = (res, error) => {
  if (error instanceof ApiError) {
    return res.status(error.statusCode).json(error.toJSON())
  }

  // Handle Sanity client errors
  if (error.message && error.message.includes('Sanity')) {
    return res.status(503).json({
      error: {
        message: 'Failed to fetch data from content management system',
        statusCode: 503,
        details: process.env.NODE_ENV === 'development' ? error.message : null,
      },
    })
  }

  // Generic error handling
  const statusCode = error.statusCode || 500
  const message =
    process.env.NODE_ENV === 'development'
      ? error.message
      : 'An unexpected error occurred'

  return res.status(statusCode).json({
    error: {
      message,
      statusCode,
      ...(process.env.NODE_ENV === 'development' && { details: error.stack }),
    },
  })
}

/**
 * Sends a standardized success response
 * @param {object} res - Next.js response object
 * @param {*} data - The data to send
 * @param {number} statusCode - HTTP status code (default: 200)
 */
export const sendSuccessResponse = (res, data, statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    data,
  })
}

/**
 * Wraps an async handler with error handling
 * @param {function} handler - Async request handler
 * @returns {function} Wrapped handler
 */
export const asyncHandler = (handler) => {
  return async (req, res) => {
    try {
      return await handler(req, res)
    } catch (error) {
      console.error('API Error:', error)
      return sendErrorResponse(res, error)
    }
  }
}
