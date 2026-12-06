# Spec: Drama Streaming Module

## Module ID
`drama-streaming`

## Objective
Build a complete drama/video streaming platform with discovery, detail pages, multi-season/episode management, advanced mobile-friendly player (vertical + landscape), social features, watch history, downloads, and a comprehensive Drama Studio admin interface.

**Success looks like:** Users can discover dramas, watch episodes with a TikTok/Reels-inspired vertical player (also landscape), track progress, comment, download for offline, and admins can manage entire catalog with video processing pipeline.

## Dependencies
- `core-foundation` (auth, database, design system, admin shell, file storage config)

## Tech Stack Additions

| Layer | Technology | Purpose |
|-------|------------|---------|
| Video Processing | FFmpeg (background workers) | Transcoding, HLS generation, thumbnails |
| Video Streaming | HLS.js / native `<video>` | Adaptive streaming playback |
| Object Storage | S3-compatible (R2, S3, Bunny) | Video files, thumbnails, subtitles |
| CDN | Cloudflare / CloudFront | Global video delivery |
| Queue | BullMQ + Redis (Upstash) | Video processing jobs |
| Player | Custom React player + HLS.js | Vertical/landscape, gestures, PiP |

## Database Schema (Drama Module)

```prisma
// prisma/schema.prisma (drama-streaming portion)

model Drama {
  id                String        @id @default(cuid())
  slug              String        @unique
  title             String
  alternativeTitles String[]
  posterUrl         String?
  backdropUrl       String?
  synopsis          String        @db.Text
  description       String?       @db.Text
  editorialReview   String?       @db.Text
  genreIds          String[]
  tagIds            String[]
  releaseYear       Int?
  originalLanguage  String        @default("en")
  subtitleLanguages String[]
  productionInfo    Json?         // Studio, network, etc.
  ageRating         AgeRating     @default(UNRATED)
  contentWarnings   String[]
  status            DramaStatus   @default(ONGOING)
  type              DramaType     @default(SERIES)
  totalSeasons      Int           @default(0)
  totalEpisodes     Int           @default(0)
  viewCount         Int           @default(0)
  likeCount         Int           @default(0)
  rating            Float         @default(0)
  ratingCount       Int           @default(0)
  isFeatured        Boolean       @default(false)
  visibility        Visibility    @default(PUBLISHED)
  publishedAt       DateTime?
  scheduledAt       DateTime?
  externalIds       Json?         // TMDB, TVDB, etc.
  createdAt         DateTime      @default(now())
  updatedAt         DateTime      @updatedAt

  seasons           Season[]
  episodes          Episode[]
  cast              CastMember[]
  watchlistItems    WatchlistItem[]
  favourites        FavouriteDrama[]
  follows           FollowDrama[]
  comments          Comment[]
  ratings           Rating[]
  downloads         DramaDownload[]
  processingJobs    VideoProcessingJob[]

  @@index([slug])
  @@index([status])
  @@index([releaseYear])
  @@index([isFeatured])
  @@index([visibility, publishedAt])
  @@index([viewCount])
  @@index([rating])
}

enum DramaStatus {
  ONGOING
  COMPLETED
  HIATUS
  CANCELLED
  UPCOMING
}

enum DramaType {
  SERIES
  MINISERIES
  MOVIE
  SPECIAL
  OVA
  ONA
}

enum AgeRating {
  G
  PG
  PG13
  R
  NC17
  UNRATED
}

enum Visibility {
  DRAFT
  PUBLISHED
  UNLISTED
  ARCHIVED
}

model Season {
  id            String   @id @default(cuid())
  dramaId       String
  drama         Drama    @relation(fields: [dramaId], references: [id], onDelete: Cascade)
  seasonNumber  Int
  title         String?
  overview      String?  @db.Text
  posterUrl     String?
  episodeCount  Int      @default(0)
  releaseDate   DateTime?
  status        SeasonStatus @default(RELEASED)
  order         Int      @default(0)
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  episodes      Episode[]

  @@unique([dramaId, seasonNumber])
  @@index([dramaId])
}

enum SeasonStatus {
  UPCOMING
  RELEASED
  COMPLETED
}

model Episode {
  id                String         @id @default(cuid())
  dramaId           String
  drama             Drama          @relation(fields: [dramaId], references: [id], onDelete: Cascade)
  seasonId          String
  season            Season         @relation(fields: [seasonId], references: [id], onDelete: Cascade)
  episodeNumber     Int
  seasonNumber      Int            // Denormalized for easy querying
  title             String
  overview          String?        @db.Text
  thumbnailUrl      String?
  videoUrl          String?        // HLS manifest URL
  duration          Int?           // Seconds
  resolutions       String[]       // ["320p", "480p", "720p", "1080p"]
  subtitleTracks    Json?          // [{ lang: "en", url: "...", label: "English" }]
  audioTracks       Json?          // [{ lang: "en", url: "...", label: "English" }]
  releaseDate       DateTime?
  status            EpisodeStatus  @default(PUBLISHED)
  unlockStatus      UnlockStatus   @default(FREE)
  viewCount         Int            @default(0)
  likeCount         Int            @default(0)
  commentCount      Int            @default(0)
  order             Int            @default(0)
  skipIntroStart    Int?           // Seconds
  skipIntroEnd      Int?           // Seconds
  skipRecapStart    Int?
  skipRecapEnd      Int?
  createdAt         DateTime       @default(now())
  updatedAt         DateTime       @updatedAt

  comments          Comment[]
  watchProgress     WatchProgress[]
  likes             EpisodeLike[]
  downloads         EpisodeDownload[]

  @@unique([seasonId, episodeNumber])
  @@unique([dramaId, seasonNumber, episodeNumber])
  @@index([dramaId])
  @@index([seasonId])
  @@index([status])
  @@index([unlockStatus])
  @@index([releaseDate])
}

enum EpisodeStatus {
  DRAFT
  PUBLISHED
  SCHEDULED
  PROCESSING
  FAILED
}

enum UnlockStatus {
  FREE
  LOCKED
  ENGAGEMENT_REQUIRED
  PREMIUM
}

model CastMember {
  id          String   @id @default(cuid())
  dramaId     String
  drama       Drama    @relation(fields: [dramaId], references: [id], onDelete: Cascade)
  personName  String
  characterName String?
  role        CastRole @default(CAST)
  order       Int      @default(0)
  imageUrl    String?
  createdAt   DateTime @default(now())
}

enum CastRole {
  LEAD
  SUPPORTING
  GUEST
  CAST
  CREW
}

// ===== VIDEO PROCESSING =====
model VideoProcessingJob {
  id            String              @id @default(cuid())
  dramaId       String?
  drama         Drama?              @relation(fields: [dramaId], references: [id], onDelete: SetNull)
  episodeId     String?
  episode       Episode?            @relation(fields: [episodeId], references: [id], onDelete: SetNull)
  sourceUrl     String              // Original upload URL
  jobType       ProcessingJobType
  status        ProcessingStatus    @default(PENDING)
  progress      Int                 @default(0)
  outputUrls    Json?               // { "320p": "...", "720p": "...", "hls": "..." }
  thumbnailUrls String[]            // Generated thumbnails
  errorMessage  String?             @db.Text
  retryCount    Int                 @default(0)
  startedAt     DateTime?
  completedAt   DateTime?
  createdAt     DateTime            @default(now())
  updatedAt     DateTime            @updatedAt

  @@index([dramaId])
  @@index([episodeId])
  @@index([status])
}

enum ProcessingJobType {
  EPISODE_TRANSCODE
  THUMBNAIL_GENERATION
  SPRITE_GENERATION
  SUBTITLE_CONVERSION
  DRAMA_TRAILER
}

enum ProcessingStatus {
  PENDING
  QUEUED
  PROCESSING
  COMPLETED
  FAILED
  CANCELLED
}

// ===== SOCIAL & ENGAGEMENT =====
model Comment {
  id          String       @id @default(cuid())
  userId      String
  user        User         @relation(fields: [userId], references: [id], onDelete: Cascade)
  dramaId     String?
  drama       Drama?       @relation(fields: [dramaId], references: [id], onDelete: Cascade)
  episodeId   String?
  episode     Episode?     @relation(fields: [episodeId], references: [id], onDelete: Cascade)
  parentId    String?
  parent      Comment?     @relation("CommentReplies", fields: [parentId], references: [id], onDelete: Cascade)
  replies     Comment[]    @relation("CommentReplies")
  content     String       @db.Text
  isPinned    Boolean      @default(false)
  isSpoiler   Boolean      @default(false)
  likeCount   Int          @default(0)
  replyCount  Int          @default(0)
  status      CommentStatus @default(PUBLISHED)
  createdAt   DateTime     @default(now())
  updatedAt   DateTime     @updatedAt

  likes       CommentLike[]

  @@index([dramaId])
  @@index([episodeId])
  @@index([userId])
  @@index([parentId])
  @@index([createdAt])
}

enum CommentStatus {
  PUBLISHED
  HIDDEN
  DELETED
  PENDING_MODERATION
}

model CommentLike {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  commentId String
  comment   Comment  @relation(fields: [commentId], references: [id], onDelete: Cascade)
  createdAt DateTime @default(now())

  @@unique([userId, commentId])
}

model WatchProgress {
  id            String   @id @default(cuid())
  userId        String
  user          User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  episodeId     String
  episode       Episode  @relation(fields: [episodeId], references: [id], onDelete: Cascade)
  dramaId       String
  drama         Drama    @relation(fields: [dramaId], references: [id], onDelete: Cascade)
  position      Int      @default(0)        // Seconds
  duration      Int      @default(0)        // Total duration
  completed     Boolean  @default(false)
  lastWatchedAt DateTime @default(now())
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  @@unique([userId, episodeId])
  @@index([userId, lastWatchedAt])
  @@index([dramaId, userId])
}

model EpisodeLike {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  episodeId String
  episode   Episode  @relation(fields: [episodeId], references: [id], onDelete: Cascade)
  createdAt DateTime @default(now())

  @@unique([userId, episodeId])
}

model WatchlistItem {
  id        String        @id @default(cuid())
  userId    String
  user      User          @relation(fields: [userId], references: [id], onDelete: Cascade)
  dramaId   String
  drama     Drama         @relation(fields: [dramaId], references: [id], onDelete: Cascade)
  status    WatchlistStatus @default(PLAN_TO_WATCH)
  addedAt   DateTime      @default(now())
  updatedAt DateTime      @updatedAt

  @@unique([userId, dramaId])
  @@index([userId, status])
}

enum WatchlistStatus {
  PLAN_TO_WATCH
  WATCHING
  COMPLETED
  ON_HOLD
  DROPPED
}

model FavouriteDrama {
  id      String   @id @default(cuid())
  userId  String
  user    User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  dramaId String
  drama   Drama    @relation(fields: [dramaId], references: [id], onDelete: Cascade)
  createdAt DateTime @default(now())

  @@unique([userId, dramaId])
}

model FollowDrama {
  id            String   @id @default(cuid())
  userId        String
  user          User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  dramaId       String
  drama         Drama    @relation(fields: [dramaId], references: [id], onDelete: Cascade)
  notifyNewEpisodes Boolean @default(true)
  createdAt     DateTime @default(now())

  @@unique([userId, dramaId])
}

// ===== DOWNLOADS =====
model DramaDownload {
  id            String           @id @default(cuid())
  userId        String
  user          User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  dramaId       String
  drama         Drama            @relation(fields: [dramaId], references: [id], onDelete: Cascade)
  episodeId     String?
  episode       Episode?         @relation(fields: [episodeId], references: [id], onDelete: SetNull)
  quality       VideoQuality
  fileUrl       String           // Signed download URL
  fileSize      Int              // Bytes
  expiresAt     DateTime
  status        DownloadStatus   @default(PENDING)
  progress      Int              @default(0)
  downloadedAt  DateTime?
  createdAt     DateTime         @default(now())

  @@index([userId])
  @@index([dramaId])
  @@index([status])
}

model EpisodeDownload {
  id            String           @id @default(cuid())
  userId        String
  user          User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  episodeId     String
  episode       Episode          @relation(fields: [episodeId], references: [id], onDelete: Cascade)
  quality       VideoQuality
  fileUrl       String
  fileSize      Int
  expiresAt     DateTime
  status        DownloadStatus   @default(PENDING)
  progress      Int              @default(0)
  downloadedAt  DateTime?
  createdAt     DateTime         @default(now())

  @@index([userId])
  @@index([episodeId])
  @@index([status])
}

enum VideoQuality {
  LOW_320P
  MEDIUM_480P
  HIGH_720P
  FULL_1080P
  AUTO
}

enum DownloadStatus {
  PENDING
  DOWNLOADING
  COMPLETED
  FAILED
  EXPIRED
  CANCELLED
}

// ===== RATINGS =====
model Rating {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  dramaId   String
  drama     Drama    @relation(fields: [dramaId], references: [id], onDelete: Cascade)
  score     Int      // 1-10
  review    String?  @db.Text
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@unique([userId, dramaId])
  @@index([dramaId])
  @@index([score])
}
```

