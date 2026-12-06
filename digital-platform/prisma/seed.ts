import { PrismaClient, UserRole, Theme } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@nexora.local' },
    update: {},
    create: {
      email: 'admin@nexora.local',
      displayName: 'Admin User',
      passwordHash: adminPassword,
      role: UserRole.ADMIN,
      isActive: true,
      emailVerified: new Date(),
    },
  });

  // Create preferences for admin
  await prisma.userPreferences.upsert({
    where: { userId: admin.id },
    update: {},
    create: {
      userId: admin.id,
      theme: Theme.DARK,
      language: 'en',
      emailNotifications: true,
      pushNotifications: false,
      dataSaverMode: false,
      reducedMotion: false,
      adultContentVisible: false,
    },
  });

  // Create demo user
  const demoPassword = await bcrypt.hash('demo123', 12);
  const demo = await prisma.user.upsert({
    where: { email: 'demo@nexora.local' },
    update: {},
    create: {
      email: 'demo@nexora.local',
      displayName: 'Demo User',
      passwordHash: demoPassword,
      role: UserRole.USER,
      isActive: true,
      emailVerified: new Date(),
    },
  });

  // Create preferences for demo user
  await prisma.userPreferences.upsert({
    where: { userId: demo.id },
    update: {},
    create: {
      userId: demo.id,
      theme: Theme.SYSTEM,
      language: 'en',
      emailNotifications: true,
      pushNotifications: false,
      dataSaverMode: false,
      reducedMotion: false,
      adultContentVisible: false,
    },
  });

  // Create system settings
  const systemSettings = [
    { key: 'site.name', value: 'NEXORA', description: 'Site name', isPublic: true },
    { key: 'site.slogan', value: 'Discover More. Do More.', description: 'Site slogan', isPublic: true },
    { key: 'site.description', value: 'Your gateway to entertainment, technology, AI and digital resources.', description: 'Site description', isPublic: true },
    { key: 'site.url', value: 'http://localhost:3000', description: 'Site URL', isPublic: true },
    { key: 'features.drama', value: true, description: 'Enable drama streaming', isPublic: true },
    { key: 'features.apps', value: true, description: 'Enable Android apps', isPublic: true },
    { key: 'features.software', value: true, description: 'Enable PC software', isPublic: true },
    { key: 'features.tools', value: true, description: 'Enable online tools', isPublic: true },
    { key: 'features.ai', value: true, description: 'Enable AI directory', isPublic: true },
    { key: 'features.github', value: true, description: 'Enable GitHub projects', isPublic: true },
    { key: 'features.games', value: true, description: 'Enable games', isPublic: true },
    { key: 'features.websites', value: true, description: 'Enable websites directory', isPublic: true },
    { key: 'features.universalSearch', value: true, description: 'Enable universal search', isPublic: true },
    { key: 'features.personalLibrary', value: true, description: 'Enable personal library', isPublic: true },
    { key: 'features.community', value: true, description: 'Enable community features', isPublic: true },
    { key: 'features.notifications', value: true, description: 'Enable notifications', isPublic: true },
    { key: 'features.engagement', value: true, description: 'Enable engagement system', isPublic: true },
    { key: 'features.vouchlinks', value: true, description: 'Enable VouchLinks monetisation', isPublic: true },
    { key: 'maintenance.mode', value: false, description: 'Maintenance mode', isPublic: false },
    { key: 'registration.enabled', value: true, description: 'Allow new registrations', isPublic: true },
    { key: 'upload.maxFileSize', value: 10737418240, description: 'Max upload size (10GB)', isPublic: false },
    { key: 'video.processing.enabled', value: true, description: 'Enable video processing', isPublic: false },
  ];

  for (const setting of systemSettings) {
    await prisma.systemSetting.upsert({
      where: { key: setting.key },
      update: { value: setting.value, description: setting.description, isPublic: setting.isPublic },
      create: setting,
    });
  }

  // Create placeholder content for each module
  const placeholderDrama = await prisma.drama.upsert({
    where: { slug: 'welcome-to-nexora' },
    update: {},
    create: {
      slug: 'welcome-to-nexora',
      title: 'Welcome to NEXORA',
      alternativeTitles: ['NEXORA Introduction'],
      synopsis: 'Discover the all-in-one digital entertainment platform that brings together streaming, apps, tools, AI, and more.',
      description: 'NEXORA is your gateway to entertainment, technology, AI and digital resources. This placeholder drama demonstrates the platform capabilities.',
      editorialReview: 'A platform showcase drama.',
      genreIds: ['platform', 'demo'],
      tagIds: ['welcome', 'introduction'],
      releaseYear: 2024,
      originalLanguage: 'en',
      subtitleLanguages: ['en'],
      ageRating: 'G',
      contentWarnings: [],
      status: 'COMPLETED',
      type: 'MOVIE',
      totalSeasons: 1,
      totalEpisodes: 1,
      isFeatured: true,
      visibility: 'PUBLISHED',
      publishedAt: new Date(),
    },
  });

  await prisma.season.upsert({
    where: { dramaId_seasonNumber: { dramaId: placeholderDrama.id, seasonNumber: 1 } },
    update: {},
    create: {
      dramaId: placeholderDrama.id,
      seasonNumber: 1,
      title: 'Introduction',
      overview: 'Welcome to NEXORA platform introduction',
      episodeCount: 1,
      status: 'RELEASED',
      order: 1,
    },
  });

  const placeholderApp = await prisma.app.upsert({
    where: { slug: 'nexora-demo-app' },
    update: {},
    create: {
      slug: 'nexora-demo-app',
      name: 'NEXORA Demo App',
      description: 'A placeholder app demonstrating the platform capabilities.',
      editorialReview: 'Demo app for platform showcase.',
      features: ['Demo', 'Platform Showcase'],
      developer: 'NEXORA Team',
      category: 'Utilities',
      version: '1.0.0',
      packageName: 'com.nexora.demo',
      androidCompatibility: 'Android 8.0+',
      supportedArchitectures: ['arm64-v8a', 'armeabi-v7a'],
      fileSize: 1024000,
      releaseDate: new Date(),
      downloadCount: 0,
      rating: 5,
      ratingCount: 1,
    },
  });

  const placeholderTool = await prisma.tool.upsert({
    where: { slug: 'text-formatter' },
    update: {},
    create: {
      slug: 'text-formatter',
      name: 'Text Formatter',
      description: 'Format and transform text with various options.',
      instructions: 'Paste your text and select formatting options.',
      category: 'Text Tools',
      tags: ['text', 'format', 'utility'],
      inputFormats: ['text/plain'],
      outputFormats: ['text/plain'],
      maxFileSize: 1048576,
      pricing: 'free',
      isActive: true,
    },
  });

  const placeholderAI = await prisma.aIService.upsert({
    where: { slug: 'nexora-ai-assistant' },
    update: {},
    create: {
      slug: 'nexora-ai-assistant',
      name: 'NEXORA AI Assistant',
      description: 'An AI assistant for platform navigation and content discovery.',
      features: ['Natural language search', 'Content recommendations', 'Platform guidance'],
      categories: ['AI Assistant', 'Productivity'],
      pricing: 'free',
      apiAvailable: false,
      reviewScore: 5,
      reviewCount: 1,
      lastVerifiedAt: new Date(),
    },
  });

  const placeholderRepo = await prisma.gitHubRepo.upsert({
    where: { slug: 'nexora-platform' },
    update: {},
    create: {
      slug: 'nexora-platform',
      name: 'nexora-platform',
      owner: 'confidencebilly38-code',
      description: 'The NEXORA all-in-one digital entertainment platform',
      language: 'TypeScript',
      topics: ['nextjs', 'typescript', 'entertainment', 'platform'],
      stars: 0,
      forks: 0,
      watchers: 0,
      license: 'MIT',
      readme: '# NEXORA Platform\n\nAll-in-one digital entertainment platform.',
    },
  });

  const placeholderGame = await prisma.game.upsert({
    where: { slug: 'nexora-quest' },
    update: {},
    create: {
      slug: 'nexora-quest',
      name: 'NEXORA Quest',
      description: 'A placeholder game demonstrating the platform capabilities.',
      genre: 'Adventure',
      platform: 'Browser',
      version: '1.0.0',
      multiplayer: false,
      online: false,
    },
  });

  const placeholderWebsite = await prisma.website.upsert({
    where: { slug: 'nexora-docs' },
    update: {},
    create: {
      slug: 'nexora-docs',
      name: 'NEXORA Documentation',
      description: 'Official documentation for the NEXORA platform.',
      category: 'Documentation',
      officialWebsite: 'https://docs.nexora.local',
      pricingStatus: 'free',
      features: ['API Reference', 'Guides', 'Tutorials'],
    },
  });

  console.log('✅ Database seed completed!');
  console.log('👤 Admin user: admin@nexora.local / admin123');
  console.log('👤 Demo user: demo@nexora.local / demo123');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });