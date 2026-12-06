# Capability Map: All-in-One Digital Entertainment Platform

## Module Definitions

| Module ID | Responsibility | Depends On |
|-----------|----------------|------------|
| `core-foundation` | Project setup, design system, navigation, database schema, authentication, user roles, admin foundation | — |
| `drama-streaming` | Drama discovery, detail pages, seasons/episodes, streaming player, episode selection, social features, watch history, downloads, Drama Studio admin | `core-foundation` |
| `android-apps` | App discovery, detail pages, download formats/verification, version management, device compatibility, App/APK Manager admin | `core-foundation` |
| `pc-software` | Software discovery (Windows/macOS/Linux), detail pages, Software Manager admin | `core-foundation` |
| `online-tools` | Tool directory with functional tools (image, video, audio, PDF, dev, text, utilities), user workspace, multi-tool workflows, Tool admin | `core-foundation` |
| `ai-directory` | AI services, models, APIs discovery, comparisons, prompt library, AI/Model/API admin | `core-foundation` |
| `github-projects` | Repository discovery, detail pages, exploration, search/filtering, project health, Repository admin | `core-foundation` |
| `games-entertainment` | Game discovery (Android, PC, browser, cloud), detail pages, filters, recommendations, Games admin | `core-foundation` |
| `websites-resources` | Curated website directory, detail pages, collections, alternatives, submissions, Websites admin | `core-foundation` |
| `universal-search` | Cross-category search, autocomplete, suggestions, filters, relevance management | `core-foundation`, `drama-streaming`, `android-apps`, `pc-software`, `online-tools`, `ai-directory`, `github-projects`, `games-entertainment`, `websites-resources` |
| `personal-library` | Unified saved resources, custom folders/collections/playlists, watch/download/search history, favourites, follows | `core-foundation`, `drama-streaming`, `android-apps`, `pc-software`, `online-tools`, `ai-directory`, `github-projects`, `games-entertainment`, `websites-resources` |
| `community` | User profiles, reviews, ratings, comments/replies, submissions, public collections, moderation, achievements | `core-foundation`, `personal-library` |
| `notifications` | Unified notification centre, episode/app/software/GitHub updates, preferences, browser push | `core-foundation`, `personal-library`, `drama-streaming`, `android-apps`, `pc-software`, `github-projects` |
| `engagement-system` | Configurable unlock tasks (wait, read, view, follow, answer, quiz), campaign management, completion records | `core-foundation`, `drama-streaming`, `android-apps`, `online-tools` |
| `vouchlinks` | Monetisation redirects, cooldown logic, campaign reporting, partner config, fraud prevention | `core-foundation`, `engagement-system` |
| `admin-dashboard` | Main dashboard, all management modules, advanced admin (bulk, scheduling, import/export, RBAC, logs, staging) | `core-foundation`, `drama-streaming`, `android-apps`, `pc-software`, `online-tools`, `ai-directory`, `github-projects`, `games-entertainment`, `websites-resources`, `universal-search`, `personal-library`, `community`, `notifications`, `engagement-system`, `vouchlinks` |
| `infrastructure` | Storage (object/CDN), video processing (FFmpeg/HLS), background jobs, monitoring, security, backups, SEO/performance/accessibility | `core-foundation` |

## Dependency Graph

```
core-foundation
    │
    ├── drama-streaming
    ├── android-apps
    ├── pc-software
    ├── online-tools
    ├── ai-directory
    ├── github-projects
    ├── games-entertainment
    ├── websites-resources
    │
    ├── universal-search ────────────────────────┐
    ├── personal-library ────────────────────────┤
    ├── community ───────────────────────────────┤   (depend on content modules)
    ├── notifications ───────────────────────────┤
    ├── engagement-system ───────────────────────┤
    │
    ├── vouchlinks (depends on engagement-system)
    │
    ├── admin-dashboard (depends on ALL above)
    │
    └── infrastructure (parallel with content modules)
```

## Build Order (Phased)

### Phase 1: Foundation (Week 1-2)
1. `core-foundation` — Project init, design system, database, auth, roles, admin shell

### Phase 2: Content Modules — Parallelizable (Week 3-8)
*These 8 modules can be built in parallel by different agents/teams:*
2. `drama-streaming`
3. `android-apps`
4. `pc-software`
5. `online-tools`
6. `ai-directory`
7. `github-projects`
8. `games-entertainment`
9. `websites-resources`
10. `infrastructure` (storage, video processing, background jobs, monitoring)

