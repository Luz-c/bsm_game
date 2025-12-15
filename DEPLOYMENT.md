# 🚀 DEPLOYMENT GUIDE

## Préparation Locale

```bash
# 1. Vérifier que tout marche
npm run dev
# Accès http://localhost:3000 ✓

# 2. Build test
npm run build
# Pas d'erreurs ✓

# 3. Vérifier .env.local
ls -la .env.local
# Doit contenir DATABASE_URL, clés Clerk
```

## Déploiement sur Vercel (Recommandé)

### 1. Initialiser git
```bash
git init
git add .
git commit -m "Initial commit with Clerk + Prisma"
git branch -M main
git remote add origin https://github.com/username/bsm_game.git
git push -u origin main
```

### 2. Sur vercel.com

```
1. Aller à https://vercel.com
2. Click "New Project"
3. Importer repository GitHub
4. Remplir variables d'environnement:
   - DATABASE_URL
   - NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
   - CLERK_SECRET_KEY
5. Click "Deploy"
```

### 3. Configuration Clerk pour Production

```
Clerk Dashboard → Applications → Settings → URLs
- Signing URLs: https://yourapp.vercel.app
- Redirect URLs: https://yourapp.vercel.app/sign-in/sso-callback
```

## Déploiement sur Railway.app

### 1. Initialiser
```bash
npm i -g @railway/cli
railway login
railway init
```

### 2. Configurer
```
railway service add postgresql
railway variables set:
  - DATABASE_URL (copier la connection string)
  - NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
  - CLERK_SECRET_KEY
```

### 3. Déployer
```bash
railway up
```

## Déploiement sur Render.com

### 1. Créer Web Service
```
https://render.com → New → Web Service
- Connecter repository GitHub
- Environment: Node
- Build: npm install && npm run build
- Start: npm run start
```

### 2. Variables
```
Environment variables:
- DATABASE_URL
- NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
- CLERK_SECRET_KEY
```

## Déploiement sur Heroku

**⚠️ Heroku a arrêté le tier gratuit (2022)**

Utiliser Vercel ou Railway à la place.

## Post-Deployment Checklist

- [ ] App accessible
- [ ] Page login Clerk charge
- [ ] Login/Signup fonctionne
- [ ] Nouvel utilisateur créé en DB
- [ ] Jouer et sauvegarder score
- [ ] Score visible en BD
- [ ] Leaderboard affiche scores
- [ ] Stats sauvegardées

## Monitoring

### Logs
```bash
# Vercel
vercel logs [url]

# Railway
railway logs

# Render
# Dashboard → Logs
```

### Erreurs Prisma
```
Si "PrismaClientRustPanicError":
1. Vérifier DATABASE_URL
2. Vérifier IP MongoDB Atlas (Allow All)
3. Faire `npx prisma db push` en production

Pour voir les erreurs:
railway logs
```

## Variables Critiques

```bash
# JAMAIS expose CLERK_SECRET_KEY au public
# Elle ne doit être qu'en .env.local et Vercel

# NEXT_PUBLIC_* peut être public (c'est par design)

# DATABASE_URL doit être stockée côté serveur uniquement
```

## Mise à Jour en Production

```bash
# 1. Développement local
git add .
git commit -m "Fix bug XYZ"

# 2. Push
git push origin main

# 3. Vercel redéploie automatiquement
# Railway/Render redéploient aussi

# 4. Vérifier en live
# https://yourapp.vercel.app
```

## Rollback Urgent

### Vercel
```
Dashboard → Deployments → Sélectionner ancien
Click "Redeploy"
```

### Railway
```
railway logs
railway rollback [commit-hash]
```

## Domaine Personnalisé

### Vercel
```
Project Settings → Domains
Ajouter domaine personnalisé
Configurer DNS chez registrar
```

### Railway
```
Setting → Custom Domain
Ajouter domaine
Configurer CNAME
```

## SSL/HTTPS

✅ Automatique sur Vercel et Railway
✅ Certificat Let's Encrypt gratuit
✅ Renouvellement automatique

## Backup BD

### MongoDB Atlas
```
Atlas Dashboard → Backup
- Automatic backups (gratuit : 7 jours)
- Manual backups (pour la prod)
```

### Export
```bash
mongodump --uri "DATABASE_URL" --out ./backup
```

## Troubleshooting

### Erreur: "Clerk not configured"
```
Vérifier NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY existe
Vérifier routing /sign-in existe
```

### Erreur: "No DATABASE_URL"
```
Vérifier variable dans Vercel settings
Redéployer après ajout variable
```

### Erreur: "Prisma: No generators found"
```
Faire localement: npx prisma generate
Commit les fichiers générés
```

### Page blanche
```
Vérifier logs:
- Vercel: vercel logs [url]
- Browser: F12 → Console
Chercher erreurs JavaScript
```

---

**Besoin d'aide? Voir SECURITY.md et README.md**
