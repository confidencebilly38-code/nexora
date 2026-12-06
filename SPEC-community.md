# Spec: Community & User Contributions

## Module ID
`community`

## Objective
Build community features: user profiles, reviews, ratings, comments/replies, resource suggestions, content submissions, public collections, moderation, and optional achievements.

**Success looks like:** Users have public profiles showing activity, can review/rate content, comment with threads, submit new resources for approval, earn badges for quality contributions, and moderators manage content with queues.

## Dependencies
- `core-foundation`
- `personal-library` (for public collections)

## Database Schema (Community Module)

```prisma
// prisma/schema.prisma (community portion)

model UserProfile {
  id              String   @id @default(cuid())
  userId          String   @unique
  user            User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  displayName     String
  bio             String?  @db.Text
  avatarUrl       String?
  bannerUrl       String?
  location        String?
  website         String?
  socialLinks     Json?    // { twitter, github, discord, etc. }
  isPublic        Boolean  @default(true)
  showActivity    Boolean  @default(true)
  showCollections Boolean  @default(true)
  showReviews     Boolean  @default(true)
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  followers       Follow[]  @relation("Following")
  following       Follow[]  @relation("Follower")
  badges          UserBadge[]
}

model Follow {
  id          String   @id @default(cuid())
  followerId  String
  follower    UserProfile @relation("Follower", fields: [followerId], references: [id], onDelete: Cascade)
  followingId String
  following   UserProfile @relation("Following", fields: [followingId], references: [id], onDelete: Cascade)
  createdAt   DateTime @default(now())

  @@unique([followerId, followingId])
  @@index([followerId])
  @@index([followingId])
}

// Reviews (extend existing per-module ratings)
model Review {
  id            String       @id @default(cuid())
  userId        String
  user          User         @relation(fields: [userId], references: [id], onDelete: Cascade)
  entityType    EntityType
  entityId      String
  title         String
  content       String       @db.Text
  rating        Int          // 1-5 or 1-10
  pros          String[]     // Structured pros
  cons          String[]     // Structured cons
  helpfulCount  Int          @default(0)
  unhelpfulCount Int         @default(0)
  status        ReviewStatus @default(PUBLISHED)
  isVerified    Boolean      @default(false) // Verified purchase/use
  createdAt     DateTime     @default(now())
  updatedAt     DateTime     @updatedAt

  replies       ReviewReply[]
  votes         ReviewVote[]
  reports       Report[]

  @@index([entityType, entityId])
  @@index([userId])
  @@index([status])
  @@index([createdAt])
}

model ReviewReply {
  id          String   @id @default(cuid())
  reviewId    String
  review      Review   @relation(fields: [reviewId], references: [id], onDelete: Cascade)
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  content     String   @db.Text
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([reviewId])
}

model ReviewVote {
  id        String   @id @default(cuid())
  reviewId  String
  review    Review   @relation(fields: [reviewId], references: [id], onDelete: Cascade)
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  vote      VoteType // HELPFUL, UNHELPFUL
  createdAt DateTime @default(now())

  @@unique([reviewId, userId])
}

enum VoteType {
  HELPFUL
  UNHELPFUL
}

// Comments (unified across modules - extends existing Comment model)
model Comment {
  // ... (from drama-streaming, shared)
  entityType EntityType
  entityId   String
  // Replies, likes, spoiler, pinned, status
}

// Submissions (user-suggested content)
model Submission {
  id              String           @id @default(cuid())
  submitterId     String
  submitter       User             @relation(fields: [submitterId], references: [id], onDelete: Cascade)
  entityType      EntityType
  targetEntityId  String?          // If updating existing
  suggestedData   Json             // Full entity data per module schema
  status          SubmissionStatus @default(PENDING)
  priority        SubmissionPriority @default(NORMAL)
  moderatorNotes  String?
  reviewedAt      DateTime?
  reviewedById    String?
  reviewedBy      User?            @relation("SubmissionReviews", fields: [reviewedById], references: [id], onDelete: SetNull)
  createdAt       DateTime         @default(now())
  updatedAt       DateTime         @updatedAt

  @@index([entityType])
  @@index([status])
  @@index([submitterId])
}

enum SubmissionStatus {
  PENDING
  UNDER_REVIEW
  APPROVED
  REJECTED
  NEEDS_CHANGES
  DUPLICATE
  SPAM
}

enum SubmissionPriority {
  LOW
  NORMAL
  HIGH
  URGENT
}

// Public Collections (from personal-library, but community-facing)
model PublicCollection {
  id              String   @id @default(cuid())
  collectionId    String   @unique
  collection      Collection @relation(fields: [collectionId], references: [id], onDelete: Cascade)
  slug            String   @unique
  description     String?  @db.Text
  featuredOrder   Int?
  viewCount       Int      @default(0)
  likeCount       Int      @default(0)
  status          PublicCollectionStatus @default(PUBLISHED)
  publishedAt     DateTime?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
}

enum PublicCollectionStatus {
  DRAFT
  PUBLISHED
  FEATURED
  ARCHIVED
}

// Achievements
model Badge {
  id          String   @id @default(cuid())
  slug        String   @unique
  name        String
  description String
  iconUrl     String?
  category    BadgeCategory
  criteria    Json     // { type: "count", entity: "REVIEW", threshold: 10 }
  rarity      BadgeRarity @default(COMMON)
  points      Int      @default(0)
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
}

enum BadgeCategory {
  CONTRIBUTOR   // Reviews, submissions, comments
  CURATOR       // Collections, playlists
  EXPLORER      // Discovery, downloads, watches
  SOCIAL        // Followers, shares, helpful votes
  VETERAN       // Account age, streaks
  SPECIAL       // Events, promotions
}

enum BadgeRarity {
  COMMON
  UNCOMMON
  RARE
  EPIC
  LEGENDARY
}

model UserBadge {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  badgeId   String
  badge     Badge    @relation(fields: [badgeId], references: [id], onDelete: Cascade)
  earnedAt  DateTime @default(now())
  progress  Int?     // For progress badges (0-100)

  @@unique([userId, badgeId])
  @@index([userId])
}

// Moderation
model Report {
  id          String       @id @default(cuid())
  reporterId  String
  reporter    User         @relation(fields: [reporterId], references: [id], onDelete: Cascade)
  entityType  EntityType
  entityId    String
  reason      ReportReason
  details     String?      @db.Text
  status      ReportStatus @default(PENDING)
  reviewedAt  DateTime?
  reviewedById String?
  reviewedBy  User?        @relation("ReportReviews", fields: [reviewedById], references: [id], onDelete: SetNull)
  actionTaken ReportAction?
  createdAt   DateTime     @default(now())
  updatedAt   DateTime     @updatedAt

  @@index([entityType, entityId])
  @@index([status])
  @@index([reporterId])
}

enum ReportReason {
  SPAM
  HARASSMENT
  HATE_SPEECH
  MISINFORMATION
  COPYRIGHT
  INAPPROPRIATE
  BROKEN_LINK
  MALWARE
  FAKE_REVIEW
  OTHER
}

enum ReportStatus {
  PENDING
  UNDER_REVIEW
  RESOLVED
  DISMISSED
  ESCALATED
}

enum ReportAction {
  NONE
  WARNING
  CONTENT_REMOVED
  USER_SUSPENDED
  USER_BANNED
  LEGAL_REFERRAL
}

// Community Guidelines (stored as content)
model CommunityGuideline {
  id        String   @id @default(cuid())
  section   String
  title     String
  content   String   @db.Text
  order     Int
  isActive  Boolean  @default(true)
  updatedAt DateTime @updatedAt
}
```

