# Spec: Administrator Dashboard

## Module ID
`admin-dashboard`

## Objective
Build a comprehensive administration system aggregating all management modules with main dashboard, RBAC, bulk operations, scheduling, import/export, analytics, and system settings.

**Success looks like:** Admins have a unified `/admin` interface with sidebar navigation to all module managers, real-time statistics, bulk editing, scheduled publishing, content approval queues, activity logs, and role-based permissions.

## Dependencies
- `core-foundation` (auth, RBAC, admin shell)
- ALL content modules (drama, apps, software, tools, AI, GitHub, games, websites)
- Cross-cutting modules (search, library, community, notifications, engagement, vouchlinks)

## Database Schema (Admin Module)

```prisma
// prisma/schema.prisma (admin-dashboard portion)

// Admin roles defined in core-foundation (User.role)
// USER, ADMIN, MODERATOR, CONTENT_EDITOR

// Permission system (code-based, not DB)
// lib/auth/permissions.ts

const PERMISSIONS = {
  // Drama
  'drama:create': ['ADMIN', 'CONTENT_EDITOR'],
  'drama:edit': ['ADMIN', 'CONTENT_EDITOR'],
  'drama:delete': ['ADMIN'],
  'drama:publish': ['ADMIN', 'CONTENT_EDITOR'],
  'drama:feature': ['ADMIN'],
  'drama:import': ['ADMIN'],
  'drama:process-video': ['ADMIN', 'CONTENT_EDITOR'],
  
  // Apps
  'apps:create': ['ADMIN', 'CONTENT_EDITOR'],
  'apps:edit': ['ADMIN', 'CONTENT_EDITOR'],
  'apps:delete': ['ADMIN'],
  'apps:verify': ['ADMIN', 'CONTENT_EDITOR'],
  'apps:import': ['ADMIN'],
  
  // Software
  'software:create': ['ADMIN', 'CONTENT_EDITOR'],
  'software:edit': ['ADMIN', 'CONTENT_EDITOR'],
  'software:delete': ['ADMIN'],
  
  // Tools
  'tools:create': ['ADMIN', 'CONTENT_EDITOR'],
  'tools:edit': ['ADMIN', 'CONTENT_EDITOR'],
  'tools:delete': ['ADMIN'],
  'tools:manage-api': ['ADMIN'],
  
  // AI
  'ai:create': ['ADMIN', 'CONTENT_EDITOR'],
  'ai:edit': ['ADMIN', 'CONTENT_EDITOR'],
  'ai:delete': ['ADMIN'],
  'ai:verify-pricing': ['ADMIN'],
  
  // GitHub
  'github:create': ['ADMIN', 'CONTENT_EDITOR'],
  'github:edit': ['ADMIN', 'CONTENT_EDITOR'],
  'github:delete': ['ADMIN'],
  'github:sync': ['ADMIN', 'CONTENT_EDITOR'],
  
  // Games
  'games:create': ['ADMIN', 'CONTENT_EDITOR'],
  'games:edit': ['ADMIN', 'CONTENT_EDITOR'],
  'games:delete': ['ADMIN'],
  
  // Websites
  'websites:create': ['ADMIN', 'CONTENT_EDITOR'],
  'websites:edit': ['ADMIN', 'CONTENT_EDITOR'],
  'websites:delete': ['ADMIN'],
  'websites:verify': ['ADMIN', 'CONTENT_EDITOR'],
  'websites:moderate-submissions': ['ADMIN', 'MODERATOR'],
  
  // Cross-cutting
  'search:manage': ['ADMIN'],
  'library:moderate': ['ADMIN', 'MODERATOR'],
  'community:moderate': ['ADMIN', 'MODERATOR'],
  'community:manage-badges': ['ADMIN'],
  'notifications:send': ['ADMIN'],
  'engagement:manage': ['ADMIN'],
  'vouchlinks:manage': ['ADMIN'],
  
  // System
  'users:manage': ['ADMIN'],
  'users:impersonate': ['ADMIN'],
  'settings:manage': ['ADMIN'],
  'analytics:view': ['ADMIN', 'CONTENT_EDITOR'],
  'logs:view': ['ADMIN'],
  'backup:manage': ['ADMIN'],
} as const;

model AdminActivityLog {
  // From core-foundation
  id          String   @id @default(cuid())
  adminId     String
  admin       User     @relation(fields: [adminId], references: [id], onDelete: Cascade)
  action      String
  module      String
  resourceId  String?
  resourceType String?
  metadata    Json?
  ipAddress   String?
  userAgent   String?
  createdAt   DateTime @default(now())
  
  @@index([adminId])
  @@index([module])
  @@index([createdAt])
}

model SystemSetting {
  // From core-foundation
  id          String   @id @default(cuid())
  key         String   @unique
  value       Json
  description String?
  isPublic    Boolean  @default(false)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

// Scheduled Publishing
model ScheduledPublish {
  id            String   @id @default(cuid())
  entityType    EntityType
  entityId      String
  action        PublishAction // PUBLISH, UNPUBLISH, FEATURE, UNFEATURE
  scheduledAt   DateTime
  status        ScheduleStatus @default(PENDING)
  executedAt    DateTime?
  error         String?
  createdById   String
  createdBy     User     @relation(fields: [createdById], references: [id], onDelete: Cascade)
  createdAt     DateTime @default(now())
  
  @@index([entityType, entityId])
  @@index([status, scheduledAt])
}

enum PublishAction {
  PUBLISH
  UNPUBLISH
  FEATURE
  UNFEATURE
  ARCHIVE
}

enum ScheduleStatus {
  PENDING
  EXECUTING
  COMPLETED
  FAILED
  CANCELLED
}

// Content Approval Queue
model ApprovalQueue {
  id            String   @id @default(cuid())
  entityType    EntityType
  entityId      String
  action        ApprovalAction // CREATE, UPDATE, DELETE
  submittedById String
  submittedBy   User     @relation(fields: [submittedById], references: [id], onDelete: Cascade)
  changes       Json     // Diff of proposed changes
  status        ApprovalStatus @default(PENDING)
  reviewedAt    DateTime?
  reviewedById  String?
  reviewedBy    User?    @relation("ApprovalReviews", fields: [reviewedById], references: [id], onDelete: SetNull)
  reviewNotes   String?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  
  @@index([entityType, entityId])
  @@index([status])
  @@index([submittedById])
}

enum ApprovalAction {
  CREATE
  UPDATE
  DELETE
}

enum ApprovalStatus {
  PENDING
  APPROVED
  REJECTED
  NEEDS_CHANGES
}

// Bulk Operations
model BulkOperation {
  id            String   @id @default(cuid())
  type          BulkOperationType
  entityType    EntityType
  entityIds     String[]
  parameters    Json     // Operation-specific config
  status        BulkStatus @default(PENDING)
  progress      Int      @default(0)
  total         Int
  succeeded     Int      @default(0)
  failed        Int      @default(0)
  errors        Json?    // [{ entityId, error }]
  resultFileUrl String?  // CSV/JSON download
  createdById   String
  createdBy     User     @relation(fields: [createdById], references: [id], onDelete: Cascade)
  startedAt     DateTime?
  completedAt   DateTime?
  createdAt     DateTime @default(now())
  
  @@index([status])
  @@index([createdById])
}

enum BulkOperationType {
  PUBLISH
  UNPUBLISH
  DELETE
  UPDATE_CATEGORY
  UPDATE_TAGS
  EXPORT
  IMPORT
  VERIFY_FILES
  REGENERATE_THUMBNAILS
  REPROCESS_VIDEO
  SYNC_EXTERNAL
}

enum BulkStatus {
  PENDING
  PROCESSING
  COMPLETED
  FAILED
  PARTIAL
  CANCELLED
}

// Import/Export
model ImportJob {
  id            String   @id @default(cuid())
  entityType    EntityType
  source        ImportSource
  sourceUrl     String?
  fileName      String?
  fileSize      Int?
  status        ImportStatus @default(PENDING)
  totalRows     Int      @default(0)
  processedRows Int      @default(0)
  succeeded     Int      @default(0)
  failed        Int      @default(0)
  errors        Json?    // [{ row, error, data }]
  previewData   Json?    // First 10 rows for preview
  mapping       Json?    // Column mapping
  createdById   String
  createdBy     User     @relation(fields: [createdById], references: [id], onDelete: Cascade)
  startedAt     DateTime?
  completedAt   DateTime?
  createdAt     DateTime @default(now())
  
  @@index([status])
  @@index([entityType])
}

enum ImportSource {
  CSV
  JSON
  EXTERNAL_API
  PLAY_STORE
  GITHUB
  TMDB
  TVDB
}

enum ImportStatus {
  PENDING
  PREVIEW
  PROCESSING
  COMPLETED
  FAILED
  PARTIAL
  CANCELLED
}

// Duplicate Detection
model DuplicateReport {
  id              String   @id @default(cuid())
  entityType      EntityType
  primaryId       String
  duplicateId     String
  similarity      Float    // 0-1
  matchFields     String[]
  status          DuplicateStatus @default(PENDING)
  reviewedAt      DateTime?
  reviewedById    String?
  reviewedBy      User?    @relation("DuplicateReviews", fields: [reviewedById], references: [id], onDelete: SetNull)
  actionTaken     DuplicateAction?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  @@index([entityType])
  @@index([status])
}

enum DuplicateStatus {
  PENDING
  CONFIRMED
  FALSE_POSITIVE
  MERGED
  DELETED
}

enum DuplicateAction {
  KEEP_PRIMARY
  KEEP_DUPLICATE
  MERGE
  DELETE_BOTH
}

// Missing Metadata Detection
model MetadataAudit {
  id            String   @id @default(cuid())
  entityType    EntityType
  entityId      String
  missingFields String[]
  severity      AuditSeverity
  status        AuditStatus @default(OPEN)
  resolvedAt    DateTime?
  createdAt     DateTime @default(now())
  
  @@index([entityType, entityId])
  @@index([status])
}

enum AuditSeverity {
  LOW
  MEDIUM
  HIGH
  CRITICAL
}

enum AuditStatus {
  OPEN
  IN_PROGRESS
  RESOLVED
  IGNORED
}

// Staging/Production Content
model ContentVersion {
  id            String   @id @default(cuid())
  entityType    EntityType
  entityId      String
  version       Int
  data          Json     // Full entity snapshot
  environment   Environment
  status        VersionStatus @default(DRAFT)
  publishedAt   DateTime?
  createdById   String
  createdBy     User     @relation(fields: [createdById], references: [id], onDelete: Cascade)
  createdAt     DateTime @default(now())
  
  @@unique([entityType, entityId, version])
  @@index([entityType, entityId, environment])
}

enum Environment {
  STAGING
  PRODUCTION
}

enum VersionStatus {
  DRAFT
  PUBLISHED
  ARCHIVED
}

// Backup/Restore
model BackupRecord {
  id            String   @id @default(cuid())
  type          BackupType
  status        BackupStatus
  fileUrl       String?
  fileSize      Int?
  tables        String[] // For partial backups
  startedAt     DateTime
  completedAt   DateTime?
  error         String?
  createdById   String?
  createdBy     User?    @relation("BackupCreations", fields: [createdById], references: [id], onDelete: SetNull)
  createdAt     DateTime @default(now())
  
  @@index([type, status])
}

enum BackupType {
  FULL
  SCHEMA_ONLY
  DATA_ONLY
  SPECIFIC_TABLES
}

enum BackupStatus {
  PENDING
  RUNNING
  COMPLETED
  FAILED
}
```