## API Endpoints (Drama Module)

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/api/modules/drama/dramas` | List dramas (filters, pagination) | Public |
| GET | `/api/modules/drama/dramas/:slug` | Drama detail | Public |
| GET | `/api/modules/drama/dramas/:slug/seasons` | Seasons list | Public |
| GET | `/api/modules/drama/dramas/:slug/episodes` | Episodes list (with season filter) | Public |
| GET | `/api/modules/drama/episodes/:id` | Episode detail + streaming URLs | User* |
| POST | `/api/modules/drama/episodes/:id/progress` | Update watch progress | User |
| POST | `/api/modules/drama/episodes/:id/like` | Like/unlike episode | User |
| GET | `/api/modules/drama/episodes/:id/comments` | Episode comments | Public |
| POST | `/api/modules/drama/episodes/:id/comments` | Add comment | User |
| POST | `/api/modules/drama/dramas/:slug/watchlist` | Add to watchlist | User |
| POST | `/api/modules/drama/dramas/:slug/favourite` | Favourite/unfavourite | User |
| POST | `/api/modules/drama/dramas/:slug/follow` | Follow/unfollow | User |
| POST | `/api/modules/drama/episodes/:id/download` | Initiate download | User |
| GET | `/api/modules/drama/user/history` | Watch history | User |
| GET | `/api/modules/drama/user/watchlist` | User watchlist | User |
| GET | `/api/modules/drama/user/downloads` | User downloads | User |

### Admin Endpoints
| Method | Path | Description | Auth |
|--------|------|-------------|------|
| POST | `/api/admin/drama/dramas` | Create drama | Admin/Editor |
| PATCH | `/api/admin/drama/dramas/:id` | Update drama | Admin/Editor |
| DELETE | `/api/admin/drama/dramas/:id` | Delete drama | Admin |
| POST | `/api/admin/drama/dramas/:id/seasons` | Add season | Admin/Editor |
| POST | `/api/admin/drama/episodes` | Create episode (with upload) | Admin/Editor |
| POST | `/api/admin/drama/episodes/bulk` | Bulk episode upload | Admin/Editor |
| POST | `/api/admin/drama/episodes/:id/process` | Trigger video processing | Admin/Editor |
| GET | `/api/admin/drama/processing-jobs` | Processing queue | Admin |
| POST | `/api/admin/drama/dramas/:id/feature` | Toggle featured | Admin |
| POST | `/api/admin/drama/dramas/import` | External API import | Admin |

## Key Components

### Player (`components/drama/player/`)
```
VideoPlayer.tsx              # Main player orchestrator
VerticalPlayer.tsx           # Mobile vertical layout (TikTok style)
LandscapePlayer.tsx          # Desktop/landscape layout
PlayerControls.tsx           # Overlay controls
QualitySelector.tsx          # 320p/480p/720p/Auto
SubtitleSelector.tsx         # Language + appearance
SpeedControl.tsx             # 0.5x - 2x
ProgressBar.tsx              # With thumbnail previews
NextEpisodeCountdown.tsx     # Auto-play next with cancel
GestureHandler.tsx           # Double-tap, swipe, pinch
PiPButton.tsx                # Picture-in-picture
TheatreModeButton.tsx        # Theatre mode toggle
MiniPlayer.tsx               # Floating mini player
```

### Discovery (`components/drama/discovery/`)
```
DramaGrid.tsx                # Responsive grid
DramaCard.tsx                # Card with poster, rating, status
DramaCarousel.tsx            # Horizontal scroll sections
FilterSidebar.tsx            # Genre, year, status, language
SearchAutocomplete.tsx       # Typeahead search
DramaCollections.tsx         # Curated playlists
```

### Detail (`components/drama/detail/`)
```
DramaHero.tsx                # Backdrop, title, actions
DramaMeta.tsx                # Genres, year, language, status
DramaSynopsis.tsx            # Expandable description
SeasonTabs.tsx               # Season selector
EpisodeList.tsx              # Episode grid/list with watch status
CastCarousel.tsx             # Horizontal cast list
SimilarDramas.tsx            # Recommendations
WatchlistActions.tsx         # Watchlist, favourite, follow
```

### Admin (`components/admin/drama/`)
```
DramaStudio.tsx              # Main dashboard
DramaForm.tsx                # Create/edit drama metadata
SeasonManager.tsx            # Season CRUD
EpisodeManager.tsx           # Episode list, reorder, bulk actions
EpisodeUpload.tsx            # Drag-drop upload with progress
VideoProcessingQueue.tsx     # Job monitoring, retry
PosterManager.tsx            # Poster/backdrop upload
SubtitleManager.tsx          # Subtitle upload/sync
ExternalAPIImport.tsx        # TMDB/TVDB import
```

## Video Processing Pipeline

```
1. Admin uploads original video (up to 10GB) → Object Storage (raw/)
2. VideoProcessingJob created (status: QUEUED)
3. Worker picks job → Downloads to temp storage
4. FFmpeg transcodes to:
   - 320p (H.264, 500kbps)
   - 480p (H.264, 1.5Mbps)
   - 720p (H.264, 3Mbps)
   - 1080p (H.264, 6Mbps) - if source quality permits
