# Spec: GitHub & Developer Projects Directory

## Module ID
`github-projects`

## Objective
Build a GitHub repository discovery center with detailed listings, file exploration, release tracking, project health indicators, and admin management.

**Success looks like:** Users can browse repos by language/framework/topic, view README, explore files, see releases, track project health, and admins can import/sync repos with GitHub API.

## Dependencies
- `core-foundation`

## Tech Stack Additions

| Layer | Technology | Purpose |
|-------|------------|---------|
| GitHub API | Octokit.js | Repository data, contents, releases |
| Markdown Rendering | `react-markdown` + `rehype` plugins | README rendering with syntax highlighting |
| Syntax Highlighting | `shiki` / `prismjs` | Code blocks in README |
| File Tree | Custom recursive component | Repository file browser |
| Sync Jobs | BullMQ + GitHub webhooks | Automated sync |

## Database Schema (GitHub Projects Module)

```prisma
// prisma/schema.prisma (github-projects portion)

model GitHubRepo {
  id              String        @id @default(cuid())
  githubId        Int           @unique // GitHub repository ID
  slug            String        @unique // owner/name
  owner           String
  name            String
  fullName        String        // owner/name
  description     String?       @db.Text
  homepage        String?
  logoUrl         String?       // From social preview or custom
  topics          String[]
  language        String?
  languages       Json?         // { "TypeScript": 45000, "CSS": 12000 }
  stars           Int           @default(0)
  forks           Int           @default(0)
  watchers        Int           @default(0)
  openIssues      Int           @default(0)
  license         String?       // SPDX identifier
  licenseUrl      String?
  isFork          Boolean       @default(false)
  isArchived      Boolean       @default(false)
  isTemplate      Boolean       @default(false)
  isPrivate       Boolean       @default(false)
  defaultBranch   String        @default("main")
  createdAt       DateTime      // GitHub created_at
  pushedAt        DateTime      // GitHub pushed_at
  updatedAt       DateTime      @updatedAt // Our last sync
  lastSyncedAt    DateTime?
  syncStatus      SyncStatus    @default(PENDING)
  syncError       String?
  categoryId      String?
  category        RepoCategory? @relation(fields: [categoryId], references: [id], onDelete: SetNull)
  tagIds          String[]
  healthStatus    HealthStatus  @default(UNKNOWN)
  healthCheckedAt DateTime?
  readmeContent   String?       @db.Text // Cached rendered HTML
  readmeFetchedAt DateTime?

  releases        Release[]
  contributors    Contributor[]
  dependencies    Dependency[]
  issues          Issue[]
  pullRequests    PullRequest[]
  favourites      FavouriteRepo[]
  collections     RepoCollectionItem[]
  alternatives    RepoAlternative[]

  @@index([slug])
  @@index([owner])
  @@index([language])
  @@index([topics])
  @@index([stars])
  @@index([pushedAt])
  @@index([healthStatus])
  @@index([syncStatus])
}

enum SyncStatus {
  PENDING
  SYNCING
  COMPLETED
  FAILED
  RATE_LIMITED
}

enum HealthStatus {
  ACTIVE
  RECENTLY_UPDATED
  STALE
  ARCHIVED
  INACTIVE
  UNKNOWN
  SECURITY_ADVISORY
}

model RepoCategory {
  id          String   @id @default(cuid())
  slug        String   @unique
  name        String
  description String?
  icon        String?
  parentId    String?
  parent      RepoCategory? @relation("RepoCatHierarchy", fields: [parentId], references: [id], onDelete: SetNull)
  children    RepoCategory[] @relation("RepoCatHierarchy")
  order       Int      @default(0)
  repos       GitHubRepo[]

  @@index([slug])
}

model Release {
  id              String   @id @default(cuid())
  repoId          String
  repo            GitHubRepo @relation(fields: [repoId], references: [id], onDelete: Cascade)
  githubId        Int      @unique
  tagName         String
  name            String?
  body            String?  @db.Text
  isDraft         Boolean  @default(false)
  isPrerelease    Boolean  @default(false)
  publishedAt     DateTime
  createdAt       DateTime
  assets          ReleaseAsset[]

  @@index([repoId])
  @@index([publishedAt])
}

model ReleaseAsset {
  id          String   @id @default(cuid())
  releaseId   String
  release     Release  @relation(fields: [releaseId], references: [id], onDelete: Cascade)
  githubId    Int
  name        String
  size        Int
  downloadUrl String
  contentType String?
  downloadCount Int    @default(0)
}

model Contributor {
  id              String   @id @default(cuid())
  repoId          String
  repo            GitHubRepo @relation(fields: [repoId], references: [id], onDelete: Cascade)
  githubLogin     String
  githubId        Int
  avatarUrl       String
  contributions   Int
  profileUrl      String
  createdAt       DateTime @default(now())

  @@unique([repoId, githubId])
  @@index([repoId])
}

model Dependency {
  id              String   @id @default(cuid())
  repoId          String
  repo            GitHubRepo @relation(fields: [repoId], references: [id], onDelete: Cascade)
  name            String
  version         String?
  packageManager  PackageManager
  isDev           Boolean  @default(false)
  license         String?
  vulnerabilityCount Int   @default(0)
  createdAt       DateTime @default(now())

  @@index([repoId])
  @@index([name])
}

enum PackageManager {
  NPM
  YARN
  PNPM
  PIP
  CARGO
  GO_MOD
  MAVEN
  GRADLE
  COMPOSER
  NUGET
  HEX
  PUB
  SWIFT_PM
  COCOAPODS
  OTHER
}

model Issue {
  id          String   @id @default(cuid())
  repoId      String
  repo        GitHubRepo @relation(fields: [repoId], references: [id], onDelete: Cascade)
  githubId    Int
  number      Int
  title       String
  state       IssueState
  labels      String[]
  assignees   String[]
  createdAt   DateTime
  updatedAt   DateTime
  closedAt    DateTime?

  @@unique([repoId, number])
  @@index([repoId, state])
}

enum IssueState {
  OPEN
  CLOSED
}

model PullRequest {
  id        String   @id @default(cuid())
  repoId    String
  repo      GitHubRepo @relation(fields: [repoId], references: [id], onDelete: Cascade)
  githubId  Int
  number    Int
  title     String
  state     PRState
  isDraft   Boolean  @default(false)
  labels    String[]
  createdAt DateTime
  updatedAt DateTime
  mergedAt  DateTime?

  @@unique([repoId, number])
  @@index([repoId, state])
}

enum PRState {
  OPEN
  CLOSED
  MERGED
}

model FavouriteRepo {
  id      String   @id @default(cuid())
  userId  String
  user    User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  repoId  String
  repo    GitHubRepo @relation(fields: [repoId], references: [id], onDelete: Cascade)
  createdAt DateTime @default(now())

  @@unique([userId, repoId])
}

model RepoCollection {
  id          String   @id @default(cuid())
  slug        String   @unique
  name        String
  description String?
  isPublic    Boolean  @default(true)
  createdById String
  createdBy   User     @relation(fields: [createdById], references: [id], onDelete: Cascade)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  items       RepoCollectionItem[]
}

model RepoCollectionItem {
  id            String       @id @default(cuid())
  collectionId  String
  collection    RepoCollection @relation(fields: [collectionId], references: [id], onDelete: Cascade)
  repoId        String
  repo          GitHubRepo   @relation(fields: [repoId], references: [id], onDelete: Cascade)
  order         Int          @default(0)
  addedAt       DateTime     @default(now())

  @@unique([collectionId, repoId])
}

model RepoAlternative {
  id          String   @id @default(cuid())
  repoId      String
  repo        GitHubRepo @relation("RepoAlternatives", fields: [repoId], references: [id], onDelete: Cascade)
  alternativeId String
  alternative   GitHubRepo @relation("AlternativeOf", fields: [alternativeId], references: [id], onDelete: Cascade)
  reason      String?
  createdAt   DateTime @default(now())

  @@unique([repoId, alternativeId])
}

// ===== SEARCH FILTERS =====
model RepoSearchFilter {
  id          String   @id @default(cuid())
  userId      String?
  user        User?    @relation(fields: [userId], references: [id], onDelete: Cascade)
  name        String
  filters     Json     // { language, framework, topic, license, platform, etc. }
  isDefault   Boolean  @default(false)
  createdAt   DateTime @default(now())
}
```

