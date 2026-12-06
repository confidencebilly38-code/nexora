# Spec: Websites & Digital Resources Directory

## Module ID
`websites-resources`

## Objective
Build a curated directory of useful websites and digital services across categories (learning, design, dev, cloud, productivity, marketplaces, business, creator, research) with verified listings, alternatives, and submissions.

**Success looks like:** Users can browse categorized resources, view verified listings with pricing/features/availability, submit suggestions, and admins manage catalog with verification workflow.

## Dependencies
- `core-foundation`

## Database Schema (Websites Module)

```prisma
// prisma/schema.prisma (websites-resources portion)

model Website {
  id              String        @id @default(cuid())
  slug            String        @unique
  name            String
  tagline         String
  description     String        @db.Text
  longDescription String?       @db.Text
  logoUrl         String?
  screenshots     String[]
  websiteUrl      String
  categoryId      String
  category        WebsiteCategory @relation(fields: [categoryId], references: [id])
  tagIds          String[]
  pricingModel    PricingModel
  priceAmount     Int?          // Cents/month or one-time
  priceCurrency   String?       @default("USD")
  freeTier        Boolean       @default(false)
  freeTierDetails String?
  features        String[]
  supportedDevices DeviceSupport[]
  countryAvailability CountryCode[] # ISO 3166-1 alpha-2, empty = global
  languages       String[]      # ISO 639-1
  verificationStatus VerificationStatus @default(UNVERIFIED)
  verifiedAt      DateTime?
  verifiedById    String?
  verifiedBy      User?         @relation("WebsiteVerifications", fields: [verifiedById], references: [id], onDelete: SetNull)
  lastCheckedAt   DateTime?
  checkStatus     CheckStatus   @default(PENDING)
  checkError      String?
  rating          Float         @default(0)
  reviewCount     Int           @default(0)
  viewCount       Int           @default(0)
  clickCount      Int           @default(0)
  isFeatured      Boolean       @default(false)
  status          ListingStatus @default(ACTIVE)
  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt

  ratings         WebsiteRating[]
  reviews         WebsiteReview[]
  favourites      FavouriteWebsite[]
  collections     WebsiteCollectionItem[]
  alternatives    WebsiteAlternative[]
  submissions     WebsiteSubmission[]

  @@index([slug])
  @@index([categoryId])
  @@index([pricingModel])
  @@index([verificationStatus])
  @@index([isFeatured])
  @@index([rating])
  @@index([lastCheckedAt])
}

enum PricingModel {
  FREE
  FREEMIUM
  FREE_TRIAL
  ONE_TIME
  SUBSCRIPTION
  PER_USE
  TIERED
  CUSTOM
  CONTACT_SALES
}

enum DeviceSupport {
  DESKTOP
  MOBILE_WEB
  IOS_APP
  ANDROID_APP
  WINDOWS_APP
  MACOS_APP
  LINUX_APP
  BROWSER_EXTENSION
  API
}

enum VerificationStatus {
  UNVERIFIED
  PENDING
  VERIFIED
  FAILED
  OUTDATED
}

enum CheckStatus {
  PENDING
  ONLINE
  OFFLINE
  CHANGED
  ERROR
}

enum ListingStatus {
  ACTIVE
  INACTIVE
  ARCHIVED
  PENDING_REVIEW
}

model WebsiteCategory {
  id          String   @id @default(cuid())
  slug        String   @unique
  name        String
  description String?
  icon        String?
  parentId    String?
  parent      WebsiteCategory? @relation("WebsiteCatHierarchy", fields: [parentId], references: [id], onDelete: SetNull)
  children    WebsiteCategory[] @relation("WebsiteCatHierarchy")
  order       Int      @default(0)
  isActive    Boolean  @default(true)
  websites    Website[]

  @@index([slug])
}

# Pre-defined top-level categories:
# learning, design, developer, cloud, productivity, marketplace, business, creator, research

model WebsiteRating {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  websiteId String
  website   Website  @relation(fields: [websiteId], references: [id], onDelete: Cascade)
  score     Int      // 1-5
  createdAt DateTime @default(now())

  @@unique([userId, websiteId])
  @@index([websiteId])
}

model WebsiteReview {
  id          String       @id @default(cuid())
  userId      String
  user        User         @relation(fields: [userId], references: [id], onDelete: Cascade)
  websiteId   String
  website     Website      @relation(fields: [websiteId], references: [id], onDelete: Cascade)
  title       String
  content     String       @db.Text
  rating      Int          // 1-5
  helpfulCount Int         @default(0)
  status      ReviewStatus @default(PUBLISHED)
  createdAt   DateTime     @default(now())
  updatedAt   DateTime     @updatedAt

  @@index([websiteId])
  @@index([userId])
  @@index([status])
}

model FavouriteWebsite {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  websiteId String
  website   Website  @relation(fields: [websiteId], references: [id], onDelete: Cascade)
  createdAt DateTime @default(now())

  @@unique([userId, websiteId])
}

model WebsiteCollection {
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

  items       WebsiteCollectionItem[]
}

model WebsiteCollectionItem {
  id            String           @id @default(cuid())
  collectionId  String
  collection    WebsiteCollection @relation(fields: [collectionId], references: [id], onDelete: Cascade)
  websiteId     String
  website       Website          @relation(fields: [websiteId], references: [id], onDelete: Cascade)
  order         Int              @default(0)
  addedAt       DateTime         @default(now())

  @@unique([collectionId, websiteId])
}

model WebsiteAlternative {
  id              String   @id @default(cuid())
  websiteId       String
  website         Website  @relation("WebsiteAlternatives", fields: [websiteId], references: [id], onDelete: Cascade)
  alternativeId   String
  alternative     Website  @relation("AlternativeOf", fields: [alternativeId], references: [id], onDelete: Cascade)
  reason          String?
  createdAt       DateTime @default(now())

  @@unique([websiteId, alternativeId])
}

model WebsiteSubmission {
  id              String   @id @default(cuid())
  websiteId       String?
  website         Website? @relation(fields: [websiteId], references: [id], onDelete: SetNull)
  submitterId     String
  submitter       User     @relation(fields: [submitterId], references: [id], onDelete: Cascade)
  suggestedName   String
  suggestedUrl    String
  suggestedCategoryId String?
  suggestedCategory WebsiteCategory? @relation(fields: [suggestedCategoryId], references: [id], onDelete: SetNull)
  notes           String?  @db.Text
  status          SubmissionStatus @default(PENDING)
  reviewedAt      DateTime?
  reviewedById    String?
  reviewedBy      User?    @relation("SubmissionReviews", fields: [reviewedById], references: [id], onDelete: SetNull)
  reviewNotes     String?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
}

enum SubmissionStatus {
  PENDING
  APPROVED
  REJECTED
  NEEDS_INFO
  DUPLICATE
}
```

