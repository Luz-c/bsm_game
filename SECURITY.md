# 🔐 Configuration de Sécurité - BSM Groupe

## Installation et Configuration

### 1. Variables d'environnement (.env.local)

```bash
# === DATABASE ===
DATABASE_URL="mongodb+srv://user:password@cluster.mongodb.net/bsm_game"

# === CLERK AUTHENTICATION ===
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="pk_live_..."
CLERK_SECRET_KEY="sk_live_..."

# === URLS OPTIONNELLES ===
NEXT_PUBLIC_CLERK_SIGN_IN_URL="/sign-in"
NEXT_PUBLIC_CLERK_SIGN_UP_URL="/sign-up"
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL="/"
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL="/"
```

### 2. Initialiser Prisma

```bash
npx prisma db push
npx prisma generate
```

### 3. Authentification

- ✅ Utilise **Clerk** pour l'authentification sécurisée
- ✅ Les utilisateurs doivent se connecter avant d'accéder au jeu
- ✅ Middleware protège toutes les routes sauf `/sign-in`, `/sign-up`, `/api/leaderboard`

## Architecture de Sécurité

### Routes API Protégées

| Route | Méthode | Authentification | Description |
|-------|---------|-----------------|-------------|
| `/api/player` | GET | ✅ Clerk | Récupérer profil du joueur |
| `/api/player` | PUT | ✅ Clerk | Mettre à jour profil |
| `/api/player/score` | POST | ✅ Clerk | Enregistrer score |
| `/api/leaderboard` | GET | ❌ Public | Top 10 global |

### Frontend Protection

1. **Login automatique** avec Clerk
2. **Redirection** si non authentifié
3. **Récupération données DB** au chargement
4. **Synchronisation** du store avec Prisma

## Flux d'Authentification

```
1. Utilisateur arrive sur /
   ↓
2. Middleware vérifie Clerk
   ↓
3. Si non connecté → Redirect /sign-in
   ↓
4. Si connecté → Page home
   ↓
5. Hook useGameWithAuth charge profil DB
   ↓
6. Zustand synchronisé avec DB
```

## Données Stockées en DB

### Users (Prisma User Model)
- `clerkId` (ID Clerk) - PK
- `name`, `avatar`
- `level`, `xp`, `streak`
- `played`, `won`, `avgAttempts`, `bestStreak`
- `achievementsIds`, `powerUps` (JSON)
- `scores[]` (Relation)
- `mission` (Optionnel)

### Scores
- `id` - PK
- `score` (Points gagnés)
- `userId` (FK)
- `userName`, `userAvatar` (Snapshot)
- `date`

### Missions
- `id` - PK
- `userId` (Unique)
- `progress`, `max`, `reward`
- `lastResetDate`

## Sécurité Implémentée

### ✅ Authentification
- Clerk gère login/signup
- Token JWT sécurisé
- Middleware protège routes

### ✅ Validation
- Vérification `userId` sur chaque requête API
- Validation des données (score, profil)
- Gestion erreurs appropriée

### ✅ Base de Données
- MongoDB chiffré
- Queries optimisées
- Indexes sur clerkId

### ✅ Frontend
- Suppression LoginScreen (remplacé par Clerk)
- Redirection automatique
- Chargement sécurisé

## Checklist Setup

- [ ] Créer compte Clerk gratuit (clerk.com)
- [ ] Ajouter keys dans `.env.local`
- [ ] Connecter MongoDB (Atlas gratuit)
- [ ] `npx prisma db push`
- [ ] `npm run dev`
- [ ] Tester login/logout
- [ ] Vérifier données dans DB

## Bonnes Pratiques

1. **Jamais exposer** `CLERK_SECRET_KEY` en frontend
2. **Toujours valider** `userId` côté serveur
3. **Ne pas faire confiance** aux données du client
4. **Utiliser** les relations Prisma pour l'intégrité
5. **Logger les erreurs** pour debugging
