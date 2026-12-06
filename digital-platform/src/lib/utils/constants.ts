export const APP_NAME = 'NEXORA';
export const APP_SLOGAN = 'Discover More. Do More.';
export const APP_DESCRIPTION = 'Your gateway to entertainment, technology, AI and digital resources.';

export const MAIN_CATEGORIES = [
  { slug: 'drama', name: 'AI Drama', icon: 'film', description: 'Streaming dramas and video content' },
  { slug: 'apps', name: 'Android Apps', icon: 'smartphone', description: 'APK downloads and app discovery' },
  { slug: 'software', name: 'PC Software', icon: 'monitor', description: 'Windows, macOS, Linux software' },
  { slug: 'tools', name: 'Online Tools', icon: 'wrench', description: 'Image, video, audio, PDF utilities' },
  { slug: 'ai', name: 'AI Tools & Models', icon: 'brain', description: 'AI services, models, APIs' },
  { slug: 'github', name: 'GitHub Projects', icon: 'github', description: 'Developer repositories' },
  { slug: 'games', name: 'Games', icon: 'gamepad-2', description: 'Android, PC, browser games' },
  { slug: 'resources', name: 'Websites & Resources', icon: 'globe', description: 'Curated digital resources' },
] as const;

export const USER_ROLES = ['USER', 'ADMIN', 'MODERATOR', 'CONTENT_EDITOR'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const DRAMA_STATUS = ['ONGOING', 'COMPLETED', 'HIATUS', 'CANCELLED', 'UPCOMING'] as const;
export const DRAMA_TYPES = ['SERIES', 'MINISERIES', 'MOVIE', 'SPECIAL', 'OVA', 'ONA'] as const;
export const AGE_RATINGS = ['G', 'PG', 'PG13', 'R', 'NC17', 'UNRATED'] as const;

export const VISIBILITY = ['DRAFT', 'PUBLISHED', 'UNLISTED', 'ARCHIVED'] as const;

export const FILE_SIZE_LIMITS = {
  IMAGE: 10 * 1024 * 1024, // 10MB
  VIDEO: 10 * 1024 * 1024 * 1024, // 10GB
  APK: 2 * 1024 * 1024 * 1024, // 2GB
  DOCUMENT: 50 * 1024 * 1024, // 50MB
  TOOL_UPLOAD: 100 * 1024 * 1024, // 100MB
};

export const SUPPORTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];
export const SUPPORTED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'];
export const SUPPORTED_APK_TYPES = ['application/vnd.android.package-archive', 'application/zip'];

export const PAGINATION_DEFAULTS = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
};

export const CACHE_TTL = {
  SHORT: 60, // 1 minute
  MEDIUM: 300, // 5 minutes
  LONG: 3600, // 1 hour
  VERY_LONG: 86400, // 24 hours
};

export const SESSION_DURATION = 30 * 24 * 60 * 60; // 30 days in seconds
export const VERIFICATION_TOKEN_DURATION = 24 * 60 * 60; // 24 hours in seconds
export const PASSWORD_RESET_TOKEN_DURATION = 60 * 60; // 1 hour in seconds

export const RATE_LIMITS = {
  AUTH: { requests: 5, window: 60 * 1000 }, // 5 per minute
  API: { requests: 100, window: 60 * 1000 }, // 100 per minute
  UPLOAD: { requests: 10, window: 60 * 1000 }, // 10 per minute
  SEARCH: { requests: 30, window: 60 * 1000 }, // 30 per minute
};

export const THEMES = ['LIGHT', 'DARK', 'SYSTEM'] as const;
export type Theme = (typeof THEMES)[number];

export const LANGUAGES = ['en', 'es', 'fr', 'de', 'ja', 'ko', 'zh'] as const;
export type Language = (typeof LANGUAGES)[number];