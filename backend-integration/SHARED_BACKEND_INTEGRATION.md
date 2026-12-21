# Shared Backend & Hostinger KVM 2 Integration Guide (Option 1)

This Next.js 15 frontend (`Vyapar Hindi`) is built to plug directly into your existing **Saurashtra Trust Multi-Tenant Backend** (`C:\projects\Janmabhoomi\janmabhoomi\backend`) running **Fastify + Prisma + PostgreSQL + Razorpay**.

---

## 1. Enable `pub-vyapar-hindi` & Hindi (`hi`) in `Janmabhoomi/backend`

Because `Janmabhoomi/backend` currently restricts staff/e-paper queries to the first 4 Gujarati publications, make these 4 small, backward-compatible updates in `C:\projects\Janmabhoomi\janmabhoomi\backend`:

1. **`src/services/staffAuthService.ts`**:
   Add `"pub-vyapar-hindi"` to `PERMITTED_PUBLICATION_IDS`:
   ```ts
   export const PERMITTED_PUBLICATION_IDS = [
     "pub-janmabhoomi",
     "pub-pravasi",
     "pub-purti",
     "pub-madhuvan",
     "pub-vyapar-hindi",
   ] as const;
   ```

2. **`src/routes/epaper.ts`** (inside `GET /editions`):
   Add `"pub-vyapar-hindi"` to `allowedPubIds`:
   ```ts
   const allowedPubIds = [
     "pub-janmabhoomi",
     "pub-pravasi",
     "pub-purti",
     "pub-madhuvan",
     "pub-vyapar-hindi",
   ];
   ```

3. **`src/routes/content.ts`** (`lang` resolution):
   Support `"hi"` alongside `"en"` and `"gu"`:
   ```ts
   const targetLang = lang === "en" ? "en" : lang === "hi" ? "hi" : "gu";
   ```
   And when resolving `translations`:
   ```ts
   const primaryTrans =
     art.translations.find((t) => t.language === targetLang) ||
     art.translations.find((t) => t.language === "hi") ||
     art.translations.find((t) => t.language === "gu") ||
     art.translations.find((t) => t.language === "en");
   ```

4. **Seed Database**:
   Run `backend-integration/seed-vyapar-hindi.sql` against your PostgreSQL instance:
   ```bash
   psql "$DATABASE_URL" -f backend-integration/seed-vyapar-hindi.sql
   ```

5. **CORS**:
   Add `https://vyaparhindi.com,https://www.vyaparhindi.com,http://localhost:3003` to `CORS_ORIGIN` in the backend `.env`.

---

## 2. Hostinger KVM 2 + Coolify + Cloudflare Deployment

### On Hostinger KVM 2 (8 GB RAM, Ubuntu 24.04)
1. Deploy **1 PostgreSQL 16** service inside Coolify (internal network only, daily automated `pg_dump` backup enabled).
2. Deploy **1 Fastify Backend** (`Janmabhoomi/backend`) connected to that PostgreSQL + persistent volume for `/app/storage/epaper`.
3. Deploy **Vyapar Hindi Next.js Frontend** using the included `Dockerfile` (`PORT=3003` or `3000` inside Coolify) with:
   - `NEXT_PUBLIC_API_BASE_URL=https://api.janmabhoominewspapers.com` (or internal Docker URL)
   - `NEXT_PUBLIC_PUBLICATION_ID=pub-vyapar-hindi`
   - `NEXT_PUBLIC_SITE_URL=https://vyaparhindi.com`

### Cloudflare Free Plan Settings (Important!)
To fix the `HTTP 403` security-check issues seen on the old site while staying protected:
- **SSL/TLS Mode:** `Full (Strict)`
- **Security -> Bots / WAF:** Do **not** put `Managed Challenge` on public article routes (`/article/*`, `/category/*`, `/sitemap.xml`, `/robots.txt`), or Google News and readers get blocked. Limit strict rate-limiting/challenges to `/api/v1/subscriber/auth/*` and `/api/v1/admin/*`.
- **Caching:** Cache static assets (`/_next/static/*`, `/assets/*`, e-Paper WebP pages) with Edge Cache TTL `1 month`.
