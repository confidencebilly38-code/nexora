# Spec: Android Apps & APK Module

## Module ID
`android-apps`

## Objective
Build a complete Android app discovery and download platform with detailed listings, version management, file verification, device compatibility checking, and admin management tools.

**Success looks like:** Users can discover apps, view detailed info with screenshots/changelogs, verify file integrity (SHA-256, signatures), check device compatibility, download APK/XAPK/APKM with progress, and admins can manage catalog with bulk uploads and external source integration.

## Dependencies
- `core-foundation` (auth, database, design system, admin shell, file storage)

## Tech Stack Additions

| Layer | Technology | Purpose |
|-------|------------|---------|
| File Validation | Custom + `apk-parser` | APK/XAPK/APKM parsing, cert extraction |
| Malware Scanning | ClamAV / VirusTotal API | Suspicious file detection |
| Checksums | Node `crypto` | SHA-256 verification |
| Download | Resumable downloads via signed URLs | Large file delivery |
| External APIs | Play Store scraper / 42matters | Metadata enrichment |

## Database Schema (Android Apps Module)

```prisma
// prisma/schema.prisma (android-apps portion)

model AndroidApp {
  id              String        @id @default(cuid())
  slug            String        @unique
  packageName     String        @unique
  name            String
  shortDescription String?      @db.Text
  description     String        @db.Text
  editorialReview String?       @db.Text
  iconUrl         String?
  screenshots     String[]
  featureGraphic  String?
  developerName   String
  developerId     String?       // Play Store developer ID
  developerEmail  String?
  developerWebsite String?
  categoryId      String
  category        AppCategory   @relation(fields: [categoryId], references: [id])
  tagIds          String[]
  latestVersion   String
  latestVersionCode Int
  minSdkVersion   Int
  targetSdkVersion Int
  supportedAbis   String[]      // ["arm64-v8a", "armeabi-v7a", "x86_64", "x86"]
  fileSize        Int           // Bytes (latest version)
  contentRating   ContentRating @default(EVERYONE)
  contentDescriptors String[]
  permissions     Json?         // [{ name: "CAMERA", reason: "..." }]
  releaseDate     DateTime?
  updatedAt       DateTime      @updatedAt
  createdAt       DateTime      @default(now())
  status          AppStatus     @default(PUBLISHED)
  visibility      Visibility    @default(PUBLISHED)
  sourceType      SourceType    @default(MANUAL)
  sourceUrl       String?       // Original source URL
  externalIds     Json?         // Play Store, APKMirror, etc.
  downloadCount   Int           @default(0)
  rating          Float         @default(0)
  ratingCount     Int           @default(0)
  isFeatured      Boolean       @default(false)
  isVerified      Boolean       @default(false) // Developer verified
  verificationNotes String?     @db.Text

  versions        AppVersion[]
  ratings         AppRating[]
  reviews         AppReview[]
  downloads       AppDownload[]
  favourites      FavouriteApp[]
  collections     AppCollectionItem[]
  alternatives    AppAlternative[]

  @@index([slug])
  @@index([packageName])
  @@index([categoryId])
  @@index([status])
  @@index([isFeatured])
  @@index([downloadCount])
  @@index([rating])
}

enum AppStatus {
  ACTIVE
  DEPRECATED
  REMOVED
  PENDING_REVIEW
}

enum SourceType {
  MANUAL
  PLAY_STORE
  APK_MIRROR
  GITHUB
  F_DROID
  DEVELOPER_SITE
  OTHER
}

enum ContentRating {
  EVERYONE
  EVERYONE_10
  TEEN
  MATURE_17
  ADULT
  UNRATED
}

model AppVersion {
  id              String        @id @default(cuid())
  appId           String
  app             AndroidApp    @relation(fields: [appId], references: [id], onDelete: Cascade)
  versionName     String        // "1.2.3"
  versionCode     Int           // 123
  changelog       String?       @db.Text
  fileName        String
  fileSize        Int           // Bytes
  fileUrl         String        // Signed download URL
  sha256          String        @unique // SHA-256 checksum
  signatureInfo   Json?         // Certificate info from APK
  minSdkVersion   Int
  targetSdkVersion Int
  supportedAbis   String[]
  isSplitApk      Boolean       @default(false) // XAPK/APKM
  splitApks       Json?         // [{ split: "base", url: "...", sha256: "..." }]
  releaseDate     DateTime
  status          VersionStatus @default(PUBLISHED)
  downloadCount   Int           @default(0)
  createdAt       DateTime      @default(now())

  downloads       AppDownload[]

  @@unique([appId, versionCode])
  @@index([appId])
  @@index([versionCode])
  @@index([status])
}

enum VersionStatus {
  DRAFT
  PUBLISHED
  DEPRECATED
  REMOVED
}

model AppCategory {
  id          String   @id @default(cuid())
  slug        String   @unique
  name        String
  description String?
  icon        String?
  parentId    String?
  parent      AppCategory? @relation("CategoryHierarchy", fields: [parentId], references: [id], onDelete: SetNull)
  children    AppCategory[] @relation("CategoryHierarchy")
  order       Int      @default(0)
  isActive    Boolean  @default(true)
  apps        AndroidApp[]

  @@index([parentId])
  @@index([slug])
}

model AppDownload {
  id          String        @id @default(cuid())
  userId      String
  user        User          @relation(fields: [userId], references: [id], onDelete: Cascade)
  appId       String
  app         AndroidApp    @relation(fields: [appId], references: [id], onDelete: Cascade)
  versionId   String
  version     AppVersion    @relation(fields: [versionId], references: [id], onDelete: Cascade)
  fileUrl     String
  fileSize    Int
  sha256      String
  status      DownloadStatus @default(PENDING)
  progress    Int           @default(0)
  downloadedAt DateTime?
  createdAt   DateTime      @default(now())

  @@index([userId])
  @@index([appId])
  @@index([versionId])
  @@index([status])
}

model AppRating {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  appId     String
  app       AndroidApp @relation(fields: [appId], references: [id], onDelete: Cascade)
  score     Int      // 1-5
  createdAt DateTime @default(now())

  @@unique([userId, appId])
  @@index([appId])
}

model AppReview {
  id          String       @id @default(cuid())
  userId      String
  user        User         @relation(fields: [userId], references: [id], onDelete: Cascade)
  appId       String
  app         AndroidApp   @relation(fields: [appId], references: [id], onDelete: Cascade)
  versionId   String?
  version     AppVersion?  @relation(fields: [versionId], references: [id], onDelete: SetNull)
  title       String
  content     String       @db.Text
  rating      Int          // 1-5
  helpfulCount Int         @default(0)
  status      ReviewStatus @default(PUBLISHED)
  createdAt   DateTime     @default(now())
  updatedAt   DateTime     @updatedAt

  @@index([appId])
  @@index([userId])
  @@index([status])
}

enum ReviewStatus {
  PUBLISHED
  HIDDEN
  DELETED
  PENDING_MODERATION
}

model FavouriteApp {
  id      String   @id @default(cuid())
  userId  String
  user    User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  appId   String
  app     AndroidApp @relation(fields: [appId], references: [id], onDelete: Cascade)
  createdAt DateTime @default(now())

  @@unique([userId, appId])
}

model AppCollection {
  id          String   @id @default(cuid())
  slug        String   @unique
  name        String
  description String?
  coverUrl    String?
  isPublic    Boolean  @default(true)
  createdById String
  createdBy   User     @relation(fields: [createdById], references: [id], onDelete: Cascade)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  items       AppCollectionItem[]
}

model AppCollectionItem {
  id            String       @id @default(cuid())
  collectionId  String
  collection    AppCollection @relation(fields: [collectionId], references: [id], onDelete: Cascade)
  appId         String
  app           AndroidApp   @relation(fields: [appId], references: [id], onDelete: Cascade)
  order         Int          @default(0)
  addedAt       DateTime     @default(now())

  @@unique([collectionId, appId])
}

model AppAlternative {
  id          String   @id @default(cuid())
  appId       String
  app         AndroidApp @relation("AppAlternatives", fields: [appId], references: [id], onDelete: Cascade)
  alternativeId String
  alternative   AndroidApp @relation("AlternativeOf", fields: [alternativeId], references: [id], onDelete: Cascade)
  reason      String?
  createdAt   DateTime @default(now())

  @@unique([appId, alternativeId])
}
```