## Admin Dashboard Layout

```
/admin (Main Dashboard)
├── Overview
│   ├── Platform Stats (users, content, traffic, revenue)
│   ├── System Health (DB, queue, storage, APIs)
│   ├── Recent Activity (admin logs, user registrations)
│   └── Alerts (failed jobs, broken links, security)
├── Content Management (per module)
│   ├── Drama Studio
│   │   ├── Dramas (list, create, edit, bulk)
│   │   ├── Seasons
│   │   ├── Episodes
│   │   ├── Video Processing Queue
│   │   ├── API Library (external sources)
│   │   └── Featured Manager
│   ├── Apps & APK Manager
│   ├── PC Software Manager
│   ├── Online Tools Manager
│   ├── AI Directory Manager
│   ├── GitHub Manager
│   ├── Games Manager
│   └── Websites Manager
├── Cross-Cutting
│   ├── Universal Search Manager
│   ├── Personal Library (moderation)
│   ├── Community
│   │   ├── Submissions Queue
│   │   ├── Reports Queue
│   │   ├── Users Management
│   │   └── Badges
│   ├── Notifications Manager
│   ├── Engagement Manager
│   └── VouchLinks Manager
├── System
│   ├── Analytics & Reports
│   ├── API Integrations
│   ├── System Settings
│   ├── Scheduled Publishing
│   ├── Bulk Operations
│   ├── Import/Export
│   ├── Duplicate Detection
│   ├── Metadata Audit
│   ├── Staging/Production
│   ├── Backup/Restore
│   └── Activity Logs
└── User Management
    ├── Users List
    ├── Roles & Permissions
    ├── Impersonation
    └── Security (2FA, sessions)
```

