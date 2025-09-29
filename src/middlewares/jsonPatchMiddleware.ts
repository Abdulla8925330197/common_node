import { Request, Response, NextFunction } from 'express';
import { HttpStatusCode } from 'axios';

/**
 * Middleware to ensure JSON Patch requests have the correct content type
 */
export const jsonPatchMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const contentType = req.get('Content-Type');
  
  if (!contentType || !contentType.includes('application/json-patch+json')) {
    return res.status(HttpStatusCode.UnsupportedMediaType).json({
      error: 'Content-Type must be application/json-patch+json for PATCH requests',
    });
  }
  
  // Ensure body is an array
  if (!Array.isArray(req.body)) {
    return res.status(HttpStatusCode.BadRequest).json({
      error: 'Request body must be an array of JSON Patch operations',
    });
  }
  
  next();
};

export default jsonPatchMiddleware;