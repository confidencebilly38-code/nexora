# Module Specifications Index

All module specs for the All-in-One Digital Entertainment Platform.

## Capability Map
- [`CAPABILITY_MAP.md`](CAPABILITY_MAP.md) — Module definitions, dependency graph, build order, architectural decisions

## Phase 1: Foundation
| Spec | Module ID | Status | Est. Effort |
|------|-----------|--------|-------------|
| [`SPEC-core-foundation.md`](SPEC-core-foundation.md) | `core-foundation` | ✅ Complete | 2-3 weeks |

## Phase 2: Content Modules (Parallelizable)
| Spec | Module ID | Dependencies | Est. Effort |
|------|-----------|--------------|-------------|
| [`SPEC-drama-streaming.md`](SPEC-drama-streaming.md) | `drama-streaming` | core-foundation | 8-12 weeks |
| [`SPEC-android-apps.md`](SPEC-android-apps.md) | `android-apps` | core-foundation | 6-8 weeks |
| [`SPEC-pc-software.md`](SPEC-pc-software.md) | `pc-software` | core-foundation | 4-6 weeks |
| [`SPEC-online-tools.md`](SPEC-online-tools.md) | `online-tools` | core-foundation | 8-10 weeks |
| [`SPEC-ai-directory.md`](SPEC-ai-directory.md) | `ai-directory` | core-foundation | 5-7 weeks |
| [`SPEC-github-projects.md`](SPEC-github-projects.md) | `github-projects` | core-foundation | 5-7 weeks |
| [`SPEC-games-entertainment.md`](SPEC-games-entertainment.md) | `games-entertainment` | core-foundation | 4-6 weeks |
| [`SPEC-websites-resources.md`](SPEC-websites-resources.md) | `websites-resources` | core-foundation | 4-5 weeks |
| [`SPEC-infrastructure.md`](SPEC-infrastructure.md) | `infrastructure` | core-foundation | 4-6 weeks (ongoing) |

## Phase 3: Cross-Cutting Features (Sequential, start after 2+ content modules)
| Spec | Module ID | Dependencies | Est. Effort |
|------|-----------|--------------|-------------|
| [`SPEC-universal-search.md`](SPEC-universal-search.md) | `universal-search` | core-foundation + 2 content modules | 4-5 weeks |
| [`SPEC-personal-library.md`](SPEC-personal-library.md) | `personal-library` | core-foundation + 3 content modules | 4-5 weeks |
| [`SPEC-community.md`](SPEC-community.md) | `community` | core-foundation + personal-library + 3 content modules | 5-6 weeks |
| [`SPEC-notifications.md`](SPEC-notifications.md) | `notifications` | core-foundation + personal-library + content modules | 4-5 weeks |
| [`SPEC-engagement-system.md`](SPEC-engagement-system.md) | `engagement-system` | core-foundation + drama/apps/tools | 4-5 weeks |
| [`SPEC-vouchlinks.md`](SPEC-vouchlinks.md) | `vouchlinks` | core-foundation + engagement-system | 4-5 weeks |

## Phase 4: Administration & Polish
| Spec | Module ID | Dependencies | Est. Effort |
|------|-----------|--------------|-------------|
| [`SPEC-admin-dashboard.md`](SPEC-admin-dashboard.md) | `admin-dashboard` | ALL above modules | 6-8 weeks |

---

## Total Estimated Timeline

```
Phase 1 (Foundation):          ████ 2-3 weeks
Phase 2 (Content - Parallel):  ████████████ 8-12 weeks (longest module)
Phase 3 (Cross-Cutting):       ████████████ 12-15 weeks (sequential)
Phase 4 (Admin):               ██████ 6-8 weeks
────────────────────────────────────────────────
Total:                         ~28-38 weeks (7-9 months)
```

With 3-4 developers working in parallel on Phase 2, calendar time reduces significantly.

## Module Dependency Graph

```
core-foundation
    │
    ├── drama-streaming ──────────────────┐
    ├── android-apps ─────────────────────┤
    ├── pc-software ──────────────────────┤
    ├── online-tools ─────────────────────┤  (Phase 2: Parallel)
    ├── ai-directory ─────────────────────┤
    ├── github-projects ──────────────────┤
    ├── games-entertainment ──────────────┤
    ├── websites-resources ───────────────┤
    └── infrastructure ───────────────────┘
           │
           ▼
universal-search ◄──────────────────────── (needs 2+ content modules)
           │
           ▼
personal-library ◄──────────────────────── (needs 3+ content modules)
           │
           ▼
community ◄─────────────────────────────── (needs personal-library)
           │
           ▼
notifications ◄─────────────────────────── (needs content events)
           │
           ▼
engagement-system ◄─────────────────────── (needs drama/apps/tools)
           │
           ▼
vouchlinks ◄────────────────────────────── (needs engagement-system)
           │
           ▼
admin-dashboard ◄───────────────────────── (needs ALL modules)
```

## Open Questions Requiring Decisions

### Before Phase 1
1. **Platform name & branding** — Needed for design system, PWA, SEO
2. **Video hosting strategy** — Self-hosted FFmpeg vs. Mux/Cloudflare Stream/Bunny
3. **Team composition** — How many developers? Affects Phase 2 parallelization

### Before Phase 2
4. **APK/software sourcing** — Official store APIs vs. manual + verified links?
5. **AI directory data** — Manual curation vs. API aggregation (HF, Replicate, OpenRouter)?
6. **GitHub sync strategy** — Real-time webhooks vs. scheduled (rate limits)?
7. **Monetisation partners** — Which ad networks for VouchLinks?

### Before Phase 3
8. **Search engine** — pg_trgm MVP → Meilisearch at what scale?
9. **Social follow verification** — Click-through only or OAuth callbacks?
10. **Email provider** — Resend, SendGrid, Postmark, SES?
11. **Push notifications** — Self-hosted Web Push vs. Firebase/OneSignal?

---

## Next Steps

1. **Approve specs** — Review each spec, request changes if needed
2. **Answer open questions** — Critical for implementation planning
3. **Create task breakdown** — Run `planning-and-task-breakdown` on approved specs
4. **Initialize repository** — `core-foundation` implementation begins

## Spec Format

Each spec follows the structure:
- **Objective** — What we're building and success criteria
- **Dependencies** — Required modules
- **Tech Stack Additions** — Beyond core foundation
- **Database Schema** — Prisma models for the module
- **API Endpoints** — Public, User, Admin endpoints
- **Frontend Routes** — Pages and their purposes
- **Key Components** — React component architecture
- **Success Criteria** — Checklist for done
- **Open Questions** — Decisions needed before implementation