# NEXORA - All-in-One Digital Entertainment Platform

> **Discover More. Do More.**
> Your gateway to entertainment, technology, AI and digital resources.

## Repository Structure

```
nexora/
├── SPEC-*.md              # 17 module specifications
├── CAPABILITY_MAP.md      # Module definitions & build order
├── SPECS_INDEX.md         # Phase breakdown
├── digital-platform/      # Next.js application
└── docs/                  # Additional documentation (to be added)
```

## Quick Start

### Development in GitHub Codespace

```bash
# The codespace is already set up with the repository
cd digital-platform

# Install dependencies
pnpm install

# Set up environment
cp .env.example .env.local
# Edit .env.local with your configuration

# Set up database
pnpm db:generate
pnpm db:push
pnpm db:seed

# Start development
pnpm dev
```

### Local Development

```bash
# Clone the repository
git clone https://github.com/confidencebilly38-code/nexora.git
cd nexora/digital-platform

# Follow the same steps as above
```

## Module Specifications

All 17 modules are fully specified in the root directory:

| Module | Specification | Phase |
|--------|---------------|-------|
| Core Foundation | `SPEC-core-foundation.md` | 1 |
| Drama Streaming | `SPEC-drama-streaming.md` | 2 |
| Android Apps | `SPEC-android-apps.md` | 2 |
| PC Software | `SPEC-pc-software.md` | 2 |
| Online Tools | `SPEC-online-tools.md` | 2 |
| AI Directory | `SPEC-ai-directory.md` | 2 |
| GitHub Projects | `SPEC-github-projects.md` | 2 |
| Games | `SPEC-games-entertainment.md` | 2 |
| Websites | `SPEC-websites-resources.md` | 2 |
| Infrastructure | `SPEC-infrastructure.md` | 2 |
| Universal Search | `SPEC-universal-search.md` | 3 |
| Personal Library | `SPEC-personal-library.md` | 3 |
| Community | `SPEC-community.md` | 3 |
| Notifications | `SPEC-notifications.md` | 3 |
| Engagement System | `SPEC-engagement-system.md` | 3 |
| VouchLinks | `SPEC-vouchlinks.md` | 3 |
| Admin Dashboard | `SPEC-admin-dashboard.md` | 4 |

## Build Phases

1. **Phase 1 - Foundation** (2-3 weeks): Core setup, design system, auth, database
2. **Phase 2 - Content Modules** (8-12 weeks): 8 modules + infrastructure in parallel
3. **Phase 3 - Cross-Cutting** (12-15 weeks): Search, library, community, notifications, engagement, vouchlinks
4. **Phase 4 - Admin & Polish** (6-8 weeks): Admin dashboard, integration testing

**Total: ~28-38 weeks (7-9 months)**

## Technology Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS
- **Backend**: Next.js API routes, Prisma ORM
- **Database**: PostgreSQL (Supabase/Neon/Railway)
- **Auth**: NextAuth.js v5 with role-based access
- **UI**: Radix UI primitives + custom components
- **State**: Zustand + TanStack Query
- **Testing**: Vitest + Playwright
- **Hosting**: Vercel
- **Storage**: Cloudflare R2 / S3-compatible
- **Video**: FFmpeg + HLS streaming
- **Queue**: BullMQ + Redis (Upstash)

## Documentation

- [Module Specifications Index](./SPECS_INDEX.md)
- [Capability Map](./CAPABILITY_MAP.md)
- [Application README](./digital-platform/README.md)

## Default Credentials (Development)

- **Admin**: `admin@nexora.local` / `admin123`
- **Demo**: `demo@nexora.local` / `demo123`

## License

MIT License