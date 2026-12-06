# Spec: AI Tools, Models & API Directory

## Module ID
`ai-directory`

## Objective
Build a comprehensive AI discovery hub with services, models, and APIs. Includes comparisons, free finder, prompt library, and cost tracking.

**Success looks like:** Users can browse AI services by category, compare pricing/features, find free alternatives, explore models with capabilities, view API docs, and admins manage listings with verified pricing.

## Dependencies
- `core-foundation`

## Database Schema (AI Directory Module)

```prisma
// prisma/schema.prisma (ai-directory portion)

model AIService {
  id              String        @id @default(cuid())
  slug            String        @unique
  name            String
  tagline         String
  description     String        @db.Text
  longDescription String?       @db.Text
  logoUrl         String?
  screenshots     String[]
  websiteUrl      String
  documentationUrl String?
  pricingUrl      String?
  categories      AIServiceCategory[]
  tags            String[]
  pricingModel    PricingModel
  startingPrice   Int?          // Cents/month
  freePlan        Boolean       @default(false)
  freePlanLimits  Json?         // { requests: 100, tokens: 10000 }
  features        String[]
  inputFormats    String[]      // text, image, audio, video, code
  outputFormats   String[]
  apiAvailable    Boolean       @default(false)
  apiDocsUrl      String?
  authentication  AuthType[]    // API_KEY, OAUTH, JWT, NONE
  sdks            String[]      // python, javascript, go, etc.
  rating          Float         @default(0)
  reviewCount     Int           @default(0)
  lastVerifiedAt  DateTime?
  isVerified      Boolean       @default(false)
  isFeatured      Boolean       @default(false)
  status          ListingStatus @default(ACTIVE)
  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt

  models          AIModel[]
  comparisons     AIComparison[]
  alternatives    AIAlternative[]
  prompts         Prompt[]

  @@index([slug])
  @@index([pricingModel])
  @@index([freePlan])
  @@index([isFeatured])
  @@index([rating])
  @@index([lastVerifiedAt])
}

enum PricingModel {
  FREE
  FREEMIUM
  PAID
  PER_REQUEST
  PER_TOKEN
  SUBSCRIPTION
  CREDITS
  CUSTOM
}

enum AuthType {
  API_KEY
  OAUTH2
  JWT
  BEARER_TOKEN
  NONE
}

enum ListingStatus {
  ACTIVE
  DEPRECATED
  ARCHIVED
  PENDING_VERIFICATION
}

model AIServiceCategory {
  id          String   @id @default(cuid())
  slug        String   @unique
  name        String
  description String?
  icon        String?
  parentId    String?
  parent      AIServiceCategory? @relation("AIServiceCatHierarchy", fields: [parentId], references: [id], onDelete: SetNull)
  children    AIServiceCategory[] @relation("AIServiceCatHierarchy")
  order       Int      @default(0)
  services    AIService[]

  @@index([slug])
}

model AIModel {
  id              String        @id @default(cuid())
  slug            String        @unique
  name            String
  providerId      String
  provider        AIProvider    @relation(fields: [providerId], references: [id], onDelete: Cascade)
  serviceId       String?
  service         AIService?    @relation(fields: [serviceId], references: [id], onDelete: SetNull)
  description     String        @db.Text
  capabilities    ModelCapability[]
  modalities      Modality[]    // TEXT, IMAGE, VIDEO, AUDIO, CODE
  contextWindow   Int?          // Tokens
  maxOutputTokens Int?
  supportedLanguages String[]   // ISO codes
  codingAbility   CodingLevel
  reasoningAbility ReasoningLevel
  releaseDate     DateTime?
  version         String?
  license         ModelLicense
  apiAvailable    Boolean       @default(false)
  apiEndpoint     String?
  pricing         ModelPricing?
  pricingDetails  Json?
  documentationUrl String?
  huggingFaceId   String?       // For HF models
  isOpenSource    Boolean       @default(false)
  isFeatured      Boolean       @default(false)
  status          ListingStatus @default(ACTIVE)
  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt

  @@index([slug])
  @@index([providerId])
  @@index([serviceId])
  @@index([modalities])
  @@index([isFeatured])
}

enum ModelCapability {
  TEXT_GENERATION
  CHAT
  CODE_GENERATION
  CODE_COMPLETION
  REASONING
  IMAGE_GENERATION
  IMAGE_EDITING
  VIDEO_GENERATION
  AUDIO_GENERATION
  SPEECH_TO_TEXT
  TEXT_TO_SPEECH
  EMBEDDINGS
  CLASSIFICATION
  TRANSLATION
  SUMMARIZATION
  FUNCTION_CALLING
  VISION
  AGENTIC
}

enum Modality {
  TEXT
  IMAGE
  VIDEO
  AUDIO
  CODE
}

enum CodingLevel {
  NONE
  BASIC
  INTERMEDIATE
  ADVANCED
  EXPERT
}

enum ReasoningLevel {
  NONE
  BASIC
  INTERMEDIATE
  ADVANCED
  EXPERT
}

enum ModelLicense {
  PROPRIETARY
  APACHE_2
  MIT
  BSD
  GPL
  CUSTOM
  COMMUNITY
  RESEARCH_ONLY
}

model ModelPricing {
  id              String   @id @default(cuid())
  modelId         String   @unique
  model           AIModel  @relation(fields: [modelId], references: [id], onDelete: Cascade)
  inputPricePer1k Int?     // Cents per 1k tokens
  outputPricePer1k Int?    // Cents per 1k tokens
  imagePrice      Int?     // Cents per image
  videoPrice      Int?     // Cents per second
  audioPrice      Int?     // Cents per minute
  freeTier        Json?    // { requests: 100, tokens: 50000 }
  currency        String   @default("USD")
  billingUnit     BillingUnit @default(TOKENS)
  updatedAt       DateTime @updatedAt
}

enum BillingUnit {
  TOKENS
  REQUESTS
  IMAGES
  SECONDS
  MINUTES
  CREDITS
}

model AIProvider {
  id              String   @id @default(cuid())
  slug            String   @unique
  name            String
  logoUrl         String?
  websiteUrl      String
  documentationUrl String?
  apiBaseUrl      String?
  status          ProviderStatus @default(ACTIVE)
  models          AIModel[]
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
}

enum ProviderStatus {
  ACTIVE
  DEPRECATED
  OFFLINE
}

model AIAPI {
  id              String   @id @default(cuid())
  providerId      String
  provider        AIProvider @relation(fields: [providerId], references: [id], onDelete: Cascade)
  name            String
  description     String   @db.Text
  baseUrl         String
  authType        AuthType
  supportedModels String[]
  rateLimits      Json?    // { rpm: 100, tpm: 50000 }
  pricingUrl      String?
  documentationUrl String?
  status          APIStatus @default(ACTIVE)
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
}

enum APIStatus {
  ACTIVE
  DEPRECATED
  MAINTENANCE
}

// ===== DISCOVERY FEATURES =====
model AIComparison {
  id          String   @id @default(cuid())
  name        String
  description String?
  serviceIds  String[] // 2-5 services
  criteria    Json     // [{ key: "price", weight: 0.3 }, ...]
  createdById String?
  createdBy   User?    @relation(fields: [createdById], references: [id], onDelete: SetNull)
  isPublic    Boolean  @default(false)
  viewCount   Int      @default(0)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model AIAlternative {
  id              String   @id @default(cuid())
  serviceId       String
  service         AIService @relation("ServiceAlternatives", fields: [serviceId], references: [id], onDelete: Cascade)
  alternativeId   String
  alternative     AIService @relation("AlternativeOf", fields: [alternativeId], references: [id], onDelete: Cascade)
  reason          String?
  similarityScore Float    @default(0)
  createdAt       DateTime @default(now())

  @@unique([serviceId, alternativeId])
}

model Prompt {
  id          String   @id @default(cuid())
  slug        String   @unique
  title       String
  description String?
  content     String   @db.Text
  variables   Json?    // [{ name: "topic", type: "string", required: true }]
  categoryId  String
  category    PromptCategory @relation(fields: [categoryId], references: [id])
  serviceIds  String[] // Compatible services
  modelIds    String[] // Recommended models
  tags        String[]
  useCount    Int      @default(0)
  likeCount   Int      @default(0)
  isPublic    Boolean  @default(true)
  createdById String
  createdBy   User     @relation(fields: [createdById], references: [id], onDelete: Cascade)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model PromptCategory {
  id          String   @id @default(cuid())
  slug        String   @unique
  name        String
  icon        String?
  order       Int      @default(0)
  prompts     Prompt[]
}
```