## API Endpoints

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/api/modules/community/users/:username` | Public profile | Public |
| PATCH | `/api/modules/community/profile` | Update own profile | User |
| POST | `/api/modules/community/users/:id/follow` | Follow/unfollow | User |
| GET | `/api/modules/community/users/:id/followers` | Followers list | Public |
| GET | `/api/modules/community/users/:id/following` | Following list | Public |
| GET | `/api/modules/community/reviews` | Reviews (entity filter, pagination) | Public |
| POST | `/api/modules/community/reviews` | Create review | User |
| PATCH | `/api/modules/community/reviews/:id` | Update review | User |
| DELETE | `/api/modules/community/reviews/:id` | Delete review | User/Mod |
| POST | `/api/modules/community/reviews/:id/vote` | Helpful/unhelpful | User |
| POST | `/api/modules/community/reviews/:id/reply` | Reply to review | User |
| GET | `/api/modules/community/submissions` | User's submissions | User |
| POST | `/api/modules/community/submissions` | Submit content | User |
| GET | `/api/modules/community/collections/public` | Public collections | Public |
| GET | `/api/modules/community/collections/public/:slug` | Public collection detail | Public |
| POST | `/api/modules/community/collections/:id/publish` | Publish collection | User |
| GET | `/api/modules/community/badges` | All badges | Public |
| GET | `/api/modules/community/users/:id/badges` | User's badges | Public |
| POST | `/api/modules/community/reports` | Report content | User |
| GET | `/api/modules/community/guidelines` | Community guidelines | Public |

### Admin/Moderator
| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/api/admin/community/submissions` | Submission queue | Mod/Admin |
| PATCH | `/api/admin/community/submissions/:id` | Review submission | Mod/Admin |
| GET | `/api/admin/community/reports` | Report queue | Mod/Admin |
| PATCH | `/api/admin/community/reports/:id` | Resolve report | Mod/Admin |
| GET | `/api/admin/community/users` | User management | Admin |
| PATCH | `/api/admin/community/users/:id` | Moderate user (warn/suspend/ban) | Admin |
| POST | `/api/admin/community/badges` | Create badge | Admin |
| GET | `/api/admin/community/analytics` | Community health metrics | Admin |

