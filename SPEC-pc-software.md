# Spec: PC Software Module

## Module ID
`pc-software`

## Objective
Build a cross-platform software discovery center for Windows, macOS, and Linux with detailed listings, system requirements, installation guides, and admin management.

**Success looks like:** Users can browse software by OS, view detailed pages with screenshots/system requirements/changelogs, download installers or get official links, and admins manage catalog with version tracking.

## Dependencies
- `core-foundation`

## Database Schema (PC Software Module)

```prisma
// prisma/schema.prisma (pc-software portion)

model Software {
  id              String        @id @default(cuid())
  slug            String        @unique
  name            String
  shortDescription String?      @db.Text
  description     String        @db.Text
  editorialReview String?       @db.Text
  logoUrl         String?
  screenshots     String[]
  developerName   String
  developerUrl    String?
  categoryId      String
  category        SoftwareCategory @relation(fields: [categoryId], references: [id])
  tagIds          String[]
  latestVersion   String
  license         LicenseType
  pricing         PricingModel  @default(FREE)
  priceAmount     Int?          // Cents
  priceCurrency   String?       @default("USD")
  websiteUrl      String
  sourceCodeUrl   String?
  releaseDate     DateTime?
  updatedAt       DateTime      @updatedAt
  createdAt       DateTime      @default(now())
  status          SoftwareStatus @default(ACTIVE)
  visibility      Visibility    @default(PUBLISHED)
  downloadCount   Int           @default(0)
  rating          Float         @default(0)
  ratingCount     Int           @default(0)
  isFeatured      Boolean       @default(false)
  isOpenSource    Boolean       @default(false)

  versions        SoftwareVersion[]
  ratings         SoftwareRating[]
  reviews         SoftwareReview[]
  downloads       SoftwareDownload[]
  favourites      FavouriteSoftware[]
  alternatives    SoftwareAlternative[]

  @@index([slug])
  @@index([categoryId])
  @@index([license])
  @@index([pricing])
  @@index([isFeatured])
  @@index([downloadCount])
  @@index([rating])
}

enum LicenseType {
  FREE
  OPEN_SOURCE
  FREEMIUM
  PAID
  TRIAL
  SUBSCRIPTION
  CUSTOM
}

enum PricingModel {
  FREE
  ONE_TIME
  SUBSCRIPTION
  PER_USER
  ENTERPRISE
  CUSTOM
}

enum SoftwareStatus {
  ACTIVE
  DISCONTINUED
  BETA
  ALPHA
  DEPRECATED
}

model SoftwareVersion {
  id              String           @id @default(cuid())
  softwareId      String
  software        Software         @relation(fields: [softwareId], references: [id], onDelete: Cascade)
  version         String
  releaseDate     DateTime
  changelog       String?          @db.Text
  windowsUrl      String?          // Installer URL or official page
  macosUrl        String?
  linuxUrl        String?          // .deb, .rpm, .AppImage, Flatpak, Snap, AUR
  windowsSha256   String?
  macosSha256     String?
  linuxSha256     String?
  fileSizeWindows Int?
  fileSizeMacos   Int?
  fileSizeLinux   Int?
  systemReqs      Json?            // { cpu, ram, disk, gpu, osVersion }
  status          VersionStatus    @default(PUBLISHED)
  downloadCount   Int              @default(0)
  createdAt       DateTime         @default(now())

  downloads       SoftwareDownload[]

  @@unique([softwareId, version])
  @@index([softwareId])
  @@index([status])
}

model SoftwareCategory {
  id          String   @id @default(cuid())
  slug        String   @unique
  name        String
  description String?
  icon        String?
  platform    Platform? // null = all platforms
  parentId    String?
  parent      SoftwareCategory? @relation("SoftwareCatHierarchy", fields: [parentId], references: [id], onDelete: SetNull)
  children    SoftwareCategory[] @relation("SoftwareCatHierarchy")
  order       Int      @default(0)
  isActive    Boolean  @default(true)
  software    Software[]

  @@index([platform])
  @@index([slug])
}

enum Platform {
  WINDOWS
  MACOS
  LINUX
}

model SoftwareDownload {
  id          String           @id @default(cuid())
  userId      String
  user        User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  softwareId  String
  software    Software         @relation(fields: [softwareId], references: [id], onDelete: Cascade)
  versionId   String
  version     SoftwareVersion  @relation(fields: [versionId], references: [id], onDelete: Cascade)
  platform    Platform
  fileUrl     String
  fileSize    Int
  sha256      String?
  status      DownloadStatus   @default(PENDING)
  progress    Int              @default(0)
  downloadedAt DateTime?
  createdAt   DateTime         @default(now())

  @@index([userId])
  @@index([softwareId])
  @@index([versionId])
}

model SoftwareRating {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  softwareId String
  software  Software @relation(fields: [softwareId], references: [id], onDelete: Cascade)
  score     Int      // 1-5
  createdAt DateTime @default(now())

  @@unique([userId, softwareId])
  @@index([softwareId])
}
```

## API Endpoints

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/api/modules/software/software` | List (filters: platform, category, license, pricing) | Public |
| GET | `/api/modules/software/software/:slug` | Detail page | Public |
| GET | `/api/modules/software/software/:slug/versions` | Version history | Public |
| GET | `/api/modules/software/categories` | Category tree | Public |
| POST | `/api/modules/software/software/:slug/download` | Download (platform-specific) | User* |
| POST | `/api/modules/software/software/:slug/favourite` | Favourite toggle | User |

### Admin
| Method | Path | Description | Auth |
|--------|------|-------------|------|
| POST | `/api/admin/software/software` | Create | Admin/Editor |
| PATCH | `/api/admin/software/software/:id` | Update | Admin/Editor |
| POST | `/api/admin/software/software/:id/versions` | Add version | Admin/Editor |

## Frontend Routes

| Route | Description |
|-------|-------------|
| `/software` | Homepage (Windows/macOS/Linux tabs, featured, categories) |
| `/software/platform/:platform` | Platform-specific browsing |
| `/software/category/:slug` | Category view |
| `/software/:slug` | Software detail |
| `/software/:slug/versions` | Version history |
| `/my/software/downloads` | Download history |
| `/admin/software` | Software Manager |

## Success Criteria

- [ ] Triple-platform homepage with tabs
- [ ] Detail page shows OS-specific download buttons, system requirements
- [ ] Version history with changelogs and per-platform checksums
- [ ] Admin can manage versions with platform-specific URLs/checksums
- [ ] License/pricing badges clearly displayed
- [ ] Open source badge links to source code

---

**Module Status:** Spec complete. Ready for implementation after `core-foundation`.
**Estimated Effort:** Medium (4-6 weeks)
**Parallelization:** Can build in parallel with other Phase 2 content modules.