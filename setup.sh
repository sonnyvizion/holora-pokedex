#!/bin/bash
# Quick Start - Pokémon Card Tracker
# Exécutez ce script pour un setup automatique (macOS/Linux)

echo "🎴 Pokémon Card Price Tracker - Setup Automatique"
echo "=================================================="
echo ""

# Vérifier Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js non installé. Télécharger: https://nodejs.org"
    exit 1
fi

echo "✅ Node.js détecté: $(node --version)"
echo ""

# Setup Backend
echo "🔧 Setup Backend..."
cd backend

if [ ! -f .env ]; then
    echo "  Creating .env from .env.example..."
    cp .env.example .env
    echo "  ⚠️  Éditer .env avec vos paramètres"
fi

echo "  Installing dependencies..."
npm install --silent

echo "✅ Backend prêt!"
echo ""

# Setup Frontend
cd ../frontend

if [ ! -f .env ]; then
    echo "  Creating .env from .env.example..."
    cp .env.example .env
fi

echo "  Installing dependencies..."
npm install --silent

echo "✅ Frontend prêt!"
echo ""

echo "🚀 READY TO GO!"
echo ""
echo "Ouvrez 2 terminaux:"
echo ""
echo "Terminal 1:"
echo "  cd backend && npm run dev"
echo ""
echo "Terminal 2:"
echo "  cd frontend && npm run dev"
echo ""
echo "Puis ouvrez: http://localhost:5173"
echo ""
