# Spec: Configurable Engagement & Unlock System

## Module ID
`engagement-system`

## Objective
Build a flexible, data-driven engagement system where administrators configure unlock requirements for eligible content (drama episodes, app downloads, tool access). Supports multiple task types with server-side verification, campaign scheduling, and completion tracking.

**Success looks like:** Admins create campaigns with configurable steps (wait, read, view sponsored, follow, answer, quiz), users complete steps transparently, system verifies completion server-side, and content unlocks only after all steps verified.

## Dependencies
- `core-foundation`
- Content modules: `drama-streaming`, `android-apps`, `online-tools` (consumers)

## Database Schema (Engagement Module)

```prisma
// prisma/schema.prisma (engagement-system portion)

model EngagementCampaign {
  id              String           @id @default(cuid())
  slug            String           @unique
  name            String
  description     String?          @db.Text
  entityType      EntityType       // DRAMA_EPISODE, APP_DOWNLOAD, TOOL_ACCESS
  entityId        String?          // Null = applies to all of entityType
  steps           CampaignStep[]
  startDate       DateTime?
  endDate         DateTime?
  timezone        String           @default("UTC")
  maxCompletions  Int?             // Per user
  isActive        Boolean          @default(true)
  requireAllSteps Boolean          @default(true) // false = any step unlocks
  createdAt       DateTime         @default(now())
  updatedAt       DateTime         @updatedAt

  completions     CampaignCompletion[]

  @@index([entityType, entityId])
  @@index([isActive, startDate, endDate])
}

model CampaignStep {
  id              String       @id @default(cuid())
  campaignId      String
  campaign        EngagementCampaign @relation(fields: [campaignId], references: [id], onDelete: Cascade)
  order           Int          // Step sequence
  type            StepType
  title           String
  description     String       @db.Text // User-facing
  config          Json         // Step-specific config
  verification    VerificationConfig // How to verify completion
  isRequired      Boolean      @default(true)
  createdAt       DateTime     @default(now())
  updatedAt       DateTime     @updatedAt

  @@index([campaignId, order])
}

enum StepType {
  WAIT              // Wait N seconds/minutes/hours
  READ_CONTENT      // Read a message/description (scroll to bottom)
  VIEW_SPONSORED    // View sponsored recommendations (impression tracked)
  FOLLOW_SOCIAL     // Follow approved social page/channel
  ANSWER_QUESTION   // Answer a simple question
  COMPLETE_QUIZ     // Complete a multi-question quiz
  CUSTOM            // Custom verification via webhook
}

model VerificationConfig {
  // WAIT
  waitDurationSeconds Int?
  
  // READ_CONTENT
  contentId         String?    // Reference to content to read
  minReadTimeSeconds Int?      // Minimum time on content
  requireScrollToBottom Boolean?
  
  // VIEW_SPONSORED
  sponsoredCount    Int?       // How many to view
  sponsoredCategory String?    // Category filter
  minViewTimeSeconds Int?
  
  // FOLLOW_SOCIAL
  platform          SocialPlatform?
  targetUrl         String?    // URL to follow
  verifyMethod      FollowVerificationMethod @default(CLICK_THROUGH)
  
  // ANSWER_QUESTION
  questionId        String?    // Reference to question bank
  correctAnswer     String?    // For validation
  caseSensitive     Boolean    @default(false)
  
  // COMPLETE_QUIZ
  quizId            String?    // Reference to quiz
  passingScore      Int?       // Percentage
  
  // CUSTOM
  webhookUrl        String?
  webhookSecret     String?    // For signature verification
}

enum SocialPlatform {
  YOUTUBE
  TWITTER
  INSTAGRAM
  TIKTOK
  DISCORD
  TELEGRAM
  FACEBOOK
  LINKEDIN
  GITHUB
  CUSTOM
}

enum FollowVerificationMethod {
  CLICK_THROUGH   // User clicks link, we track
  OAUTH_CALLBACK  // OAuth flow (future)
  MANUAL_CLAIM    // User claims "I followed"
  WEBHOOK         // Platform webhook (future)
}

model Question {
  id          String   @id @default(cuid())
  campaignId  String?
  campaign    EngagementCampaign? @relation(fields: [campaignId], references: [id], onDelete: SetNull)
  question    String
  type        QuestionType
  options     String[] // For MULTIPLE_CHOICE
  correctAnswer String // For validation
  explanation String?  // Shown after answer
  order       Int
  isActive    Boolean  @default(true)
}

enum QuestionType {
  MULTIPLE_CHOICE
  TRUE_FALSE
  SHORT_ANSWER
  NUMERIC
}

model Quiz {
  id          String   @id @default(cuid())
  campaignId  String?
  campaign    EngagementCampaign? @relation(fields: [campaignId], references: [id], onDelete: SetNull)
  title       String
  description String?
  questions   Question[]
  passingScore Int     @default(70) // Percentage
  timeLimit   Int?    // Seconds
  shuffleQuestions Boolean @default(false)
  isActive    Boolean  @default(true)
}

model CampaignCompletion {
  id              String           @id @default(cuid())
  campaignId      String
  campaign        EngagementCampaign @relation(fields: [campaignId], references: [id], onDelete: Cascade)
  userId          String
  user            User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  sessionId       String?          // For guest tracking
  status          CompletionStatus @default(IN_PROGRESS)
  currentStep     Int              @default(0)
  stepProgress    Json             // { stepId: { status, startedAt, completedAt, data } }
  completedAt     DateTime?
  expiresAt       DateTime?        // Unlock expiry
  ipAddress       String?
  userAgent       String?
  createdAt       DateTime         @default(now())
  updatedAt       DateTime         @updatedAt

  @@index([campaignId, userId])
  @@index([sessionId])
  @@index([status])
}

enum CompletionStatus {
  IN_PROGRESS
  COMPLETED
  EXPIRED
  FAILED
  REVOKED
}

// Sponsored Content Pool (for VIEW_SPONSORED steps)
model SponsoredContent {
  id          String   @id @default(cuid())
  title       String
  description String
  imageUrl    String?
  targetUrl   String
  category    String
  tags        String[]
  priority    Int      @default(0) // Higher = shown more
  startDate   DateTime?
  endDate     DateTime?
  isActive    Boolean  @default(true)
  clickCount  Int      @default(0)
  viewCount   Int      @default(0)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([isActive, startDate, endDate])
  @@index([category])
}

model SponsoredImpression {
  id              String   @id @default(cuid())
  contentId       String
  content         SponsoredContent @relation(fields: [contentId], references: [id], onDelete: Cascade)
  userId          String?
  sessionId       String
  campaignId      String?  // If part of engagement step
  stepId          String?
  viewedAt        DateTime @default(now())
  durationMs      Int?
  
  @@index([contentId])
  @@index([userId])
  @@index([campaignId])
}
```

