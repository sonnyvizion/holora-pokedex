// backend/src/middleware/index.ts
import { Request, Response, NextFunction } from 'express';
import { z, ZodSchema } from 'zod';

// ============ Validation Middleware ============
export interface ValidateRequestOptions {
  body?: ZodSchema;
  query?: ZodSchema;
  params?: ZodSchema;
}

export function validateRequest(schemas: ValidateRequestOptions) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      // Valider le body
      if (schemas.body && req.body) {
        const parsed = schemas.body.safeParse(req.body);
        if (!parsed.success) {
          return res.status(422).json({
            error: {
              code: 'validation_error',
              message: 'Validation échouée',
              details: parsed.error.errors.map(err => ({
                field: err.path.join('.'),
                message: err.message,
                code: err.code,
              })),
            },
          });
        }
        req.body = parsed.data;
      }

      // Valider la query
      if (schemas.query && req.query) {
        const parsed = schemas.query.safeParse(req.query);
        if (!parsed.success) {
          return res.status(422).json({
            error: {
              code: 'validation_error',
              message: 'Paramètres invalides',
              details: parsed.error.errors.map(err => ({
                field: err.path.join('.'),
                message: err.message,
                code: err.code,
              })),
            },
          });
        }
        req.query = parsed.data as any;
      }

      // Valider les params
      if (schemas.params && req.params) {
        const parsed = schemas.params.safeParse(req.params);
        if (!parsed.success) {
          return res.status(422).json({
            error: {
              code: 'validation_error',
              message: 'Paramètres de route invalides',
              details: parsed.error.errors.map(err => ({
                field: err.path.join('.'),
                message: err.message,
                code: err.code,
              })),
            },
          });
        }
        req.params = parsed.data as any;
      }

      next();
    } catch (error) {
      return res.status(400).json({
        error: {
          code: 'validation_error',
          message: 'Erreur de validation',
        },
      });
    }
  };
}

// ============ Async Handler (Wrapper pour les try-catch) ============
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

// ============ Error Handler (Global) ============
export function errorHandler(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) {
  console.error('❌ Unhandled error:', err);

  // Erreur Zod
  if (err instanceof z.ZodError) {
    return res.status(422).json({
      error: {
        code: 'validation_error',
        message: 'Validation échouée',
        details: err.errors.map(e => ({
          field: e.path.join('.'),
          message: e.message,
          code: e.code,
        })),
      },
    });
  }

  // Erreur HTTP
  if (err.status) {
    return res.status(err.status).json({
      error: {
        code: err.code || 'error',
        message: err.message,
      },
    });
  }

  // Erreur par défaut
  res.status(500).json({
    error: {
      code: 'internal_error',
      message: 'Erreur interne du serveur',
      timestamp: new Date().toISOString(),
    },
  });
}

// ============ Request Logger ============
export function requestLogger(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const start = Date.now();

  // Écouter la fin de la réponse
  res.on('finish', () => {
    const duration = Date.now() - start;
    const method = req.method;
    const path = req.path;
    const statusCode = res.statusCode;

    const statusColor =
      statusCode >= 500 ? '🔴' :
      statusCode >= 400 ? '🟡' :
      statusCode >= 300 ? '🔵' :
      '🟢';

    console.log(
      `${statusColor} ${method} ${path} - ${statusCode} (${duration}ms)`
    );
  });

  next();
}

// ============ Auth Middleware (optionnel) ============
export function requireApiKey(req: Request, res: Response, next: NextFunction) {
  const apiKey = req.headers['x-api-key'];
  const validKey = process.env.API_KEY;

  if (!apiKey || apiKey !== validKey) {
    return res.status(401).json({
      error: {
        code: 'unauthorized',
        message: 'API key invalide ou manquante',
      },
    });
  }

  next();
}

// ============ CORS Error Handler ============
export function corsErrorHandler(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (err.message === 'Not allowed by CORS') {
    return res.status(403).json({
      error: {
        code: 'forbidden',
        message: 'CORS policy violation',
      },
    });
  }
  next(err);
}
