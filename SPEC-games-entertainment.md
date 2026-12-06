# Spec: Games & Entertainment Module

## Module ID
`games-entertainment`

## Objective
Build a multi-platform game discovery platform covering Android, PC, browser, and cloud gaming with detailed listings, trailers, system requirements, and admin management.

**Success looks like:** Users can browse games by platform/genre, view detailed pages with screenshots/trailers/requirements, filter by platform compatibility, and admins manage catalog with platform-specific metadata.

## Dependencies
- `core-foundation`

## Database Schema (Games Module)

```prisma
// prisma/schema.prisma (games-entertainment portion)

model Game {
  id              String        @id @default(cuid())
  slug            String        @unique
  name            String
  shortDescription String?      @db.Text
  description     String        @db.Text
  editorialReview String?       @db.Text
  artworkUrl      String?       # Header/hero image
  iconUrl         String?
  screenshots     String[]
  trailerUrl      String?       # YouTube, direct video
  developerName   String
  publisherName   String?
  websiteUrl      String?
  categoryId      String
  category        GameCategory  @relation(fields: [categoryId], references: [id])
  tagIds          String[]
  platforms       GamePlatform[] # ANDROID, PC_WINDOWS, PC_MACOS, PC_LINUX, BROWSER, CLOUD
  genreIds        String[]
  releaseDate     DateTime?
  updatedAt       DateTime      @updatedAt
  createdAt       DateTime      @default(now())
  status          GameStatus    @default(ACTIVE)
  visibility      Visibility    @default(PUBLISHED)
  downloadCount   Int           @default(0)
  rating          Float         @default(0)
  ratingCount     Int           @default(0)
  isFeatured      Boolean       @default(false)
  isMultiplayer   Boolean       @default(false)
  isOnline        Boolean       @default(false)
  controllerSupport Boolean     @default(false)
  ageRating       AgeRating     @default(EVERYONE)

  versions        GameVersion[]
  ratings         GameRating[]
  reviews         GameReview[]
  downloads       GameDownload[]
  favourites      FavouriteGame[]
  guides          GameGuide[]
  alternatives    GameAlternative[]

  @@index([slug])
  @@index([categoryId])
  @@index([platforms])
  @@index([status])
  @@index([isFeatured])
  @@index([downloadCount])
  @@index([rating])
}

enum GamePlatform {
  ANDROID
  PC_WINDOWS
  PC_MACOS
  PC_LINUX
  BROWSER
  CLOUD_GAMING
  # Future: IOS, CONSOLE_SWITCH, CONSOLE_PS, CONSOLE_XBOX
}

enum GameStatus {
  ACTIVE
  EARLY_ACCESS
  BETA
  ALPHA
  DISCONTINUED
  DELISTED
  UPCOMING
}

model GameCategory {
  id          String   @id @default(cuid())
  slug        String   @unique
  name        String
  description String?
  icon        String?
  platform    GamePlatform? # null = all platforms
  parentId    String?
  parent      GameCategory? @relation("GameCatHierarchy", fields: [parentId], references: [id], onDelete: SetNull)
  children    GameCategory[] @relation("GameCatHierarchy")
  order       Int      @default(0)
  isActive    Boolean  @default(true)
  games       Game[]

  @@index([platform])
  @@index([slug])
}

model GameVersion {
  id              String        @id @default(cuid())
  gameId          String
  game            Game          @relation(fields: [gameId], references: [id], onDelete: Cascade)
  version         String
  platform        GamePlatform
  changelog       String?       @db.Text
  downloadUrl     String?       # Direct or store link
  storeUrl        String?       # Play Store, Steam, Epic, itch.io, etc.
  fileSize        Int?          # Bytes
  sha256          String?
  systemRequirements Json?      # { min: {...}, recommended: {...} }
  releaseDate     DateTime
  status          VersionStatus @default(PUBLISHED)
  downloadCount   Int           @default(0)
  createdAt       DateTime      @default(now())

  downloads       GameDownload[]

  @@unique([gameId, platform, version])
  @@index([gameId])
  @@index([platform])
  @@index([status])
}

enum VersionStatus {
  DRAFT
  PUBLISHED
  DEPRECATED
  REMOVED
}

model GameDownload {
  id          String        @id @default(cuid())
  userId      String
  user        User          @relation(fields: [userId], references: [id], onDelete: Cascade)
  gameId      String
  game        Game          @relation(fields: [gameId], references: [id], onDelete: Cascade)
  versionId   String
  version     GameVersion   @relation(fields: [versionId], references: [id], onDelete: Cascade)
  platform    GamePlatform
  fileUrl     String
  fileSize    Int
  status      DownloadStatus @default(PENDING)
  progress    Int           @default(0)
  downloadedAt DateTime?
  createdAt   DateTime      @default(now())

  @@index([userId])
  @@index([gameId])
  @@index([versionId])
}

model GameRating {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  gameId    String
  game      Game     @relation(fields: [gameId], references: [id], onDelete: Cascade)
  score     Int      // 1-5
  createdAt DateTime @default(now())

  @@unique([userId, gameId])
  @@index([gameId])
}

model GameReview {
  id          String       @id @default(cuid())
  userId      String
  user        User         @relation(fields: [userId], references: [id], onDelete: Cascade)
  gameId      String
  game        Game         @relation(fields: [gameId], references: [id], onDelete: Cascade)
  versionId   String?
  version     GameVersion? @relation(fields: [versionId], references: [id], onDelete: SetNull)
  title       String
  content     String       @db.Text
  rating      Int          // 1-5
  helpfulCount Int         @default(0)
  status      ReviewStatus @default(PUBLISHED)
  createdAt   DateTime     @default(now())
  updatedAt   DateTime     @updatedAt

  @@index([gameId])
  @@index([userId])
  @@index([status])
}

model GameGuide {
  id          String   @id @default(cuid())
  gameId      String
  game        Game     @relation(fields: [gameId], references: [id], onDelete: Cascade)
  title       String
  slug        String   @unique
  content     String   @db.Text
  category    GuideCategory
  authorId    String
  author      User     @relation(fields: [authorId], references: [id], onDelete: Cascade)
  viewCount   Int      @default(0)
  likeCount   Int      @default(0)
  isOfficial  Boolean  @default(false)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

enum GuideCategory {
  WALKTHROUGH
  TIPS_TRICKS
  BUILD_GUIDE
  SETTINGS_OPTIMIZATION
  MOD_GUIDE
  ACHIEVEMENTS
  TROUBLESHOOTING
  GENERAL
}

model FavouriteGame {
  id      String   @id @default(cuid())
  userId  String
  user    User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  gameId  String
  game    Game     @relation(fields: [gameId], references: [id], onDelete: Cascade)
  createdAt DateTime @default(now())

  @@unique([userId, gameId])
}

model GameAlternative {
  id          String   @id @default(cuid())
  gameId      String
  game        Game     @relation("GameAlternatives", fields: [gameId], references: [id], onDelete: Cascade)
  alternativeId String
  alternative   Game     @relation("AlternativeOf", fields: [alternativeId], references: [id], onDelete: Cascade)
  reason      String?
  createdAt   DateTime @default(now())

  @@unique([gameId, alternativeId])
}
```