## Key Admin Components

```
AdminLayout.tsx              # Sidebar, header, user menu, breadcrumbs
AdminSidebar.tsx             # Collapsible, module groups, badges for queues
DashboardWidgets.tsx         # Stat cards, charts, activity feed, alerts
DataTable.tsx                # Sortable, filterable, paginated, bulk actions
BulkActionBar.tsx            # Appears on selection: publish, delete, export, etc.
FilterToolbar.tsx            # Saved filters, quick filters, column picker
EntityForm.tsx               # Dynamic form from Zod schema, tabs, validation
MediaUploader.tsx            # Drag-drop, progress, crop, multiple
ScheduledPublishPicker.tsx   # Date/time picker with timezone, recurrence
BulkOperationModal.tsx       # Confirm, preview, progress, results
ImportWizard.tsx             # File upload → preview → mapping → confirm → run
DuplicateResolver.tsx        # Side-by-side comparison, merge/keep/delete
MetadataAuditPanel.tsx       # List missing fields, quick edit links
ApprovalQueueTable.tsx       # Diff view, approve/reject/request changes
StagingToggle.tsx            # Switch staging/production, diff preview
BackupManager.tsx            # Schedule, manual trigger, download, restore
RoleManager.tsx              # Matrix: roles × permissions, custom roles
UserImpersonation.tsx        # "Login as user" with audit trail
```

