# Blog Engagement Features - High Level Plan

## Current State
- **Framework:** Astro 5 (static site) + React 19 + Tailwind CSS 4
- **Blog system:** Markdown-based Content Collections, pre-rendered at build time
- **Site URL:** https://thiruna.com
- **Hosting:** Cloudflare Pages
- **Backend:** None (fully static)

---

## Features to Implement

### 1. View Count (like Hashnode / Medium)
Display how many times a blog post has been read.

**Approach: Cloudflare D1 + Workers**
- Create a `blog_views` table in D1 (SQLite) with columns: `slug`, `view_count`, `last_viewed_at`
- Cloudflare Worker API endpoint: `POST /api/views/:slug` to increment, `GET /api/views/:slug` to read
- Display the count in the blog post header (React island component)
- Debounce/deduplicate views using `sessionStorage` to avoid inflating counts on refresh

**Why Cloudflare D1 + Workers?**
- Already on Cloudflare — no new vendors or accounts
- Generous free tier (5GB D1 storage, 5M reads/day, 100K Worker requests/day)
- Edge-deployed — low latency, close to users worldwide
- Single billing dashboard

---

### 2. Claps / Reactions (like Medium)
Allow readers to "clap" for a blog post (multiple claps per user, capped).

**Approach: Cloudflare D1 + Workers**
- Create a `blog_claps` table in D1 with columns: `slug`, `clap_count`
- Worker endpoint: `POST /api/claps/:slug` with `{ count: N }` body
- Each visitor can clap up to 50 times per post (tracked via `localStorage`)
- Batch clap updates — send accumulated claps on button release or after a short delay to reduce API calls

**UI/UX:**
- Floating clap button (bottom of post or sticky sidebar)
- Show total clap count
- Clap animation (scale + particle effect)
- Haptic-style visual feedback on each click

---

### 3. Comments (like Hashnode / Medium)
Allow readers to leave comments on blog posts.

**Approach Options (pick one):**

| Option | Pros | Cons |
|--------|------|------|
| **Giscus** (recommended) | Free, GitHub-backed, markdown support, dark mode, reactions | Requires GitHub account to comment |
| **Utterances** | Simple, GitHub Issues-based | Limited features vs Giscus |
| **Disqus** | No GitHub needed, widely used | Ads on free tier, heavy JS bundle |

**Recommended: Giscus**
- Uses GitHub Discussions as the backend (no separate DB needed)
- Supports reactions, replies, and markdown
- Lightweight embed (~10KB)
- Built-in dark/light theme support (matches your site)
- Zero cost, zero maintenance

---

## Architecture Overview

```
┌──────────────────────────────────────────────┐
│         Astro Static Site                    │
│         (Cloudflare Pages)                   │
│                                              │
│  ┌────────────────────────────────────┐      │
│  │   Blog Post Page ([slug].astro)    │      │
│  │                                    │      │
│  │  ┌──────────┐  ┌──────────────┐    │      │
│  │  │ ViewCount │  │  ClapButton  │    │      │  ← React Islands
│  │  │ Component │  │  Component   │    │      │    (client:load)
│  │  └─────┬─────┘  └──────┬───────┘    │      │
│  │        │               │            │      │
│  │        │    fetch()    │            │      │
│  │        ▼               ▼            │      │
│  │  ┌──────────────────────────┐       │      │
│  │  │  Cloudflare Worker API   │       │      │  ← /api/views, /api/claps
│  │  │  (Edge Functions)        │       │      │
│  │  └────────────┬─────────────┘       │      │
│  │               │                     │      │
│  │  ┌────────────▼─────────────┐       │      │
│  │  │  Cloudflare D1 (SQLite)  │       │      │  ← blog_views, blog_claps
│  │  └──────────────────────────┘       │      │
│  │                                     │      │
│  │  ┌──────────────────────────┐       │      │
│  │  │  Giscus Comment Widget   │       │      │  ← <script> embed
│  │  └──────────────────────────┘       │      │
│  └────────────────────────────────────┘      │
└──────────────────────────────────────────────┘
                    │
         ┌──────────▼──────────┐
         │  GitHub Discussions  │
         │  (Giscus backend)   │
         └─────────────────────┘
```

---

## Cloudflare D1 Database Schema

```sql
-- View counts
CREATE TABLE blog_views (
  slug TEXT PRIMARY KEY,
  view_count INTEGER DEFAULT 0,
  last_viewed_at TEXT DEFAULT (datetime('now'))
);

-- Clap counts
CREATE TABLE blog_claps (
  slug TEXT PRIMARY KEY,
  clap_count INTEGER DEFAULT 0
);
```

---

## Cloudflare Worker API

```
Worker route: https://thiruna.com/api/*  (or a separate worker subdomain)
```

### Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/views/:slug` | Get view count for a post |
| `POST` | `/api/views/:slug` | Increment view count |
| `GET` | `/api/claps/:slug` | Get clap count for a post |
| `POST` | `/api/claps/:slug` | Add claps `{ count: N }` |

### Worker Code Structure

```
workers/
├── blog-engagement/
│   ├── src/
│   │   └── index.ts          # Worker entry point (routes + handlers)
│   ├── wrangler.toml          # Cloudflare Worker config + D1 binding
│   └── package.json
```

### Example `wrangler.toml`

```toml
name = "blog-engagement"
main = "src/index.ts"
compatibility_date = "2024-01-01"

[[d1_databases]]
binding = "DB"
database_name = "blog-engagement"
database_id = "<your-d1-database-id>"

[vars]
ALLOWED_ORIGIN = "https://thiruna.com"
```

### Example Worker Logic

