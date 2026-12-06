# Spec: Universal Search & Discovery

## Module ID
`universal-search`

## Objective
Build a unified search system covering all platform categories (dramas, episodes, apps, software, tools, AI services, models, GitHub repos, games, websites) with autocomplete, filters, spelling correction, and relevance management.

**Success looks like:** Users can search across all content types from a single search bar, get relevant results with category badges, filter by category/attributes, and see trending suggestions.

## Dependencies
- `core-foundation`
- At least 2 content modules (for meaningful indexing)

## Tech Stack Additions

| Layer | Technology | Purpose |
|-------|------------|---------|
| Search Engine | PostgreSQL FTS + pg_trgm (start) → Meilisearch/Typesense (scale) | Full-text search, typo tolerance, faceting |
| Autocomplete | Trie-based prefix index / Meilisearch | Instant suggestions |
| Analytics | Custom events → ClickHouse/PostgreSQL | Search analytics, zero-result queries |

## Database Schema (Search Module)

```prisma
// prisma/schema.prisma (universal-search portion)

model SearchIndex {
  id              String   @id @default(cuid())
  entityType      EntityType // DRAMA, EPISODE, APP, SOFTWARE, TOOL, AI_SERVICE, AI_MODEL, GITHUB_REPO, GAME, WEBSITE
  entityId        String   // CUID of the entity
  title           String
  description     String?  @db.Text
  content         String   @db.Text // Searchable content (title + description + tags + metadata)
  categoryId      String?
  tags            String[]
  metadata        Json     // { genre, platform, language, pricing, rating, etc. }
  popularityScore Float    @default(0) // Views, downloads, stars, etc.
  boost           Float    @default(1.0) // Manual relevance boost
  language        String   @default("en")
  status          IndexStatus @default(ACTIVE)
  indexedAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  @@unique([entityType, entityId])
  @@index([entityType])
  @@index([categoryId])
  @@index([status])
  @@index([popularityScore])
  // PostgreSQL FTS index: CREATE INDEX ON search_index USING gin(to_tsvector('english', content));
}

enum EntityType {
  DRAMA
  EPISODE
  APP
  SOFTWARE
  TOOL
  AI_SERVICE
  AI_MODEL
  GITHUB_REPO
  GAME
  WEBSITE
}

enum IndexStatus {
  ACTIVE
  PENDING
  OUTDATED
  REMOVED
}

model SearchQuery {
  id              String   @id @default(cuid())
  userId          String?
  user            User?    @relation(fields: [userId], references: [id], onDelete: SetNull)
  sessionId       String   // For guest tracking
  query           String
  normalizedQuery String   // Lowercase, trimmed, corrected
  categoryFilter  EntityType?
  filters         Json?    // Applied filters
  resultCount     Int
  clickedResultId String?  // Entity ID that was clicked
  clickedPosition Int?     // 1-based position
  tookMs          Int
  createdAt       DateTime @default(now())

  @@index([userId])
  @@index([sessionId])
  @@index([createdAt])
  @@index([normalizedQuery])
}

model SearchSuggestion {
  id          String   @id @default(cuid())
  query       String   @unique
  normalizedQuery String @unique
  count       Int      @default(1)
  entityType  EntityType?
  entityId    String?
  isTrending  Boolean  @default(false)
  updatedAt   DateTime @updatedAt

  @@index([normalizedQuery])
  @@index([isTrending])
}

model TrendingSearch {
  id          String   @id @default(cuid())
  query       String
  entityType  EntityType?
  period      TrendPeriod // DAILY, WEEKLY, MONTHLY
  rank        Int
  searchCount Int
  clickCount  Int
  date        DateTime // Period start
  createdAt   DateTime @default(now())

  @@unique([period, date, rank])
  @@index([period, date])
}

enum TrendPeriod {
  DAILY
  WEEKLY
  MONTHLY
}

model SavedSearch {
  id          String   @id @default(cuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  name        String
  query       String
  filters     Json?
  alertsEnabled Boolean @default(false)
  alertFrequency AlertFrequency @default(DAILY)
  lastAlertedAt DateTime?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

enum AlertFrequency {
  REALTIME
  DAILY
  WEEKLY
}
```

## Search Architecture

### Phase 1: PostgreSQL FTS (MVP)
```sql
-- Search index table with GIN index
CREATE INDEX search_index_content_gin ON search_index USING gin(to_tsvector('english', content));

-- Query example
SELECT *, ts_rank_cd(to_tsvector('english', content), plainto_tsquery('english', $1)) AS rank
FROM search_index
WHERE to_tsvector('english', content) @@ plainto_tsquery('english', $1)
  AND status = 'ACTIVE'
  AND ($2::entity_type IS NULL OR entity_type = $2)
ORDER BY rank * popularityScore * boost DESC
LIMIT 20;

-- Trigram similarity for typo tolerance
CREATE EXTENSION pg_trgm;
CREATE INDEX search_index_title_trgm ON search_index USING gin(title gin_trgm_ops);
SELECT *, similarity(title, $1) AS sim FROM search_index WHERE similarity(title, $1) > 0.3 ORDER BY sim DESC;
```

