# Spec: Unified Notification Centre

## Module ID
`notifications`

## Objective
Build a unified notification system covering all platform updates: new drama episodes, app/software updates, GitHub releases, followed resource updates, announcements, moderation messages, and security alerts. Includes in-app centre, email digests, and optional browser push.

**Success looks like:** Users receive timely, relevant notifications in a centralized in-app centre with preferences per category, email digests, and browser push (with consent).

## Dependencies
- `core-foundation`
- `personal-library` (followed resources)
- Content modules (event sources)

## Database Schema (Notifications Module)

```prisma
// prisma/schema.prisma (notifications portion)

model Notification {
  id              String            @id @default(cuid())
  userId          String
  user            User              @relation(fields: [userId], references: [id], onDelete: Cascade)
  type            NotificationType
  title           String
  message         String
  entityType      EntityType?
  entityId        String?
  actionUrl       String?           // Deep link to relevant page
  actionLabel     String?           // "Watch Now", "View Update", etc.
  imageUrl        String?           // Thumbnail for rich notifications
  priority        NotificationPriority @default(NORMAL)
  channels        NotificationChannel[] // Where delivered
  status          NotificationStatus @default(PENDING)
  readAt          DateTime?
  archivedAt      DateTime?
  sentAt          DateTime?
  deliveredAt     DateTime?
  failedAt        DateTime?
  failureReason   String?
  metadata        Json?             // Extra data for rendering
  createdAt       DateTime          @default(now())
  updatedAt       DateTime          @updatedAt

  @@index([userId, status])
  @@index([userId, createdAt])
  @@index([type])
  @@index([entityType, entityId])
}

enum NotificationType {
  // Drama
  NEW_EPISODE
  NEW_SEASON
  DRAMA_COMPLETED
  DRAMA_SCHEDULED
  WATCH_PARTY_INVITE
  
  // Apps/Software
  APP_UPDATE
  SOFTWARE_UPDATE
  NEW_VERSION_AVAILABLE
  SECURITY_UPDATE
  
  // GitHub
  GITHUB_RELEASE
  GITHUB_SECURITY_ADVISORY
  GITHUB_STAR_MILESTONE
  
  // Tools/AI
  TOOL_UPDATE
  AI_MODEL_UPDATE
  AI_PRICING_CHANGE
  
  // Games
  GAME_UPDATE
  GAME_EVENT
  
  // System
  ANNOUNCEMENT
  MAINTENANCE
  MODERATION_ACTION
  SECURITY_ALERT
  ACCOUNT_SECURITY
  SUBMISSION_APPROVED
  SUBMISSION_REJECTED
  BADGE_EARNED
  FOLLOWER
  MENTION
  REPLY
  PRICE_DROP
  CONTENT_REMOVED
}

enum NotificationPriority {
  LOW
  NORMAL
  HIGH
  URGENT
  CRITICAL
}

enum NotificationChannel {
  IN_APP
  EMAIL
  PUSH
  WEBHOOK // For integrations
}

enum NotificationStatus {
  PENDING
  QUEUED
  SENT
  DELIVERED
  READ
  ARCHIVED
  FAILED
  SUPPRESSED // User preferences
}

model NotificationPreference {
  id              String   @id @default(cuid())
  userId          String   @unique
  user            User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  // Global
  inAppEnabled    Boolean  @default(true)
  emailEnabled    Boolean  @default(true)
  pushEnabled     Boolean  @default(false)
  digestEnabled   Boolean  @default(true)
  digestFrequency DigestFrequency @default(DAILY)
  digestTime      String   @default("09:00") // HH:mm in user timezone
  timezone        String   @default("UTC")
  quietHoursStart String?  // "22:00"
  quietHoursEnd   String?  // "08:00"
  
  // Per-type overrides (JSON: { NEW_EPISODE: { inApp: true, email: false, push: true } })
  typeOverrides   Json?
  
  // Per-entity overrides (followed resources)
  entityOverrides Json?    // { "drama:cuid": { mute: true }, "app:cuid": { email: false } }
  
  updatedAt       DateTime @updatedAt
}

enum DigestFrequency {
  REALTIME
  HOURLY
  DAILY
  WEEKLY
  NEVER
}

model PushSubscription {
  id          String   @id @default(cuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  endpoint    String   // Push endpoint URL
  p256dh      String   // Public key
  auth        String   // Auth secret
  userAgent   String?
  createdAt   DateTime @default(now())
  lastUsedAt  DateTime?

  @@index([userId])
}

model NotificationTemplate {
  id          String   @id @default(cuid())
  type        NotificationType @unique
  titleTemplate   String   // "New episode of {{dramaTitle}}"
  messageTemplate String   // "Episode {{episodeNumber}} is now available"
  emailSubject    String
  emailHtml       String   @db.Text
  emailText       String   @db.Text
  pushTitle       String
  pushBody        String
  actionLabel     String   // "Watch Now"
  imageUrl        String?  // Default image
  isActive        Boolean  @default(true)
  updatedAt       DateTime @updatedAt
}

model NotificationBatch {
  id              String   @id @default(cuid())
  type            NotificationType
  entityType      EntityType?
  entityId        String?
  recipientCount  Int
  sentCount       Int      @default(0)
  failedCount     Int      @default(0)
  status          BatchStatus @default(PENDING)
  startedAt       DateTime?
  completedAt     DateTime?
  createdAt       DateTime @default(now())
}

enum BatchStatus {
  PENDING
  PROCESSING
  COMPLETED
  FAILED
  PARTIAL
}
```