## API Endpoints (Android Apps Module)

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/api/modules/apps/apps` | List apps (filters, pagination, search) | Public |
| GET | `/api/modules/apps/apps/:slug` | App detail with versions | Public |
| GET | `/api/modules/apps/apps/:slug/versions` | Version history | Public |
| GET | `/api/modules/apps/apps/:slug/compare` | Compare versions | Public |
| GET | `/api/modules/apps/categories` | Category tree | Public |
| POST | `/api/modules/apps/apps/:slug/download` | Initiate download (latest) | User* |
| POST | `/api/modules/apps/versions/:id/download` | Download specific version | User* |
| POST | `/api/modules/apps/apps/:slug/favourite` | Favourite toggle | User |
| GET | `/api/modules/apps/user/downloads` | User download history | User |
| POST | `/api/modules/apps/compatibility/check` | Check device compatibility | Public |

### Admin Endpoints
| Method | Path | Description | Auth |
|--------|------|-------------|------|
| POST | `/api/admin/apps/apps` | Create app | Admin/Editor |
| PATCH | `/api/admin/apps/apps/:id` | Update app | Admin/Editor |
| DELETE | `/api/admin/apps/apps/:id` | Delete app | Admin |
| POST | `/api/admin/apps/apps/bulk` | Bulk create/update | Admin/Editor |
| POST | `/api/admin/apps/apps/:id/versions` | Add version (with file upload) | Admin/Editor |
| POST | `/api/admin/apps/versions/bulk` | Bulk version upload | Admin/Editor |
| POST | `/api/admin/apps/apps/:id/verify` | Run file verification | Admin/Editor |
| POST | `/api/admin/apps/apps/:id/scan` | Malware scan | Admin |
| GET | `/api/admin/apps/reports/broken-links` | Broken download report | Admin |
| POST | `/api/admin/apps/import/playstore` | Import from Play Store | Admin |
| POST | `/api/admin/apps/import/github` | Import from GitHub releases | Admin |

## Key Components

### Discovery (`components/apps/discovery/`)
```
AppGrid.tsx                  # Responsive grid with filters
AppCard.tsx                  # Icon, name, rating, category, size
AppCarousel.tsx              # Featured/trending horizontal scroll
CategoryFilter.tsx           # Hierarchical category tree
ArchitectureFilter.tsx       # ARM64, ARMv7, x86, x86_64
AndroidVersionFilter.tsx     # API level selector
SearchAutocomplete.tsx       # Package name, name search
```

### Detail (`components/apps/detail/`)
```
AppHero.tsx                  # Icon, name, developer, rating, install button
AppScreenshots.tsx           # Horizontal screenshot gallery
AppDescription.tsx           # Expandable description + editorial review
AppFeatures.tsx              # Feature list with icons
VersionHistory.tsx           # Table: version, date, size, changelog, download
VersionCompare.tsx           # Side-by-side permission/feature comparison
PermissionsList.tsx          # Grouped by category (dangerous, normal)
CompatibilityChecker.tsx     # User's device vs app requirements
InstallGuide.tsx             # APK / XAPK / APKM installation steps
VerificationBadges.tsx       # SHA-256, signature, malware scan results
SimilarApps.tsx              # Alternatives, related
```

### Download (`components/apps/download/`)
```
DownloadButton.tsx           # With progress, retry, verify
DownloadManager.tsx          # User's active/completed downloads
FileIntegrityCheck.tsx       # Post-download SHA-256 verification
InstallPrompt.tsx            # Platform-specific instructions
```

### Admin (`components/admin/apps/`)
```
AppManager.tsx               # List, search, bulk actions
AppForm.tsx                  # Metadata, screenshots, categories
VersionManager.tsx           # Version table, reorder, deprecate
VersionUpload.tsx            # Drag-drop APK/XAPK/APKM with parsing
FileVerification.tsx         # SHA-256, signature, malware scan UI
BulkImport.tsx               # CSV/JSON import, Play Store sync
CategoryManager.tsx          # Category tree editor
```

## File Verification Pipeline

```
1. Admin uploads APK/XAPK/APKM → Object Storage (raw/)
2. Background job parses:
   - Package name, version code/name
   - Min/target SDK, supported ABIs
   - Permissions (with descriptions)
   - Certificate fingerprints (SHA-1, SHA-256)
   - Signature scheme (v1, v2, v3, v4)
   - Split APK structure (for XAPK/APKM)
