# 🎴 Pokémon Card Price Tracker - Structure du Projet

## 📁 Arborescence complète

```
pokemon-card-tracker/
│
├── 📄 README.md                      # Guide de démarrage
├── 📄 ARCHITECTURE.md                # Architecture technique
├── 📄 DEPLOYMENT.md                  # Guide de déploiement
├── 🔧 setup.sh                       # Script d'installation automatique
│
├── 📁 backend/                       # API Node.js + Express
│   ├── src/
│   │   ├── 🚀 server.ts             # Point d'entrée serveur
│   │   │
│   │   ├── 📁 routes/               # Endpoints API
│   │   │   ├── cards.ts             # GET/POST /api/v1/cards
│   │   │   ├── sync.ts              # POST /api/v1/sync (admin)
│   │   │   └── health.ts            # GET /health
│   │   │
│   │   ├── 📁 services/             # Logique métier
│   │   │   ├── pokemonTcgService.ts # Intégration Pokémon TCG API
│   │   │   ├── cardService.ts       # Logique cartes
│   │   │   ├── cacheService.ts      # Cache (Redis/Node-cache)
│   │   │   └── priceService.ts      # Logique prix
│   │   │
│   │   ├── 📁 middleware/           # Middlewares
│   │   │   ├── validateRequest.ts   # Validation Zod
│   │   │   ├── errorHandler.ts      # Gestion erreurs globales
│   │   │   ├── asyncHandler.ts      # Wrapper try-catch
│   │   │   └── requestLogger.ts     # Logging requêtes
│   │   │
│   │   ├── 📁 models/               # Types TypeScript
│   │   │   ├── Card.ts
│   │   │   └── Price.ts
│   │   │
│   │   └── 📁 config/
│   │       └── database.ts           # Config DB
│   │
│   ├── 📄 package.json               # Dépendances Node
│   ├── 📄 tsconfig.json              # Config TypeScript
│   ├── 📄 .env.example               # Variables d'environnement exemple
│   └── 📄 .gitignore
│
├── 📁 frontend/                      # App React + TypeScript
│   ├── src/
│   │   ├── 🎨 App.tsx               # App principal
│   │   ├── 📄 index.css             # Styles globaux
│   │   │
│   │   ├── 📁 pages/                # Pages React
│   │   │   ├── Home.tsx             # Page d'accueil
│   │   │   ├── CardDetail.tsx       # Détails carte
│   │   │   ├── SearchResults.tsx    # Résultats recherche
│   │   │   └── styles (CSS)
│   │   │
│   │   ├── 📁 components/           # Composants réutilisables
│   │   │   ├── Scanner.tsx          # Scanner QR/Barcode
│   │   │   ├── SearchBar.tsx        # Barre de recherche
│   │   │   ├── CardPrice.tsx        # Affichage prix
│   │   │   ├── PriceChart.tsx       # Graphique historique
│   │   │   ├── Header.tsx           # Header
│   │   │   ├── Footer.tsx           # Footer
│   │   │   ├── LoadingSpinner.tsx   # Loader
│   │   │   └── styles (CSS)
│   │   │
│   │   ├── 📁 services/             # Appels API
│   │   │   └── api.ts               # Service API axios
│   │   │
│   │   ├── 📁 hooks/                # Hooks React custom
│   │   │   ├── useCardPrice.ts
│   │   │   ├── useSearch.ts
│   │   │   └── usePriceHistory.ts
│   │   │
│   │   ├── 📁 types/                # Types TypeScript
│   │   │   ├── Card.ts
│   │   │   └── Api.ts
│   │   │
│   │   └── 📁 utils/                # Utilitaires
│   │       ├── formatPrice.ts
│   │       └── barcodeParser.ts
│   │
│   ├── 📄 package.json               # Dépendances npm
│   ├── 📄 tsconfig.json              # Config TypeScript
│   ├── 📄 vite.config.ts             # Config bundler Vite
│   ├── 📄 index.html                 # HTML de base
│   ├── 📄 .env.example               # Variables d'environnement exemple
│   └── 📄 .gitignore
│
└── 📁 .github/                       # (Optionnel)
    └── workflows/                    # CI/CD GitHub Actions
        ├── test.yml                  # Tests automatiques
        ├── deploy.yml                # Déploiement automatique
        └── lint.yml                  # Linting

```

---

## 🔄 Architecture des données