## API Endpoints

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/api/modules/github/repos` | List repos (filters: language, topic, stars, license, health, etc.) | Public |
| GET | `/api/modules/github/repos/:slug` | Repo detail | Public |
| GET | `/api/modules/github/repos/:slug/readme` | Rendered README HTML | Public |
| GET | `/api/modules/github/repos/:slug/tree` | File tree (path parameter) | Public |
| GET | `/api/modules/github/repos/:slug/blob` | File content (path, ref) | Public |
| GET | `/api/modules/github/repos/:slug/releases` | Releases with assets | Public |
| GET | `/api/modules/github/repos/:slug/dependencies` | Dependencies + vulnerabilities | Public |
| GET | `/api/modules/github/repos/:slug/contributors` | Contributors | Public |
| GET | `/api/modules/github/repos/:slug/issues` | Issues (state, labels) | Public |
| GET | `/api/modules/github/repos/:slug/pulls` | Pull requests | Public |
| GET | `/api/modules/github/categories` | Category tree | Public |
| GET | `/api/modules/github/trending` | Trending (stars/week, forks/week) | Public |
| POST | `/api/modules/github/repos/:slug/favourite` | Favourite toggle | User |
| GET | `/api/modules/github/user/favourites` | User's favourites | User |

### Admin
| Method | Path | Description | Auth |
|--------|------|-------------|------|
| POST | `/api/admin/github/repos/import` | Import by URL (owner/name) | Admin/Editor |
| POST | `/api/admin/github/repos/bulk-import` | Bulk import from list | Admin/Editor |
| POST | `/api/admin/github/repos/:id/sync` | Manual sync | Admin/Editor |
| POST | `/api/admin/github/repos/sync-all` | Sync all (scheduled) | Admin |
| GET | `/api/admin/github/sync-status` | Sync queue status | Admin |
| POST | `/api/admin/github/categories` | Manage categories | Admin/Editor |
| POST | `/api/admin/github/repos/:id/health-check` | Manual health check | Admin |

## GitHub Sync Strategy

```
Scheduled Job (every 6 hours):
1. Fetch repos needing sync (stale > 6h, or webhook triggered)
2. For each repo:
   - GET /repos/{owner}/{repo} (basic info)
   - GET /repos/{owner}/{repo}/languages
   - GET /repos/{owner}/{repo}/topics
   - GET /repos/{owner}/{repo}/releases (latest 10)
   - GET /repos/{owner}/{repo}/contributors (top 20)
   - GET /repos/{owner}/{repo}/dependency-graph/dependencies (SBOM)
   - GET /repos/{owner}/{repo}/readme (rendered)
   - Update health status based on:
     * pushedAt > 30 days ago -> STALE
     * pushedAt > 180 days ago -> INACTIVE
     * isArchived -> ARCHIVED
     * Security advisories (GitHub API) -> SECURITY_ADVISORY
     * Else -> ACTIVE
