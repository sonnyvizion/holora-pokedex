// backend/src/routes/cards.ts
import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { cardService } from '../services/cardService';
import { pokemonTcgService } from '../services/pokemonTcgService';
import { validateRequest } from '../middleware/validateRequest';
import { asyncHandler } from '../middleware/asyncHandler';

const router = Router();

// ============ Schemas de validation ============

const searchSchema = z.object({
  q: z.string().min(1).max(100).optional(),
  set_code: z.string().max(10).optional(),
  limit: z.string().transform(Number).pipe(z.number().min(1).max(100)).default('20'),
  offset: z.string().transform(Number).pipe(z.number().min(0)).default('0'),
  sort: z.string().max(50).default('-created_at'),
});

const scanSchema = z.object({
  barcode: z.string().min(3).max(50),
});

const detailParamsSchema = z.object({
  id: z.string().min(1),
});

// ============ Type definitions ============

interface CardResponse {
  id: string;
  name: string;
  number: string;
  set_code: string;
  set_name: string;
  image_url?: string;
  rarity?: string;
  hp?: number;
  type?: string;
  current_price?: {
    usd: number;
    eur: number;
  };
  updated_at: string;
}

interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    per_page: number;
    total_pages: number;
  };
  links: {
    self: string;
    next?: string;
    previous?: string;
  };
}

// ============ Endpoints ============

/**
 * GET /api/v1/cards
 * Search et list des cartes avec pagination
 */
router.get(
  '/',
  validateRequest({ query: searchSchema }),
  asyncHandler(async (req: Request, res: Response) => {
    const { q, set_code, limit, offset, sort } = req.query as Record<string, any>;
    
    // Appel au service
    const result = await cardService.searchCards({
      query: q,
      set_code,
      limit: parseInt(limit),
      offset: parseInt(offset),
      sort,
    });

    const totalPages = Math.ceil(result.total / parseInt(limit));
    const page = Math.floor(parseInt(offset) / parseInt(limit)) + 1;

    // Build links
    const baseUrl = `${req.protocol}://${req.get('host')}/api/v1/cards`;
    const params = new URLSearchParams({
      q: q || '',
      set_code: set_code || '',
      limit,
      offset: String(parseInt(offset) + parseInt(limit)),
    });

    const links: any = {
      self: `${baseUrl}?${new URLSearchParams({
        q: q || '',
        set_code: set_code || '',
        limit,
        offset,
      }).toString()}`,
    };

    if (page < totalPages) {
      links.next = `${baseUrl}?${params.toString()}`;
    }

    if (page > 1) {
      const prevOffset = Math.max(0, parseInt(offset) - parseInt(limit));
      links.previous = `${baseUrl}?${new URLSearchParams({
        q: q || '',
        set_code: set_code || '',
        limit,
        offset: String(prevOffset),
      }).toString()}`;
    }

    res.status(200).json({
      data: result.cards,
      meta: {
        total: result.total,
        page,
        per_page: parseInt(limit),
        total_pages: totalPages,
      },
      links,
    });
  })
);

/**
 * GET /api/v1/cards/:id
 * Détails complètes d'une carte
 */
router.get(
  '/:id',
  validateRequest({ params: detailParamsSchema }),
  asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    const card = await cardService.getCardById(id);

    if (!card) {
      return res.status(404).json({
        error: {
          code: 'card_not_found',
          message: `Carte '${id}' non trouvée`,
          timestamp: new Date().toISOString(),
        },
      });
    }

    res.status(200).json({
      data: card,
    });
  })
);

/**
 * POST /api/v1/cards/scan
 * Scanner une carte via QR code ou barcode
 */
router.post(
  '/scan',
  validateRequest({ body: scanSchema }),
  asyncHandler(async (req: Request, res: Response) => {
    const { barcode } = req.body;

    // Parser le barcode (format: "sv04-001" ou "sv04001")
    const cardId = barcode.includes('-') ? barcode : barcode.slice(0, -3) + '-' + barcode.slice(-3);

    const card = await cardService.getCardById(cardId);

    if (!card) {
      return res.status(404).json({
        error: {
          code: 'card_not_found',
          message: `Carte '${barcode}' non reconnue`,
          timestamp: new Date().toISOString(),
        },
      });
    }

    // Log du scan
    await cardService.logScan(cardId, req.ip || 'unknown');

    res.status(200).json({
      data: card,
      meta: {
        scanned_at: new Date().toISOString(),
      },
    });
  })
);

/**
 * POST /api/v1/cards/search-by-name
 * Recherche avancée par nom (fulltext search)
 */
router.post(
  '/search-by-name',
  validateRequest({
    body: z.object({
      name: z.string().min(2).max(100),
      limit: z.number().min(1).max(50).default(10),
    }),
  }),
  asyncHandler(async (req: Request, res: Response) => {
    const { name, limit } = req.body;

    const results = await cardService.searchByName(name, limit);

    res.status(200).json({
      data: results,
      meta: {
        count: results.length,
      },
    });
  })
);

/**
 * POST /api/v1/cards/:id/refresh
 * Force le rechargement des données depuis TCGdex (vide le cache)
 */
router.post(
  '/:id/refresh',
  validateRequest({ params: detailParamsSchema }),
  asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    pokemonTcgService.clearCardCache(id);
    const card = await pokemonTcgService.getCardById(id);
    if (!card) {
      return res.status(404).json({
        error: { code: 'card_not_found', message: `Carte '${id}' non trouvée` },
      });
    }
    res.status(200).json({ data: card });
  })
);

/**
 * GET /api/v1/cards/:id/price-history
 * Historique des prix d'une carte
 */
router.get(
  '/:id/price-history',
  validateRequest({ params: detailParamsSchema }),
  asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { days = '30' } = req.query;

    const history = await cardService.getPriceHistory(
      id,
      parseInt(days as string)
    );

    if (!history) {
      return res.status(404).json({
        error: {
          code: 'card_not_found',
          message: `Carte '${id}' non trouvée`,
        },
      });
    }

    res.status(200).json({
      data: history,
      meta: {
        card_id: id,
        days: parseInt(days as string),
      },
    });
  })
);

/**
 * GET /api/v1/cards/sets
 * Liste tous les sets disponibles
 */
router.get(
  '/sets/list',
  asyncHandler(async (req: Request, res: Response) => {
    const sets = await cardService.getAllSets();

    res.status(200).json({
      data: sets,
      meta: {
        total: sets.length,
      },
    });
  })
);

export default router;