### Phase 2: Meilisearch (Scale)
```typescript
// lib/search/meilisearch.ts
import { MeiliSearch } from 'meilisearch';

const client = new MeiliSearch({
  host: process.env.MEILISEARCH_HOST,
  apiKey: process.env.MEILISEARCH_API_KEY,
});

// Index per entity type or unified index with filterable attributes
const index = client.index('universal_search');

// Settings
await index.updateSettings({
  searchableAttributes: ['title', 'description', 'tags', 'metadata.category', 'metadata.genre'],
  filterableAttributes: ['entityType', 'categoryId', 'tags', 'metadata.platform', 'metadata.pricing', 'language', 'status'],
  sortableAttributes: ['popularityScore', 'indexedAt', 'rating'],
  rankingRules: [
    'words',
    'typo',
    'proximity',
    'attribute',
    'sort',
    'exactness',
    'popularityScore:desc', // Custom ranking rule
  ],
  synonyms: {
    'tv show': ['series', 'drama', 'show'],
    'app': ['application', 'apk', 'mobile app'],
    'ai': ['artificial intelligence', 'ml', 'machine learning'],
  },
  stopWords: ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by'],
  typoTolerance: {
    enabled: true,
    minWordSizeForTypos: { oneTypo: 4, twoTypos: 8 },
  },
});
```

## Indexing Strategy

```
Real-time Indexing (on entity changes):
1. Entity created/updated → Event emitted (Kafka/Redis Streams)
2. Indexer consumer → Builds search document → Upserts to search index
3. Entity deleted → Soft delete in index (status = REMOVED)

Batch Re-indexing (daily):
1. Full scan of all entities
2. Compare with index (checksum or updatedAt)
3. Update changed, remove missing

Priority Order:
1. Dramas/Episodes (high traffic)
2. Apps/Software (downloads)
3. Tools (usage)
4. AI Services/Models
5. GitHub Repos
6. Games
7. Websites
```

## API Endpoints

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/api/modules/search` | Universal search (q, category, filters, page, sort) | Public |
| GET | `/api/modules/search/autocomplete` | Autocomplete suggestions (q, limit) | Public |
| GET | `/api/modules/search/trending` | Trending searches (period) | Public |
| GET | `/api/modules/search/suggestions` | "Did you mean?" corrections | Public |
| GET | `/api/modules/search/history` | User's search history | User |
| DELETE | `/api/modules/search/history` | Clear search history | User |
| POST | `/api/modules/search/saved` | Save search + alerts | User |
| GET | `/api/modules/search/saved` | List saved searches | User |
| DELETE | `/api/modules/search/saved/:id` | Delete saved search | User |

### Admin
| Method | Path | Description | Auth |
|--------|------|-------------|------|
| POST | `/api/admin/search/reindex` | Trigger full reindex | Admin |
| POST | `/api/admin/search/reindex/:entityType` | Reindex specific type | Admin |
| GET | `/api/admin/search/analytics` | Search analytics (queries, zero-results, CTR) | Admin |
| POST | `/api/admin/search/boost` | Manual relevance boost | Admin |
| POST | `/api/admin/search/synonyms` | Manage synonyms | Admin |

## Frontend Components

```
SearchBar.tsx                # Main search input with autocomplete dropdown
SearchResults.tsx            # Unified results with category tabs
SearchResultCard.tsx         # Entity-type specific card (drama, app, repo, etc.)
CategoryFilterTabs.tsx       # All / Dramas / Apps / Tools / AI / GitHub / Games / Sites
FilterSidebar.tsx            # Faceted filters per category
SearchHistory.tsx            # Recent searches, clear button
TrendingSearches.tsx         # Popular/trending queries
SavedSearches.tsx            # User's saved searches with alerts
ZeroResults.tsx              # Helpful empty state with suggestions
DidYouMean.tsx               # Spelling correction prompt
```

## Search Result Card Variants

| Entity Type | Key Fields Displayed |
|-------------|---------------------|
| Drama | Poster, title, year, genre, status, rating, "Watch Now" |
| Episode | Thumbnail, drama title, S01E01, duration, "Play" |
| App | Icon, name, developer, category, rating, size, "Download" |
| Software | Logo, name, platform badges, license, "Download" |
| Tool | Icon, name, category, pricing, "Launch Tool" |
| AI Service | Logo, name, category, pricing, free tier badge, "Visit" |
| AI Model | Name, provider, modalities, context window, "Try" |
| GitHub Repo | Owner/name, stars, language, description, "View on GitHub" |
| Game | Artwork, name, platform badges, genre, "Play/Download" |
| Website | Logo, name, category, pricing, verification badge, "Visit" |

## Success Criteria

- [ ] Single search bar returns results from all 10 entity types
- [ ] Autocomplete shows suggestions in < 100ms
- [ ] Category filter tabs switch result sets instantly
- [ ] Faceted filters work per category (genre, platform, pricing, etc.)
- [ ] Spelling correction suggests alternatives for typos
- [ ] Trending searches update daily/weekly
- [ ] Search history persists for users, localStorage for guests
- [ ] Saved searches with email/push alerts for new matches
- [ ] Admin can boost/bury results, manage synonyms
- [ ] Analytics track: queries, zero-results, CTR, position
- [ ] Results paginated (20/page), infinite scroll
- [ ] Mobile: search bar expands, results full-screen

## Open Questions

1. **Search engine choice** — Start with pg_trgm, migrate to Meilisearch at what scale?
2. **Personalization** — Boost results based on user history/favourites?
3. **Semantic search** — Vector embeddings for "similar meaning" queries?
4. **Voice search** — Web Speech API integration?
5. **Search operators** — Support `site:`, `type:`, `-exclude`, `"exact"`?
6. **Internationalization** — Multi-language indexes, language detection?

---

**Module Status:** Spec complete. Implementation after 2+ content modules have searchable data.
**Estimated Effort:** Medium (4-5 weeks for pg_trgm MVP, +3 weeks for Meilisearch)
**Parallelization:** Can start once drama + apps modules have basic CRUD.