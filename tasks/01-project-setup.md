# Task 01: Initialize SvelteKit Project

## Objective
Set up a new SvelteKit project configured for Cloudflare Pages deployment.

## Steps

### 1. Create SvelteKit Project
```bash
npm create svelte@latest sleepover
cd sleepover
```

Choose options:
- Skeleton project
- TypeScript
- ESLint + Prettier

### 2. Install Cloudflare Adapter
```bash
npm install -D @sveltejs/adapter-cloudflare
```

### 3. Configure Adapter

Update `svelte.config.js`:
```javascript
import adapter from '@sveltejs/adapter-cloudflare';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
  preprocess: vitePreprocess(),
  kit: {
    adapter: adapter({
      routes: {
        include: ['/*'],
        exclude: ['<all>']
      }
    })
  }
};

export default config;
```

### 4. Add Cloudflare Types

Install types:
```bash
npm install -D @cloudflare/workers-types
```

Create `src/app.d.ts`:
```typescript
/// <reference types="@cloudflare/workers-types" />

declare global {
  namespace App {
    interface Platform {
      env: {
        DB: D1Database;
        KV: KVNamespace;
      };
      context: {
        waitUntil(promise: Promise<unknown>): void;
      };
      caches: CacheStorage & { default: Cache };
    }
  }
}

export {};
```

### 5. Project Structure

Create directory structure:
```
src/
├── lib/
│   ├── server/
│   │   ├── db/           # Database queries
│   │   ├── oura/         # Oura API client
│   │   └── auth/         # Auth utilities
│   ├── components/       # Svelte components
│   └── stores/           # Svelte stores
├── routes/
│   ├── +layout.svelte
│   ├── +page.svelte      # Landing/leaderboard
│   ├── login/
│   ├── profile/
│   └── api/
└── app.d.ts
```

### 6. Add Core Dependencies
```bash
npm install zod           # Validation
```

### 7. Git Init (if not already)
```bash
git init
echo "node_modules\n.svelte-kit\nbuild" > .gitignore
```

## Acceptance Criteria
- [ ] `npm run dev` starts development server
- [ ] TypeScript compiles without errors
- [ ] `npm run build` produces Cloudflare-compatible output
- [ ] Platform types available in server code

## Files Created/Modified
- `svelte.config.js`
- `src/app.d.ts`
- `src/lib/` directory structure
