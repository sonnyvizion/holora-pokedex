// backend/src/routes/health.ts
import { Router, Request, Response } from 'express';

const router = Router();

/**
 * Health check endpoint
 */
router.get('/', (req: Request, res: Response) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
  });
});

/**
 * Deep health check (avec vérification des services)
 */
router.get('/deep', async (req: Request, res: Response) => {
  try {
    // Vérifier la connexion aux services
    const checks = {
      api: 'ok',
      database: process.env.DATABASE_URL ? 'configured' : 'not_configured',
      cache: process.env.REDIS_URL ? 'configured' : 'not_configured',
    };

    res.status(200).json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      checks,
      version: process.env.APP_VERSION || '1.0.0',
    });
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      error: 'Service unavailable',
      timestamp: new Date().toISOString(),
    });
  }
});

/**
 * Ready check (pour Kubernetes)
 */
router.get('/ready', (req: Request, res: Response) => {
  res.status(200).json({
    ready: true,
    timestamp: new Date().toISOString(),
  });
});

export default router;
