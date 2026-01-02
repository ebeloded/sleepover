# Task 12: Production Deployment

## Objective
Deploy the application to Cloudflare Pages with proper configuration.

## Steps

### 1. Prepare for Production

Update `wrangler.toml` for production:
```toml
name = "sleepover"
compatibility_date = "2024-01-01"
compatibility_flags = ["nodejs_compat"]
pages_build_output_dir = ".svelte-kit/cloudflare"

[[d1_databases]]
binding = "DB"
database_name = "sleepover-db"
database_id = "<YOUR_DATABASE_ID>"

[[kv_namespaces]]
binding = "KV"
id = "<YOUR_KV_ID>"

[vars]
APP_ENV = "production"
```

### 2. Create Production Build Script

Update `package.json`:
```json
{
  "scripts": {
    "dev": "vite dev",
    "build": "vite build",
    "preview": "wrangler pages dev",
    "deploy": "npm run build && wrangler pages deploy .svelte-kit/cloudflare",
    "db:migrate": "wrangler d1 execute sleepover-db --file=migrations/0001_initial_schema.sql",
    "db:migrate:local": "wrangler d1 execute sleepover-db --local --file=migrations/0001_initial_schema.sql"
  }
}
```

### 3. Connect to GitHub (Recommended)

1. Push code to GitHub repository
2. Go to Cloudflare Dashboard > Pages
3. Create new project > Connect to Git
4. Select repository
5. Configure build settings:
   - Build command: `npm run build`
   - Build output directory: `.svelte-kit/cloudflare`
   - Node version: 18

### 4. Configure Environment Bindings

In Cloudflare Dashboard > Pages > Settings > Functions:

1. **D1 Database Bindings**
   - Variable name: `DB`
   - D1 database: `sleepover-db`

2. **KV Namespace Bindings**
   - Variable name: `KV`
   - KV namespace: Select your namespace

3. **Environment Variables**
   - `ENCRYPTION_KEY`: (add your secret)

### 5. Apply Database Migrations

```bash
# Apply to production
npx wrangler d1 execute sleepover-db --file=migrations/0001_initial_schema.sql
```

### 6. Custom Domain (Optional)

1. Go to Pages project > Custom domains
2. Add domain (e.g., `sleepover.app`)
3. Configure DNS as instructed

### 7. Deploy

**Manual deploy:**
```bash
npm run deploy
```

**Automatic deploys:**
With GitHub connected, every push to main triggers a deploy.

### 8. Verify Deployment

Checklist:
- [ ] Visit production URL
- [ ] Login with Oura token works
- [ ] Sleep data syncs correctly
- [ ] Leaderboard displays
- [ ] Profile page works
- [ ] Logout works
- [ ] Error pages display correctly

### 9. Set Up Monitoring (Optional)

1. **Cloudflare Analytics**: Built-in, check Pages dashboard
2. **Error Tracking**: Consider Sentry for client-side errors

Add Sentry (optional):
```bash
npm install @sentry/sveltekit
```

### 10. Security Checklist

- [ ] ENCRYPTION_KEY is set as secret (not in code)
- [ ] No API tokens in repository
- [ ] .dev.vars in .gitignore
- [ ] Cookies are httpOnly and secure
- [ ] Rate limiting on auth endpoints

## Post-Deploy Maintenance

### Monitor
- Check Cloudflare analytics weekly
- Review error logs
- Monitor D1/KV usage against limits

### Updates
1. Push changes to GitHub
2. Automatic deploy triggers
3. Verify in staging (preview deployments)
4. Merge to main for production

### Database Changes
1. Create new migration file
2. Test locally first
3. Apply to production:
```bash
npx wrangler d1 execute sleepover-db --file=migrations/000X_description.sql
```

## Rollback Procedure

1. Go to Pages > Deployments
2. Find last working deployment
3. Click "Rollback to this deployment"

## Cost Estimation (Free Tier)

| Resource | Free Limit | Expected Usage |
|----------|------------|----------------|
| Pages | Unlimited | OK |
| D1 Storage | 5GB | ~1KB/user |
| D1 Reads | 5M/day | ~100/user/day |
| D1 Writes | 100K/day | ~5/user/day |
| KV Reads | 100K/day | ~10/user/day |
| KV Writes | 1K/day | ~2/user/day |

Should support ~1000+ active users on free tier.

## Acceptance Criteria
- [ ] Application deployed to Cloudflare Pages
- [ ] D1 and KV bindings configured
- [ ] Secrets properly set
- [ ] Database migrations applied
- [ ] All features working in production
- [ ] Custom domain configured (if desired)
- [ ] Automatic deploys from GitHub working

## Files Modified
- `wrangler.toml`
- `package.json`