## API Endpoints

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/api/modules/games/games` | List games (platform, genre, multiplayer, controller filters) | Public |
| GET | `/api/modules/games/games/:slug` | Game detail | Public |
| GET | `/api/modules/games/games/:slug/versions` | Version history per platform | Public |
| GET | `/api/modules/games/categories` | Category tree | Public |
| POST | `/api/modules/games/games/:slug/download` | Download (platform-specific) | User* |
| POST | `/api/modules/games/games/:slug/favourite` | Favourite toggle | User |
| GET | `/api/modules/games/games/:slug/guides` | Guides list | Public |

### Admin
| Method | Path | Description | Auth |
|--------|------|-------------|------|
| POST | `/api/admin/games/games` | Create game | Admin/Editor |
| PATCH | `/api/admin/games/games/:id` | Update game | Admin/Editor |
| POST | `/api/admin/games/games/:id/versions` | Add version | Admin/Editor |

## Frontend Routes

| Route | Description |
|-------|-------------|
| `/games` | Homepage (platform tabs, featured, genres) |
| `/games/platform/:platform` | Platform-specific (Android, PC, Browser, Cloud) |
| `/games/category/:slug` | Genre/category view |
| `/games/:slug` | Game detail |
| `/games/:slug/versions` | Version history |
| `/games/:slug/guides` | Guides |
| `/my/games/downloads` | Download history |
| `/my/games/favourites` | Favourited games |
| `/admin/games` | Games Manager |

## Success Criteria

- [ ] Platform tabs on homepage (Android, Windows, macOS, Linux, Browser, Cloud)
- [ ] Game detail with platform badges, trailer, screenshots, requirements
- [ ] Version history per platform with store links
- [ ] System requirements display (min/recommended) per version
- [ ] Multiplayer, online, controller support badges
- [ ] Guides section with categories
- [ ] Age rating display
- [ ] Admin manages platform-specific versions

## Open Questions

1. **Store integrations** — Steam, Epic, Play Store, itch.io APIs for metadata?
2. **Cloud gaming** — GeForce Now, Xbox Cloud, Luna link detection?
3. **Browser games** — WebGL/WASM detection, play inline?
4. **Mod support** — Nexus Mods, Steam Workshop integration?
5. **Achievements** — Track via platform APIs?
6. **Compatibility layer** — Proton/Wine ratings for Linux?

---

**Module Status:** Spec complete. Ready for implementation after `core-foundation`.
**Estimated Effort:** Medium (4-6 weeks)
**Parallelization:** Can build in parallel with other Phase 2 content modules.