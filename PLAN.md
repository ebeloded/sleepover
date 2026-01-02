# Sleepover - Implementation Plan

A sleep quality competition app using Oura Ring data.

## Tech Stack

- **Frontend:** SvelteKit (SSR + client)
- **Hosting:** Cloudflare Pages
- **Database:** Cloudflare D1 (SQLite)
- **Cache/Sessions:** Cloudflare KV
- **API:** Oura Ring API v2

## MVP Features

1. User registration via Oura API token
2. Daily sleep score display
3. Global leaderboard
4. Basic user profile

---

## Architecture Overview

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│   SvelteKit     │────▶│  Cloudflare D1   │     │    Oura API     │
│   (Pages)       │     │  (User data,     │     │  (Sleep data)   │
│                 │────▶│   sleep scores)  │     │                 │
│                 │     └──────────────────┘     └────────▲────────┘
│                 │                                       │
│                 │     ┌──────────────────┐              │
│                 │────▶│  Cloudflare KV   │──────────────┘
│                 │     │  (Sessions,      │   (Cached tokens)
└─────────────────┘     │   leaderboard    │
                        │   cache)         │
                        └──────────────────┘
```

---

## Data Models

### D1 Tables

```sql
-- Users table
CREATE TABLE users (
  id TEXT PRIMARY KEY,              -- Oura user ID
  display_name TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  last_sync_at TEXT
);

-- Sleep records
CREATE TABLE sleep_records (
  id TEXT PRIMARY KEY,              -- Oura record ID
  user_id TEXT NOT NULL,
  day TEXT NOT NULL,                -- YYYY-MM-DD
  score INTEGER NOT NULL,           -- 0-100
  deep_sleep INTEGER,
  efficiency INTEGER,
  latency INTEGER,
  rem_sleep INTEGER,
  restfulness INTEGER,
  timing INTEGER,
  total_sleep INTEGER,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  UNIQUE(user_id, day)
);

-- Index for leaderboard queries
CREATE INDEX idx_sleep_day_score ON sleep_records(day, score DESC);
```

### KV Namespaces

| Key Pattern | Value | TTL |
|-------------|-------|-----|
| `session:{token}` | `{userId, ouraToken}` | 7 days |
| `leaderboard:{day}` | `[{userId, name, score}...]` | 5 min |
| `oura_token:{userId}` | Encrypted Oura PAT | None |

---

## Implementation Tasks

### Phase 1: Project Setup
1. [Initialize SvelteKit project with Cloudflare adapter](tasks/01-project-setup.md)
2. [Configure D1 database and KV namespaces](tasks/02-cloudflare-setup.md)
3. [Set up database schema and migrations](tasks/03-database-schema.md)

### Phase 2: Authentication
4. [Implement Oura token validation](tasks/04-oura-auth.md)
5. [Build login/registration flow](tasks/05-login-flow.md)
6. [Session management with KV](tasks/06-session-management.md)

### Phase 3: Core Features
7. [Oura data sync service](tasks/07-data-sync.md)
8. [User profile page](tasks/08-user-profile.md)
9. [Leaderboard implementation](tasks/09-leaderboard.md)

### Phase 4: Polish & Deploy
10. [UI/UX styling](tasks/10-styling.md)
11. [Error handling and edge cases](tasks/11-error-handling.md)
12. [Production deployment](tasks/12-deployment.md)

---

## Routes

| Route | Description |
|-------|-------------|
| `/` | Landing page / leaderboard |
| `/login` | Token entry form |
| `/profile` | Current user's profile + stats |
| `/user/[id]` | Public user profile |
| `/api/sync` | Trigger data sync |

---

## Security Considerations

1. **Token Storage:** Encrypt Oura tokens in KV using a server-side secret
2. **Session Tokens:** Generate secure random tokens, store in httpOnly cookies
3. **Input Validation:** Validate all API inputs
4. **Rate Limiting:** Implement rate limiting on auth endpoints

---

## Future Enhancements (Post-MVP)

- Friend groups / private leagues
- Weekly/monthly leaderboards
- Streak tracking
- Achievement badges
- Sleep trend charts
- Push notifications
- OAuth with Oura (vs PAT)