## Event Sources (Integration Points)

Each content module emits events → Notification Service creates notifications:

```typescript
// lib/notifications/events.ts
type NotificationEvent =
  | { type: 'NEW_EPISODE'; dramaId: string; episodeId: string; dramaTitle: string; episodeNumber: number; seasonNumber: number }
  | { type: 'APP_UPDATE'; appId: string; version: string; changelog: string }
  | { type: 'GITHUB_RELEASE'; repoId: string; tagName: string; releaseUrl: string }
  | { type: 'NEW_VERSION_AVAILABLE'; entityType: 'SOFTWARE' | 'GAME'; entityId: string; version: string }
  | { type: 'AI_MODEL_UPDATE'; modelId: string; version: string; changes: string }
  | { type: 'SUBMISSION_APPROVED'; submissionId: string; entityType: string }
  | { type: 'SECURITY_ALERT'; severity: 'HIGH' | 'CRITICAL'; message: string }
  // ...

// Event emitter (Redis Streams / Kafka)
await notificationEvents.emit('NEW_EPISODE', { dramaId, episodeId, ... });
```

## Notification Processor (Background Job)

```
Queue: notifications (priority: high, concurrency: 20)

Job: ProcessNotificationBatch
1. Fetch batch (type, entity, recipients)
2. For each recipient:
   a. Check NotificationPreference (global + type + entity overrides)
   b. Check quiet hours
   c. Determine channels: IN_APP always, EMAIL/PUSH per prefs
   d. Render templates with entity data
   e. Create Notification records (status: QUEUED)
3. Dispatch to channel handlers:
   - IN_APP: Already in DB, realtime via SSE/WebSocket
   - EMAIL: Queue to email queue (batch by template)
   - PUSH: Queue to push queue (Web Push API)
4. Update batch counts

Realtime Delivery (IN_APP):
- SSE endpoint: /api/notifications/stream
- Client connects, receives Server-Sent Events
- Fallback: polling every 30s
- Unread badge updates via broadcast channel
```

