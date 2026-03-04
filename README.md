# 🎴 Pokémon Card Price Tracker - Quick Start Guide

## 📋 Ce que vous avez reçu

Une application full-stack **production-ready** pour tracker les prix des cartes Pokémon sur Shopify. Stack:
- **Backend:** Node.js + Express + TypeScript
- **Frontend:** React + TypeScript
- **Database:** Supabase (PostgreSQL)
- **APIs:** Pokémon TCG API (gratuite)

---

## ⚡ 5 minutes pour démarrer (local)

### 1️⃣ Installer Node.js

Télécharger [Node.js 18+](https://nodejs.org) et vérifier:
```bash
node --version  # v18+
npm --version   # 9+
```

### 2️⃣ Démarrer le Backend

```bash
cd backend

# Copier et adapter .env.example
cp .env.example .env

# Installer & lancer
npm install
npm run dev
```

✅ Backend prêt sur `http://localhost:3000`

### 3️⃣ Démarrer le Frontend

**Dans un nouvel onglet du terminal:**
```bash
cd frontend

# Copier et adapter .env.example
cp .env.example .env

# Installer & lancer
npm install
npm run dev
```

✅ App prête sur `http://localhost:5173`

---

## 🔍 Tester l'app

1. Ouvrir http://localhost:5173
2. Chercher une carte: **"Charizard"**
3. Essayer les IDs directs: **"sv04-001"**
4. Mode Scanner (sur mobile)

---

## 🗄️ Configuration Base de Données

### Option 1: Supabase (Gratuit, Recommandé)

```bash
# 1. Créer un compte: https://supabase.com
# 2. Créer un nouveau projet
# 3. Copier DATABASE_URL depuis Settings → Database
# 4. Ajouter dans backend/.env

DATABASE_URL=postgresql://postgres:xxxxx@db.supabase.co:5432/postgres
```

### Option 2: PostgreSQL local

```bash
# Installer PostgreSQL
# macOS: brew install postgresql
# Ubuntu: sudo apt install postgresql
# Windows: https://www.postgresql.org/download/windows/

# Créer une DB
createdb pokemon_tracker

# Ajouter dans .env
DATABASE_URL=postgresql://localhost/pokemon_tracker
```

---

## 📱 Fonctionnalités principales

### ✅ Chercher par nom
```
Charizard → Affiche toutes les Charizard trouvées
```

### ✅ ID de carte direct
```
sv04-001 → Charizard ex de Scarlet & Violet
```

### ✅ Scanner QR
```
Camera → Scan code QR/barcode
```

### ✅ Prix temps réel
```
EUR, USD, GBP
Historique 7-30 jours
```

---

## 🔧 APIs disponibles

### Search cartes
```bash
GET /api/v1/cards?q=charizard&limit=20&offset=0
```

Réponse:
```json
{
  "data": [
    {
      "id": "sv04-001",
      "name": "Charizard ex",
      "set_name": "Scarlet & Violet",
      "current_price": {
        "eur": 25.99,
        "usd": 28.50,
        "gbp": 22.00
      }
    }
  ],
  "meta": {
    "total": 5,
    "page": 1,
    "per_page": 20
  }
}
```

### Détail carte
```bash
GET /api/v1/cards/sv04-001
```

### Scanner
```bash
POST /api/v1/cards/scan
Body: { "barcode": "sv04-001" }
```

### Historique prix
```bash
GET /api/v1/cards/sv04-001/price-history?days=30
```

### Admin - Sync
```bash
POST /api/v1/sync/cards
Headers: { "X-API-Key": "sk_live_xxxxx" }
```

### Santé serveur
```bash
GET /health
GET /health/deep
GET /health/ready
```

---

## 📊 Synchronisation des prix

### Automatique (via cron)
```
- 04:00 AM → Sync Pokémon TCG API
- 10:00 AM → Sync Pokémon TCG API
- 16:00 PM → Sync Pokémon TCG API
- 22:00 PM → Sync Pokémon TCG API
```

### Manuel
```bash
# Avec votre ADMIN_API_KEY
curl -X POST http://localhost:3000/api/v1/sync/cards \
  -H "X-API-Key: sk_admin_xxxxx"
```

---

## 🎯 Intégration Shopify (optionnel)

### Ajouter le widget à Shopify

1. **Dans Shopify Admin:**
   - Settings → Apps and integrations
   - Create app → Créer une app privée
   - Générer API key + secret

2. **Configurer webhook:**
   ```
   POST https://votre-api.com/api/v1/sync/webhooks/shopify
   ```

3. **Ajouter script tag:**
   ```javascript
   <script src="https://votre-domaine.com/widget.js"></script>
   ```

4. **HTML sur product page:**
   ```html
   <div data-pokemon-card-id="sv04-001"></div>
   ```

---

## 🚀 Déploiement (en 10 minutes)

### Avec Vercel + Railway

1. **Push GitHub**
   ```bash
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Frontend sur Vercel**
   - https://vercel.com → New Project
   - Importer repo
   - Root: `frontend`
   - Deploy

3. **Backend sur Railway**
   - https://railway.app → New Project
   - Importer repo
   - Root: `backend`
   - Ajouter DATABASE_URL
   - Deploy

**Total:** ~5 minutes

---

## 🔒 Sécurité

### Variables d'environnement
- ❌ Jamais committer `.env`
- ✅ Utiliser `.env.example` pour les exemples
- ✅ Ajouter `.env` au `.gitignore`

### API Keys
- ✅ Générer des clés fortes: `openssl rand -hex 32`
- ✅ Stocker en variables d'environnement
- ✅ Rotater régulièrement

### Rate Limiting
- ✅ Endpoints publics: 30 req/min
- ✅ Endpoints auth: 100 req/min
- ✅ Webhooks: 1000 req/min

---

## 📈 Performance

### Caching
- Cache local (6h) pour chaque requête
- Cache Redis (optionnel) pour haute charge
- Cache navigateur (1h)

### Pagination
- Offset-based (offset + limit)
- Max 100 items par page
- Default: 20 items

### Optimisations
- ✅ Images optimisées
- ✅ Compression Gzip
- ✅ Minification JS/CSS
- ✅ Lazy loading

---

## 🐛 Troubleshooting

### CORS Error
```
❌ Access to XMLHttpRequest blocked by CORS
```

**Solution:**
```env
# backend/.env
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
```

### Cartes non trouvées
```bash
# Forcer la sync
npm run sync:cards
```

### Rate Limit 429
```
❌ Too Many Requests
```

**Solution:** Attendre 1 minute ou augmenter les limites

### Pas d'image de carte
- Images proviennent de Pokémon TCG API
- URL peux être indisponible temporairement
- Fallback: afficher un placeholder

---

## 📞 Support

- 📧 Email: support@holora.com
- 🐛 Issues: GitHub Issues
- 💬 Discussions: GitHub Discussions

---

## 📚 Fichiers importants

```
.
├── ARCHITECTURE.md          ← Vue d'ensemble technique
├── DEPLOYMENT.md            ← Guide complet déploiement
├── backend/
│   ├── src/
│   │   ├── server.ts        ← Point d'entrée
│   │   ├── routes/          ← Endpoints API
│   │   ├── services/        ← Logique métier
│   │   └── middleware/      ← Validation, auth, errors
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.tsx          ← App principal
│   │   ├── pages/           ← Pages React
│   │   ├── components/      ← Composants réutilisables
│   │   └── services/        ← Appels API
│   ├── package.json
│   ├── vite.config.ts       ← Config bundler
│   └── .env.example
└── README.md
```

---

## ✨ Next Steps

### Semaine 1
- [ ] Setup local complet
- [ ] Tester toutes les fonctionnalités
- [ ] Adapter le branding Holora

### Semaine 2-3
- [ ] Déployer en production
- [ ] Configurer Shopify
- [ ] Tests utilisateurs

### Semaine 4+
- [ ] Analytics
- [ ] Optimisations
- [ ] Nouvelles fonctionnalités

---

## 🎓 Ressources

- Pokémon TCG API: https://docs.pokemontcg.io/
- React Docs: https://react.dev
- Express Docs: https://expressjs.com
- Vite Docs: https://vitejs.dev
- Supabase Docs: https://supabase.com/docs

---

**Bon développement! 🚀**