### Phase 3: Cross-Cutting Features (Week 9-12)
*Sequential within phase, but can start after first content module is ready:*
11. `universal-search` (needs at least 2-3 content modules for meaningful indexing)
12. `personal-library` (needs content modules to save)
13. `community` (needs personal-library for collections)
14. `notifications` (needs content modules to follow)
15. `engagement-system` (needs drama/apps/tools content)
16. `vouchlinks` (needs engagement-system)

### Phase 4: Administration & Polish (Week 13-16)
17. `admin-dashboard` (aggregates all management modules)
18. Integration testing, security hardening, performance optimization, deployment prep

## Module Spec Files (to be created after map approval)

Each module will receive its own spec document:
- `SPEC-core-foundation.md`
- `SPEC-drama-streaming.md`
- `SPEC-android-apps.md`
- `SPEC-pc-software.md`
- `SPEC-online-tools.md`
- `SPEC-ai-directory.md`
- `SPEC-github-projects.md`
- `SPEC-games-entertainment.md`
- `SPEC-websites-resources.md`
- `SPEC-universal-search.md`
- `SPEC-personal-library.md`
- `SPEC-community.md`
- `SPEC-notifications.md`
- `SPEC-engagement-system.md`
- `SPEC-vouchlinks.md`
- `SPEC-admin-dashboard.md`
- `SPEC-infrastructure.md`

## Key Architectural Decisions (for review)

1. **Monorepo vs. multi-repo**: Single Next.js monorepo with module folders under `src/modules/` — enables shared types, design system, and atomic deploys while keeping code ownership clear.

2. **Database**: Single PostgreSQL database with schema prefixes per module (`drama_`, `apps_`, `tools_`, etc.) — simplifies transactions, backups, and cross-module queries (universal search, personal library).

3. **Authentication**: Supabase Auth (or NextAuth) with role-based access — `user`, `admin`, `moderator`, `content_editor` roles defined in `core-foundation`.

4. **Video processing**: Offloaded to dedicated background workers (separate service/queue) — not in the Next.js deployment. Uses FFmpeg → HLS, stores in object storage (S3/R2), delivers via Cloudflare CDN.

5. **File storage**: All large assets (videos, APKs, installers, tool outputs) in object storage with signed URLs — never in Vercel filesystem.

6. **API design**: RESTful endpoints per module under `/api/modules/<module>/...` + GraphQL gateway for universal search and personal library cross-module queries.

7. **Admin interface**: Separate `/admin` route with its own layout, protected by `admin` role — not just a toggle in the main UI.

8. **Engagement/VouchLinks**: Implemented as configurable campaign engine — not hardcoded flows. Tasks, steps, cooldowns all data-driven.

## Risks and Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Video processing costs/scale | High | Start with HLS + Cloudflare Stream or Mux; evaluate self-hosted FFmpeg workers only if volume justifies |
| APK/software legal liability | High | Strict "authorised sources only" policy; malware scanning; clear disclaimers; takedown workflow |
| Universal search relevance | Medium | Start with PostgreSQL full-text + pg_trgm; upgrade to Meilisearch/Typesense if needed |
| Engagement system abuse | Medium | Server-side verification; rate limits; configurable cooldowns; fraud detection in vouchlinks |
| Admin dashboard complexity | High | Build incrementally per module; shared admin components; RBAC from day one |
| Mobile performance (vertical video) | High | PWA with service worker; lazy-loaded player; adaptive quality; data-saver mode |

## Open Questions (need human input)

1. **Platform name & branding** — Required for design system, SEO, PWA manifest, app store listings.

2. **Video hosting strategy** — Self-hosted FFmpeg workers + object storage vs. managed (Mux, Cloudflare Stream, Bunny)? Cost vs. control trade-off.

3. **APK/software sourcing** — Will you integrate with official stores (Play Store API, Microsoft Store, Homebrew, Scoop) or only manual uploads + verified external links?

4. **AI directory data source** — Manual curation only, or aggregate from APIs (Hugging Face, Replicate, OpenRouter, etc.)?

5. **GitHub data freshness** — Real-time API calls (rate limited) vs. scheduled sync (stale but fast)? Hybrid?

6. **Monetisation partners** — Which ad networks/affiliate programs for VouchLinks? Need their SDK/integration specs early.

7. **Target launch scope** — Which 3-4 content modules for MVP? (Recommend: drama, apps, tools, AI directory)

8. **Team composition** — How many developers? Affects parallelization of Phase 2.

---

**Please review this capability map. Approve to proceed with individual module specs, or request changes.**