```
┌─────────────────────────────────────────────────────────────┐
│                    Pokémon TCG API                          │
│         (Gratuit - cartes, sets, prix, images)              │
└────────────────────┬────────────────────────────────────────┘
                     │ HTTP GET /v2/cards
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              Backend (Node.js + Express)                    │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Cache (Node-cache ou Redis)                         │   │
│  │  - Stocker les cartes (6h)                           │   │
│  │  - Stocker les prix (6h)                             │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Services                                            │   │
│  │  - pokemonTcgService: Fetch API                      │   │
│  │  - cardService: Business logic                       │   │
│  │  - priceService: Calculs prix                        │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Routes API                                          │   │
│  │  - GET /api/v1/cards (search)                        │   │
│  │  - GET /api/v1/cards/:id (detail)                    │   │
│  │  - POST /api/v1/cards/scan (scanner)                 │   │
│  │  - GET /api/v1/cards/:id/price-history              │   │
│  │  - POST /api/v1/sync (admin)                         │   │
│  └──────────────────────────────────────────────────────┘   │
└──────────┬──────────────────────────────────────────────────┘
           │ REST API JSON
           ▼
┌─────────────────────────────────────────────────────────────┐
│              Frontend (React + TypeScript)                  │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Pages                                               │   │
│  │  - Home: Recherche + Scanner                         │   │
│  │  - CardDetail: Détails carte + historique            │   │
│  │  - SearchResults: Résultats paginations              │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Composants                                          │   │
│  │  - Scanner: QR/Barcode via html5-qrcode             │   │
│  │  - SearchBar: Input de recherche                     │   │
│  │  - CardPrice: Affichage prix multi-devise            │   │
│  │  - PriceChart: Graphique Recharts                    │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Services                                            │   │
│  │  - apiService: Appels HTTP via axios                │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
           │
           ▼ (Optionnel)
┌─────────────────────────────────────────────────────────────┐
│                    Shopify Admin API                        │
│  - Webhooks pour sync de produits                          │
│  - Création de cartes dynamiques                           │
│  - Sync d'inventaire                                       │
└─────────────────────────────────────────────────────────────┘

```

---

## 🔌 Points d'intégration

### Pokémon TCG API
- **Endpoint:** `https://api.pokemontcg.io/v2`
- **Données:** Cartes, Sets, Prix (Cardmarket)
- **Fréquence:** À la demande (cached 6h)
- **Coût:** Gratuit

### Cardmarket (via Pokémon TCG API)
- **Données:** Prix EUR
- **Mises à jour:** Incluses dans la réponse API
- **Historique:** Via notre cache

### Shopify (optionnel)
- **Webhooks:** products/create, products/update
- **Sync:** Automatique via cron
- **URL:** `https://votre-api.com/api/v1/sync/webhooks/shopify`

### Supabase (Database)
- **Stockage:** Cartes, Prix, Historique, Logs
- **Backups:** Automatiques quotidiens
- **Requêtes:** Via PostgreSQL

---

## 📦 Dépendances principales

### Backend
```json
{
  "express": "Server HTTP",
  "axios": "Requêtes HTTP",
  "zod": "Validation schémas",
  "node-cache": "Cache en-mémoire",
  "node-schedule": "Cron jobs",
  "cors": "Cross-origin requests",
  "helmet": "Sécurité HTTP headers",
  "express-rate-limit": "Rate limiting"
}
```

### Frontend
```json
{
  "react": "UI library",
  "react-router-dom": "Routing",
  "axios": "HTTP client",
  "html5-qrcode": "QR/Barcode scanning",
  "recharts": "Graphiques",
  "typescript": "Type safety"
}
```

---

## 🔐 Variables d'environnement critiques

### Backend (.env)
```bash
NODE_ENV=production
PORT=3000
DATABASE_URL=postgresql://...
REDIS_URL=redis://...
ADMIN_API_KEY=sk_live_xxxxx
CORS_ORIGINS=https://votre-domaine.com
```

### Frontend (.env)
```bash
REACT_APP_API_URL=https://api.votre-domaine.com/api/v1
REACT_APP_ENV=production
```

---

## 🚀 Flux de déploiement

```
Local Development
    ↓
    ├─→ npm run dev (Backend)
    ├─→ npm run dev (Frontend)
    └─→ Test sur http://localhost:5173
    
GitHub Push
    ↓
GitHub Actions (optionnel)
    ├─→ Lint & Tests
    ├─→ Build
    └─→ Deploy
    
Frontend Deployment (Vercel)
    ├─→ Automatic from GitHub
    ├─→ npm run build
    └─→ Deploy to vercel.com
    
Backend Deployment (Railway/Render)
    ├─→ Automatic from GitHub
    ├─→ npm run build
    ├─→ npm start
    └─→ Running on production domain

Production
    └─→ https://votre-domaine.com
```

---

## 📊 Statistiques du projet

| Métrique | Valeur |
|----------|--------|
| **Fichiers backend** | ~10 (TS) |
| **Fichiers frontend** | ~15 (TSX) |
| **Dépendances** | ~35 |
| **Endpoints API** | 8 |
| **Composants React** | 7 |
| **Lines of Code** | ~2000 |
| **Test Coverage** | À compléter |

---

## ✅ Checklist prédéploiement

- [ ] Variables d'environnement configurées
- [ ] Base de données Supabase créée
- [ ] API Keys générées
- [ ] Tests locaux réussis
- [ ] Linting passé (`npm run lint`)
- [ ] Build réussi (`npm run build`)
- [ ] CORS configuré correctement
- [ ] Rate limiting ajusté
- [ ] Monitoring configuré (Sentry)
- [ ] Backups activés

---

## 🎯 Prochaines étapes

1. **Setup local** (5 min)
   - `npm install` dans backend et frontend
   - Configurer .env

2. **Tester l'app** (10 min)
   - Lancer `npm run dev` dans 2 terminaux
   - Faire quelques recherches

3. **Déployer** (20 min)
   - Push sur GitHub
   - Connecter Vercel + Railway
   - Configurer les domaines

4. **Intégrer Shopify** (30 min)
   - Créer l'app Shopify
   - Ajouter webhooks
   - Tester la synchronisation

Total: ~1 heure pour une app production-ready! 🚀