## API Endpoints

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/api/modules/websites/websites` | List (category, pricing, device, country, verification filters) | Public |
| GET | `/api/modules/websites/websites/:slug` | Website detail | Public |
| GET | `/api/modules/websites/categories` | Category tree | Public |
| GET | `/api/modules/websites/websites/:slug/alternatives` | Alternatives | Public |
| POST | `/api/modules/websites/websites/:slug/favourite` | Favourite toggle | User |
| POST | `/api/modules/websites/websites/:slug/click` | Track outbound click | Public |
| POST | `/api/modules/websites/submissions` | Submit website | User |
| GET | `/api/modules/websites/user/submissions` | User's submissions | User |

### Admin
| Method | Path | Description | Auth |
|--------|------|-------------|------|
| POST | `/api/admin/websites/websites` | Create website | Admin/Editor |
| PATCH | `/api/admin/websites/websites/:id` | Update website | Admin/Editor |
| POST | `/api/admin/websites/websites/:id/verify` | Run verification check | Admin/Editor |
| POST | `/api/admin/websites/websites/:id/check` | Manual uptime/check | Admin |
| GET | `/api/admin/websites/submissions` | Submission queue | Admin/Editor |
| POST | `/api/admin/websites/submissions/:id/review` | Approve/reject | Admin/Editor |
| POST | `/api/admin/websites/categories` | Manage categories | Admin/Editor |
| GET | `/api/admin/websites/analytics` | Views, clicks, verification rates | Admin |

## Verification & Checking

```
Automated Checks (daily cron):
1. HTTP HEAD/GET to websiteUrl (follow redirects, timeout 10s)
2. Check SSL certificate validity
3. Detect major changes: title, description, pricing page content
4. Screenshot comparison (optional, visual regression)
5. Update: lastCheckedAt, checkStatus, verificationStatus
6. Alert admin if: OFFLINE > 24h, CHANGED (pricing/features), FAILED SSL

Manual Verification (admin):
1. Confirm website matches listing (name, description, pricing)
2. Test core functionality (signup, key feature)
3. Verify pricing accuracy
4. Check ToS/Privacy for red flags
5. Set verificationStatus = VERIFIED, verifiedAt, verifiedById
6. Badge displayed on listing
```

## Frontend Routes

| Route | Description |
|-------|-------------|
| `/resources` | Homepage (featured, categories, verified badges) |
| `/resources/category/:slug` | Category view with filters |
| `/resources/:slug` | Website detail |
| `/resources/:slug/alternatives` | Alternatives page |
| `/resources/verified` | Only verified listings |
| `/resources/free` | Free/freemium only |
| `/my/resources/favourites` | Bookmarked |
| `/my/resources/submissions` | My submissions |
| `/submit` | Submit a website |
| `/admin/websites` | Websites Manager |

## Success Criteria

- [ ] Category tree with 9 top-level categories + subcategories
- [ ] Listings show pricing, devices, countries, languages, verification badge
- [ ] Verification status updates automatically (daily checks)
- [ ] Manual verification workflow with admin notes
- [ ] Alternatives suggested on detail pages
- [ ] Submission form with duplicate detection
- [ ] Click tracking on outbound links
- [ ] Admin analytics: views, clicks, verification rates, broken links
- [ ] Last checked timestamp visible to users

## Open Questions

1. **Screenshot automation** — Puppeteer/Playwright for periodic screenshots?
2. **Pricing monitoring** — Detect price changes on pricing pages?
3. **API directories** — Separate category for APIs (RapidAPI, etc.)?
4. **Affiliate links** — Track via VouchLinks or direct?
5. **Regional availability** — How to detect/verify country restrictions?
6. **Dead link handling** — Archive.org snapshot fallback?

---

**Module Status:** Spec complete. Ready for implementation after `core-foundation`.
**Estimated Effort:** Medium (4-5 weeks)
**Parallelization:** Can build in parallel with other Phase 2 content modules.