## RBAC Implementation

```typescript
// lib/auth/permissions.ts
import { UserRole } from '@prisma/client';

type Permission = keyof typeof PERMISSIONS;

export function hasPermission(userRole: UserRole, permission: Permission): boolean {
  const allowedRoles = PERMISSIONS[permission];
  return allowedRoles.includes(userRole);
}

export function requirePermission(userRole: UserRole, permission: Permission) {
  if (!hasPermission(userRole, permission)) {
    throw new ForbiddenError(`Requires permission: ${permission}`);
  }
}

// Middleware for API routes
export function withPermission(permission: Permission) {
  return async (req: Request, ctx: { user: User }) => {
    requirePermission(ctx.user.role, permission);
    return next(req, ctx);
  };
}

// React component guard
export function PermissionGate({ permission, children, fallback }: PermissionGateProps) {
  const { user } = useAuth();
  if (!user || !hasPermission(user.role, permission)) {
    return fallback || null;
  }
  return <>{children}</>;
}
```

## API Endpoints (Admin)

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/api/admin/dashboard/stats` | Platform statistics | Admin |
| GET | `/api/admin/dashboard/health` | System health | Admin |
| GET | `/api/admin/dashboard/activity` | Recent admin activity | Admin |
| GET | `/api/admin/dashboard/alerts` | System alerts | Admin |
| POST | `/api/admin/scheduled-publish` | Create scheduled action | Admin |
| GET | `/api/admin/scheduled-publish` | List scheduled | Admin |
| POST | `/api/admin/bulk` | Create bulk operation | Admin |
| GET | `/api/admin/bulk/:id` | Bulk operation status | Admin |
| POST | `/api/admin/import` | Create import job | Admin |
| GET | `/api/admin/import/:id` | Import status | Admin |
| GET | `/api/admin/duplicates` | Duplicate reports | Admin |
| PATCH | `/api/admin/duplicates/:id` | Resolve duplicate | Admin |
| GET | `/api/admin/metadata-audit` | Missing metadata | Admin |
| POST | `/api/admin/content-versions` | Create version (staging) | Admin |
| POST | `/api/admin/backup` | Trigger backup | Admin |
| GET | `/api/admin/backup` | List backups | Admin |
| GET | `/api/admin/activity-logs` | Filtered activity logs | Admin |
| GET | `/api/admin/users` | User management | Admin |
| PATCH | `/api/admin/users/:id` | Update user (role, status) | Admin |
| POST | `/api/admin/users/:id/impersonate` | Generate impersonation token | Admin |

## Success Criteria

- [ ] Unified `/admin` with module-grouped sidebar navigation
- [ ] Real-time dashboard: users, content counts, traffic, revenue, system health
- [ ] Each content module has full CRUD + bulk operations
- [ ] Scheduled publishing with timezone support
- [ ] Bulk operations: publish, delete, categorize, export, import, verify
- [ ] Import wizard: CSV/JSON/external API → preview → mapping → run
- [ ] Duplicate detection with side-by-side resolution
- [ ] Metadata audit: missing required fields, severity, quick fix
- [ ] Content approval queue for editor submissions
- [ ] Staging/production environments with versioning
- [ ] Backup/restore with scheduling and manual trigger
- [ ] RBAC: Admin, Moderator, Content Editor with granular permissions
- [ ] User management: list, edit, impersonate, security audit
- [ ] Activity logs with filtering, export
- [ ] System settings UI (feature flags, API keys, SEO, email, etc.)
- [ ] Responsive: works on tablet for on-call admins
- [ ] Accessible: keyboard navigation, screen readers

## Open Questions

1. **Staging environment** — Separate Vercel preview deployment or feature flag in production?
2. **Impersonation** — JWT with `impersonatedBy` claim, audit every action?
3. **Analytics** — Build custom or embed Metabase/Superset/Lightdash?
4. **Real-time updates** — SSE for dashboard stats, queue status?
5. **Audit trail** — Immutable log (append-only table) for compliance?
6. **Multi-tenancy** — Future: white-label admin for partners?

---

**Module Status:** Spec complete. Implementation last (Phase 4), after all management modules exist.
**Estimated Effort:** Large (6-8 weeks for full dashboard)
**Parallelization:** Dashboard shell + RBAC early; module managers integrate as content modules complete.