3. Compute SHA-256 of entire file
4. Malware scan (ClamAV local + VirusTotal API if configured)
5. Compare package name with existing app (duplicate detection)
6. Store verification results in AppVersion.signatureInfo
7. Flag suspicious: unknown cert, mismatched package, malware hit
8. Update AppVersion.status = PUBLISHED or FLAGGED
```

## Frontend Routes

| Route | Description |
|-------|-------------|
| `/apps` | Apps homepage (featured, trending, categories) |
| `/apps/category/:slug` | Category browsing |
| `/apps/:slug` | App detail page |
| `/apps/:slug/versions` | Version history |
| `/apps/:slug/compare` | Version comparison |
| `/apps/search` | Search results |
| `/my/apps/downloads` | Download history |
| `/my/apps/favourites` | Favourited apps |
| `/admin/apps` | App Manager dashboard |
| `/admin/apps/new` | Create app |
| `/admin/apps/:id` | Edit app |
| `/admin/apps/:id/versions` | Manage versions |
| `/admin/apps/import` | Bulk import tools |

## Success Criteria

- [ ] Apps homepage loads with filters (category, architecture, Android version)
- [ ] App detail shows all metadata, screenshots, permissions, version history
- [ ] Version comparison highlights permission/feature changes
- [ ] Device compatibility checker works (user agent + manual selection)
- [ ] Download initiates with progress, resume, SHA-256 verification
- [ ] XAPK/APKM split APK handling explained to user
- [ ] Malware scan runs on upload, results displayed
- [ ] Admin can bulk upload versions with auto-parsing
- [ ] Broken download detection and reporting
- [ ] External import (Play Store, GitHub) creates apps with metadata
- [ ] All pages responsive, PWA installable
- [ ] Clear disclaimers: "Not verified safe by platform" on every download

## Open Questions

1. **Play Store API** — Official API deprecated; use 42matters, ApkPure, or scraping?
2. **APK parsing library** — `apk-parser` (Node) or Python `androguard` in worker?
3. **Malware scanning** — Self-hosted ClamAV vs. VirusTotal API (quota/cost)?
4. **Split APK installation** — Provide `split-apk-installer` tool or guide to SAI/APKMirror Installer?
5. **Delta updates** — Support `.patch` files for version-to-version updates?
6. **OBB files** — Support for games with expansion files?
7. **Developer verification** — Process for "Verified Developer" badge?

---

**Module Status:** Spec complete. Ready for implementation after `core-foundation`.
**Estimated Effort:** Medium-Large (6-8 weeks)
**Parallelization:** Can build in parallel with other Phase 2 content modules.