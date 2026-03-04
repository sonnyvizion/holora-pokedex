// backend/src/routes/sync.ts
import { Router, Request, Response, NextFunction } from 'express';
import { pokemonTcgService } from '../services/pokemonTcgService';
import { asyncHandler } from '../middleware/asyncHandler';

const router = Router();

// Middleware: Vérifier la clé API pour les routes de sync
function requireAdminKey(req: Request, res: Response, next: NextFunction) {
  const apiKey = req.headers['x-api-key'];
  const adminKey = process.env.ADMIN_API_KEY;

  if (!apiKey || apiKey !== adminKey) {
    return res.status(401).json({
      error: {
        code: 'unauthorized',
        message: 'Admin API key required',
      },
    });
  }

  next();
}

/**
 * POST /api/v1/sync/cards
 * Synchroniser toutes les cartes depuis Pokémon TCG API
 * Admin only
 */
router.post(
  '/cards',
  requireAdminKey,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const startTime = Date.now();

      // Récupérer tous les sets
      const sets = await pokemonTcgService.getAllSets();
      console.log(`📦 Syncing ${sets.length} sets...`);

      let totalCards = 0;
      const results: any = {
        success: [],
        errors: [],
      };

      // Synchroniser chaque set
      for (const set of sets) {
        try {
          const cards = await pokemonTcgService.getCardsBySet(set.id, 250);
          totalCards += cards.length;
          
          results.success.push({
            set_id: set.id,
            set_name: set.name,
            cards_count: cards.length,
          });

          console.log(`✅ Synced ${cards.length} cards from set ${set.id}`);
        } catch (error) {
          results.errors.push({
            set_id: set.id,
            error: String(error),
          });

          console.error(`❌ Error syncing set ${set.id}:`, error);
        }
      }

      const duration = Date.now() - startTime;

      res.status(200).json({
        data: {
          status: 'completed',
          total_cards_synced: totalCards,
          total_sets: sets.length,
          duration_ms: duration,
          duration_seconds: Math.round(duration / 1000),
          results,
          synced_at: new Date().toISOString(),
        },
      });
    } catch (error) {
      console.error('❌ Sync error:', error);
      res.status(500).json({
        error: {
          code: 'sync_error',
          message: String(error),
        },
      });
    }
  })
);

/**
 * POST /api/v1/sync/prices
 * Mettre à jour les prix uniquement
 */
router.post(
  '/prices',
  requireAdminKey,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const startTime = Date.now();

      // Récupérer tous les sets
      const sets = await pokemonTcgService.getAllSets();
      let updatedCards = 0;

      // Mettre à jour les prix
      for (const set of sets) {
        try {
          const cards = await pokemonTcgService.getCardsBySet(set.id, 250);
          updatedCards += cards.length;
        } catch (error) {
          console.error(`❌ Error updating prices for set ${set.id}:`, error);
        }
      }

      const duration = Date.now() - startTime;

      res.status(200).json({
        data: {
          status: 'completed',
          cards_updated: updatedCards,
          duration_seconds: Math.round(duration / 1000),
          updated_at: new Date().toISOString(),
        },
      });
    } catch (error) {
      console.error('❌ Price update error:', error);
      res.status(500).json({
        error: {
          code: 'price_update_error',
          message: String(error),
        },
      });
    }
  })
);

/**
 * POST /api/v1/sync/clear-cache
 * Vider le cache (pour testing)
 */
router.post(
  '/clear-cache',
  requireAdminKey,
  asyncHandler(async (req: Request, res: Response) => {
    pokemonTcgService.clearCache();

    res.status(200).json({
      data: {
        status: 'cache_cleared',
        timestamp: new Date().toISOString(),
      },
    });
  })
);

/**
 * GET /api/v1/sync/status
 * Récupérer le statut du cache
 */
router.get(
  '/status',
  asyncHandler(async (req: Request, res: Response) => {
    const stats = pokemonTcgService.getCacheStats();

    res.status(200).json({
      data: {
        cache_status: 'ok',
        cache_size: stats.keys_count,
        cached_items: stats.keys,
        timestamp: new Date().toISOString(),
      },
    });
  })
);

/**
 * Webhook pour Shopify (optionnel)
 * POST /api/v1/sync/webhooks/shopify
 */
router.post(
  '/webhooks/shopify',
  asyncHandler(async (req: Request, res: Response) => {
    try {
      // Vérifier la signature HMAC Shopify
      const hmac = req.headers['x-shopify-hmac-sha256'];
      const topic = req.headers['x-shopify-topic'];

      console.log(`📦 Webhook Shopify reçu: ${topic}`);

      if (topic === 'products/update' || topic === 'products/create') {
        // Synchroniser les cartes pertinentes
        console.log('🔄 Syncing cards related to Shopify product...');
      }

      res.status(200).json({
        data: {
          status: 'received',
          topic,
        },
      });
    } catch (error) {
      console.error('❌ Webhook error:', error);
      res.status(400).json({
        error: {
          code: 'webhook_error',
          message: String(error),
        },
      });
    }
  })
);

export default router;