3. Rate limit handling: exponential backoff, queue remaining
4. Webhook: Configure GitHub webhook for push, release, star events → immediate sync
```

## Frontend Routes

| Route | Description |
|-------|-------------|
| `/github` | Homepage (trending, featured, categories, search) |
| `/github/explore` | Browse with filters sidebar |
| `/github/:owner/:name` | Repo detail (README, stats, releases, deps) |
| `/github/:owner/:name/tree` | File browser |
| `/github/:owner/:name/blob/:path` | File view |
| `/github/:owner/:name/releases` | Releases page |
| `/github/:owner/:name/dependencies` | Dependencies + vulnerabilities |
| `/github/category/:slug` | Category view |
| `/github/trending` | Trending repos |
| `/my/github/favourites` | Starred repos |
| `/admin/github` | GitHub Manager |

## Key Components

### Repo Detail (`components/github/detail/`)
```
RepoHeader.tsx               # Owner/name, stars, forks, license, language badges
RepoDescription.tsx          # Description + homepage link
RepoReadme.tsx               # Rendered README with syntax highlighting
RepoStats.tsx                # Stars/forks/watchers/issues charts
RepoReleases.tsx             # Release list with asset downloads
RepoFileTree.tsx             # Recursive file tree with lazy loading
RepoFileView.tsx             # Syntax highlighted file content
RepoDependencies.tsx         # Dependency table with vulnerability badges
RepoContributors.tsx         # Avatar grid
RepoHealthBadge.tsx          # ACTIVE/STALE/ARCHIVED/SECURITY
RepoActions.tsx              # Star, fork, clone, download, open in GitHub
```

### Discovery (`components/github/discovery/`)
```
RepoGrid.tsx                 # Cards with key stats
RepoCard.tsx                 # Owner/name, description, stars, language, topics
FilterSidebar.tsx            # Language, framework, topic, license, health, platform
TrendingTabs.tsx             # Daily/Weekly/Monthly trending
SearchAutocomplete.tsx       # Owner/name, topics search
```

### Admin (`components/admin/github/`)
```
RepoManager.tsx              # List, sync status, health, bulk actions
ImportModal.tsx              # Single URL or bulk paste
SyncQueue.tsx                # Pending/syncing/failed with retry
CategoryManager.tsx          # Category tree
HealthDashboard.tsx          # Repos by health status, security advisories
```

## Success Criteria

- [ ] Import repo by GitHub URL (auto-fetch all metadata)
- [ ] Scheduled sync updates stars, releases, pushedAt, health
- [ ] README renders with syntax highlighting, images, links
- [ ] File tree browses directories, shows file sizes
- [ ] File view with syntax highlighting (100+ languages)
- [ ] Releases show assets with download counts
- [ ] Dependencies table shows vulnerabilities (GitHub Advisory DB)
- [ ] Health badges accurate (active/stale/archived/security)
- [ ] Trending page computes stars/week, forks/week
- [ ] Filters: language, framework, topic, license, platform, health
- [ ] Alternatives suggested on repo detail
- [ ] Rate limit handling with graceful degradation
- [ ] Webhook integration for real-time updates

## Open Questions

1. **GitHub App vs. PAT** — GitHub App (higher rate limits, webhooks) or Personal Access Token?
2. **Private repos** — Support for user's private repos (OAuth)?
3. **Code search** — Integrate GitHub Code Search API?
4. **Dependency graph depth** — Direct only or transitive?
5. **SBOM export** — Generate CycloneDX/SPDJSON for repos?
6. **Termux/Android filter** — Special topic tag for mobile-compatible projects?

---

**Module Status:** Spec complete. Ready for implementation after `core-foundation`.
**Estimated Effort:** Medium (5-7 weeks)
**Parallelization:** Can build in parallel with other Phase 2 content modules.