```typescript
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const corsHeaders = {
      "Access-Control-Allow-Origin": env.ALLOWED_ORIGIN,
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    // Handle CORS preflight
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    // Route: GET/POST /api/views/:slug
    const viewsMatch = url.pathname.match(/^\/api\/views\/(.+)$/);
    if (viewsMatch) {
      const slug = viewsMatch[1];

      if (request.method === "GET") {
        const row = await env.DB.prepare(
          "SELECT view_count FROM blog_views WHERE slug = ?"
        ).bind(slug).first();
        return Response.json(
          { views: row?.view_count ?? 0 },
          { headers: corsHeaders }
        );
      }

      if (request.method === "POST") {
        await env.DB.prepare(
          `INSERT INTO blog_views (slug, view_count, last_viewed_at)
           VALUES (?, 1, datetime('now'))
           ON CONFLICT(slug)
           DO UPDATE SET view_count = view_count + 1, last_viewed_at = datetime('now')`
        ).bind(slug).run();
        return Response.json({ success: true }, { headers: corsHeaders });
      }
    }

    // Route: GET/POST /api/claps/:slug
    const clapsMatch = url.pathname.match(/^\/api\/claps\/(.+)$/);
    if (clapsMatch) {
      const slug = clapsMatch[1];

      if (request.method === "GET") {
        const row = await env.DB.prepare(
          "SELECT clap_count FROM blog_claps WHERE slug = ?"
        ).bind(slug).first();
        return Response.json(
          { claps: row?.clap_count ?? 0 },
          { headers: corsHeaders }
        );
      }

      if (request.method === "POST") {
        const body = await request.json<{ count: number }>();
        const count = Math.min(Math.max(body.count || 1, 1), 50); // cap 1-50
        await env.DB.prepare(
          `INSERT INTO blog_claps (slug, clap_count)
           VALUES (?, ?)
           ON CONFLICT(slug)
           DO UPDATE SET clap_count = clap_count + ?`
        ).bind(slug, count, count).run();
        return Response.json({ success: true }, { headers: corsHeaders });
      }
    }

    return new Response("Not Found", { status: 404, headers: corsHeaders });
  },
};
```

---

## Implementation Phases

### Phase 1: Cloudflare Setup & View Count
- [ ] Create D1 database via Cloudflare dashboard or `wrangler d1 create blog-engagement`
- [ ] Run SQL schema to create tables
- [ ] Create Cloudflare Worker with view count endpoints
- [ ] Deploy Worker and configure route
- [ ] Create `ViewCount` React component
- [ ] Integrate into `[slug].astro` as a React island (`client:load`)
- [ ] Add `sessionStorage` deduplication (don't re-count on refresh)

### Phase 2: Claps
- [ ] Add clap endpoints to the existing Worker
- [ ] Create `ClapButton` React component with animation
- [ ] Add `localStorage`-based clap limit (50 per post)
- [ ] Batch clap updates to reduce API calls
- [ ] Style with Tailwind (floating or inline placement)

### Phase 3: Comments (Giscus)
- [ ] Enable GitHub Discussions on the portfolio repo
- [ ] Configure Giscus at giscus.app for your repo
- [ ] Create `Comments` component with the Giscus script embed
- [ ] Add dark/light theme sync
- [ ] Place below blog content

### Phase 4: Polish
- [ ] Add loading skeletons for view count & claps
- [ ] Error handling (graceful fallback if Worker/D1 is down)
- [ ] Mobile responsive adjustments
- [ ] Cloudflare Analytics dashboard (optional, built-in)

---

## New Files to Create

```
src/
├── components/
│   └── blog/
│       ├── ViewCount.tsx        # View counter display
│       ├── ClapButton.tsx       # Clap button with animation
│       └── Comments.tsx         # Giscus comment widget

workers/
├── blog-engagement/
│   ├── src/
│   │   └── index.ts             # Worker API (views + claps)
│   ├── wrangler.toml            # D1 binding + config
│   └── package.json
```

---

## Dependencies to Add

**Portfolio (Astro site):**
- No new npm dependencies needed — uses native `fetch()` to call Worker API

**Worker:**
```bash
npm install -g wrangler    # Cloudflare CLI (if not installed)
```

No additional dependencies for Giscus (script-based embed).

---

## Environment Variables / Config

**Worker (`wrangler.toml`):**
```toml
ALLOWED_ORIGIN = "https://thiruna.com"
```

**Astro site (`.env`):**
```env
PUBLIC_API_BASE_URL=https://thiruna.com/api
PUBLIC_GISCUS_REPO=Thirunavukkarasu-developer/portfolio
PUBLIC_GISCUS_REPO_ID=<from giscus.app>
PUBLIC_GISCUS_CATEGORY_ID=<from giscus.app>
```

---

## Security Considerations

- **CORS:** Worker only allows requests from `https://thiruna.com`
- **Input validation:** Clap count capped at 1–50 per request in the Worker
- **Client-side limits:** `localStorage` tracks clap usage per post per browser
- **No auth keys exposed:** Worker is a public API with rate limiting via Cloudflare's built-in protections
- **Rate limiting:** Cloudflare Workers have built-in DDoS protection; optionally add custom rate limiting via `request.cf` headers
- **Giscus:** Uses GitHub OAuth — no credentials stored on your side

---

## Cloudflare Free Tier Limits (Reference)

| Service | Free Tier |
|---------|-----------|
| **Pages** | Unlimited sites, 500 builds/month |
| **Workers** | 100,000 requests/day |
| **D1** | 5GB storage, 5M rows read/day, 100K rows written/day |
| **KV** (if needed later) | 100,000 reads/day, 1,000 writes/day |

These limits are more than sufficient for a portfolio blog's engagement features.
