import { UserRole, Theme, DramaStatus, DramaType, AgeRating, Visibility } from '@prisma/client';

// Extended user type with role
export interface User {
  id: string;
  email: string;
  emailVerified: Date | null;
  displayName: string;
  avatarUrl: string | null;
  role: UserRole;
  isActive: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

// API Response types
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
  meta?: {
    pagination?: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
    timestamp: string;
  };
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  meta: {
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
    timestamp: string;
  };
}

// Form types
export interface LoginFormData {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterFormData {
  email: string;
  password: string;
  confirmPassword: string;
  displayName: string;
}

export interface ForgotPasswordFormData {
  email: string;
}

export interface ResetPasswordFormData {
  password: string;
  confirmPassword: string;
  token: string;
}

// Component props types
export interface BaseComponentProps {
  className?: string;
  children?: React.ReactNode;
}

export interface LoadingState {
  isLoading: boolean;
  error?: string | null;
}

// Filter and search types
export interface FilterOptions {
  search?: string;
  category?: string;
  tags?: string[];
  status?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface SearchResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  suggestions?: string[];
}

// Navigation types
export interface NavItem {
  href: string;
  label: string;
  icon?: string;
  description?: string;
  badge?: string | number;
  children?: NavItem[];
}

// Theme types
export type ThemeMode = 'light' | 'dark' | 'system';

// File upload types
export interface FileUploadResult {
  url: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
}

export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

// Video types
export interface VideoQuality {
  label: string;
  url: string;
  bitrate: number;
  resolution: string;
}

export interface SubtitleTrack {
  label: string;
  language: string;
  url: string;
  default?: boolean;
}

export interface VideoPlayerState {
  playing: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  muted: boolean;
  fullscreen: boolean;
  pictureInPicture: boolean;
  quality: string;
  playbackRate: number;
  subtitles: SubtitleTrack[];
  selectedSubtitle: string | null;
}

// Drama types
export interface Drama {
  id: string;
  slug: string;
  title: string;
  alternativeTitles: string[];
  posterUrl: string | null;
  backdropUrl: string | null;
  synopsis: string;
  description: string | null;
  editorialReview: string | null;
  genreIds: string[];
  tagIds: string[];
  releaseYear: number | null;
  originalLanguage: string;
  subtitleLanguages: string[];
  productionInfo: Record<string, unknown> | null;
  ageRating: AgeRating;
  contentWarnings: string[];
  status: DramaStatus;
  type: DramaType;
  totalSeasons: number;
  totalEpisodes: number;
  viewCount: number;
  likeCount: number;
  rating: number;
  ratingCount: number;
  isFeatured: boolean;
  visibility: Visibility;
  publishedAt: Date | null;
  scheduledAt: Date | null;
  externalIds: Record<string, unknown> | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Season {
  id: string;
  dramaId: string;
  seasonNumber: number;
  title: string | null;
  overview: string | null;
  posterUrl: string | null;
  episodeCount: number;
  releaseDate: Date | null;
  status: string;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Episode {
  id: string;
  dramaId: string;
  seasonId: string;
  episodeNumber: number;
  seasonNumber: number;
  title: string;
  overview: string | null;
  thumbnailUrl: string | null;
  videoUrl: string | null;
  duration: number | null;
  resolutions: string[];
  subtitleTracks: SubtitleTrack[] | null;
  audioTracks: Record<string, unknown>[] | null;
  releaseDate: Date | null;
  status: string;
  unlockStatus: string;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  order: number;
  skipIntroStart: number | null;
  skipIntroEnd: number | null;
  skipRecapStart: number | null;
  skipRecapEnd: number | null;
  createdAt: Date;
  updatedAt: Date;
}

// App types
export interface App {
  id: string;
  slug: string;
  name: string;
  iconUrl: string | null;
  screenshots: string[];
  description: string;
  editorialReview: string | null;
  features: string[];
  developer: string;
  category: string;
  version: string;
  packageName: string;
  androidCompatibility: string;
  supportedArchitectures: string[];
  fileSize: number;
  releaseDate: Date;
  changelog: string | null;
  permissions: string[];
  downloadCount: number;
  rating: number;
  ratingCount: number;
  previousVersions: AppVersion[];
  officialWebsite: string | null;
  sourceUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface AppVersion {
  version: string;
  releaseDate: Date;
  changelog: string;
  fileUrl: string;
  fileSize: number;
  sha256: string;
}

// Tool types
export interface Tool {
  id: string;
  slug: string;
  name: string;
  iconUrl: string | null;
  screenshots: string[];
  description: string;
  instructions: string | null;
  category: string;
  tags: string[];
  inputFormats: string[];
  outputFormats: string[];
  maxFileSize: number;
  apiEndpoint: string | null;
  apiKey: string | null;
  pricing: 'free' | 'freemium' | 'paid';
  freePlanLimits: Record<string, unknown> | null;
  documentation: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// AI types
export interface AIService {
  id: string;
  slug: string;
  name: string;
  logoUrl: string | null;
  description: string;
  features: string[];
  categories: string[];
  pricing: 'free' | 'freemium' | 'paid';
  freePlanLimits: Record<string, unknown> | null;
  pricingDetails: Record<string, unknown> | null;
  supportedInputs: string[];
  supportedOutputs: string[];
  documentation: string | null;
  apiAvailable: boolean;
  reviewScore: number;
  reviewCount: number;
  relatedServices: string[];
  lastVerifiedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

// GitHub types
export interface GitHubRepo {
  id: string;
  slug: string;
  name: string;
  owner: string;
  description: string | null;
  logoUrl: string | null;
  language: string | null;
  topics: string[];
  stars: number;
  forks: number;
  watchers: number;
  latestRelease: string | null;
  license: string | null;
  createdAt: Date;
  updatedAt: Date;
  readme: string | null;
  screenshots: string[];
  demoUrl: string | null;
  installation: string | null;
}

// Notification types
export interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  data: Record<string, unknown> | null;
  read: boolean;
  createdAt: Date;
}

// Engagement types
export interface EngagementCampaign {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  entityType: string;
  entityId: string | null;
  steps: CampaignStep[];
  startDate: Date | null;
  endDate: Date | null;
  timezone: string;
  maxCompletions: number | null;
  isActive: boolean;
  requireAllSteps: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CampaignStep {
  id: string;
  campaignId: string;
  order: number;
  type: string;
  title: string;
  description: string;
  config: Record<string, unknown>;
  verification: Record<string, unknown>;
  isRequired: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// VouchLinks types
export interface VouchLinkRule {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  trigger: {
    selectors: string[];
    pages: string[];
    entityTypes: string[];
    userRoles: string[];
    excludeSelectors: string[];
  };
  partnerId: string;
  destinationUrl: string;
  urlParams: Record<string, unknown>;
  cooldownSeconds: number;
  maxRedirectsPerDay: number | null;
  conditions: RuleCondition[];
  priority: number;
  isActive: boolean;
  startDate: Date | null;
  endDate: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface RuleCondition {
  id: string;
  ruleId: string;
  type: string;
  field: string;
  operator: string;
  value: string;
  createdAt: Date;
}

export interface Partner {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  logoUrl: string | null;
  contactEmail: string | null;
  apiEndpoint: string | null;
  apiKey: string | null;
  defaultParams: Record<string, unknown>;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}