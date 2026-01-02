# Task 02: Configure Cloudflare D1 and KV

## Objective
Set up Cloudflare D1 database and KV namespace for the application.

## Prerequisites
- Cloudflare account
- Wrangler CLI installed and authenticated

## Steps

### 1. Install Wrangler
```bash
npm install -D wrangler
npx wrangler login
```

### 2. Create D1 Database
```bash
npx wrangler d1 create sleepover-db
```

Save the output (database_id) for wrangler.toml.

### 3. Create KV Namespace
```bash
npx wrangler kv namespace create SLEEPOVER_KV
npx wrangler kv namespace create SLEEPOVER_KV --preview
```

Save both namespace IDs.

### 4. Create wrangler.toml

```toml
name = "sleepover"
compatibility_date = "2024-01-01"
compatibility_flags = ["nodejs_compat"]

[[d1_databases]]
binding = "DB"
database_name = "sleepover-db"
database_id = "<YOUR_DATABASE_ID>"

[[kv_namespaces]]
binding = "KV"
id = "<YOUR_KV_ID>"
preview_id = "<YOUR_PREVIEW_KV_ID>"

[vars]
# Non-secret environment variables
APP_NAME = "Sleepover"

# Secrets are added via: wrangler secret put SECRET_NAME
# Required secrets:
# - ENCRYPTION_KEY (for encrypting Oura tokens)
```

### 5. Add Secrets
```bash
# Generate a 32-byte encryption key
openssl rand -base64 32

# Add to Cloudflare
npx wrangler secret put ENCRYPTION_KEY
```

### 6. Local Development Setup

Create `.dev.vars` for local secrets:
```
ENCRYPTION_KEY=your-local-dev-key-here
```

Add to `.gitignore`:
```
.dev.vars
```

### 7. Update app.d.ts

Ensure platform types include secrets:
```typescript
interface Platform {
  env: {
    DB: D1Database;
    KV: KVNamespace;
    ENCRYPTION_KEY: string;
  };
  // ...
}
```

### 8. Verify Setup
```bash
# Test D1 connection
npx wrangler d1 execute sleepover-db --command "SELECT 1"

# Start dev server with bindings
npm run dev
```

## Acceptance Criteria
- [ ] D1 database created and accessible
- [ ] KV namespace created
- [ ] wrangler.toml configured correctly
- [ ] Local dev works with bindings
- [ ] Secrets configured

## Files Created/Modified
- `wrangler.toml`
- `.dev.vars` (local only)
- `.gitignore`
- `src/app.d.ts`

## Notes
- D1 has a 10GB storage limit (free tier)
- KV has 1GB storage, 100k reads/day (free tier)
- For production, consider Cloudflare Pages project settings UI for secrets
