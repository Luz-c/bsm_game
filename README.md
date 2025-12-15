# 🎮 BSM Groupe - Jeu de Devinette

Un jeu addictif où tu dois deviner des nombres secrets avec différents modes de difficulté, progression de niveaux et classement global.

## 🌟 Caractéristiques

- ✅ **Authentification sécurisée** avec Clerk
- ✅ **Progression persistante** avec MongoDB
- ✅ **Modes de jeu** : Campagne, Chrono, Survie, Zen
- ✅ **Systèmes de progression** : Niveaux, XP, Streak
- ✅ **Power-ups** : 50/50, Indice, Gel d'essai
- ✅ **Réussites** : Débloquer en jouant
- ✅ **Classement global** : Top 10 en temps réel
- ✅ **Statistiques** : Taux victoire, moyenne tentatives
- ✅ **Missions quotidiennes** : Défis tous les jours

## 🚀 Stack Technologique

- **Frontend** : Next.js 16 + React 19 + TypeScript
- **State Management** : Zustand
- **UI** : Tailwind CSS v4 + Lucide Icons
- **Authentication** : Clerk
- **Database** : MongoDB + Prisma ORM
- **API** : Next.js App Router

## 📋 Prérequis

- Node.js 18+
- npm ou yarn
- Compte Clerk (gratuit)
- MongoDB Atlas (gratuit)

## 🔧 Installation

### 1. Cloner et installer

```bash
git clone https://github.com/username/bsm_game.git
cd bsm_game
npm install
```

### 2. Configuration Clerk

1. Créer un compte sur [clerk.com](https://clerk.com)
2. Créer une nouvelle application
3. Copier les clés

### 3. Configuration MongoDB

1. Créer un compte sur [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Récupérer la DATABASE_URL

### 4. Variables d'environnement

```bash
cp .env.example .env.local
# Remplir avec vos clés
```

### 5. Initialiser la base de données

```bash
npx prisma db push
npm run dev
```

Voir [SECURITY.md](./SECURITY.md) pour plus de détails.

## 🎮 Modes de Jeu

- **Campagne** : Progression linéaire avec niveaux croissants
- **Chrono** : Course contre le temps (30s)
- **Survie** : 1 seul essai, plage énorme
- **Zen** : Essais illimités, pas de temps

## 🔐 Sécurité

✅ Authentification Clerk (JWT)
✅ Middleware protège les routes
✅ Validation côté serveur
✅ Base de données chiffrée

Voir [SECURITY.md](./SECURITY.md) pour la configuration complète.

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
