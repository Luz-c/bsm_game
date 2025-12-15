#!/bin/bash

# Setup Script pour BSM Game
# Utilisation: bash setup.sh

echo "🎮 Setup BSM Groupe Game avec Clerk + Prisma"
echo "==========================================="

# 1. Installation des dépendances
echo "📦 Installation des packages..."
npm install

# 2. Prisma
echo "🗄️  Configuration Prisma..."
npx prisma generate
npx prisma db push --skip-generate

# 3. Création du fichier .env.local s'il n'existe pas
if [ ! -f .env.local ]; then
  echo "📝 Créer .env.local avec vos clés:"
  echo ""
  echo "DATABASE_URL=\"your_mongodb_url\""
  echo "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=\"your_clerk_key\""
  echo "CLERK_SECRET_KEY=\"your_clerk_secret\""
  echo ""
  cp .env.example .env.local
  echo "✅ .env.local créé (à remplir)"
else
  echo "✅ .env.local existe déjà"
fi

echo ""
echo "✨ Setup terminé!"
echo ""
echo "Prochaines étapes:"
echo "1. Remplir .env.local avec vos clés Clerk et MongoDB"
echo "2. Lancer: npm run dev"
echo "3. Accéder à: http://localhost:3000"
