// backend/src/server.ts
import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import cardRoutes from './routes/cards';
import setRoutes from './routes/sets';
import syncRoutes from './routes/sync';
import healthRoutes from './routes/health';
import shopifyRoutes from './routes/shopify';
import { errorHandler, requestLogger } from './middleware/validateRequest';

const app: Express = express();
const PORT = process.env.PORT || 3000;

// ============ Sécurité ============
app.use(helmet());

// ============ CORS ============
app.use(cors({
  origin: true, // Autoriser toutes les origines en dev
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Key']
}));

// ============ Body Parser ============
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ limit: '10kb', extended: true }));

// ============ Logging ============
app.use(requestLogger);

// ============ Rate Limiting ============
const publicLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 30, // 30 requests per minute
  message: 'Trop de requêtes, essayez plus tard',
  standardHeaders: true,
  legacyHeaders: false,
});

const authLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 100, // 100 requests per minute for authenticated users
  skip: (req) => !req.headers.authorization,
});

app.use('/api/v1/cards', publicLimiter);
app.use('/api/v1/', authLimiter);

// ============ Routes ============
app.use('/api/v1/cards', cardRoutes);
app.use('/api/v1/sets', setRoutes);
app.use('/api/v1/sync', syncRoutes);
// Shopify App Proxy (doit être avant le 404 handler)
app.use('/apps/pokedex', shopifyRoutes);
app.use('/health', healthRoutes);

// ============ Health Check ============
app.get('/ping', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ============ 404 Handler ============
app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: {
      code: 'not_found',
      message: `La route ${req.method} ${req.path} n'existe pas`,
      timestamp: new Date().toISOString()
    }
  });
});

// ============ Error Handler (doit être dernier) ============
app.use(errorHandler);

// ============ Server Start ============
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`✅ Health check: http://localhost:${PORT}/ping`);
});

// ============ Graceful Shutdown ============
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  process.exit(0);
});

export default app;