## Frontend Routes

| Route | Description |
|-------|-------------|
| `/u/:username` | User profile |
| `/u/:username/reviews` | User's reviews |
| `/u/:username/collections` | Public collections |
| `/u/:username/badges` | Badges |
| `/community/reviews` | All reviews (filterable) |
| `/community/submissions` | Submit content |
| `/community/collections` | Public collections browse |
| `/community/leaderboard` | Top contributors |
| `/guidelines` | Community guidelines |
| `/report/:entityType/:id` | Report content |
| `/admin/community/submissions` | Submission queue |
| `/admin/community/reports` | Report queue |
| `/admin/community/users` | User moderation |
| `/admin/community/badges` | Badge management |

## Key Components

```
ProfileHeader.tsx            # Avatar, banner, bio, stats, follow button
ProfileTabs.tsx              # Activity, Reviews, Collections, Badges, Followers
ReviewCard.tsx               # Rating, pros/cons, helpful votes, replies
ReviewForm.tsx               # Rating, title, content, pros/cons, verified checkbox
SubmissionForm.tsx           # Dynamic per entity type, preview before submit
PublicCollectionCard.tsx     # Cover, name, item count, author, follow
BadgeDisplay.tsx             # Icon, name, rarity border, progress ring
Leaderboard.tsx              # Top contributors by points, category tabs
ReportModal.tsx              # Reason selector, details, submit
ModerationQueue.tsx          # Table with filters, bulk actions, details drawer
GuidelinePage.tsx            # Structured sections, anchor links
```

## Achievement System (Examples)

| Badge | Criteria | Category | Rarity |
|-------|----------|----------|--------|
| First Review | Write 1 review | Contributor | Common |
| Helpful Reviewer | 10 helpful votes | Contributor | Uncommon |
| Curator | Create 5 public collections | Curator | Common |
| Collector | Save 100 items | Explorer | Uncommon |
| Social Butterfly | 50 followers | Social | Rare |
| Early Adopter | Account > 1 year | Veteran | Epic |
| Bug Hunter | 5 approved malware reports | Contributor | Legendary |

## Success Criteria

- [ ] Public profiles with customizable visibility
- [ ] Follow/follower system with activity feed (future)
- [ ] Reviews with structured pros/cons, helpful voting, replies
- [ ] Unified comment system across all entity types
- [ ] Content submission workflow with moderation queue
- [ ] Public collections with shareable slugs
- [ ] Badge system with 20+ badges, progress tracking
- [ ] Reporting system with moderation queue and actions
- [ ] Community guidelines page
- [ ] Leaderboard with category filters
- [ ] Admin moderation tools (warn, suspend, ban, content removal)

## Open Questions

1. **Activity feed** — Real-time feed of follows, reviews, collections, badges?
2. **Reputation points** — Visible score, tiers, perks?
3. **Verified reviewer** — How to verify "verified purchase/use" for digital content?
4. **Comment threading depth** — Limit to 2 levels (reply to reply)?
5. **Spam prevention** — Rate limits, content analysis, honeypot fields?
6. **Anonymous contributions** — Allow pseudonymous reviews?

---

**Module Status:** Spec complete. Implementation after personal-library + 3 content modules.
**Estimated Effort:** Medium (5-6 weeks)
**Parallelization:** Profile UI can build early; submission queue needs content modules.