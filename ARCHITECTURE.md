# 🎴 Pokémon Card Price Tracker - Architecture Complète

## 📋 Vue d'ensemble

App permettant aux clients de Shopify (Holora) de vérifier les prix des cartes Pokémon en temps réel, avec scanning par QR/code et synchronisation automatique des prix.

### Fonctionnalités principales
- 🔍 Search par numéro de set/carte ou nom
- 📱 Scanning QR/barcode depuis smartphone
- 💰 Affichage prix temps réel (mise à jour auto)
- 🔗 Intégration native Shopify
- 📊 Cache des prix (performance optimale)
- 🌐 API REST robuste et documentée

---

## 🏗️ Architecture technique

### Frontend (React + TypeScript)
```
src/
├── components/
│   ├── Scanner.tsx          # Composant QR/barcode scanner
│   ├── SearchBar.tsx        # Recherche par texte
│   ├── CardPrice.tsx        # Affichage prix
│   ├── PriceChart.tsx       # Historique prix
│   └── LoadingSpinner.tsx
├── pages/
│   ├── Home.tsx             # Page principale
│   ├── CardDetail.tsx       # Détails d'une carte
│   └── History.tsx          # Historique des scans
├── services/
│   └── api.ts               # Appels backend
├── hooks/
│   └── useCardPrice.ts      # Hook custom
└── App.tsx
```

### Backend (Node.js + Express)
```
src/
├── routes/
│   ├── cards.ts            # GET /api/v1/cards
│   ├── sync.ts             # POST /api/v1/sync (cron job)
│   └── shopify.ts          # Webhooks Shopify
├── services/
│   ├── pokemonTcgService.ts   # Appels API TCG
│   ├── cacheService.ts        # Redis cache
│   └── priceService.ts        # Logique prix
├── models/
│   ├── Card.ts
│   └── Price.ts
├── middleware/
│   ├── auth.ts
│   └── rateLimit.ts
├── config/
│   └── database.ts
└── server.ts
```

### Base de données (PostgreSQL/Supabase)
```sql
-- Tables
- cards (id, number, name, set_code, image_url, ...)
- prices (id, card_id, vendor, price, currency, updated_at)
- price_history (id, card_id, price, date)
- sync_logs (id, vendor, status, timestamp)
```

---

## 🔌 Intégration Shopify

### Option 1: Embedded App (Recommandé)
- Widget intégré dans la product page
- Sync automatique avec l'inventaire Shopify
- Webhooks pour les changements de produits

### Option 2: App Standalone
- App Shopify complète avec admin interface
- Gestion des cartes et des vendeurs
- Dashboard de synchronisation

### Endpoints Shopify
```
POST /api/v1/webhooks/shopify/product-update
POST /api/v1/webhooks/shopify/inventory-sync
```

---

## 🔄 Synchronisation des prix

### Stratégie
1. **Pokémon TCG API** (gratuite, complète)
   - Appel toutes les 6 heures
   - Cache local 24h
   - Fallback aux anciennes données

2. **TCGPlayer API** (optionnel, payant)
   - Pricing en temps réel
   - Comparaison avec TCG
   - Plus précis mais limité

### Cron Job
```
- 04:00 AM: Sync Pokémon TCG API
- 10:00 AM: Sync Pokémon TCG API
- 16:00 PM: Sync Pokémon TCG API
- 22:00 PM: Sync Pokémon TCG API
```

---

## 🔐 Sécurité

### Authentification
- Public: Endpoints de search/prix (rate limited)
- Shopify: Validation HMAC webhook
- Admin: API key + JWT token

### Rate Limiting
```
- Endpoints publics: 30 req/min par IP
- Endpoints auth: 100 req/min par user
- Webhooks Shopify: 1000 req/min
```

### CORS
```
- Frontend: localhost:3000, votre-domaine.com
- Shopify: myshopify.com
```

---

## 📱 Fonctionnement Scanner

### QR Code Format
```
https://api.example.com/card?set=sv04&number=001
ou
sv04-001
```

### Barcode Recognition
- Format: ISBN-style barcode
- Mapping vers set + numéro de carte
- Fallback: recherche par numéro complet

---

## 🚀 Déploiement

### Frontend (Vercel)
```bash
vercel deploy --prod
```

### Backend (Railway/Render)
```bash
# Railway
railway deploy

# Render
git push heroku main
```

### Base de données (Supabase)
- Managed PostgreSQL
- Auto backups
- Free tier: 500MB storage