## API Endpoints

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/api/modules/ai/services` | List services (category, pricing, free plan filters) | Public |
| GET | `/api/modules/ai/services/:slug` | Service detail | Public |
| GET | `/api/modules/ai/services/:slug/models` | Models by service | Public |
| GET | `/api/modules/ai/models` | List models (modality, capability, provider filters) | Public |
| GET | `/api/modules/ai/models/:slug` | Model detail | Public |
| GET | `/api/modules/ai/providers` | List providers | Public |
| GET | `/api/modules/ai/apis` | List APIs | Public |
| GET | `/api/modules/ai/comparisons` | Public comparisons | Public |
| GET | `/api/modules/ai/comparisons/:id` | Comparison detail | Public |
| GET | `/api/modules/ai/prompts` | Prompt library | Public |
| GET | `/api/modules/ai/prompts/:slug` | Prompt detail | Public |
| GET | `/api/modules/ai/free-finder` | Free tier services | Public |
| GET | `/api/modules/ai/alternatives/:slug` | Alternatives for service | Public |
| POST | `/api/modules/ai/services/:slug/favourite` | Favourite toggle | User |

### Admin
| Method | Path | Description | Auth |
|--------|------|-------------|------|
| POST | `/api/admin/ai/services` | Create service | Admin/Editor |
| PATCH | `/api/admin/ai/services/:id` | Update service | Admin/Editor |
| POST | `/api/admin/ai/models` | Create model | Admin/Editor |
| POST | `/api/admin/ai/providers` | Create provider | Admin/Editor |
| POST | `/api/admin/ai/prompts` | Create prompt | Admin/Editor |
| POST | `/api/admin/ai/verify-pricing` | Trigger price verification | Admin |

## Frontend Routes

| Route | Description |
|-------|-------------|
| `/ai` | AI homepage (featured, categories, free finder) |
| `/ai/services` | Services directory |
| `/ai/services/:slug` | Service detail |
| `/ai/models` | Models directory |
| `/ai/models/:slug` | Model detail |
| `/ai/providers` | Providers/APIs |
| `/ai/compare` | Comparison tool |
| `/ai/compare/:id` | Saved comparison |
| `/ai/prompts` | Prompt library |
| `/ai/prompts/:slug` | Prompt detail |
| `/ai/free` | Free AI finder |
| `/my/ai/favourites` | Favourited services/models |
| `/admin/ai` | AI Directory Manager |

## Success Criteria

- [ ] Services filterable by category, pricing, free plan, features
- [ ] Model directory with modality/capability filters
- [ ] Comparison tool: select 2-5 services, auto-populate criteria
- [ ] Free finder shows only services with genuine free tiers
- [ ] Prompt library with variables, copy-to-clipboard, service compatibility
- [ ] Pricing verified within 30 days (lastVerifiedAt badge)
- [ ] Alternatives suggested on service detail pages
- [ ] API directory with rate limits, auth types, supported models
- [ ] Admin can bulk import from CSV/JSON
- [ ] Price change detection alerts

## Open Questions

1. **Data sources** — Manual curation only, or aggregate from APIs (Hugging Face, Replicate, OpenRouter, Together, etc.)?
2. **Pricing verification** — Automated scraping vs. manual? Frequency?
3. **Model benchmarks** — Include benchmark scores (MMLU, HumanEval, etc.)?
4. **API playground** — Integrated test console for APIs?
5. **Embedding models** — Separate category or unified?
6. **Local models** — Include Ollama/LM Studio compatible models?

---

**Module Status:** Spec complete. Ready for implementation after `core-foundation`.
**Estimated Effort:** Medium (5-7 weeks)
**Parallelization:** Can build in parallel with other Phase 2 content modules.