5. Generates HLS manifests (.m3u8) + segments (.ts) for each quality
6. Generates thumbnails (every 10s + sprite sheet VTT)
7. Uploads outputs to Object Storage (processed/{dramaId}/episodeId/)
8. Updates Episode.videoUrl with HLS master manifest URL
9. Updates job status: COMPLETED
10. Cleanup temp files
```

**Queue Config:** Max 3 concurrent workers, retry 2x with exponential backoff, alert on 3+ failures.

## Frontend Routes

| Route | Description |
|-------|-------------|
| `/drama` | Drama homepage (featured, trending, categories) |
| `/drama/:slug` | Drama detail page |
| `/drama/:slug/season/:seasonNum` | Season episode list |
| `/watch/:slug/:seasonNum/:episodeNum` | Episode player (vertical default) |
| `/watch/:slug/:seasonNum/:episodeNum?mode=landscape` | Landscape player |
| `/my/watchlist` | User watchlist |
| `/my/history` | Watch history |
| `/my/downloads` | Downloaded episodes |
| `/admin/drama` | Drama Studio dashboard |
| `/admin/drama/dramas/new` | Create drama |
| `/admin/drama/dramas/:id` | Edit drama |
| `/admin/drama/dramas/:id/seasons` | Manage seasons |
| `/admin/drama/dramas/:id/episodes` | Manage episodes |
| `/admin/drama/processing` | Video processing queue |

## Success Criteria

- [ ] Drama homepage loads with featured/trending/categories (< 2s)
- [ ] Drama detail page shows all metadata, seasons, cast
- [ ] Episode list displays watch status (watched/locked/upcoming)
- [ ] Vertical player works on mobile: play, pause, fullscreen, quality, speed, subtitles, gestures
- [ ] Landscape player works on desktop: all controls + theatre mode, PiP
- [ ] Watch progress saves and resumes across sessions
- [ ] Comments work with replies, likes, spoiler tags
- [ ] Watchlist/favourite/follow persist to database
- [ ] Download initiates, shows progress, file accessible offline
- [ ] Admin can create drama, add seasons, upload episodes
- [ ] Video processing queue processes upload → HLS successfully
- [ ] Processing status visible in admin with retry capability
- [ ] External API import (TMDB) creates drama with metadata
- [ ] All pages responsive (320px - 1920px+)
- [ ] PWA: player works offline for downloaded content
- [ ] Accessibility: keyboard navigation, screen reader labels, reduced motion

## Open Questions

1. **DRM requirement** — Is content protection needed (Widevine/FairPlay) or clear HLS?
2. **Live streaming** — Any live/linear content, or only VOD?
3. **Watch party** — Sync playback + chat: WebRTC (complex) or timestamp polling (simpler)?
4. **Subtitle formats** — Support .srt, .vtt, .ass? Client-side rendering or burned-in?
5. **Thumbnail sprites** — Generate WebVTT sprite sheets for timeline previews?
6. **CDN signed URLs** — Expiry duration for streaming vs. download URLs?
7. **Auto-dubbing** — AI audio track generation for other languages (future)?

---

**Module Status:** Spec complete. Ready for implementation after `core-foundation`.
**Estimated Effort:** Large (8-12 weeks for full module with video pipeline)
**Parallelization:** Can build in parallel with other Phase 2 content modules.