---

## 📊 API REST

### Endpoints principaux

#### 1. Search cartes
```
GET /api/v1/cards?q=charizard&limit=10&offset=0

Response:
{
  "data": [
    {
      "id": "sv04-001",
      "name": "Charizard ex",
      "set": "Scarlet & Violet",
      "set_code": "sv04",
      "number": "001",
      "image_url": "...",
      "current_price": { "usd": 25.99, "eur": 23.99 }
    }
  ],
  "meta": {
    "total": 1,
    "page": 1,
    "per_page": 10,
    "total_pages": 1
  }
}
```

#### 2. Détail carte
```
GET /api/v1/cards/:id

Response:
{
  "data": {
    "id": "sv04-001",
    "name": "Charizard ex",
    "set": "Scarlet & Violet",
    "number": "001",
    "rarity": "♦♦♦",
    "hp": 270,
    "type": "fire",
    "image_url": "...",
    "prices": {
      "current": { "usd": 25.99, "eur": 23.99 },
      "history": [
        { "date": "2025-03-04", "price": 26.50 },
        { "date": "2025-03-03", "price": 25.99 }
      ]
    }
  }
}
```

#### 3. Scanner QR
```
POST /api/v1/cards/scan

Body: { "barcode": "sv04-001" }

Response: (même que détail carte)
```

#### 4. Sync (admin only)
```
POST /api/v1/sync

Headers: { "X-API-Key": "sk_..." }

Response:
{
  "data": {
    "status": "syncing",
    "cards_updated": 500,
    "next_sync": "2025-03-04T10:00:00Z"
  }
}
```

---

## 🧪 Testing

### Frontend
```bash
npm run test          # Jest + React Testing Library
npm run test:e2e      # Cypress
```

### Backend
```bash
npm run test          # Jest
npm run test:coverage # Coverage report
```

---

## 📦 Dépendances principales

### Backend
- `express`: Framework HTTP
- `postgres`: Base de données
- `redis`: Cache
- `zod`: Validation
- `cors`: Cross-origin requests
- `node-schedule`: Cron jobs

### Frontend
- `react`: UI
- `typescript`: Type safety
- `tailwindcss`: Styling
- `axios`: HTTP client
- `html5-qrcode`: QR/barcode scanning
- `recharts`: Graphiques prix

---

## 🔧 Variables d'environnement

### Backend (.env)
```
NODE_ENV=production
PORT=3000
DATABASE_URL=postgresql://...
REDIS_URL=redis://...
SHOPIFY_API_KEY=...
SHOPIFY_API_SECRET=...
POKEMON_TCG_API_KEY=... # optionnel
TCGPLAYER_API_KEY=...   # optionnel
CORS_ORIGIN=https://votre-domaine.com
```

### Frontend (.env)
```
REACT_APP_API_URL=https://api.votre-domaine.com
REACT_APP_ENV=production
```

---

## 📈 Roadmap

### Phase 1 (MVP - maintenant)
- [x] Pokémon TCG API integration
- [x] Search et détails cartes
- [x] QR/barcode scanning
- [ ] Intégration Shopify de base

### Phase 2 (1-2 mois)
- [ ] Historique prix (graphiques)
- [ ] Notifications prix
- [ ] Support multi-devise
- [ ] TCGPlayer API integration

### Phase 3 (3+ mois)
- [ ] App mobile native
- [ ] Wishlist/favoris
- [ ] Comparateur de vendeurs
- [ ] Dashboard admin complet

---

## 💰 Coûts estimés

| Service | Coût/mois | Notes |
|---------|-----------|-------|
| Supabase (DB) | $0-25 | Free tier suffisant |
| Railway (Backend) | $5-20 | Starter plan |
| Vercel (Frontend) | $0-20 | Free tier ok |
| Redis | $5-15 | Cache optionnel |
| **Total** | **$10-80** | Dépend du trafic |

---

## 📞 Support & Maintenance

### Monitoring
- Uptime: UptimeRobot (gratuit)
- Errors: Sentry (gratuit tier)
- Logs: Vercel/Railway built-in

### Backup
- DB: Supabase auto-backup
- Code: GitHub

---

## 🎓 Documentation

- [API Documentation](./API.md) - Endpoints détaillés
- [Setup Guide](./SETUP.md) - Installation locale
- [Shopify Integration](./SHOPIFY.md) - Guide intégration
- [Deployment](./DEPLOYMENT.md) - Déployer en prod