## Step Verification Logic

```typescript
// lib/engagement/verifiers.ts

// WAIT
async function verifyWait(step: CampaignStep, completion: CampaignCompletion): Promise<boolean> {
  const stepProgress = completion.stepProgress[step.id];
  if (!stepProgress?.startedAt) return false;
  const elapsed = Date.now() - new Date(stepProgress.startedAt).getTime();
  return elapsed >= (step.verification.waitDurationSeconds || 0) * 1000;
}

// READ_CONTENT
async function verifyReadContent(step: CampaignStep, completion: CampaignCompletion): Promise<boolean> {
  const stepProgress = completion.stepProgress[step.id];
  // Client sends: { event: 'read_complete', contentId, timeSpent, scrolledToBottom }
  return stepProgress?.data?.scrolledToBottom === true &&
         (stepProgress?.data?.timeSpent || 0) >= (step.verification.minReadTimeSeconds || 0) * 1000;
}

// VIEW_SPONSORED
async function verifyViewSponsored(step: CampaignStep, completion: CampaignCompletion): Promise<boolean> {
  const stepProgress = completion.stepProgress[step.id];
  const viewed = stepProgress?.data?.viewedContentIds || [];
  return viewed.length >= (step.verification.sponsoredCount || 1);
}

// FOLLOW_SOCIAL
async function verifyFollowSocial(step: CampaignStep, completion: CampaignCompletion): Promise<boolean> {
  const stepProgress = completion.stepProgress[step.id];
  // CLICK_THROUGH: user clicked the link (tracked)
  // MANUAL_CLAIM: user clicked "I followed"
  return stepProgress?.data?.clicked === true || stepProgress?.data?.claimed === true;
}

// ANSWER_QUESTION
async function verifyAnswerQuestion(step: CampaignStep, completion: CampaignCompletion): Promise<boolean> {
  const stepProgress = completion.stepProgress[step.id];
  const answer = stepProgress?.data?.answer?.toLowerCase().trim();
  const correct = step.verification.correctAnswer?.toLowerCase().trim();
  return answer === correct;
}

// COMPLETE_QUIZ
async function verifyCompleteQuiz(step: CampaignStep, completion: CampaignCompletion): Promise<boolean> {
  const stepProgress = completion.stepProgress[step.id];
  return (stepProgress?.data?.score || 0) >= (step.verification.passingScore || 70);
}
```