## API Endpoints

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/api/modules/notifications` | List notifications (filter: unread, type, date) | User |
| GET | `/api/modules/notifications/unread-count` | Unread count for badge | User |
| PATCH | `/api/modules/notifications/:id/read` | Mark as read | User |
| PATCH | `/api/modules/notifications/read-all` | Mark all as read | User |
| DELETE | `/api/modules/notifications/:id` | Archive/remove | User |
| GET | `/api/modules/notifications/preferences` | Get preferences | User |
| PATCH | `/api/modules/notifications/preferences` | Update preferences | User |
| POST | `/api/modules/notifications/push/subscribe` | Subscribe to push | User |
| DELETE | `/api/modules/notifications/push/unsubscribe` | Unsubscribe | User |
| GET | `/api/modules/notifications/templates` | List templates (admin) | Admin |

### Admin
| Method | Path | Description | Auth |
|--------|------|-------------|------|
| POST | `/api/admin/notifications/send` | Send custom notification | Admin |
| POST | `/api/admin/notifications/announce` | Platform announcement | Admin |
| GET | `/api/admin/notifications/analytics` | Delivery/read rates | Admin |
| POST | `/api/admin/notifications/templates` | Create/update template | Admin |

## Frontend Components

```
NotificationBell.tsx         # Header icon with unread badge
NotificationDropdown.tsx     # Recent 10, "View All" link
NotificationCentre.tsx       # Full page: tabs (All, Unread, Archived), filters
NotificationItem.tsx         # Icon, title, message, time, action button, avatar
NotificationPreferences.tsx  # Per-type toggles, digest settings, quiet hours
PushPermissionPrompt.tsx     # Request push permission (contextual)
EmailDigest.tsx              # Rendered email template
```

## Email Digest Template

```
Subject: Your Daily Digest - 3 new episodes, 2 app updates

Sections:
1. Drama Updates (if followed dramas have new episodes)
   - Drama poster, title, "Episode 5 released", "Watch Now" button
2. App/Software Updates
   - Icon, name, version, "View Changelog"
3. GitHub Releases
   - Repo, tag, "View Release"
4. AI/Tool Updates
5. Community (replies, mentions, badge earned)
6. Announcements
7. Footer: Preferences link, Unsubscribe
```

## Browser Push Notifications

```
Web Push API (VAPID):
1. Generate VAPID keys (public/private)
2. Client: navigator.serviceWorker.register('/sw.js')
3. Client: pushManager.subscribe({ userVisibleOnly: true, applicationServerKey })
4. Send subscription to /api/notifications/push/subscribe
5. Server: web-push library sends to endpoint
6. Service Worker: self.addEventListener('push', handler) → showNotification
7. Notification click → focus/open window to actionUrl

Permissions:
- Request only after user action (e.g., "Enable push for new episodes")
- Explain benefit before prompt
- Respect denial (don't re-prompt aggressively)
```

## Success Criteria

- [ ] In-app notification centre with real-time updates (SSE)
- [ ] Email digests (daily/weekly) with rich templates
- [ ] Browser push notifications (with consent, VAPID)
- [ ] Granular preferences: global, per-type, per-entity
- [ ] Quiet hours respected
- [ ] Notification templates manageable by admin
- [ ] Batch processing handles 10k+ notifications/minute
- [ ] Delivery/read analytics in admin
- [ ] Deep links open correct page (including mobile app future)
- [ ] Accessible: screen reader announcements, keyboard navigation

## Open Questions

1. **Real-time transport** — SSE (simpler) vs. WebSocket (bidirectional)? SSE works for notifications.
2. **Email provider** — Resend, SendGrid, Postmark, AWS SES?
3. **Push service** — Self-hosted Web Push vs. Firebase/OneSignal?
4. **Digests** — Per-user scheduled cron or single batch job with time-zone grouping?
5. **In-app sound** — Optional notification sound?
6. **Grouping** — Bundle similar notifications (e.g., "3 new episodes")?

---

**Module Status:** Spec complete. Implementation after personal-library + content modules emit events.
**Estimated Effort:** Medium (4-5 weeks)
**Parallelization:** Core engine can build early; connect event sources as modules complete.