import { MAIN_CATEGORIES } from '@/lib/utils/constants';

export const mainNavigation = MAIN_CATEGORIES.map((cat) => ({
  href: `/${cat.slug}`,
  label: cat.name,
  icon: cat.icon,
  description: cat.description,
}));

export const userNavigation = [
  { href: '/my/library', label: 'My Library', icon: 'book-open' },
  { href: '/my/history', label: 'History', icon: 'clock' },
  { href: '/my/downloads', label: 'Downloads', icon: 'download' },
  { href: '/my/favorites', label: 'Favorites', icon: 'heart' },
  { href: '/my/notifications', label: 'Notifications', icon: 'bell' },
  { href: '/my/settings', label: 'Settings', icon: 'settings' },
];

export const adminNavigation = [
  {
    group: 'Content Management',
    items: [
      { href: '/admin/drama', label: 'Drama Studio', icon: 'film' },
      { href: '/admin/apps', label: 'Apps & APKs', icon: 'smartphone' },
      { href: '/admin/software', label: 'PC Software', icon: 'monitor' },
      { href: '/admin/tools', label: 'Online Tools', icon: 'wrench' },
      { href: '/admin/ai', label: 'AI Directory', icon: 'brain' },
      { href: '/admin/github', label: 'GitHub Projects', icon: 'github' },
      { href: '/admin/games', label: 'Games', icon: 'gamepad-2' },
      { href: '/admin/websites', label: 'Websites', icon: 'globe' },
    ],
  },
  {
    group: 'Cross-Cutting',
    items: [
      { href: '/admin/search', label: 'Universal Search', icon: 'search' },
      { href: '/admin/library', label: 'Personal Library', icon: 'book-open' },
      { href: '/admin/community', label: 'Community', icon: 'users' },
      { href: '/admin/notifications', label: 'Notifications', icon: 'bell' },
      { href: '/admin/engagement', label: 'Engagement', icon: 'target' },
      { href: '/admin/vouchlinks', label: 'VouchLinks', icon: 'link' },
    ],
  },
  {
    group: 'System',
    items: [
      { href: '/admin/analytics', label: 'Analytics', icon: 'bar-chart-2' },
      { href: '/admin/integrations', label: 'API Integrations', icon: 'plug' },
      { href: '/admin/settings', label: 'Settings', icon: 'settings' },
      { href: '/admin/scheduled', label: 'Scheduled Publishing', icon: 'calendar' },
      { href: '/admin/bulk', label: 'Bulk Operations', icon: 'copy' },
      { href: '/admin/import-export', label: 'Import/Export', icon: 'file-text' },
      { href: '/admin/duplicates', label: 'Duplicate Detection', icon: 'copy-x' },
      { href: '/admin/metadata-audit', label: 'Metadata Audit', icon: 'alert-triangle' },
      { href: '/admin/staging', label: 'Staging/Production', icon: 'git-branch' },
      { href: '/admin/backups', label: 'Backups', icon: 'database' },
      { href: '/admin/logs', label: 'Activity Logs', icon: 'list' },
    ],
  },
  {
    group: 'User Management',
    items: [
      { href: '/admin/users', label: 'Users', icon: 'users' },
      { href: '/admin/roles', label: 'Roles & Permissions', icon: 'shield' },
    ],
  },
];

export const footerNavigation = {
  product: [
    { href: '/drama', label: 'AI Drama' },
    { href: '/apps', label: 'Android Apps' },
    { href: '/software', label: 'PC Software' },
    { href: '/tools', label: 'Online Tools' },
    { href: '/ai', label: 'AI Directory' },
    { href: '/github', label: 'GitHub Projects' },
    { href: '/games', label: 'Games' },
    { href: '/resources', label: 'Websites' },
  ],
  company: [
    { href: '/about', label: 'About Us' },
    { href: '/careers', label: 'Careers' },
    { href: '/press', label: 'Press' },
    { href: '/blog', label: 'Blog' },
  ],
  legal: [
    { href: '/terms', label: 'Terms of Service' },
    { href: '/privacy', label: 'Privacy Policy' },
    { href: '/cookies', label: 'Cookie Policy' },
    { href: '/copyright', label: 'Copyright Policy' },
    { href: '/community-guidelines', label: 'Community Guidelines' },
  ],
  support: [
    { href: '/help', label: 'Help Center' },
    { href: '/contact', label: 'Contact Us' },
    { href: '/submit', label: 'Submit Content' },
    { href: '/report', label: 'Report Abuse' },
  ],
};

export const mobileQuickActions = [
  { href: '/search', label: 'Search', icon: 'search' },
  { href: '/my/library', label: 'Library', icon: 'book-open' },
  { href: '/my/history', label: 'History', icon: 'clock' },
];