## API Endpoints

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/api/modules/engagement/campaigns/:entityType/:entityId` | Get active campaign for entity | Public |
| POST | `/api/modules/engagement/campaigns/:id/start` | Start/complete step | User* |
| GET | `/api/modules/engagement/completions/:id` | Get completion status | User* |
| POST | `/api/modules/engagement/completions/:id/step/:stepId` | Submit step data | User* |
| GET | `/api/modules/engagement/sponsored` | Get sponsored content pool | Public |

### Admin
| Method | Path | Description | Auth |
|--------|------|-------------|------|
| POST | `/api/admin/engagement/campaigns` | Create campaign | Admin |
| PATCH | `/api/admin/engagement/campaigns/:id` | Update campaign | Admin |
| POST | `/api/admin/engagement/campaigns/:id/steps` | Add step | Admin |
| PATCH | `/api/admin/engagement/steps/:id` | Update step | Admin |
| POST | `/api/admin/engagement/questions` | Create question | Admin |
| POST | `/api/admin/engagement/quizzes` | Create quiz | Admin |
| POST | `/api/admin/engagement/sponsored` | Add sponsored content | Admin |
| GET | `/api/admin/engagement/analytics` | Completion rates, drop-off | Admin |

## Frontend Components

```
EngagementModal.tsx          # Step-by-step modal overlay
StepRenderer.tsx             # Renders step based on type
WaitStep.tsx                 # Countdown timer, "Continue" enabled after
ReadContentStep.tsx          # Content display, scroll tracking
ViewSponsoredStep.tsx        # Carousel of sponsored cards, impression tracking
FollowSocialStep.tsx         # Platform button, click tracking, "I followed"
AnswerQuestionStep.tsx       # Question + input, instant feedback
QuizStep.tsx                 # Multi-question, progress, results
CompletionSuccess.tsx        # Unlock confirmation, redirect to content
EngagementProgress.tsx       # Step indicator (1 of 3), persistent
```

## Integration with Content Modules

```typescript
// In drama player / app download / tool runner:
async function checkEngagementUnlock(entityType: EntityType, entityId: string, userId: string) {
  const campaign = await getActiveCampaign(entityType, entityId);
  if (!campaign) return { unlocked: true }; // No campaign = free
  
  const completion = await getOrCreateCompletion(campaign.id, userId);
  if (completion.status === 'COMPLETED' && !isExpired(completion)) {
    return { unlocked: true };
  }
  
  return { 
    unlocked: false, 
    campaign, 
    completion,
    nextStep: campaign.steps[completion.currentStep]
  };
}
```

## Cooldown & Anti-Abuse

```
Per-user per-campaign:
- Max completions: configurable (default 1)
- IP rate limit: 5 starts/hour
- Session tracking: prevent multi-tab abuse
- Device fingerprinting (optional): prevent farming

Suspicious patterns:
- Completion time < minimum possible (sum of wait times)
- Same IP completing multiple campaigns rapidly
- Automated browser detection (headless, missing APIs)
- Failed verification retries > 3
```

## Success Criteria

- [ ] Campaigns configurable per entity (drama episode, app, tool)
- [ ] 6 step types: wait, read, view sponsored, follow, answer, quiz
- [ ] Server-side verification for all step types
- [ ] Campaign scheduling (start/end dates, timezone)
- [ ] Sponsored content pool with impression tracking
- [ ] Question/quiz bank reusable across campaigns
- [ ] Guest support (localStorage + sessionId)
- [ ] Completion analytics: drop-off per step, conversion rate
- [ ] Anti-abuse: rate limits, suspicious pattern detection
- [ ] Admin UI: visual campaign builder, step reorder, preview
- [ ] Transparent: users see all steps upfront, no dark patterns

## Open Questions

1. **Social follow verification** — Click-through only, or OAuth callbacks for YouTube/Twitter/Discord?
2. **Quiz builder UI** — Visual drag-drop or JSON editor?
3. **A/B testing** — Test different step sequences for same content?
4. **Reward alternatives** — Points, badges, temporary premium access instead of unlock?
5. **Legal compliance** — GDPR consent for tracking, FTC disclosure for sponsored?
6. **Mobile app** — Deep link handling for follow steps?

---

**Module Status:** Spec complete. Implementation after drama/apps/tools modules have unlock points.
**Estimated Effort:** Medium (4-5 weeks)
**Parallelization:** Core engine builds independently; integrate with consumers when ready.