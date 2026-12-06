export const features = {
  // Core features
  auth: true,
  pwa: true,
  darkMode: true,
  internationalization: false, // Future
  
  // Content modules (enabled as implemented)
  drama: true,
  apps: true,
  software: true,
  tools: true,
  ai: true,
  github: true,
  games: true,
  websites: true,
  
  // Cross-cutting features
  universalSearch: true,
  personalLibrary: true,
  community: true,
  notifications: true,
  engagement: true,
  vouchlinks: true,
  
  // Admin features
  adminDashboard: true,
  bulkOperations: true,
  scheduledPublishing: true,
  importExport: true,
  duplicateDetection: true,
  metadataAudit: true,
  staging: true,
  backups: true,
  activityLogs: true,
  userManagement: true,
  rbac: true,
  
  // Infrastructure
  videoProcessing: true,
  fileStorage: true,
  cdn: true,
  backgroundJobs: true,
  monitoring: true,
  analytics: true,
  
  // Experimental / Future
  liveStreaming: false,
  watchParty: false,
  aiRecommendations: false,
  socialLogin: false, // OAuth providers
  pushNotifications: false,
  emailNotifications: true,
};

export function isFeatureEnabled(feature: keyof typeof features): boolean {
  return features[feature];
}

export function getEnabledFeatures(): string[] {
  return Object.entries(features)
    .filter(([, enabled]) => enabled)
    .map(([key]) => key);
}