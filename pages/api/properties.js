/**
 * API endpoint for fetching properties
 * GET /api/properties - Fetch all properties or filter by query
 * 
 * Query parameters:
 * - query: GROQ query string (optional, defaults to fetching all properties)
 * - limit: Maximum number of results (optional, default: 100, max: 1000)
 * - offset: Number of results to skip (optional, default: 0)
 */

import { sanityClient } from '../../sanity'
import {
  validateMethod,
  validateInteger,
  validateGroqQuery,
} from '../../lib/validation'
import {
  asyncHandler,
  sendSuccessResponse,
  sendErrorResponse,
  ValidationError,
  ServerError,
} from '../../lib/errors'

const handler = asyncHandler(async (req, res) => {
  // Validate HTTP method
  const methodValidation = validateMethod(req.method, ['GET'])
  if (!methodValidation.valid) {
    throw new ValidationError(methodValidation.error)
  }

  const { query, limit, offset } = req.query

  // Validate limit parameter
  let limitValue = 100
  if (limit !== undefined) {
    const limitValidation = validateInteger(limit, 'limit', 1, 1000)
    if (!limitValidation.valid) {
      throw new ValidationError(limitValidation.error)
    }
    limitValue = limitValidation.value
  }

  // Validate offset parameter
  let offsetValue = 0
  if (offset !== undefined) {
    const offsetValidation = validateInteger(offset, 'offset', 0, 10000)
    if (!offsetValidation.valid) {
      throw new ValidationError(offsetValidation.error)
    }
    offsetValue = offsetValidation.value
  }

  // Build the GROQ query
  let groqQuery

  if (query) {
    // Validate custom query
    const queryValidation = validateGroqQuery(query)
    if (!queryValidation.valid) {
      throw new ValidationError(queryValidation.error)
    }
    groqQuery = query
  } else {
    // Default query: fetch all properties with essential fields
    groqQuery = `*[_type == "property"] | order(_createdAt desc) [${offsetValue}...${offsetValue + limitValue}] {
      _id,
      _createdAt,
      slug,
      title,
      mainImage,
      pricePerNight,
      reviews[] {
        _key,
        rating,
        comment,
        traveller->{ _id, name, image }
      }
    }`
  }

  try {
    // Fetch data from Sanity
    const properties = await sanityClient.fetch(groqQuery)

    // Validate response
    if (!Array.isArray(properties) && query) {
      // If custom query was provided, it might return a single object
      return sendSuccessResponse(res, properties)
    }

    if (!Array.isArray(properties)) {
      throw new ServerError(
        'Unexpected response format from content management system'
      )
    }

    // Return successful response
    return sendSuccessResponse(res, {
      properties,
      count: properties.length,
      limit: limitValue,
      offset: offsetValue,
    })
  } catch (error) {
    // Handle Sanity-specific errors
    if (error.message && error.message.includes('GROQ')) {
      throw new ValidationError('Invalid GROQ query syntax', {
        originalError: process.env.NODE_ENV === 'development' ? error.message : null,
      })
    }

    if (error.statusCode === 401 || error.statusCode === 403) {
      throw new ServerError(
        'Authentication failed with content management system',
        {
          originalError:
            process.env.NODE_ENV === 'development' ? error.message : null,
        }
      )
    }

    // Re-throw to be caught by asyncHandler
    throw error
  }
})

export default handler
