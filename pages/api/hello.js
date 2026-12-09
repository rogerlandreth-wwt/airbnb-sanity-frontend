/**
 * Health check endpoint
 * GET /api/hello - Returns a simple health check response
 */

import {
  asyncHandler,
  sendSuccessResponse,
  ValidationError,
} from '../lib/errors'
import { validateMethod } from '../lib/validation'

const handler = asyncHandler(async (req, res) => {
  // Validate HTTP method
  const methodValidation = validateMethod(req.method, ['GET'])
  if (!methodValidation.valid) {
    throw new ValidationError(methodValidation.error)
  }

  return sendSuccessResponse(res, {
    message: 'API is healthy',
    timestamp: new Date().toISOString(),
  })
})

export default handler
