import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { pokemonTcgService } from '../services/pokemonTcgService';
import { validateRequest } from '../middleware/validateRequest';
import { asyncHandler } from '../middleware/asyncHandler';

const router = Router();

const idSchema = z.object({ id: z.string().min(1).max(30) });

/**
 * GET /api/v1/sets
 * Liste tous les sets
 */
router.get(
  '/',
  asyncHandler(async (req: Request, res: Response) => {
    const sets = await pokemonTcgService.getAllSets();
    res.json({ data: sets, meta: { total: sets.length } });
  })
);

/**
 * GET /api/v1/sets/:id
 * Détails d'un set
 */
router.get(
  '/:id',
  validateRequest({ params: idSchema }),
  asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const setDetail = await pokemonTcgService.getSetById(id);
    if (!setDetail) {
      return res.status(404).json({ error: { code: 'set_not_found', message: `Set '${id}' non trouvé` } });
    }
    res.json({ data: setDetail });
  })
);

/**
 * GET /api/v1/sets/:id/cards
 * Toutes les cartes d'un set
 */
router.get(
  '/:id/cards',
  validateRequest({ params: idSchema }),
  asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const cards = await pokemonTcgService.getCardsBySet(id, 250);
    res.json({ data: cards, meta: { total: cards.length, set_id: id } });
  })
);

export default router;
