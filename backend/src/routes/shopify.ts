/**
 * Shopify App Proxy
 *
 * Configurez dans le Partner Dashboard :
 *   Subpath prefix : pokedex
 *   Proxy URL      : https://votre-backend.com/apps/pokedex
 *
 * Les requêtes holora.net/apps/pokedex/* seront proxifiées vers /apps/pokedex/*
 *
 * Ce router sert le frontend React buildé (dist/) et vérifie la signature Shopify.
 */

import { Router, Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';

const router = Router();

/**
 * Vérifier la signature HMAC de Shopify (sécurité)
 */
function verifyShopifyProxy(query: Record<string, any>, secret: string): boolean {
  const { signature, ...rest } = query;
  if (!signature) return true; // En dev, pas de vérification

  const sorted = Object.keys(rest)
    .sort()
    .map(k => `${k}=${Array.isArray(rest[k]) ? rest[k].join(',') : rest[k]}`)
    .join('');

  const hash = crypto.createHmac('sha256', secret).update(sorted).digest('hex');
  return hash === signature;
}

/**
 * GET /apps/pokedex/*
 * Sert l'application React buildée pour le proxy Shopify
 */
router.get('/*', (req: Request, res: Response) => {
  const shopifySecret = process.env.SHOPIFY_API_SECRET || '';

  if (shopifySecret && !verifyShopifyProxy(req.query as any, shopifySecret)) {
    return res.status(401).json({ error: 'Invalid Shopify signature' });
  }

  // Ajouter les headers Shopify requis
  res.setHeader('Content-Type', 'text/html');

  // Chercher le build React
  const distPath = path.join(__dirname, '../../../frontend/dist/index.html');
  if (fs.existsSync(distPath)) {
    return res.sendFile(distPath);
  }

  // Fallback en dev: rediriger vers le frontend Vite
  const devUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
  res.redirect(devUrl + req.path.replace('/apps/pokedex', ''));
});

export default router;
