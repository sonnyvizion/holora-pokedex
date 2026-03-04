# 🚀 Guide de Déploiement - Pokémon Card Price Tracker

## Installation locale

### Prérequis
- Node.js 18+
- npm ou yarn
- Git

### 1. Cloner le projet

```bash
git clone https://github.com/holora/pokemon-card-tracker.git
cd pokemon-card-tracker
```

### 2. Configuration Backend

```bash
cd backend

# Installer les dépendances
npm install

# Créer le fichier .env
cp .env.example .env

# Éditer .env avec vos paramètres
nano .env
```

**Fichier `.env`:**
```env
NODE_ENV=development
PORT=3000

# Database (Supabase)
DATABASE_URL=postgresql://user:password@db.supabase.co:5432/postgres

# Cache (Redis - optionnel)
REDIS_URL=redis://localhost:6379

# Shopify
SHOPIFY_API_KEY=votre_clé_api
SHOPIFY_API_SECRET=votre_secret

# Admin
ADMIN_API_KEY=sk_admin_xxxxx

# CORS
CORS_ORIGINS=http://localhost:3000,https://votre-domaine.com

# API Keys externes (optionnel)
POKEMON_TCG_API_KEY=...
TCGPLAYER_API_KEY=...
```

### 3. Configuration Frontend

```bash
cd ../frontend

# Installer les dépendances
npm install

# Créer le fichier .env
cp .env.example .env
```

**Fichier `.env`:**
```env
REACT_APP_API_URL=http://localhost:3000/api/v1
REACT_APP_ENV=development
```

### 4. Lancer en local

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
# Serveur sur http://localhost:3000
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
# App sur http://localhost:5173
```

---

## Déploiement en Production

### Option 1: Vercel + Railway (Recommandé)

#### Frontend sur Vercel

1. **Push sur GitHub**
```bash
git push origin main
```

2. **Connecter Vercel à GitHub**
   - Aller sur https://vercel.com
   - Cliquer "New Project"
   - Importer le repo
   - Root Directory: `frontend`

3. **Variables d'environnement**
   - REACT_APP_API_URL: `https://pokemon-tracker-api.railway.app/api/v1`
   - Cliquer "Deploy"

#### Backend sur Railway

1. **Créer un compte Railway**
   - Aller sur https://railway.app
   - Se connecter avec GitHub

2. **Créer un nouveau projet**
   - Cliquer "New Project"
   - Importer depuis GitHub
   - Sélectionner le repo

3. **Configuration du service**
   - Root Directory: `backend`
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`

4. **Variables d'environnement**
   - Cliquer "Variables"
   - Ajouter depuis .env

5. **Base de données Supabase**
   - Créer un compte sur https://supabase.com
   - Créer un nouveau projet
   - Copier la DATABASE_URL
   - Ajouter dans Railway

6. **Déployer**
   - Railway déploiera automatiquement

---

### Option 2: Heroku + Netlify

#### Frontend sur Netlify

```bash
cd frontend
npm run build
# Uploader le dossier dist sur Netlify
```

Ou via CLI:
```bash
npm install -g netlify-cli
netlify deploy --prod --dir=dist
```

#### Backend sur Heroku

```bash
# Installer Heroku CLI
npm install -g heroku

# Se connecter
heroku login

# Créer une app
heroku create pokemon-card-tracker-api

# Ajouter les variables
heroku config:set NODE_ENV=production
heroku config:set DATABASE_URL=postgresql://...

# Déployer
git push heroku main
```

---

### Option 3: Docker + Cloud Run / AWS ECS

#### Créer les Dockerfiles

**Backend - `backend/Dockerfile`:**
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --build-from-source

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

**Frontend - `frontend/Dockerfile`:**
```dockerfile
FROM node:18-alpine as builder

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

**Docker Compose - `docker-compose.yml`:**
```yaml
version: '3.8'

services:
  backend:
    build: ./backend
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: ${DATABASE_URL}
      REDIS_URL: ${REDIS_URL}
    depends_on:
      - postgres

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    environment:
      REACT_APP_API_URL: http://backend:3000/api/v1

  postgres:
    image: postgres:15
    environment:
      POSTGRES_PASSWORD: password
      POSTGRES_DB: pokemon_tracker
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

Lancer:
```bash
docker-compose up -d
```

---

## Configuration Shopify

### Ajouter l'app à Shopify

1. **Créer une app privée**
   - Dans Shopify Admin
   - Settings → Apps and integrations → App and sales channel settings
   - Créer une app privée
   - Générer API key + secret

2. **Configurer les webhooks**
   ```
   POST https://votre-api.com/api/v1/sync/webhooks/shopify
   Topics:
   - products/create
   - products/update
   - products/delete
   ```

3. **Ajouter le widget à la product page**
   - Créer une script tag via API Shopify:
   ```javascript
   POST /admin/api/2024-01/script_tags.json
   {
     "script_tag": {
       "event": "onload",
       "src": "https://votre-domaine.com/widget.js"
     }
   }
   ```

4. **Fichier `widget.js`**
   ```javascript
   (function() {
     const card = document.querySelector('[data-pokemon-card-id]');
     if (card) {
       const cardId = card.getAttribute('data-pokemon-card-id');
       const iframe = document.createElement('iframe');
       iframe.src = `https://votre-domaine.com?card=${cardId}`;
       iframe.style.border = 'none';
       iframe.style.width = '100%';
       iframe.style.height = '400px';
       card.parentNode.insertBefore(iframe, card);
     }
   })();
   ```

---

## Maintenance

### Logs

**Vercel:**
```bash
vercel logs pokemon-card-tracker-frontend --prod
```

**Railway:**
- Dashboard → Logs

### Monitoring

- **Uptime:** UptimeRobot (https://uptimerobot.com)
- **Errors:** Sentry (https://sentry.io)
- **Performance:** Datadog (https://www.datadoghq.com)

### Backups

**Supabase:**
- Backups automatiques quotidiens
- Rétention: 30 jours

---

## Troubleshooting

### CORS Error

Vérifier `CORS_ORIGINS` dans `.env`:
```env
CORS_ORIGINS=http://localhost:3000,https://votre-domaine.com
```

### Cartes non trouvées

```bash
# Forcer la synchronisation
curl -X POST https://votre-api.com/api/v1/sync/cards \
  -H "X-API-Key: sk_admin_xxxxx"
```

### Rate Limiting

Si vous recevez 429:
- Augmenter les limites dans `server.ts`
- Ou utiliser le cache existant

---

## Coûts estimés

| Service | Tier | Coût/mois |
|---------|------|-----------|
| Vercel | Hobby | Gratuit |
| Railway | Starter | $5 |
| Supabase | Free | Gratuit |
| **Total** | | **$5/mois** |

---

## Support

Pour les questions:
- 📧 support@holora.com
- 🐛 Issues GitHub
- 💬 Discussions
